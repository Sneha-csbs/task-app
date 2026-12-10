import React, { useEffect, useState } from 'react';
import { uploadDocument, getDocuments, deleteDocument, askRagQuestion } from './api';

function App() {
  const [documents, setDocuments] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [docError, setDocError] = useState('');

  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [asking, setAsking] = useState(false);
  const [chatError, setChatError] = useState('');

  const fetchDocuments = async () => {
    try {
      const data = await getDocuments();
      setDocuments(data);
    } catch (err) {
      setDocError('Failed to load documents. Is the backend running?');
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setDocError('Please select a PDF or TXT file.');
      return;
    }
    setDocError('');
    setUploading(true);
    try {
      await uploadDocument(selectedFile);
      setSelectedFile(null);
      e.target.reset();
      await fetchDocuments();
    } catch (err) {
      setDocError(err.response?.data?.message || 'Failed to upload document.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    setDocError('');
    try {
      await deleteDocument(id);
      await fetchDocuments();
    } catch (err) {
      setDocError(err.response?.data?.message || 'Failed to delete document.');
    }
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    const userQuestion = question.trim();
    setQuestion('');
    setChatError('');
    setMessages((prev) => [...prev, { role: 'user', text: userQuestion }]);
    setAsking(true);

    try {
      const response = await askRagQuestion(userQuestion);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: response.answer,
          sources: response.sourceDocuments || [],
          context: response.retrievedContext || [],
        },
      ]);
    } catch (err) {
      setChatError(err.response?.data?.message || 'Failed to get an answer from the RAG service.');
    } finally {
      setAsking(false);
    }
  };

  return (
    <div className="container py-4">
      <header className="mb-4 pb-3 border-bottom">
        <h2 className="fw-bold text-primary mb-1">Knowledge Management &amp; RAG Assistant</h2>
        <p className="text-muted mb-0">
          Upload PDF or TXT documents and ask questions powered by Spring AI &amp; Ollama.
        </p>
      </header>

      <div className="row g-4">
        {/* Left Column: Document Upload & List */}
        <div className="col-lg-5">
          <div className="card shadow-sm mb-4">
            <div className="card-header bg-white fw-semibold">Upload Knowledge Document</div>
            <div className="card-body">
              <form onSubmit={handleUpload}>
                <div className="mb-3">
                  <input
                    type="file"
                    className="form-control"
                    accept=".pdf,.txt"
                    onChange={(e) => setSelectedFile(e.target.files[0])}
                  />
                  <div className="form-text">Supported formats: PDF, TXT (max 20MB)</div>
                </div>
                <button type="submit" className="btn btn-primary w-100" disabled={uploading}>
                  {uploading ? 'Uploading & Indexing...' : 'Upload Document'}
                </button>
              </form>
              {docError && <div className="alert alert-danger mt-3 mb-0 py-2">{docError}</div>}
            </div>
          </div>

          <div className="card shadow-sm">
            <div className="card-header bg-white fw-semibold d-flex justify-content-between align-items-center">
              <span>Uploaded Documents</span>
              <span className="badge bg-secondary">{documents.length}</span>
            </div>
            <div className="list-group list-group-flush">
              {documents.length === 0 ? (
                <div className="list-group-item text-muted text-center py-4">
                  No documents uploaded yet.
                </div>
              ) : (
                documents.map((doc) => (
                  <div key={doc.id} className="list-group-item d-flex justify-content-between align-items-start">
                    <div className="me-2">
                      <div className="fw-semibold">{doc.fileName}</div>
                      <small className="text-muted">
                        {(doc.fileSize / 1024).toFixed(1)} KB &bull; {doc.chunkCount} chunks
                      </small>
                    </div>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(doc.id)}
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: RAG Chat Interface */}
        <div className="col-lg-7">
          <div className="card shadow-sm h-100 d-flex flex-column">
            <div className="card-header bg-white fw-semibold">Ask Questions (RAG Chat)</div>
            <div className="card-body flex-grow-1 overflow-auto" style={{ minHeight: '420px', maxHeight: '550px' }}>
              {messages.length === 0 ? (
                <div className="text-center text-muted mt-5">
                  <p className="mb-1">Ask a question about your uploaded documents.</p>
                  <small>Answers are generated strictly from your document context.</small>
                </div>
              ) : (
                messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`mb-3 p-3 rounded ${
                      msg.role === 'user' ? 'bg-primary text-white ms-5' : 'bg-light border me-5'
                    }`}
                  >
                    <div className="small fw-bold mb-1">
                      {msg.role === 'user' ? 'You' : 'AI Assistant'}
                    </div>
                    <div style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</div>

                    {msg.role === 'assistant' && msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2 pt-2 border-top">
                        <small className="text-muted fw-semibold">Sources: </small>
                        {msg.sources.map((src, sIdx) => (
                          <span key={sIdx} className="badge bg-info text-dark me-1">
                            {src}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
              {asking && (
                <div className="text-muted fst-italic">Searching documents and generating answer...</div>
              )}
              {chatError && <div className="alert alert-danger mt-2 py-2">{chatError}</div>}
            </div>
            <div className="card-footer bg-white">
              <form onSubmit={handleAsk} className="d-flex gap-2">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Ask a question about your documents..."
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  disabled={asking}
                />
                <button type="submit" className="btn btn-success" disabled={asking || !question.trim()}>
                  Ask
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
