import React, { useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { useSupabase } from "../hooks/useFirestore";

const TaskHistory = () => {
  const { user, role, domain } = useAuth();

  // Decide which table to query and query condition
  const tableName = role === "worker" ? "workertask" : "task";
  const queryDomain = user?.user_metadata?.domain || domain || null;

  // For admin and worker we fetch only rows matching their domain from Supabase.
  // Superadmin fetches all tasks from `task`.
  const { data: fetchedTasks = [], loading, error } = useSupabase(
    tableName,
    role === "superadmin" ? null : queryDomain ? { field: "domain", value: queryDomain } : null
  );

  // Additional client-side filtering for worker assigned tasks if needed
  const filteredTasks = useMemo(() => {
    if (role === "superadmin") return fetchedTasks;
    if (role === "admin") return fetchedTasks;
    if (role === "worker") {
      // Prefer showing domain tasks for the worker; if the workertask rows include `assignedTo`, narrow by that too
      const workerName = user?.user_metadata?.name || user?.user_metadata?.full_name || user?.email;
      if (!workerName) return [];
      return fetchedTasks.filter(
        (t) => !t.assignedTo || t.assignedTo === workerName || (t.worker === workerName)
      );
    }
    return [];
  }, [fetchedTasks, role, user]);

  // Priority badge component
  const PriorityBadge = ({ priority }) => {
    const baseStyles = "px-3 py-1 rounded-full text-white text-sm font-semibold";
    const priorityStyles = {
      High: `${baseStyles} bg-red-500`,
      Medium: `${baseStyles} bg-orange-500`,
      Low: `${baseStyles} bg-green-500`,
    };
    return <span className={priorityStyles[priority] || baseStyles}>{priority}</span>;
  };

  // Status badge component
  const StatusBadge = ({ status }) => {
    const baseStyles = "px-3 py-1 rounded-full text-white text-sm font-semibold";
    const statusStyles = {
      Completed: `${baseStyles} bg-green-500`,
      Pending: `${baseStyles} bg-yellow-500`,
      "In Progress": `${baseStyles} bg-blue-500`,
    };
    return <span className={statusStyles[status] || baseStyles}>{status}</span>;
  };

  return (
    <main className="flex-1 p-6 flex flex-col gap-6 bg-gradient-to-br from-green-50 to-gray-50 overflow-y-auto">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Task History</h1>
          <p className="text-gray-600 mt-1">
            {role === "superadmin"
              ? "All completed tasks across all domains"
              : role === "admin"
              ? `Tasks from ${user?.domain || domain} domain`
              : "Your assigned tasks"}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">Total Tasks</p>
          <p className="text-3xl font-bold text-green-600">{filteredTasks.length}</p>
        </div>
      </div>

      {/* Task Statistics */}
      <div className="grid grid-cols-4 gap-4">
        {[
          {
            title: "Completed",
            value: filteredTasks.filter((t) => t.status === "Completed").length,
            color: "bg-green-500",
          },
          {
            title: "Pending",
            value: filteredTasks.filter((t) => t.status === "Pending").length,
            color: "bg-yellow-500",
          },
          {
            title: "High Priority",
            value: filteredTasks.filter((t) => t.priority === "High").length,
            color: "bg-red-500",
          },
          {
            title: "Unique Domains",
            value: new Set(filteredTasks.map((t) => t.domain)).size,
            color: "bg-blue-500",
          },
        ].map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow-md p-6 border-l-4"
            style={{
              borderLeftColor: stat.color.replace("bg-", "").split("-")[0],
            }}
          >
            <p className="text-gray-600 text-sm font-semibold uppercase">
              {stat.title}
            </p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Tasks Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-100 border-b border-gray-200">
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">
                  Task ID
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">
                  Title
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">
                  Domain
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">
                  Assigned To
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">
                  Priority
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">
                  Completed Date
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.length > 0 ? (
                filteredTasks.map((task) => (
                  <tr
                    key={task.taskId}
                    className="border-b border-gray-200 hover:bg-gray-50 transition"
                  >
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {task.taskId}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {task.title}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {task.description}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 font-semibold text-xs">
                        {task.domain}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {task.assignedTo}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <PriorityBadge priority={task.priority} />
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <StatusBadge status={task.status} />
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {task.completedDate}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-8 text-center text-gray-500"
                  >
                    <p className="text-lg font-semibold">No tasks found</p>
                    <p className="text-sm mt-1">
                      There are no task records for your role.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Task Details Summary */}
      {filteredTasks.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">
            Domain Breakdown
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {Array.from(new Set(filteredTasks.map((t) => t.domain))).map(
              (domain) => (
                <div
                  key={domain}
                  className="bg-gradient-to-br from-green-50 to-blue-50 border border-green-200 rounded-lg p-4 text-center"
                >
                  <p className="text-sm font-semibold text-gray-600">
                    {domain}
                  </p>
                  <p className="text-2xl font-bold text-green-600 mt-2">
                    {filteredTasks.filter((t) => t.domain === domain).length}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {filteredTasks.filter((t) => t.domain === domain)
                      .filter((t) => t.status === "Completed").length > 0 &&
                      `${filteredTasks
                        .filter((t) => t.domain === domain)
                        .filter((t) => t.status === "Completed").length} completed`}
                  </p>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </main>
  );
};

export default TaskHistory;
