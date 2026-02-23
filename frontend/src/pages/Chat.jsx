import React, { useState, useRef, useEffect } from "react";
import api from "../api/api";

import { pageContainer, card } from "../styles/layout";
import { input, primaryButton } from "../styles/forms";
import { title, messageBubble } from "../styles/components";

export default function Chat() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, loading]);

  useEffect(() => {
    setChat([{ sender: "bot", text: "Hi, how may I help you?" }]);
  }, []);

  const send = async () => {
    if (!message.trim()) return;

    setChat(prev => [...prev, { sender: "user", text: message }]);
    setLoading(true);

    try {
      const { data } = await api.post("/chat", { message });

      setChat(prev => [
        ...prev,
        { sender: "bot", text: data.reply }
      ]);

    } catch {
      setChat(prev => [
        ...prev,
        { sender: "bot", text: "⚠️ Something went wrong." }
      ]);
    }

    setMessage("");
    setLoading(false);
  };

  return (
    <div style={pageContainer}>
      <div style={{ ...card, width: "800px", display: "flex", flexDirection: "column" }}>
        <h2 style={title}>AI Nutrition Assistant</h2>

        {/* Chat Box */}
        <div
          style={{
            border: "1px solid #ddd",
            borderRadius: 12,
            padding: 16,
            height: 500,
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 8,
            backgroundColor: "#fafafa"
          }}
        >
          {chat.map((msg, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent:
                  msg.sender === "user" ? "flex-end" : "flex-start"
              }}
            >
              <div
                style={{
                  ...messageBubble,
                  backgroundColor:
                    msg.sender === "user" ? "#4caf50" : "#f1f1f1",
                  color: msg.sender === "user" ? "#fff" : "#000"
                }}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ display: "flex", justifyContent: "flex-start" }}>
              <div
                style={{
                  ...messageBubble,
                  backgroundColor: "#f1f1f1",
                  fontStyle: "italic"
                }}
              >
                ⏳ Thinking...
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input Area */}
        <div style={{ display: "flex", marginTop: 12, gap: 8 }}>
          <input
            style={{ ...input, flex: 1, borderRadius: 20 }}
            placeholder="Type your message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            disabled={loading}
          />

          <button
            style={{ ...primaryButton, borderRadius: 20, padding: "10px 20px" }}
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