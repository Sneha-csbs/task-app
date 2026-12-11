package com.example.taskmanagement.Service;

import com.example.taskmanagement.Dto.RagAskResponse;
import com.example.taskmanagement.Repository.KnowledgeDocumentRepository;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class RagService {

    private final VectorStore vectorStore;
    private final ChatClient chatClient;
    private final KnowledgeDocumentRepository documentRepository;

    public RagService(VectorStore vectorStore, ChatClient.Builder chatClientBuilder, KnowledgeDocumentRepository documentRepository) {
        this.vectorStore = vectorStore;
        this.chatClient = chatClientBuilder.build();
        this.documentRepository = documentRepository;
    }

    public RagAskResponse askQuestion(String question) {
        if (question == null || question.isBlank()) {
            throw new IllegalArgumentException("Question must not be empty.");
        }

        Set<String> activeDocumentIds = documentRepository.findAll().stream()
                .map(doc -> String.valueOf(doc.getId()))
                .collect(Collectors.toSet());

        if (activeDocumentIds.isEmpty()) {
            return RagAskResponse.builder()
                    .answer("The requested information was not found in the uploaded documents.")
                    .sourceDocuments(Collections.emptyList())
                    .retrievedContext(Collections.emptyList())
                    .build();
        }

        List<Document> similarDocuments = vectorStore.similaritySearch(
                SearchRequest.builder()
                        .query(question)
                        .topK(8)
                        .similarityThreshold(0.25)
                        .build()
        );

        if (similarDocuments != null) {
            similarDocuments = similarDocuments.stream()
                    .filter(doc -> activeDocumentIds.contains(String.valueOf(doc.getMetadata().get("documentId"))))
                    .limit(4)
                    .toList();
        }

        if (similarDocuments == null || similarDocuments.isEmpty()) {
            return RagAskResponse.builder()
                    .answer("The requested information was not found in the uploaded documents.")
                    .sourceDocuments(Collections.emptyList())
                    .retrievedContext(Collections.emptyList())
                    .build();
        }

        List<String> contextChunks = similarDocuments.stream()
                .map(Document::getText)
                .toList();

        List<String> sourceDocuments = similarDocuments.stream()
                .map(doc -> String.valueOf(doc.getMetadata().getOrDefault("fileName", "Unknown")))
                .distinct()
                .toList();

        String context = String.join("\n\n---\n\n", contextChunks);

        String prompt = """
                You are a helpful assistant answering questions strictly based on the provided document context.
                If the answer cannot be found in the context below, respond with:
                "The requested information was not found in the uploaded documents."
                Do not use any outside knowledge or make up information.

                Context:
                %s

                Question:
                %s
                """.formatted(context, question);

        String answer = chatClient.prompt()
                .user(prompt)
                .call()
                .content();

        return RagAskResponse.builder()
                .answer(answer)
                .sourceDocuments(sourceDocuments)
                .retrievedContext(contextChunks)
                .build();
    }
}
