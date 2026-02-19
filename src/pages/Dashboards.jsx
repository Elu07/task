import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSupabase } from "../hooks/useFirestore";
import SupabaseDataTable from "../Components/SupabaseDataTable";

const Dashboards = () => {
  const { user, role, domain } = useAuth();

  // Choose table based on role: workers read `workertask`, admins/superadmin read `tasks`
  const COLLECTION_NAME = role === "worker" ? "workertask" : "tasks";
  const ADMIN_TABLE = "admin";

  // Build query condition based on user role
  // - Superadmin sees all tasks
  // - Workers see only tasks assigned to their email
  // - Admin see tasks by domain
  const getQueryCondition = () => {
    if (role === "superadmin") {
      return null;
    }
    // Workers: fetch tasks assigned to their specific email
    if (role === "worker" && user?.email) {
      return { field: "email", value: user.email };
    }
    // Admin: fetch all tasks, filter by domain client-side
    if (role === "admin") {
      return null;
    }
    return null;
  };

  const queryCondition = getQueryCondition();

  // Fetch admin table for superadmin cards
  const { data: adminRows = [], loading: adminLoading, error: adminError } = useSupabase(ADMIN_TABLE);
  // Fetch data from the specified collection
  const { data: rawData = [], loading, error } = useSupabase(COLLECTION_NAME, queryCondition);

  // Filter data for admin by domain after fetch
  const filteredData = React.useMemo(() => {
    if (role === "superadmin") return rawData;
    if (role === "worker") {
      // Worker tasks are already filtered by email from query
      return rawData;
    }
    if (role === "admin" && domain) {
      return rawData.filter((row) => row.domain === domain );
    }
    return [];
  }, [rawData, role, domain]);

  // Domain filter for superadmin card click
  const [selectedDomain, setSelectedDomain] = React.useState(null);
  const navigate = useNavigate();

  // Show a message if admin has no domain or no tasks
  const showNoDomain = role === "admin" && !domain;
  const showNoTasks = filteredData.length === 0 && !loading && !error && !showNoDomain;

  // Get column names from the first item (or use predefined columns)
  const getColumns = () => {
    if (filteredData && filteredData.length > 0) {
      return Object.keys(filteredData[0]).filter(
        (key) => key !== "id" && key !== "expert_email" && key !== "expert_id" && key !== "timestamp" && key !== "source"
      );
    }
    // Default columns if no data
    return ["task", "domain", "priority","status","expert_name"];
  };

  // Superadmin: show dashboard header, stats, and admin domain cards, then show domain tasks if selected
  if (role === "superadmin") {
    // Stats from Supabase (real-time)
    const totalTasks = rawData.length;

    const completedTasks = rawData.filter(
      t => (t.status || "").toLowerCase().trim() === "completed"
    ).length;

    const inProgressTasks = rawData.filter(
      t => (t.status || "").toLowerCase().trim() === "in progress"
    ).length;

    const domainAdmins = adminRows.length;

    // --- Superadmin: Domain view with worker cards and filter ---
    const [selectedWorker, setSelectedWorker] = React.useState(null);
    // Fetch workers for the selected domain from Supabase
    const { data: workerRows = [], loading: workerLoading, error: workerError } = useSupabase("worker", selectedDomain ? { field: "domain", value: selectedDomain } : null);
    // Fetch worker tasks if a worker is selected
    const { data: workerTasks = [], loading: workerTaskLoading, error: workerTaskError } = useSupabase(
      "workertask",
      selectedWorker ? { field: "email", value: selectedWorker.email } : null
    );
    if (selectedDomain) {
      let domainTasks = rawData.filter(row => row.domain === selectedDomain || row.department === selectedDomain);
      // If a worker is selected, show only their tasks from workertask table
      if (selectedWorker) {
        domainTasks = workerTasks;
      }
      return (
        <main className="flex-1 p-6 flex flex-col gap-6 bg-gradient-to-br from-green-50 to-gray-50 overflow-y-auto">
          <button className="mb-4 px-4 py-2 bg-green-600 text-white rounded" onClick={() => { setSelectedDomain(null); setSelectedWorker(null); }}>
            ← Back to Admin Domains
          </button>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Tasks for Domain: {selectedDomain}</h1>
          {/* Worker Cards Section */}
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Workers in {selectedDomain}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {workerLoading ? (
                <div className="col-span-3 text-center text-gray-500">Loading workers...</div>
              ) : workerError ? (
                <div className="col-span-3 text-center text-red-500">Error loading workers</div>
              ) : workerRows.length === 0 ? (
                <div className="col-span-3 text-center text-gray-500">No workers found for this domain.</div>
              ) : (
                workerRows.map(worker => (
                  <div
                    key={worker.id}
                    className={`border border-gray-200 rounded-lg p-5 hover:shadow-lg transition cursor-pointer ${selectedWorker && selectedWorker.id === worker.id ? 'ring-2 ring-green-500' : ''}`}
                    onClick={() => setSelectedWorker(worker)}
                  >
                    <div className="flex items-center gap-4 mb-2">
                      <img
                        src={worker.avatar || "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100"}
                        alt={worker.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div>
                        <h3 className="font-bold text-gray-900">{worker.name}</h3>
                        <p className="text-sm text-gray-600">{worker.email}</p>
                      </div>
                    </div>
                    <div className="text-sm text-gray-700">Domain: <span className="font-bold text-green-700">{worker.domain}</span></div>
                  </div>
                ))
              )}
            </div>
            {selectedWorker && (
              <button className="mt-4 px-4 py-2 bg-gray-300 text-gray-800 rounded" onClick={() => setSelectedWorker(null)}>
                ← Back to all workers
              </button>
            )}
          </div>
          {/* Tasks Table */}
          <SupabaseDataTable
            data={domainTasks}
            loading={selectedWorker ? workerTaskLoading : loading}
            error={selectedWorker ? workerTaskError : error}
            columns={getColumns()}
          />
        </main>
      );
    }
    // Show superadmin header, stats, and admin domain cards only
    return (
      <main className="flex-1 p-6 flex flex-col gap-6 bg-gradient-to-br from-green-50 to-gray-50 overflow-y-auto">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Super Admin Dashboard</h1>
            <p className="text-gray-600 mt-1">Manage all domains and admins</p>
          </div>
          <img
            src={user?.avatar || "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=100&h=100"}
            alt="Profile"
            className="w-12 h-12 rounded-full border-2 border-green-500 object-cover"
          />
        </div>
        <div className="grid grid-cols-4 gap-4">
          {[
            { title: "Total Tasks", value: rawData.length },
            { title: "Completed Tasks", value: completedTasks },
            { title: "In Progress Tasks", value: inProgressTasks },
            { title: "Domain Admins", value: domainAdmins },
          ].map((card, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-md p-6 border-l-4 border-gray-200"
            >
              <p className="text-gray-600 text-sm font-semibold uppercase">{card.title}</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{card.value}</p>
            </div>
          ))}
        </div>
        {/* Admin Domain Cards */}
        <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Admin Domains Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {adminLoading ? (
            <div className="col-span-3 text-center text-lg text-gray-600">Loading admin data...</div>
          ) : adminError ? (
            <div className="col-span-3 text-center text-lg text-red-600">Error loading admin data: {adminError}</div>
          ) : (
            adminRows.map(admin => (
              <div
                key={admin.id}
                className="border border-gray-200 rounded-lg p-5 hover:shadow-lg transition cursor-pointer"
                onClick={() => setSelectedDomain(admin.domain)}
              >
                <div className="flex items-center gap-4 mb-4">
                  <img
                    src={admin.avatar || "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=100&h=100"}
                    alt={admin.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h3 className="font-bold text-gray-900">{admin.name}</h3>
                    <p className="text-sm text-green-600 font-semibold">{admin.domain} Admin</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-blue-50 rounded p-3 text-center">
                    <p className="text-xs text-gray-600">Total Tasks</p>
                    <p className="text-lg font-bold text-blue-600">{admin.totalTasks}</p>
                  </div>
                  <div className="bg-green-50 rounded p-3 text-center">
                    <p className="text-xs text-gray-600">Completed</p>
                    <p className="text-lg font-bold text-green-600">{admin.completedTasks}</p>
                  </div>
                  <div className="bg-yellow-50 rounded p-3 text-center">
                    <p className="text-xs text-gray-600">In Progress</p>
                    <p className="text-lg font-bold text-yellow-600">{admin.InProgressTasks}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    );
  }
  // Calculate card values for admin and worker
  const totalTasks = filteredData.length;
  const completedTasks = filteredData.filter(t => (t.status || "").toLowerCase().trim() === "completed").length;
  const inProgressTasks = filteredData.filter(t => (t.status || "").toLowerCase().trim() === "in progress").length;
  // Admin: worker card state and fetch
  const [selectedWorker, setSelectedWorker] = React.useState(null);
  const { data: workerRows = [], loading: workerLoading, error: workerError } = useSupabase(
    "worker",
    role === "admin" && domain ? { field: "domain", value: domain } : null
  );
  // Fetch worker tasks if a worker is selected
  const { data: workerTasks = [], loading: workerTaskLoading, error: workerTaskError } = useSupabase(
    "workertask",
    selectedWorker ? { field: "email", value: selectedWorker.email } : null
  );

  return (
    <main className="flex-1 p-6 flex flex-col gap-6 bg-gradient-to-br from-green-50 to-gray-50 overflow-y-auto">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Supabase Records</h1>
          <p className="text-gray-600 mt-1">
            Viewing data from <span className="font-semibold text-green-600 capitalize">{COLLECTION_NAME}</span> collection
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">Total Records</p>
          <p className="text-3xl font-bold text-green-600">{rawData.length}</p>
        </div>
      </div>

      {/* Admin/Worker Task Cards Section */}
      {(role === "admin" || role === "worker") && (
        <div className="grid grid-cols-3 gap-4 my-2">
          <div className="bg-blue-50 rounded-lg shadow-md p-6 text-center">
            <p className="text-xs text-gray-600 font-semibold uppercase">Total Tasks</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">{totalTasks}</p>
          </div>
          <div className="bg-green-50 rounded-lg shadow-md p-6 text-center">
            <p className="text-xs text-gray-600 font-semibold uppercase">Completed Tasks</p>
            <p className="text-3xl font-bold text-green-600 mt-2">{completedTasks}</p>
          </div>
          <div className="bg-yellow-50 rounded-lg shadow-md p-6 text-center">
            <p className="text-xs text-gray-600 font-semibold uppercase">In Progress Tasks</p>
            <p className="text-3xl font-bold text-yellow-600 mt-2">{inProgressTasks}</p>
          </div>
        </div>
      )}

      {/* Worker Cards for Admin - between Supabase Records and Collection Information */}
      {role === "admin" && domain && (
        <div className="my-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Workers in {domain}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {workerLoading ? (
              <div className="col-span-3 text-center text-gray-500">Loading workers...</div>
            ) : workerError ? (
              <div className="col-span-3 text-center text-red-500">Error loading workers</div>
            ) : workerRows.length === 0 ? (
              <div className="col-span-3 text-center text-gray-500">No workers found for this domain.</div>
            ) : (
              workerRows.map(worker => (
                <div
                  key={worker.id}
                  className={`border border-gray-200 rounded-lg p-5 hover:shadow-lg transition cursor-pointer ${selectedWorker && selectedWorker.id === worker.id ? 'ring-2 ring-green-500' : ''}`}
                  onClick={() => setSelectedWorker(worker)}
                >
                  <div className="flex items-center gap-4 mb-2">
                    <img
                      src={worker.avatar || "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100"}
                      alt={worker.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                      <h3 className="font-bold text-gray-900">{worker.name}</h3>
                      <p className="text-sm text-gray-600">{worker.email}</p>
                    </div>
                  </div>
                  <div className="text-sm text-gray-700">Domain: <span className="font-bold text-green-700">{worker.domain}</span></div>
                </div>
              ))
            )}
          </div>
          {selectedWorker && (
            <button className="mt-4 px-4 py-2 bg-gray-300 text-gray-800 rounded" onClick={() => setSelectedWorker(null)}>
              ← Back to all workers
            </button>
          )}
        </div>
      )}

      {/* Collection Info */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg shadow-md p-6 border-l-4 border-green-600">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Collection Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-600">Collection Name</p>
            <p className="text-xl font-bold text-gray-900 capitalize mt-1">{COLLECTION_NAME}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Total Records</p>
            <p className="text-xl font-bold text-green-600 mt-1">{rawData.length}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Status</p>
            <p className="text-xl font-bold text-blue-600 mt-1">{loading ? "Loading..." : "Ready"}</p>
          </div>
        </div>
      </div>
      {/* Data Table */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Data Preview</h2>
        {showNoDomain ? (
          <div className="p-8 text-center bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-700 font-semibold">No domain found for your account.</p>
            <p className="text-yellow-600">Please contact your admin to set your domain.</p>
          </div>
        ) : showNoTasks ? (
          <div className="p-8 text-center bg-gray-50 border border-gray-200 rounded-lg">
            <p className="text-gray-600">No tasks found for your domain.</p>
          </div>
        ) : (
          <SupabaseDataTable
            data={selectedWorker ? workerTasks : filteredData}
            loading={selectedWorker ? workerTaskLoading : loading}
            error={selectedWorker ? workerTaskError : error}
            columns={getColumns()}
          />
        )}
      </div>
      {/* Role Information */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <span className="font-semibold">Current User:</span> {user?.name} |{" "}
          <span className="font-semibold">Role:</span> {role}
          {domain && role === "admin" && (
            <> | <span className="font-semibold">Domain:</span> {domain}</>
          )}
        </p>
      </div>
    </main>
  );
};

export default Dashboards;
