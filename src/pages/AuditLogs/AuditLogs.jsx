import { useState, useEffect } from "react";
import usePermission from "../../hooks/usePermission";
import { useAuditLogs } from "../../hooks/useAuditLogs";
import { useUsers } from "../../hooks/useUsers";
import { getErrorMessage } from "../../api/axios";
import { formatDate } from "../../utils/format";
import { fieldClass } from "../../utils/styles";
import Table from "../../components/Table";
import Pagination from "../../components/Pagination";
import Badge from "../../components/Badge";
import Spinner from "../../components/Spinner";

const LIMIT = 10;
const ACTIONS = [
  "CREATE", "UPDATE", "DELETE", "LOGIN", "LOGIN_FAILED",
  "LOGOUT", "ENABLE", "DISABLE", "PASSWORD_RESET", "PERMISSION_CHANGE",
];
const ENTITIES = ["Product", "User", "Role", "Category", "Unit"];
const ACTION_COLORS = {
  CREATE: "green",
  UPDATE: "blue",
  DELETE: "red",
  LOGIN: "gray",
  LOGIN_FAILED: "red",
  LOGOUT: "gray",
  ENABLE: "green",
  DISABLE: "yellow",
  PASSWORD_RESET: "purple",
  PERMISSION_CHANGE: "purple",
};
const emptyFilters = { user: "", action: "", entity: "", from: "", to: "" };
const ACTION_DETAILS = {
  CREATE: "Record created",
  UPDATE: "Record updated",
  DELETE: "Record deleted",
  LOGIN: "User signed in",
  LOGIN_FAILED: "Sign-in attempt failed",
  LOGOUT: "User signed out",
  ENABLE: "Record activated",
  DISABLE: "Record deactivated",
  PASSWORD_RESET: "Password reset",
  PERMISSION_CHANGE: "Permissions changed",
};

function formatValue(value) {
  if (value === null || value === undefined || value === "") return "-";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "none";
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
}

function getFallbackDetails(log) {
  const action = ACTION_DETAILS[log.action] || `${log.action} event`;
  const entity = log.entity ? ` · ${log.entity}` : "";
  return `${action}${entity}`;
}

// { price: { from: 500, to: 650 } } → price: 500 → 650
function ChangeList({ changes }) {
  const entries = Object.entries(changes || {});
  if (entries.length === 0) {
    return <p className="text-gray-500">No field details were saved for this action.</p>;
  }
  return (
    <ul className="flex min-w-0 flex-col gap-2">
      {entries.map(([key, value]) => {
        const isDiff = value && typeof value === "object" && !Array.isArray(value) && ("from" in value || "to" in value);
        return (
          <li
            key={key}
            className="min-w-0 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm dark:border-gray-600 dark:bg-gray-700/70"
          >
            <p className="font-semibold capitalize text-gray-800 dark:text-gray-100">{key}</p>
            {isDiff ? (
              <dl className="mt-2 grid min-w-0 grid-cols-[3.5rem_minmax(0,1fr)] gap-x-3 gap-y-1">
                <dt className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Old
                </dt>
                <dd className="min-w-0 whitespace-pre-wrap break-words text-red-700 dark:text-red-300">
                  {formatValue(value.from)}
                </dd>
                <dt className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  New
                </dt>
                <dd className="min-w-0 whitespace-pre-wrap break-words text-emerald-700 dark:text-emerald-300">
                  {formatValue(value.to)}
                </dd>
              </dl>
            ) : (
              <p className="mt-2 min-w-0 whitespace-pre-wrap break-words text-gray-700 dark:text-gray-200">
                {formatValue(value)}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function AuditLogs() {
  const canViewUsers = usePermission("USER_VIEW");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState(emptyFilters);

  const params = {
    page,
    limit: LIMIT,
    user: filters.user || undefined,
    action: filters.action || undefined,
    entity: filters.entity || undefined,
    from: filters.from || undefined,
    to: filters.to || undefined,
  };

  const { data: result, isLoading, isError, error, isPlaceholderData } = useAuditLogs(params);
  const logs = result?.data ?? [];
  const pagination = result?.pagination;
  const shownPage = pagination?.page ?? page;
  const users = useUsers({ limit: 100 }, { enabled: canViewUsers }).data?.data ?? [];

  useEffect(() => {
    if (pagination && pagination.totalPages > 0 && page > pagination.totalPages) {
      setPage(pagination.totalPages);
    }
  }, [pagination, page]);

  function setFilter(name, value) {
    setFilters({ ...filters, [name]: value });
    setPage(1);
  }

  const columns = [
    { header: "Date and time", render: (log) => formatDate(log.createdAt) },
    { header: "User", render: (log) => log.user?.name || "Unknown" },
    {
      header: "Action",
      className: "whitespace-nowrap",
      render: (log) => <Badge color={ACTION_COLORS[log.action]}>{log.action}</Badge>,
    },
    { header: "Entity", render: (log) => log.entity },
    {
      header: "Details",
      className: "w-[45%] min-w-[380px] align-top whitespace-normal",
      render: (log) => (
        <div className="min-w-0 space-y-3">
          {log.changes && Object.keys(log.changes).length > 0 ? (
            <ChangeList changes={log.changes} />
          ) : (
            <p className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm font-medium text-gray-700 dark:border-gray-600 dark:bg-gray-700/70 dark:text-gray-200">
              {getFallbackDetails(log)}
            </p>
          )}
          <dl className="grid min-w-0 grid-cols-[5.5rem_minmax(0,1fr)] gap-x-2 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
            <dt className="font-medium">Record ID</dt>
            <dd className="min-w-0 break-all">{log.entityId || "-"}</dd>
            <dt className="font-medium">IP address</dt>
            <dd className="min-w-0 break-all">{log.ipAddress || "-"}</dd>
          </dl>
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-6 text-2xl font-bold">Audit logs</h1>

      <div className="mb-4 flex flex-wrap gap-3">
        <select value={filters.user} onChange={(e) => setFilter("user", e.target.value)} className={fieldClass}>
          <option value="">All users</option>
          {users.map((u) => (
            <option key={u._id} value={u._id}>
              {u.name}
            </option>
          ))}
        </select>
        <select value={filters.action} onChange={(e) => setFilter("action", e.target.value)} className={fieldClass}>
          <option value="">All actions</option>
          {ACTIONS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
        <select value={filters.entity} onChange={(e) => setFilter("entity", e.target.value)} className={fieldClass}>
          <option value="">All entities</option>
          {ENTITIES.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          From
          <input type="date" value={filters.from} onChange={(e) => setFilter("from", e.target.value)} className={fieldClass} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          To
          <input type="date" value={filters.to} onChange={(e) => setFilter("to", e.target.value)} className={fieldClass} />
        </label>
        <button
          onClick={() => {
            setFilters(emptyFilters);
            setPage(1);
          }}
          className="rounded-md border border-gray-300 px-4 py-2 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700"
        >
          Clear
        </button>
      </div>

      {isLoading && <Spinner />}
      {isError && <p className="text-center text-red-600">{getErrorMessage(error)}</p>}

      {!isLoading && !isError && (
        <div className={isPlaceholderData ? "opacity-60" : ""}>
          <Table
            columns={columns}
            rows={logs}
            emptyText="No audit logs found."
            startIndex={(shownPage - 1) * LIMIT}
          />
          <Pagination pagination={pagination} onPageChange={setPage} disabled={isPlaceholderData} />
        </div>
      )}
    </div>
  );
}

export default AuditLogs;
