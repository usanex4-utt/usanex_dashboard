// src/components/UserListModal.tsx
import { X, Loader2, User, AlertTriangle } from "lucide-react";
import { useGetUsersListQuery, useGetReportsListQuery } from "@/api/dashboardApi";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  type: "total" | "active" | "new" | "reports" | null;
}

export function UserListModal({ isOpen, onClose, type }: Props) {
  if (!isOpen || !type) return null;

  const isReports = type === "reports";
  const userType = type === "new" ? "new" : type === "active" ? "active" : "all";

  // Fetch Data
  const { data: users, isLoading: loadingUsers } = useGetUsersListQuery(
    { type: userType },
    { skip: isReports }
  );
  
  const { data: reports, isLoading: loadingReports } = useGetReportsListQuery(
    undefined,
    { skip: !isReports }
  );

  const isLoading = isReports ? loadingReports : loadingUsers;
  const listData = isReports ? reports : users;

  const titles = {
    total: "All Registered Users",
    active: "Active Users",
    new: "New Registrations (Last 7 Days)",
    reports: "Pending Reports",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-2xl overflow-hidden bg-white shadow-xl rounded-2xl ring-1 ring-slate-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-900">
            {titles[type]}
          </h3>
          <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-0 overflow-y-auto max-h-[60vh]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-500">
              <Loader2 className="w-8 h-8 mb-3 animate-spin text-indigo-600" />
              <p>Loading data...</p>
            </div>
          ) : !listData || listData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <p>No records found.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {isReports
                ? // Reports List
                  (reports as any[]).map((r) => (
                    <li key={r.id} className="flex items-start gap-4 p-4 hover:bg-slate-50 transition">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-red-100 text-red-600 flex-shrink-0 mt-1">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 text-xs font-bold text-red-600 bg-red-100 rounded-md">
                            {r.type}
                          </span>
                          <p className="text-sm font-semibold text-slate-800">{r.reason}</p>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{r.description}</p>
                        <p className="text-[10px] text-slate-400 mt-1">{r.created_at}</p>
                      </div>
                    </li>
                  ))
                : // Users List
                  (users as any[]).map((u) => (
                    <li key={u.id} className="flex items-center gap-4 p-4 hover:bg-slate-50 transition">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex-shrink-0">
                        <User className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {u.name} <span className="text-slate-400 font-normal">@{u.username}</span>
                        </p>
                        <p className="text-xs text-slate-500">{u.mobile}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500">Joined</p>
                        <p className="text-xs font-medium text-slate-700">{u.created_at}</p>
                      </div>
                    </li>
                  ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 text-right">
          <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}