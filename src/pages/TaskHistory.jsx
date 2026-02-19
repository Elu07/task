import React, { useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useSupabase } from "../hooks/useFirestore";

const TaskHistory = () => {
  const { user, role, domain } = useAuth();

    // State for active filter
    const [activeCard, setActiveCard] = useState("All");

  // Decide which table to query and query condition
  const tableName = role === "worker" ? "workertask" : "tasks";
  const queryDomain = user?.user_metadata?.domain || domain || null;

  // For admin and worker we fetch only rows matching their domain from Supabase.
  // Superadmin fetches all tasks from `task`.
  const { data: fetchedTasks = [], loading, error } = useSupabase(
    tableName,
    role === "superadmin" ? null : queryDomain ? { field: "domain", value: queryDomain } : null
  );

  // Map supabase fields to UI fields for table
  const mappedTasks = useMemo(() => {
    return fetchedTasks.map((t) => {
      // Normalize status: Completed stays, everything else becomes In Progress
      let status = t.status;
      if (!status || status === '' || status === null) {
        status = 'In Progress';
      } else if (status !== 'Completed') {
        status = 'In Progress';
      }
      return {
        ...t,
        // Map id to taskID for UI
        taskID: t.taskID || t.id,
        // Map expert_name to assignedTo for UI
        assignedTo: t.assignedTo || t.expert_name,
        status,
      };
    });
  }, [fetchedTasks]);

  // Additional client-side filtering for worker assigned tasks if needed
  const filteredTasks = useMemo(() => {
    let tasks = mappedTasks;
    if (role === "worker") {
      const workerName = user?.user_metadata?.name || user?.user_metadata?.full_name || user?.email;
      if (!workerName) return [];
      tasks = tasks.filter(
        (t) => !t.assignedTo || t.assignedTo === workerName || (t.worker === workerName)
      );
    }
    // Card filter
    if (activeCard === "Completed") {
      return tasks.filter((t) => t.status === "Completed");
    } else if (activeCard === "In Progress") {
      return tasks.filter((t) => t.status === "In Progress");
    } else if (activeCard === "High Priority") {
      return tasks.filter((t) => t.priority === "High");
    } else if (activeCard === "Unique Domains") {
      // Show all tasks, but could filter by unique domain if needed
      return tasks;
    }
    return tasks;
  }, [mappedTasks, role, user, activeCard]);

  // Priority badge component (single, correct version)
  const PriorityBadge = ({ priority }) => {
    const baseStyles = "px-3 py-1 rounded-full text-white text-sm font-semibold whitespace-nowrap";
    const priorityStyles = {
      High: `${baseStyles} bg-red-500`,
      Medium: `${baseStyles} bg-orange-500`,
      Low: `${baseStyles} bg-green-500`,
    };
    return <span className={priorityStyles[priority] || baseStyles}>{priority}</span>;
  };

  // Status badge component (single, correct version)
  const StatusBadge = ({ status }) => {
    const baseStyles = "px-3 py-1 rounded-full text-white text-sm font-semibold whitespace-nowrap";
    const statusStyles = {
      Completed: `${baseStyles} bg-green-500`,
      Pending: `${baseStyles} bg-yellow-500`,
      "In Progress": `${baseStyles} bg-blue-500`,
    };
    // Force single line with non-breaking space
    return <span className={statusStyles[status] || baseStyles}>{status.replace(/ /g, '\u00A0')}</span>;
  };
  // ...existing code...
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

                  {/* Task Statistics as Button Cards */}
                  <div className="grid grid-cols-4 gap-4">
                    {[
                      {
                        title: "Completed",
                        value: mappedTasks.filter((t) => t.status === "Completed").length,
                        color: "border-green-500",
                        ring: "ring-green-200",
                      },
                      {
                        title: "In Progress",
                        value: mappedTasks.filter((t) => t.status === "In Progress").length,
                        color: "border-yellow-500",
                        ring: "ring-yellow-200",
                      },
                      {
                        title: "High Priority",
                        value: mappedTasks.filter((t) => t.priority === "High" && t.status === "In Progress").length,
                        color: "border-red-500",
                        ring: "ring-red-200",
                      },
                      {
                        title: "Unique Domains",
                        value: new Set(mappedTasks.map((t) => t.domain)).size,
                        color: "border-blue-500",
                        ring: "ring-blue-200",
                      },
                    ].map((stat, index) => (
                      <button
                        key={index}
                        className={`bg-white rounded-lg shadow-md p-6 border-l-8 focus:outline-none transition-all duration-200 w-full text-left border ${stat.color} ${activeCard === stat.title ? stat.ring + ' ring-4 scale-105' : ''}`}
                        onClick={() => setActiveCard(stat.title)}
                      >
                        <p className="text-gray-600 text-sm font-semibold uppercase">
                          {stat.title}
                        </p>
                        <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                      </button>
                    ))}
                  </div>
                  {/* Show All button */}
                  <div className="flex justify-end mt-2">
                    <button
                      className={`px-4 py-2 rounded bg-gray-200 text-gray-700 font-semibold mr-2 ${activeCard === 'All' ? 'ring-2 ring-green-400' : ''}`}
                      onClick={() => setActiveCard('All')}
                    >
                      Show All
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-100 border-b border-gray-200">
                          <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">
                            Task ID
                          </th>
                          <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">
                            Task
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
                          filteredTasks.map((tasks) => (
                            <tr
                              key={tasks.taskID}
                              className="border-b border-gray-200 hover:bg-gray-50 transition"
                            >
                              <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                {tasks.taskID}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-700">
                                <div>
                                  <p className="font-semibold text-gray-900">
                                    {tasks.task}
                                  </p>
                                  <p className="text-xs text-gray-500 mt-1">
                                    {tasks.description}
                                  </p>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-700">
                                <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 font-semibold text-xs">
                                  {tasks.domain}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-700">
                                {tasks.assignedTo}
                              </td>
                              <td className="px-6 py-4 text-sm">
                                <PriorityBadge priority={tasks.priority} />
                              </td>
                              <td className="px-6 py-4 text-sm">
                                <StatusBadge status={tasks.status} />
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-700">
                                {tasks.completedDate}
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
                </main> );};
export default TaskHistory;
