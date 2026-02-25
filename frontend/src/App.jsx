import { useEffect, useState } from "react";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import "./App.css";

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  let sessionId = localStorage.getItem("sessionId");
  if (!sessionId) {
    sessionId = uuidv4();
    localStorage.setItem("sessionId", sessionId);
  }

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    const res = await axios.get(
      `http://localhost:5000/api/conversations/${sessionId}`
    );
    setMessages(res.data);
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    setLoading(true);

    await axios.post("http://localhost:5000/api/chat", {
      sessionId,
      message: input
    });

    setInput("");
    await fetchMessages();
    setLoading(false);
  };

  const newChat = () => {
    const newId = uuidv4();
    localStorage.setItem("sessionId", newId);
    window.location.reload();
  };

  return (
    <div className="container">
      <div className="chatBox">
        <h2 className="title">AI Support Assistant</h2>

        <button className="newChatBtn" onClick={newChat}>
          New Chat
        </button>

        <div className="messages">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`message ${
                msg.role === "user" ? "user" : "assistant"
              }`}
            >
              <div>{msg.content}</div>
              <div className="timestamp">{msg.created_at}</div>
            </div>
          ))}
          {loading && <div className="loading">Typing...</div>}
        </div>

        <div className="inputContainer">
          <input
            className="input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
          />
          <button className="sendBtn" onClick={sendMessage}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;