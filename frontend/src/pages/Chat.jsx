import React, { useState, useRef, useEffect } from "react";
import api from "../api/api";

export default function Chat() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, loading]);

  useEffect(() => {
    setChat([{
      sender: "bot",
      text: "Hi! I'm your AI Nutrition Assistant. Ask me anything about your diet, macros, meal planning, or nutrition goals. 🥗",
      time: now()
    }]);
  }, []);

  function now() {
    return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  const send = async () => {
    if (!message.trim() || loading) return;
    const userMsg = message.trim();
    setChat(prev => [...prev, { sender: "user", text: userMsg, time: now() }]);
    setMessage("");
    setLoading(true);

    try {
      const { data } = await api.post("/chat", { message: userMsg });
      setChat(prev => [...prev, { sender: "bot", text: data.reply, time: now() }]);
    } catch {
      setChat(prev => [...prev, { sender: "bot", text: "⚠️ Something went wrong. Please try again.", time: now() }]);
    }

    setLoading(false);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const suggestions = [
    "What should I eat for breakfast?",
    "How much protein do I need daily?",
    "Give me a low-carb meal plan",
    "What are healthy snack ideas?"
  ];

  const hasOnlyGreeting = chat.length === 1 && chat[0].sender === "bot";

  return (
    <div style={s.page}>
      <div style={s.wrapper}>

        {/* Header */}
        <div style={s.header}>
          <div style={s.avatar}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z" fill="white" opacity="0.9"/>
              <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="1" fill="none" opacity="0.3"/>
            </svg>
          </div>
          <div>
            <div style={s.headerTitle}>Nutrition Assistant</div>
            <div style={s.headerSub}>
              <span style={s.dot} /> Powered by AI
            </div>
          </div>
        </div>

        {/* Messages */}
        <div style={s.chatBox}>
          {chat.map((msg, i) => (
            <div key={i} style={{ ...s.row, justifyContent: msg.sender === "user" ? "flex-end" : "flex-start" }}>
              {msg.sender === "bot" && (
                <div style={s.botAvatar}>
                  <span style={{ fontSize: 14 }}>🤖</span>
                </div>
              )}
              <div style={{ maxWidth: "72%" }}>
                <div style={msg.sender === "user" ? s.userBubble : s.botBubble}>
                  {msg.text}
                </div>
                <div style={{ ...s.timeStamp, textAlign: msg.sender === "user" ? "right" : "left" }}>
                  {msg.time}
                </div>
              </div>
              {msg.sender === "user" && (
                <div style={s.userAvatar}>
                  <span style={{ fontSize: 13 }}>👤</span>
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div style={{ ...s.row, justifyContent: "flex-start" }}>
              <div style={s.botAvatar}>
                <span style={{ fontSize: 14 }}>🤖</span>
              </div>
              <div style={s.botBubble}>
                <span style={s.dot} />
                <span style={{ ...s.dot, animationDelay: "0.2s" }} />
                <span style={{ ...s.dot, animationDelay: "0.4s" }} />
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Suggestions */}
        {hasOnlyGreeting && (
          <div style={s.suggestionsWrap}>
            <div style={s.suggestLabel}>Try asking:</div>
            <div style={s.suggestions}>
              {suggestions.map((s_, i) => (
                <button key={i} style={s.suggestionBtn} onClick={() => {
                  setMessage(s_);
                  inputRef.current?.focus();
                }}>
                  {s_}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div style={s.inputRow}>
          <input
            ref={inputRef}
            style={s.input}
            placeholder="Ask about nutrition, meals, macros..."
            value={message}
            onChange={e => setMessage(e.target.value)}
            onKeyDown={e => e.key === "Enter" && send()}
            disabled={loading}
          />
          <button
            style={{ ...s.sendBtn, opacity: (!message.trim() || loading) ? 0.5 : 1 }}
            onClick={send}
            disabled={loading || !message.trim()}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" fill="white"/>
            </svg>
          </button>
        </div>
      </div>

      <style>{`
        @keyframes blink {
          0%, 80%, 100% { opacity: 0.2; transform: scale(0.8); }
          40% { opacity: 1; transform: scale(1); }
        }
        .dot-pulse { animation: blink 1.2s infinite; }
      `}</style>
    </div>
  );
}

const s = {
  page: {
  minHeight: "100vh",
  background: "linear-gradient(135deg, #e3f2fd, #fce4ec)", // changed
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "20px",
  fontFamily: "'Segoe UI', system-ui, sans-serif"
},
  wrapper: {
  width: "100%",
  maxWidth: 720,
  display: "flex",
  flexDirection: "column",
  height: "88vh",
  maxHeight: 780,
  borderRadius: 14, // match reports
  overflow: "hidden",
  background: "#ffffff",
  boxShadow: "0 4px 20px rgba(0,0,0,0.07)" // softer
},
  header: {
  display: "flex",
  alignItems: "center",
  gap: 12,
  padding: "16px 24px",
  background: "linear-gradient(135deg, #1976d2, #1565c0)", // 🔵 blue
  flexShrink: 0
},
  avatar: {
    width: 40,
    height: 40,
    borderRadius: "50%",
    background: "rgba(255,255,255,0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1.5px solid rgba(255,255,255,0.25)"
  },
  headerTitle: {
  color: "#ffffff",
  fontWeight: 700,
  fontSize: 16
},
  headerSub: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
    display: "flex",
    alignItems: "center",
    gap: 6,
    marginTop: 1
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: "50%",
    background: "#4ade80",
    display: "inline-block",
    animation: "blink 1.2s infinite",
    className: "dot-pulse"
  },
  chatBox: {
  flex: 1,
  overflowY: "auto",
  padding: "20px 20px 8px",
  display: "flex",
  flexDirection: "column",
  gap: 4,
  background: "#f5f7fb" // light like reports
},
  row: {
    display: "flex",
    alignItems: "flex-end",
    gap: 8,
    marginBottom: 12
  },
  botAvatar: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    background: "#e8f5e9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    border: "1.5px solid #c8e6c9"
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    background: "#e3f2fd",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    border: "1.5px solid #bbdefb"
  },
  botBubble: {
  background: "#ffffff",
  color: "#263238",
  padding: "12px 16px",
  borderRadius: "14px",
  fontSize: 14.5,
  lineHeight: 1.6,
  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  border: "1px solid #e0e0e0",
},
 userBubble: {
  background: "linear-gradient(135deg, #1976d2, #1565c0)",
  color: "#ffffff",
  padding: "12px 16px",
  borderRadius: "14px",
  fontSize: 14.5,
  lineHeight: 1.6,
  boxShadow: "0 2px 8px rgba(25,118,210,0.3)"
},
  timeStamp: {
    fontSize: 11,
    color: "#94a3b8",
    marginTop: 4,
    paddingLeft: 4,
    paddingRight: 4
  },
  suggestionsWrap: {
    padding: "0 20px 12px",
    background: "#f8fafc",
    flexShrink: 0
  },
  suggestLabel: {
    fontSize: 11,
    fontWeight: 600,
    color: "#94a3b8",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    marginBottom: 8
  },
  suggestions: {
    display: "flex",
    flexWrap: "wrap",
    gap: 6
  },
  suggestionBtn: {
  padding: "6px 14px",
  borderRadius: 20,
  border: "1.5px solid #bbdefb",
  background: "#e3f2fd",
  color: "#1565c0",
  fontSize: 12.5,
  fontWeight: 500,
  cursor: "pointer"
},
  inputRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "14px 20px",
    background: "#ffffff",
    borderTop: "1px solid #e2e8f0",
    flexShrink: 0
  },
  input: {
  flex: 1,
  padding: "12px 18px",
  borderRadius: 8,
  border: "1.5px solid #cfd8dc",
  fontSize: 14.5,
  outline: "none",
  background: "#ffffff",
  color: "#263238"
},
 sendBtn: {
  width: 46,
  height: 46,
  borderRadius: "50%",
  background: "linear-gradient(135deg, #1976d2, #1565c0)",
  border: "none",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
  boxShadow: "0 4px 12px rgba(25,118,210,0.3)"
}
};
