
import React from "react";
import { useAuth } from "../context/AuthContext";
import superadminData from "../data/superadmin.json";
import adminData from "../data/admin.json";
import workerData from "../data/worker.json";

const Mainbar = () => {
  const { user, role } = useAuth();

  // Super Admin Dashboard
  if (role === "superadmin") {
    const { totalTasks, completedTasks, pendingTasks, admins } =
      superadminData.dashboard;

    return (
      <>
        <main className="flex-1 p-6 flex flex-col gap-6 bg-gradient-to-br from-green-50 to-gray-50 overflow-y-auto">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Super Admin Dashboard
              </h1>
              <p className="text-gray-600 mt-1">
                Manage all domains and admins
              </p>
            </div>
            <img
              src={user?.avatar || "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=100&h=100"}
              alt="Profile"
              className="w-12 h-12 rounded-full border-2 border-green-500 object-cover"
            />
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-4 gap-4">
            {[
              { title: "Total Tasks", value: totalTasks, color: "bg-blue-500" },
              {
                title: "Completed Tasks",
                value: completedTasks,
                color: "bg-green-500",
              },
              {
                title: "Pending Tasks",
                value: pendingTasks,
                color: "bg-yellow-500",
              },
              { title: "Domain Admins", value: admins.length, color: "bg-purple-500" },
            ].map((card, index) => (
              <div
                key={index}
                className="bg-white rounded-lg shadow-md p-6 border-l-4"
                style={{
                  borderLeftColor: card.color.replace("bg-", "").split("-")[0],
                }}
              >
                <p className="text-gray-600 text-sm font-semibold uppercase">
                  {card.title}
                </p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          {/* Domain Admins Section */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Domain Admins Overview
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {admins.map((admin) => (
                <div
                  key={admin.id}
                  className="border border-gray-200 rounded-lg p-5 hover:shadow-lg transition"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <img
                      src={admin.avatar}
                      alt={admin.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div>
                      <h3 className="font-bold text-gray-900">{admin.name}</h3>
                      <p className="text-sm text-green-600 font-semibold">
                        {admin.domain} Admin
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-blue-50 rounded p-3 text-center">
                      <p className="text-xs text-gray-600">Total</p>
                      <p className="text-lg font-bold text-blue-600">
                        {admin.totalTasks}
                      </p>
                    </div>
                    <div className="bg-green-50 rounded p-3 text-center">
                      <p className="text-xs text-gray-600">Completed</p>
                      <p className="text-lg font-bold text-green-600">
                        {admin.completedTasks}
                      </p>
                    </div>
                    <div className="bg-yellow-50 rounded p-3 text-center">
                      <p className="text-xs text-gray-600">Pending</p>
                      <p className="text-lg font-bold text-yellow-600">
                        {admin.pendingTasks}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </>
    );
  }

  // Admin Dashboard
  if (role === "admin") {
    const userEmail = user?.email;
    const dashboard = adminData.dashboards[user?.domain] || Object.values(adminData.dashboards)[0];

    return (
      <>
        <main className="flex-1 p-6 flex flex-col gap-6 bg-gradient-to-br from-green-50 to-gray-50 overflow-y-auto">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Admin Dashboard - {user?.domain || "HR"}
              </h1>
              <p className="text-gray-600 mt-1">Manage your domain tasks</p>
            </div>
            <img
              src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=100&h=100"
              alt="Profile"
              className="w-12 h-12 rounded-full border-2 border-green-500 object-cover"
            />
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-4 gap-4">
            {[
              {
                title: "Total Tasks",
                value: dashboard.totalTasks,
                color: "bg-blue-500",
              },
              {
                title: "Completed",
                value: dashboard.completedTasks,
                color: "bg-green-500",
              },
              {
                title: "Pending",
                value: dashboard.pendingTasks,
                color: "bg-yellow-500",
              },
              {
                title: "High Priority",
                value: dashboard.highPriorityTasks,
                color: "bg-red-500",
              },
            ].map((card, index) => (
              <div
                key={index}
                className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500"
              >
                <p className="text-gray-600 text-sm font-semibold uppercase">
                  {card.title}
                </p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          {/* Workers Section */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Workers in {user?.domain || "HR"}
            </h2>

            <div className="space-y-6">
              {dashboard.workers.map((worker) => (
                <div
                  key={worker.id}
                  className="border border-gray-200 rounded-lg p-5 hover:shadow-lg transition"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={worker.avatar}
                        alt={worker.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div>
                        <h3 className="font-bold text-gray-900">
                          {worker.name}
                        </h3>
                        <p className="text-sm text-gray-600">{worker.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Tasks Assigned</p>
                      <p className="text-2xl font-bold text-green-600">
                        {worker.taskCount}
                      </p>
                    </div>
                  </div>

                  {/* Tasks List */}
                  <div className="mt-4 space-y-2">
                    {worker.tasks.map((task) => (
                      <div
                        key={task.id}
                        className="bg-gray-50 rounded p-3 flex items-center justify-between"
                      >
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">
                            {task.title}
                          </p>
                          <p className="text-xs text-gray-600">
                            Due: {task.deadline}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`px-2 py-1 rounded text-xs font-semibold ${
                              task.status === "completed"
                                ? "bg-green-100 text-green-800"
                                : task.status === "in-progress"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {task.status}
                          </span>
                          <span
                            className={`px-2 py-1 rounded text-xs font-semibold ${
                              task.priority === "high"
                                ? "bg-red-100 text-red-800"
                                : task.priority === "medium"
                                ? "bg-orange-100 text-orange-800"
                                : "bg-green-100 text-green-800"
                            }`}
                          >
                            {task.priority}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </>
    );
  }

  // Worker Dashboard
  if (role === "worker") {
    const userDashboard = workerData.dashboards[user?.email] || {};
    const { totalTasks = 0, completedTasks = 0, pendingTasks = 0, tasks = [] } =
      userDashboard;

    return (
      <>
        <main className="flex-1 p-6 flex flex-col gap-6 bg-gradient-to-br from-green-50 to-gray-50 overflow-y-auto">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                My Tasks Dashboard
              </h1>
              <p className="text-gray-600 mt-1">Track your assigned tasks</p>
            </div>
            <img
              src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=100&h=100"
              alt="Profile"
              className="w-12 h-12 rounded-full border-2 border-green-500 object-cover"
            />
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-3 gap-4">
            {[
              {
                title: "Total Assigned",
                value: totalTasks,
                color: "bg-blue-500",
              },
              {
                title: "Completed",
                value: completedTasks,
                color: "bg-green-500",
              },
              {
                title: "Pending",
                value: pendingTasks,
                color: "bg-yellow-500",
              },
            ].map((card, index) => (
              <div
                key={index}
                className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500"
              >
                <p className="text-gray-600 text-sm font-semibold uppercase">
                  {card.title}
                </p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          {/* Task Progress */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              Task Progress
            </h2>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className="bg-gradient-to-r from-green-400 to-green-600 h-4 rounded-full transition-all"
                style={{
                  width: `${
                    totalTasks > 0
                      ? Math.round((completedTasks / totalTasks) * 100)
                      : 0
                  }%`,
                }}
              ></div>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              {completedTasks} of {totalTasks} tasks completed
            </p>
          </div>

          {/* Tasks List */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              My Tasks
            </h2>

            <div className="space-y-3">
              {tasks.length > 0 ? (
                tasks.map((task) => (
                  <div
                    key={task.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900">
                          {task.title}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Deadline: {task.deadline}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`px-3 py-1 rounded text-xs font-semibold ${
                            task.status === "completed"
                              ? "bg-green-100 text-green-800"
                              : task.status === "in-progress"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {task.status}
                        </span>
                        <span
                          className={`px-3 py-1 rounded text-xs font-semibold ${
                            task.priority === "high"
                              ? "bg-red-100 text-red-800"
                              : task.priority === "medium"
                              ? "bg-orange-100 text-orange-800"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          {task.priority}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-600 py-8">
                  No tasks assigned yet
                </p>
              )}
            </div>
          </div>
        </main>
      </>
    );
  }

  return null;
};

export default Mainbar;
