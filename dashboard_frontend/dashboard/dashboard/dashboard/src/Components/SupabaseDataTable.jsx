import React from "react";

const SupabaseDataTable = ({ data, loading, error, columns }) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          <p className="mt-4 text-gray-600">Loading data from Supabase...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-800 font-semibold">Error loading data:</p>
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="p-8 text-center bg-gray-50 border border-gray-200 rounded-lg">
        <p className="text-gray-600">No data available in Supabase</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto bg-white rounded-lg shadow-md">
      <table className="w-full text-left text-sm">
        <thead className="bg-green-600 text-white">
          <tr>
            {columns &&
              columns.map((col) => (
                <th key={col} className="px-6 py-3 font-semibold">
                  {col}
                </th>
              ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {data.map((item, index) => (
            <tr
              key={item.id || index}
              className="hover:bg-gray-50 transition-colors"
            >
              {columns &&
                columns.map((col) => (
                  <td key={col} className="px-6 py-4">
                    <div className="text-gray-900">
                      {typeof item[col] === "object"
                        ? JSON.stringify(item[col])
                        : String(item[col] || "-")}
                    </div>
                  </td>
                ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SupabaseDataTable;
