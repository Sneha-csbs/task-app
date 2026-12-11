package com.example.taskmanagement.Service;

import com.example.taskmanagement.Dto.DocumentResponse;
import com.example.taskmanagement.Entity.KnowledgeDocument;
import com.example.taskmanagement.Exception.DocumentNotFoundException;
import com.example.taskmanagement.Repository.KnowledgeDocumentRepository;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SimpleVectorStore;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.filter.FilterExpressionBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DocumentService {

    private static final int CHUNK_SIZE = 800;
    private static final int CHUNK_OVERLAP = 150;

    private final KnowledgeDocumentRepository documentRepository;
    private final VectorStore vectorStore;

    @Value("${app.vector-store.file:data/vector-store.json}")
    private String vectorStoreFilePath;

    @Transactional
    public DocumentResponse uploadDocument(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded file must not be empty.");
        }

        String fileName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "unknown";
        String lowerName = fileName.toLowerCase();
        if (!lowerName.endsWith(".pdf") && !lowerName.endsWith(".txt")) {
            throw new IllegalArgumentException("Only PDF and TXT files are supported.");
        }

        String extractedText = extractText(file, lowerName);
        if (extractedText.isBlank()) {
            throw new IllegalArgumentException("No readable text found in the uploaded document.");
        }

        List<String> chunks = splitIntoChunks(extractedText);
        String preview = extractedText.length() > 300
                ? extractedText.substring(0, 300) + "..."
                : extractedText;

        KnowledgeDocument savedDoc = documentRepository.save(
                KnowledgeDocument.builder()
                        .fileName(fileName)
                        .contentType(file.getContentType() != null ? file.getContentType() : "application/octet-stream")
                        .fileSize(file.getSize())
                        .uploadedAt(LocalDateTime.now())
                        .chunkCount(chunks.size())
                        .contentPreview(preview)
                        .build()
        );

        List<Document> vectorDocuments = new ArrayList<>();
        for (int i = 0; i < chunks.size(); i++) {
            Map<String, Object> metadata = Map.of(
                    "documentId", String.valueOf(savedDoc.getId()),
                    "fileName", savedDoc.getFileName(),
                    "chunkIndex", i
            );
            vectorDocuments.add(new Document(UUID.randomUUID().toString(), chunks.get(i), metadata));
        }

        vectorStore.add(vectorDocuments);
        persistVectorStore();

        return toResponse(savedDoc);
    }

    public List<DocumentResponse> getAllDocuments() {
        return documentRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public void deleteDocument(Long id) {
        KnowledgeDocument doc = documentRepository.findById(id)
                .orElseThrow(() -> new DocumentNotFoundException("Document not found with id: " + id));

        try {
            FilterExpressionBuilder builder = new FilterExpressionBuilder();
            vectorStore.delete(builder.eq("documentId", String.valueOf(id)).build());
            persistVectorStore();
        } catch (UnsupportedOperationException ex) {
            // SimpleVectorStore in some Spring AI versions does not support filter-based delete
        }

        documentRepository.delete(doc);
    }

    private String extractText(MultipartFile file, String lowerName) throws IOException {
        if (lowerName.endsWith(".pdf")) {
            try (PDDocument pdf = Loader.loadPDF(file.getBytes())) {
                PDFTextStripper stripper = new PDFTextStripper();
                return stripper.getText(pdf).trim();
            }
        }
        return new String(file.getBytes(), StandardCharsets.UTF_8).trim();
    }

    private List<String> splitIntoChunks(String text) {
        List<String> chunks = new ArrayList<>();
        int start = 0;
        while (start < text.length()) {
            int end = Math.min(start + CHUNK_SIZE, text.length());
            chunks.add(text.substring(start, end).trim());
            if (end == text.length()) {
                break;
            }
            start = Math.max(0, end - CHUNK_OVERLAP);
        }
        return chunks;
    }

    private void persistVectorStore() {
        if (vectorStore instanceof SimpleVectorStore simpleVectorStore) {
            File file = new File(vectorStoreFilePath);
            if (file.getParentFile() != null && !file.getParentFile().exists()) {
                file.getParentFile().mkdirs();
            }
            simpleVectorStore.save(file);
        }
    }

    private DocumentResponse toResponse(KnowledgeDocument doc) {
        return DocumentResponse.builder()
                .id(doc.getId())
                .fileName(doc.getFileName())
                .contentType(doc.getContentType())
                .fileSize(doc.getFileSize())
                .uploadedAt(doc.getUploadedAt())
                .chunkCount(doc.getChunkCount())
                .contentPreview(doc.getContentPreview())
                .build();
    }
}
