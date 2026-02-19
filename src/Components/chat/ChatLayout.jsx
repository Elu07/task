import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useChat } from "../../hooks/useChat";
import ChatUserList from "./ChatUserList";
import ChatWindow from "./ChatWindow";
import MessageInput from "./MessageInput";

const ChatLayout = () => {
  const { user, role, domain } = useAuth();
  const [selectedUser, setSelectedUser] = useState(null);
  const { allowedUsers, getConversation, sendMessage } = useChat(user, role, domain);

  const handleSendMessage = (messageText) => {
    if (!selectedUser || !messageText.trim()) return;
    sendMessage(selectedUser.id, messageText);
  };

  const conversation = selectedUser ? getConversation(selectedUser.id) : null;
  const messages = conversation?.messages || [];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Left: User List */}
      <ChatUserList
        users={allowedUsers}
        selectedUser={selectedUser}
        onSelectUser={setSelectedUser}
        currentUserRole={role}
      />
      
      {/* Right: Chat Window */}
      <div className="flex-1 flex flex-col">
        {selectedUser ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-200 bg-white shadow-sm">
              <div className="flex items-center gap-3">
                <img
                  src={selectedUser.avatar}
                  alt={selectedUser.name}
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {selectedUser.name}
                  </h2>
                  <p className="text-sm text-gray-500 capitalize">
                    {selectedUser.role}
                    {selectedUser.domain && ` • ${selectedUser.domain}`}
                  </p>
                </div>
                <div className={`ml-auto w-3 h-3 rounded-full ${
                  selectedUser.status === "online" ? "bg-green-500" : "bg-gray-400"
                }`}></div>
              </div>
            </div>

            {/* Messages */}
            <ChatWindow messages={messages} currentUser={user} selectedUser={selectedUser} />

            {/* Input */}
            <MessageInput
              onSendMessage={handleSendMessage}
              disabled={!selectedUser}
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <svg
                className="w-16 h-16 mx-auto mb-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
              <p className="text-gray-500 font-medium">Select a contact to start chatting</p>
              <p className="text-gray-400 text-sm mt-2">
                You can only chat with allowed users based on your role
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatLayout;