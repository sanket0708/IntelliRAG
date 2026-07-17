import React, { useState, useRef, useEffect } from "react";

// run with : npm run dev -- --host 127.0.0.1 --port 5173

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0D0F1A;
    --surface: #141627;
    --surface2: #1C1F35;
    --border: #252840;
    --accent: #6366F1;
    --accent-glow: rgba(99,102,241,0.18);
    --accent-dim: #4F52C9;
    --text: #E8EAF0;
    --text-muted: #7B7F9E;
    --text-dim: #4A4D6A;
    --success: #22C55E;
    --error: #EF4444;
    --user-bubble: #1E2248;
    --ai-bubble: #141627;
    --radius: 12px;
    --radius-sm: 8px;
  }

  body { font-family: 'Inter', sans-serif; background: var(--bg); color: var(--text); }

  .app {
    display: flex;
    height: 100vh;
    overflow: hidden;
  }

  /* ── SIDEBAR ── */
  .sidebar {
    width: 300px;
    min-width: 300px;
    background: var(--surface);
    border-right: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    padding: 24px 20px;
    gap: 24px;
  }

  .logo {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .logo-icon {
    width: 34px; height: 34px;
    background: var(--accent);
    border-radius: 9px;
    display: flex; align-items: center; justify-content: center;
    font-size: 16px;
  }

  .logo-text {
    font-size: 15px;
    font-weight: 600;
    letter-spacing: -0.3px;
  }

  .logo-sub {
    font-size: 11px;
    color: var(--text-muted);
    font-weight: 400;
  }

  .divider {
    height: 1px;
    background: var(--border);
  }

  /* Drop zone */
  .drop-zone {
    border: 1.5px dashed var(--border);
    border-radius: var(--radius);
    padding: 28px 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    transition: all 0.2s ease;
    background: transparent;
    position: relative;
    overflow: hidden;
  }

  .drop-zone:hover, .drop-zone.dragging {
    border-color: var(--accent);
    background: var(--accent-glow);
  }

  .drop-zone input[type="file"] {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
    width: 100%;
    height: 100%;
  }

  .drop-icon {
    width: 42px; height: 42px;
    background: var(--surface2);
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    font-size: 20px;
    border: 1px solid var(--border);
  }

  .drop-label {
    font-size: 13px;
    font-weight: 500;
    color: var(--text);
    text-align: center;
  }

  .drop-sublabel {
    font-size: 11px;
    color: var(--text-muted);
    text-align: center;
  }

  /* Upload button */
  .upload-btn {
    width: 100%;
    background: var(--accent);
    color: white;
    border: none;
    border-radius: var(--radius-sm);
    padding: 11px 0;
    font-size: 13px;
    font-weight: 500;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    transition: all 0.18s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
  }

  .upload-btn:hover:not(:disabled) { background: var(--accent-dim); }
  .upload-btn:disabled { opacity: 0.45; cursor: not-allowed; }

  /* File card */
  .file-card {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 12px 14px;
    display: flex;
    align-items: flex-start;
    gap: 10px;
  }

  .file-icon { font-size: 20px; flex-shrink: 0; margin-top: 1px; }

  .file-info { flex: 1; min-width: 0; }
  .file-name {
    font-size: 12px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--text);
  }
  .file-size { font-size: 11px; color: var(--text-muted); margin-top: 2px; }

  .file-remove {
    background: none;
    border: none;
    color: var(--text-dim);
    cursor: pointer;
    font-size: 16px;
    padding: 0;
    line-height: 1;
    flex-shrink: 0;
    transition: color 0.15s;
  }
  .file-remove:hover { color: var(--error); }

  /* Status */
  .status-pill {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 9px 12px;
    border-radius: var(--radius-sm);
    font-size: 12px;
    font-weight: 500;
  }

  .status-pill.processing {
    background: rgba(99,102,241,0.12);
    border: 1px solid rgba(99,102,241,0.3);
    color: #A5A8FF;
  }
  .status-pill.ready {
    background: rgba(34,197,94,0.1);
    border: 1px solid rgba(34,197,94,0.25);
    color: #4ADE80;
  }
  .status-pill.error {
    background: rgba(239,68,68,0.1);
    border: 1px solid rgba(239,68,68,0.25);
    color: #F87171;
  }

  .spinner {
    width: 12px; height: 12px;
    border: 2px solid rgba(165,168,255,0.3);
    border-top-color: #A5A8FF;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
    flex-shrink: 0;
  }

  @keyframes spin { to { transform: rotate(360deg); } }

  .pulse-dot {
    width: 8px; height: 8px;
    border-radius: 50%;
    background: #4ADE80;
    flex-shrink: 0;
  }

  .sidebar-spacer { flex: 1; }

  .sidebar-hint {
    font-size: 11px;
    color: var(--text-dim);
    line-height: 1.5;
    text-align: center;
    padding: 0 4px;
  }

  /* ── MAIN CHAT ── */
  .main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .chat-header {
    padding: 18px 28px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: var(--surface);
  }

  .chat-title {
    font-size: 14px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .doc-badge {
    font-size: 11px;
    font-weight: 400;
    color: var(--text-muted);
    background: var(--surface2);
    border: 1px solid var(--border);
    padding: 3px 9px;
    border-radius: 20px;
    max-width: 200px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .clear-btn {
    background: none;
    border: 1px solid var(--border);
    color: var(--text-muted);
    border-radius: var(--radius-sm);
    padding: 6px 12px;
    font-size: 12px;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    transition: all 0.15s;
  }
  .clear-btn:hover { border-color: var(--accent); color: var(--accent); }

  /* Messages */
  .messages {
    flex: 1;
    overflow-y: auto;
    padding: 28px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    scrollbar-width: thin;
    scrollbar-color: var(--border) transparent;
  }

  .messages::-webkit-scrollbar { width: 5px; }
  .messages::-webkit-scrollbar-track { background: transparent; }
  .messages::-webkit-scrollbar-thumb { background: var(--border); border-radius: 3px; }

  /* Empty state */
  .empty-state {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    color: var(--text-muted);
    text-align: center;
    padding: 40px;
  }

  .empty-icon {
    width: 60px; height: 60px;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 16px;
    display: flex; align-items: center; justify-content: center;
    font-size: 26px;
  }

  .empty-title { font-size: 15px; font-weight: 500; color: var(--text); }
  .empty-sub { font-size: 13px; line-height: 1.6; max-width: 320px; }

  .suggestions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: center;
    margin-top: 8px;
  }

  .suggestion-chip {
    background: var(--surface2);
    border: 1px solid var(--border);
    color: var(--text-muted);
    border-radius: 20px;
    padding: 7px 14px;
    font-size: 12px;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    transition: all 0.15s;
  }
  .suggestion-chip:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-glow); }

  /* Bubbles */
  .msg-row {
    display: flex;
    gap: 12px;
    max-width: 780px;
    width: 100%;
  }

  .msg-row.user { align-self: flex-end; flex-direction: row-reverse; }
  .msg-row.assistant { align-self: flex-start; }

  .avatar {
    width: 30px; height: 30px;
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    font-size: 13px;
    flex-shrink: 0;
    margin-top: 2px;
  }

  .avatar.user { background: var(--accent); }
  .avatar.assistant { background: var(--surface2); border: 1px solid var(--border); }

  .bubble-wrap { display: flex; flex-direction: column; gap: 4px; max-width: calc(100% - 42px); }
  .msg-row.user .bubble-wrap { align-items: flex-end; }

  .bubble {
    padding: 12px 16px;
    border-radius: 12px;
    font-size: 13.5px;
    line-height: 1.65;
    font-family: 'JetBrains Mono', monospace;
    font-weight: 400;
    white-space: pre-wrap;
    word-break: break-word;
  }

  .bubble.user {
    background: var(--user-bubble);
    border: 1px solid rgba(99,102,241,0.2);
    color: var(--text);
    border-bottom-right-radius: 4px;
  }

  .bubble.assistant {
    background: var(--ai-bubble);
    border: 1px solid var(--border);
    color: var(--text);
    border-bottom-left-radius: 4px;
  }

  .msg-time {
    font-size: 10px;
    color: var(--text-dim);
    padding: 0 4px;
  }

  /* Typing indicator */
  .typing-dots {
    display: flex; gap: 4px; align-items: center;
    padding: 14px 16px;
  }
  .typing-dots span {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: var(--text-muted);
    animation: blink 1.2s ease-in-out infinite;
  }
  .typing-dots span:nth-child(2) { animation-delay: 0.2s; }
  .typing-dots span:nth-child(3) { animation-delay: 0.4s; }

  @keyframes blink {
    0%, 80%, 100% { opacity: 0.2; transform: scale(0.9); }
    40% { opacity: 1; transform: scale(1); }
  }

  /* Input area */
  .input-area {
    padding: 20px 28px 24px;
    border-top: 1px solid var(--border);
    background: var(--surface);
  }

  .input-row {
    display: flex;
    gap: 10px;
    align-items: flex-end;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 10px 12px 10px 16px;
    transition: border-color 0.15s;
  }

  .input-row:focus-within { border-color: var(--accent); }

  .chat-input {
    flex: 1;
    background: none;
    border: none;
    outline: none;
    color: var(--text);
    font-size: 13.5px;
    font-family: 'Inter', sans-serif;
    resize: none;
    min-height: 22px;
    max-height: 140px;
    line-height: 1.5;
  }

  .chat-input::placeholder { color: var(--text-dim); }

  .send-btn {
    width: 34px; height: 34px;
    background: var(--accent);
    border: none;
    border-radius: 8px;
    color: white;
    font-size: 15px;
    cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
    transition: all 0.15s;
  }

  .send-btn:hover:not(:disabled) { background: var(--accent-dim); transform: scale(1.05); }
  .send-btn:disabled { opacity: 0.35; cursor: not-allowed; transform: none; }

  .input-hint {
    font-size: 11px;
    color: var(--text-dim);
    margin-top: 8px;
    text-align: center;
  }
