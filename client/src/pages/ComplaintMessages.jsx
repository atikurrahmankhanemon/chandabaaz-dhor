import React, { useEffect, useState, useCallback } from "react";
import API from "../services/api";
import { useParams } from "react-router-dom";

function ComplaintMessages() {
  const { id } = useParams();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const fetchMessages = useCallback(async () => {
    try {
      const res = await API.get(`/complaints/${id}/messages`);
      setMessages(res.data.messages);
    } catch (error) {
      setError(error.response?.data?.message || "Failed to load messages");
    }
  }, [id]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const sendMessage = async () => {
    if (!text.trim()) return;

    try {
      await API.post(`/complaints/${id}/messages`, { text });
      setText("");
      fetchMessages();
    } catch (error) {
      setError(error.response?.data?.message || "Failed to send message");
    }
  };

  return (
    <div className="form-card">
      <h2>Complaint Messages</h2>

      {error && <div className="error-message">{error}</div>}

      {messages.length === 0 ? (
        <div className="info-box">
          <p>No messages yet.</p>
        </div>
      ) : (
        messages.map((msg, index) => (
          <div className="complaint-card" key={index}>
            <p><strong>{msg.senderRole}</strong></p>
            <p>{msg.text}</p>
            <p>{new Date(msg.createdAt).toLocaleString()}</p>
          </div>
        ))
      )}

      <textarea
        placeholder="Type your message"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <button className="primary-btn" onClick={sendMessage}>
        Send Message
      </button>
    </div>
  );
}

export default ComplaintMessages;