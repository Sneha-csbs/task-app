import React, { useEffect, useState } from 'react';
import {
  getUsers,
  createUser,
  getTasks,
  createTaskForUser,
  completeTask,
  deleteTask,
  uploadDocument,
  getDocuments,
  deleteDocument,
  askRagQuestion,
} from './api';

function App() {
  const [activeTab, setActiveTab] = useState('tasks');

  // --- Task Management State ---
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [selectedUserId, setSelectedUserId] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskError, setTaskError] = useState('');

  // --- Knowledge & RAG State ---
  const [documents, setDocuments] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [docError, setDocError] = useState('');
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [asking, setAsking] = useState(false);
  const [chatError, setChatError] = useState('');

  const loadTaskData = async () => {
    try {
      const [usersData, tasksData] = await Promise.all([getUsers(), getTasks()]);
      const safeUsers = Array.isArray(usersData) ? usersData : [];
      const safeTasks = Array.isArray(tasksData) ? tasksData : [];
      setUsers(safeUsers);
      setTasks(safeTasks);
      if (safeUsers.length > 0 && !selectedUserId) {
        setSelectedUserId(String(safeUsers[0].id));
      }
    } catch {
      setUsers([]);
      setTasks([]);
      setTaskError('Failed to load tasks/users. Make sure the backend is running.');
    }
  };

  const loadDocuments = async () => {
    try {
      const data = await getDocuments();
      setDocuments(Array.isArray(data) ? data : []);
    } catch {
      setDocuments([]);
      setDocError('Failed to load documents.');
    }
  };

  useEffect(() => {
    loadTaskData();
    loadDocuments();
  }, []);

  // --- Task Handlers ---
  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;
    setTaskError('');
    try {
      const created = await createUser({ username: newUserName.trim(), email: newUserEmail.trim() });
      setNewUserName('');
      setNewUserEmail('');
      await loadTaskData();
      setSelectedUserId(String(created.id));
    } catch (err) {
      setTaskError(err.response?.data?.message || 'Failed to create user.');
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!selectedUserId || !taskTitle.trim()) {
      setTaskError('Please select a user and enter a task title.');
      return;
    }
    setTaskError('');
    try {
      await createTaskForUser(selectedUserId, {
        title: taskTitle.trim(),
        description: taskDescription.trim(),
        status: 'PENDING',
      });
      setTaskTitle('');
      setTaskDescription('');
      await loadTaskData();
    } catch (err) {
      setTaskError(err.response?.data?.message || 'Failed to create task.');
    }
  };

  const handleCompleteTask = async (taskId) => {
    setTaskError('');
    try {
      await completeTask(taskId);
      await loadTaskData();
    } catch {
      setTaskError('Failed to mark task as completed.');
    }
  };

  const handleDeleteTask = async (taskId) => {
    setTaskError('');
    try {
      await deleteTask(taskId);
      await loadTaskData();
    } catch {
      setTaskError('Failed to delete task.');
    }
  };

  // --- RAG Handlers ---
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
      await loadDocuments();
    } catch (err) {
      setDocError(err.response?.data?.message || 'Failed to upload document.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDoc = async (id) => {
    setDocError('');
    try {
      await deleteDocument(id);
      await loadDocuments();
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
        },
      ]);
    } catch (err) {
      setChatError(err.response?.data?.message || 'Failed to get an answer from the RAG service.');
    } finally {
      setAsking(false);
    }
  };

  const completedCount = tasks.filter((t) => t.completed || t.status === 'COMPLETED').length;
  const pendingCount = tasks.length - completedCount;

  return (
    <div className="min-vh-100 bg-light">
      {/* Top Navigation */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
        <div className="container">
          <span className="navbar-brand fw-bold">TaskFlow AI</span>
          <div className="navbar-nav flex-row gap-2">
            <button
              className={`btn btn-sm ${activeTab === 'tasks' ? 'btn-light text-primary fw-semibold' : 'btn-outline-light'}`}
              onClick={() => setActiveTab('tasks')}
            >
              Tasks &amp; Users
            </button>
            <button
              className={`btn btn-sm ${activeTab === 'rag' ? 'btn-light text-primary fw-semibold' : 'btn-outline-light'}`}
              onClick={() => setActiveTab('rag')}
            >
              AI Knowledge Assistant (RAG)
            </button>
          </div>
        </div>
      </nav>

      <div className="container py-4">
        {activeTab === 'tasks' ? (
          <>
            {/* Summary Stats */}
            <div className="row g-3 mb-4">
              <div className="col-6 col-md-3">
                <div className="card border-0 shadow-sm text-center py-3">
                  <div className="fs-4 fw-bold text-primary">{tasks.length}</div>
                  <div className="small text-muted">Total Tasks</div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="card border-0 shadow-sm text-center py-3">
                  <div className="fs-4 fw-bold text-success">{completedCount}</div>
                  <div className="small text-muted">Completed</div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="card border-0 shadow-sm text-center py-3">
                  <div className="fs-4 fw-bold text-warning">{pendingCount}</div>
                  <div className="small text-muted">Pending</div>
                </div>
              </div>
              <div className="col-6 col-md-3">
                <div className="card border-0 shadow-sm text-center py-3">
                  <div className="fs-4 fw-bold text-info">{users.length}</div>
                  <div className="small text-muted">Users</div>
                </div>
              </div>
            </div>

            {taskError && <div className="alert alert-danger py-2">{taskError}</div>}

            <div className="row g-4">
              {/* Left: Create User & Create Task */}
              <div className="col-lg-4">
                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-header bg-white fw-semibold">Create New User</div>
                  <div className="card-body">
                    <form onSubmit={handleCreateUser}>
                      <div className="mb-2">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Full Name"
                          value={newUserName}
                          onChange={(e) => setNewUserName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <input
                          type="email"
                          className="form-control form-control-sm"
                          placeholder="Email Address"
                          value={newUserEmail}
                          onChange={(e) => setNewUserEmail(e.target.value)}
                          required
                        />
                      </div>
                      <button type="submit" className="btn btn-outline-primary btn-sm w-100">
                        Add User
                      </button>
                    </form>
                  </div>
                </div>

                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-white fw-semibold">Create New Task</div>
                  <div className="card-body">
                    <form onSubmit={handleCreateTask}>
                      <div className="mb-2">
                        <label className="form-label small text-muted mb-1">Assign To</label>
                        <select
                          className="form-select form-select-sm"
                          value={selectedUserId}
                          onChange={(e) => setSelectedUserId(e.target.value)}
                          required
                        >
                          <option value="">Select a user...</option>
                          {users.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.username || u.name} ({u.email})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="mb-2">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Task Title"
                          value={taskTitle}
                          onChange={(e) => setTaskTitle(e.target.value)}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <textarea
                          className="form-control form-control-sm"
                          rows="2"
                          placeholder="Description (optional)"
                          value={taskDescription}
                          onChange={(e) => setTaskDescription(e.target.value)}
                        />
                      </div>
                      <button type="submit" className="btn btn-primary btn-sm w-100">
                        Create Task
                      </button>
                    </form>
                  </div>
                </div>
              </div>

              {/* Right: Task List */}
              <div className="col-lg-8">
                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-white fw-semibold d-flex justify-content-between align-items-center">
                    <span>All Tasks</span>
                    <span className="badge bg-primary">{tasks.length}</span>
                  </div>
                  <div className="list-group list-group-flush">
                    {tasks.length === 0 ? (
                      <div className="list-group-item text-center text-muted py-5">
                        No tasks yet. Create a user and add your first task!
                      </div>
                    ) : (
                      tasks.map((task) => {
                        const isCompleted = task.completed || task.status === 'COMPLETED';
                        return (
                          <div
                            key={task.id}
                            className="list-group-item d-flex justify-content-between align-items-center py-3"
                          >
                            <div className="me-3">
                              <div className="d-flex align-items-center gap-2">
                                <span
                                  className={`fw-semibold ${
                                    isCompleted ? 'text-decoration-line-through text-muted' : ''
                                  }`}
                                >
                                  {task.title}
                                </span>
                                <span
                                  className={`badge ${
                                    isCompleted ? 'bg-success' : 'bg-warning text-dark'
                                  }`}
                                >
                                  {isCompleted ? 'COMPLETED' : 'PENDING'}
                                </span>
                              </div>
                              {task.description && (
                                <div className="small text-muted mt-1">{task.description}</div>
                              )}
                              {task.user && (
                                <div className="small text-secondary mt-1">
                                  Assigned to: <strong>{task.user.username || task.user.name}</strong>
                                </div>
                              )}
                            </div>
                            <div className="d-flex gap-2">
                              {!isCompleted && (
                                <button
                                  className="btn btn-sm btn-outline-success"
                                  onClick={() => handleCompleteTask(task.id)}
                                >
                                  Complete
                                </button>
                              )}
                              <button
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => handleDeleteTask(task.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          /* AI Knowledge Assistant (RAG) Tab */
          <div className="row g-4">
            <div className="col-lg-5">
              <div className="card border-0 shadow-sm mb-4">
                <div className="card-header bg-white fw-semibold">Upload Knowledge Document</div>
                <div className="card-body">
                  <form onSubmit={handleUpload}>
                    <div className="mb-3">
                      <input
                        type="file"
                        className="form-control form-control-sm"
                        accept=".pdf,.txt"
                        onChange={(e) => setSelectedFile(e.target.files[0])}
                      />
                      <div className="form-text">Supported formats: PDF, TXT (max 20MB)</div>
                    </div>
                    <button type="submit" className="btn btn-primary btn-sm w-100" disabled={uploading}>
                      {uploading ? 'Uploading & Indexing...' : 'Upload Document'}
                    </button>
                  </form>
                  {docError && <div className="alert alert-danger mt-3 mb-0 py-2 small">{docError}</div>}
                </div>
              </div>

              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white fw-semibold d-flex justify-content-between align-items-center">
                  <span>Indexed Documents</span>
                  <span className="badge bg-secondary">{documents.length}</span>
                </div>
                <div className="list-group list-group-flush">
                  {documents.length === 0 ? (
                    <div className="list-group-item text-muted text-center py-4 small">
                      No documents uploaded yet.
                    </div>
                  ) : (
                    documents.map((doc) => (
                      <div key={doc.id} className="list-group-item d-flex justify-content-between align-items-center">
                        <div className="me-2">
                          <div className="fw-semibold small">{doc.fileName}</div>
                          <small className="text-muted">
                            {(doc.fileSize / 1024).toFixed(1)} KB &bull; {doc.chunkCount} chunks
                          </small>
                        </div>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDeleteDoc(doc.id)}
                        >
                          Delete
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="card border-0 shadow-sm h-100 d-flex flex-column">
                <div className="card-header bg-white fw-semibold">AI Knowledge Chat</div>
                <div className="card-body flex-grow-1 overflow-auto" style={{ minHeight: '420px', maxHeight: '540px' }}>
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
                    <div className="text-muted fst-italic small">Searching documents and generating answer...</div>
                  )}
                  {chatError && <div className="alert alert-danger mt-2 py-2 small">{chatError}</div>}
                </div>
                <div className="card-footer bg-white">
                  <form onSubmit={handleAsk} className="d-flex gap-2">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Ask a question about your documents..."
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      disabled={asking}
                    />
                    <button type="submit" className="btn btn-success btn-sm px-3" disabled={asking || !question.trim()}>
                      Ask
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
