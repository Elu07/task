import React, { useEffect, useRef } from "react";

const ChatWindow = ({ messages, currentUser, selectedUser }) => {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!messages || messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-gray-500">No messages yet</p>
          <p className="text-gray-400 text-sm">Start the conversation!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-4">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`flex ${
            msg.senderId === currentUser?.id ? "justify-end" : "justify-start"
          }`}
        >
          <div
            className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
              msg.senderId === currentUser?.id
                ? "bg-blue-500 text-white rounded-bl-lg"
                : "bg-white text-gray-900 border border-gray-300 rounded-br-lg shadow-sm"
            }`}
          >
            <p className="text-sm break-words">{msg.content}</p>
            <p
              className={`text-xs mt-1 ${
                msg.senderId === currentUser?.id
                  ? "text-blue-100"
                  : "text-gray-500"
              }`}
            >
              {formatTime(msg.timestamp)}
            </p>
          </div>
        </div>
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default ChatWindow;