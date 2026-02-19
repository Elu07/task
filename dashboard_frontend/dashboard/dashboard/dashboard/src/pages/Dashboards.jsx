import React from "react";
import { useAuth } from "../context/AuthContext";
import { useSupabase } from "../hooks/useFirestore";
import SupabaseDataTable from "../Components/SupabaseDataTable";

const Dashboards = () => {
  const { user, role, domain } = useAuth();

  // Choose table based on role: workers read `workertask`, admins/superadmin read `tasks`
  const COLLECTION_NAME = role === "worker" ? "workertask" : "tasks";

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
      return rawData.filter((row) => row.domain === domain || row.department === domain);
    }
    return [];
  }, [rawData, role, domain]);

  // Show a message if admin has no domain or no tasks
  const showNoDomain = role === "admin" && !domain;
  const showNoTasks = filteredData.length === 0 && !loading && !error && !showNoDomain;

  // Get column names from the first item (or use predefined columns)
  const getColumns = () => {
    if (filteredData && filteredData.length > 0) {
      return Object.keys(filteredData[0]).filter((key) => key !== "id" && key !== "expert_email");
    }
    return ["timestamp", "task", "department", "expert_name"];
  };

  return (
    <main className="flex-1 p-6 flex flex-col gap-6 bg-gradient-to-br from-green-50 to-gray-50 overflow-y-auto">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Firestore Records</h1>
          <p className="text-gray-600 mt-1">
            Viewing data from <span className="font-semibold text-green-600 capitalize">{COLLECTION_NAME}</span> collection
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">Total Records</p>
          <p className="text-3xl font-bold text-green-600">{rawData.length}</p>
        </div>
      </div>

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
            <p className="text-yellow-700 font-semibold">No department/domain found for your account.</p>
            <p className="text-yellow-600">Please contact your admin to set your department.</p>
          </div>
        ) : showNoTasks ? (
          <div className="p-8 text-center bg-gray-50 border border-gray-200 rounded-lg">
            <p className="text-gray-600">No tasks found for your department.</p>
          </div>
        ) : (
          <SupabaseDataTable
            data={filteredData}
            loading={loading}
            error={error}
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
