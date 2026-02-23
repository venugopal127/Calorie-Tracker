import React, { useState, useRef, useEffect } from "react";
import api from "../api/api";

export default function Chat() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Auto-scroll to bottom when new messages appear
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, loading]);

  // Set a default message when the chat is first opened
  useEffect(() => {
    setChat([{ sender: "bot", text: "Hi, how may I help you?" }]);
  }, []);

  const send = async () => {
    if (!message.trim()) return;

    setChat(prev => [...prev, { sender: "user", text: message }]);
    setLoading(true);

    try {
      const { data } = await api.post("/chat", { message });
      let formattedReply = data.reply.replace(/(option\s*\d*)/gi, "\n$1");
      setChat(prev => [...prev, { sender: "bot", text: data.reply }]);
    } catch {
      setChat(prev => [...prev, { sender: "bot", text: "⚠️ Something went wrong." }]);
    }

    setMessage("");
    setLoading(false);
  };

  return (
    <div style={outerContainer}>
      <div style={containerStyle}>
        <h2 style={headerStyle}>AI Nutrition Assistant</h2>

        <div style={chatBoxStyle}>
          {chat.map((msg, i) => (
            <div
              key={i}
              style={{
                ...messageRowStyle,
                justifyContent: msg.sender === "user" ? "flex-end" : "flex-start"
              }}
            >
              <div
                style={{
                  ...messageBubbleStyle,
                  backgroundColor: msg.sender === "user" ? "#4caf50" : "#f1f1f1",
                  color: msg.sender === "user" ? "#fff" : "#000"
                }}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ ...messageRowStyle, justifyContent: "flex-start" }}>
              <div
                style={{
                  ...messageBubbleStyle,
                  backgroundColor: "#f1f1f1",
                  color: "#555",
                  fontStyle: "italic"
                }}
              >
                ⏳ Thinking...
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        <div style={inputContainerStyle}>
          <input
            style={inputStyle}
            placeholder="Type your message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            disabled={loading}
          />
          <button
            style={buttonStyle}
            onClick={send}
            disabled={loading || !message.trim()}
          >
            {loading ? "..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ===== Styles ===== */
const outerContainer = {
  minHeight: "100vh",
  width: "100%",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  background: "linear-gradient(135deg, #e3f2fd, #fce4ec)"
};

const containerStyle = {
  maxWidth: 800,
  width: "95%",
  margin: "40px auto",
  display: "flex",
  flexDirection: "column",
  fontFamily: "Arial, sans-serif"
};

const headerStyle = {
  textAlign: "center",
  marginBottom: 20,
  color: "#1976d2"
};

const chatBoxStyle = {
  border: "1px solid #ddd",
  borderRadius: 12,
  padding: 16,
  height: 500,
  width: "100%",
  overflowY: "auto",
  display: "flex",
  flexDirection: "column",
  gap: 8,
  backgroundColor: "#fafafa",
  boxShadow: "0 4px 12px rgba(0,0,0,0.05)"
};

const messageRowStyle = {
  display: "flex",
  width: "100%"
};

const messageBubbleStyle = {
  maxWidth: "70%",
  padding: "10px 16px",
  borderRadius: 20,
  boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
  wordBreak: "break-word"
};

const inputContainerStyle = {
  display: "flex",
  marginTop: 12,
  gap: 8
};

const inputStyle = {
  flex: 1,
  padding: "10px 16px",
  borderRadius: 20,
  border: "1px solid #ccc",
  outline: "none",
  fontSize: 16
};

const buttonStyle = {
  padding: "10px 20px",
  borderRadius: 20,
  border: "none",
  backgroundColor: "#1976d2",
  color: "#fff",
  fontWeight: "bold",
  cursor: "pointer",
  fontSize: 16
};