`;

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatTime = (d) =>
  d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const SUGGESTIONS = [
  "Summarize this document",
  "What are the key findings?",
  "List the main topics covered",
  "What does this say about methodology?",
];

export default function App() {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null); // null | 'processing' | 'ready' | 'error'
  const [uploadMsg, setUploadMsg] = useState("");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  const handleFileChange = (f) => {
    if (!f) return;
    if (f.type !== "application/pdf") {
      setUploadStatus("error");
      setUploadMsg("Only PDF files are supported.");
      return;
    }
    setFile(f);
    setUploadStatus(null);
    setUploadMsg("");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    handleFileChange(f);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploadStatus("processing");
    setUploadMsg("Chunking & embedding your PDF…");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${API_BASE}/upload`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setUploadStatus("ready");
        setUploadMsg(data.message || "Document indexed and ready.");
        setMessages([]);
      } else {
        throw new Error(data.detail || "Upload failed");
      }
    } catch (err) {
      setUploadStatus("error");
      setUploadMsg(err.message);
    }
  };

  const sendMessage = async (text) => {
    const q = (text || input).trim();
    if (!q || thinking) return;
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "22px";

    const userMsg = { role: "user", content: q, time: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setThinking(true);

    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.answer, time: new Date() },
        ]);
      } else {
        throw new Error(data.detail || "No response");
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `⚠️ ${err.message}`,
          time: new Date(),
          error: true,
        },
      ]);
    } finally {
      setThinking(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const autoResize = (e) => {
    const ta = e.target;
    ta.style.height = "22px";
    ta.style.height = Math.min(ta.scrollHeight, 140) + "px";
    setInput(ta.value);
  };

  const canChat = uploadStatus === "ready";
  const canSend = canChat && input.trim() && !thinking;

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        {/* ── SIDEBAR ── */}
        <aside className="sidebar">
          <div className="logo">
            <div className="logo-icon">📄</div>
            <div>
              <div className="logo-text">IntelliRAG</div>
              <div className="logo-sub">PDF · AI </div>
            </div>
          </div>

          <div className="divider" />

          {/* Drop zone */}
          <div
            className={`drop-zone${dragging ? " dragging" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              onChange={(e) => handleFileChange(e.target.files[0])}
            />
            <div className="drop-icon">📂</div>
            <div className="drop-label">
              {dragging ? "Drop it!" : "Drop your PDF here"}
            </div>
            <div className="drop-sublabel">or click to browse</div>
          </div>

          {/* File card */}
          {file && (
            <div className="file-card">
              <div className="file-icon">📕</div>
              <div className="file-info">
                <div className="file-name">{file.name}</div>
                <div className="file-size">{formatSize(file.size)}</div>
              </div>
              <button
                className="file-remove"
                onClick={() => { setFile(null); setUploadStatus(null); setUploadMsg(""); }}
                title="Remove"
              >✕</button>
            </div>
          )}

          {/* Upload button */}
          <button
            className="upload-btn"
            onClick={handleUpload}
            disabled={!file || uploadStatus === "processing" || uploadStatus === "ready"}
          >
            {uploadStatus === "processing" ? (
              <><div className="spinner" /> Indexing…</>
            ) : uploadStatus === "ready" ? (
              <>✓ Indexed</>
            ) : (
              <>⬆ Upload Document</>
            )}
          </button>

          {/* Status pill */}
          {uploadStatus && (
            <div className={`status-pill ${uploadStatus}`}>
              {uploadStatus === "processing" && <div className="spinner" />}
              {uploadStatus === "ready" && <div className="pulse-dot" />}
              {uploadStatus === "error" && <span>✕</span>}
              <span>{uploadMsg}</span>
            </div>
          )}

          <div className="sidebar-spacer" />
          <div className="sidebar-hint">
            Powered by Mistral AI + ChromaDB.<br />
            Answers are grounded in your document only.
          </div>
        </aside>

        {/* ── MAIN ── */}
        <main className="main">
          <div className="chat-header">
            <div className="chat-title">
              💬 Chat
              {uploadStatus === "ready" && file && (
                <span className="doc-badge">{file.name}</span>
              )}
            </div>
            {messages.length > 0 && (
              <button className="clear-btn" onClick={() => setMessages([])}>
                Clear chat
              </button>
            )}
          </div>

          {/* Messages / Empty state */}
          {messages.length === 0 && !thinking ? (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <div className="empty-title">
                {canChat ? "Ask anything about your document" : "Upload a PDF to get started"}
              </div>
              <div className="empty-sub">
                {canChat
                  ? "Your document is indexed. Ask questions, request summaries, or explore specific topics."
                  : "Drop a PDF in the sidebar, click Index Document, and start querying it with natural language."}
              </div>
              {canChat && (
                <div className="suggestions">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} className="suggestion-chip" onClick={() => sendMessage(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="messages">
              {messages.map((m, i) => (
                <div key={i} className={`msg-row ${m.role}`}>
                  <div className={`avatar ${m.role}`}>
                    {m.role === "user" ? "U" : "AI"}
                  </div>
                  <div className="bubble-wrap">
                    <div className={`bubble ${m.role}`}>{m.content}</div>
                    <div className="msg-time">{formatTime(m.time)}</div>
                  </div>
                </div>
              ))}
              {thinking && (
                <div className="msg-row assistant">
                  <div className="avatar assistant">AI</div>
                  <div className="bubble-wrap">
                    <div className="bubble assistant">
                      <div className="typing-dots">
                        <span /><span /><span />
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}

          {/* Input */}
          <div className="input-area">
            <div className="input-row">
              <textarea
                ref={textareaRef}
                className="chat-input"
                placeholder={canChat ? "Ask a question about your document…" : "Index a PDF first to start chatting"}
                value={input}
                onChange={autoResize}
                onKeyDown={handleKeyDown}
                disabled={!canChat || thinking}
                rows={1}
              />
              <button className="send-btn" onClick={() => sendMessage()} disabled={!canSend}>
                ↑
              </button>
            </div>
            <div className="input-hint">Enter to send · Shift+Enter for new line</div>
          </div>
        </main>
      </div>
    </>
  );
}
