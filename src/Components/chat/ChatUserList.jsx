import React from "react";

const ChatUserList = ({ users, selectedUser, onSelectUser, currentUserRole }) => {
  if (!users || users.length === 0) {
    return (
      <div className="w-1/4 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <h2 className="text-lg font-bold text-gray-900">💬 Chats</h2>
          <p className="text-xs text-gray-600 mt-1">Based on {currentUserRole} role</p>
        </div>
        <div className="flex-1 flex items-center justify-center text-center">
          <div>
            <p className="text-gray-500 font-medium">No available contacts</p>
            <p className="text-gray-400 text-sm mt-2">
              Based on {currentUserRole} permissions
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col shadow-sm">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <h2 className="text-lg font-bold text-gray-900">💬 Chats</h2>
        <p className="text-xs text-gray-600 mt-1">{users.length} available contact(s)</p>
      </div>

      {/* User List */}
      <div className="flex-1 overflow-y-auto">
        {users.map((user) => (
          <div
            key={user.id}
            onClick={() => onSelectUser(user)}
            className={`p-3 mx-2 my-1 rounded-lg cursor-pointer transition-all ${
              selectedUser?.id === user.id
                ? "bg-blue-100 border-l-4 border-l-blue-500"
                : "hover:bg-gray-50 border-l-4 border-l-transparent"
            }`}
          >
            <div className="flex items-center gap-3">
              {/* Avatar */}
              <img
                src={user.avatar}
                alt={user.name}
                className="w-12 h-12 rounded-full flex-shrink-0"
              />

              {/* User Info */}
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-gray-900 truncate">
                  {user.name}
                </div>
                <div className="text-xs text-gray-600 capitalize truncate">
                  {user.role}
                  {user.domain && ` • ${user.domain}`}
                </div>
              </div>

              {/* Status Indicator */}
              <div className="flex-shrink-0">
                <div
                  className={`w-3 h-3 rounded-full ${
                    user.status === "online" ? "bg-green-500" : "bg-gray-400"
                  }`}
                  title={user.status}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChatUserList;