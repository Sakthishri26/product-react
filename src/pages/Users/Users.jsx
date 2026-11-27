import { useState, useEffect } from "react";
import { Pencil, UserX, UserCheck, KeyRound, UserPlus } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import usePermission from "../../hooks/usePermission";
import useDebounce from "../../hooks/useDebounce";
import { useUsers, useCreateUser, useUpdateUser, useResetUserPassword } from "../../hooks/useUsers";
import { useRoles } from "../../hooks/useRoles";
import { getErrorMessage } from "../../api/axios";
import { formatDate } from "../../utils/format";
import { fieldClass } from "../../utils/styles";
import Table from "../../components/Table";
import Pagination from "../../components/Pagination";
import Badge from "../../components/Badge";
import Modal from "../../components/Modal";
import ConfirmModal from "../../components/ConfirmModal";
import Spinner from "../../components/Spinner";
import UserForm, { ResetPasswordForm } from "../../components/UserForm";

const LIMIT = 10;

function Users() {
  const { user: me } = useAuth();
  const canCreate = usePermission("USER_CREATE");
  const canEdit = usePermission("USER_EDIT");
  const canSeeRoles = usePermission("ROLE_MANAGE");

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [editing, setEditing] = useState(null); // "new" or a user
  const [resetting, setResetting] = useState(null);
  const [disabling, setDisabling] = useState(null);

  const debouncedSearch = useDebounce(search);
  const params = {
    page,
    limit: LIMIT,
    search: debouncedSearch.trim() || undefined,
    role: roleFilter || undefined,
  };

  const { data: result, isLoading, isError, error, isPlaceholderData } = useUsers(params);
  const users = result?.data ?? [];
  const pagination = result?.pagination;
  const shownPage = pagination?.page ?? page;

  // the role list needs ROLE_MANAGE, so it is only requested for users who have it
  const roles = useRoles({ enabled: canSeeRoles }).data?.data ?? [];

  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const resetPassword = useResetUserPassword();

  useEffect(() => {
    if (pagination && pagination.totalPages > 0 && page > pagination.totalPages) {
      setPage(pagination.totalPages);
    }
  }, [pagination, page]);

  function changeFilter(setter, value) {
    setter(value);
    setPage(1);
  }

  async function saveUser(values) {
    if (editing === "new") {
      await createUser.mutateAsync(values);
    } else {
      await updateUser.mutateAsync({ id: editing._id, data: values });
    }
    setEditing(null);
  }

  async function saveNewPassword(values) {
    await resetPassword.mutateAsync({ id: resetting._id, data: values });
    setResetting(null);
  }

  function confirmDisable() {
    updateUser.mutate({ id: disabling._id, data: { isActive: false } });
    setDisabling(null);
  }

  const columns = [
    { header: "Name", render: (u) => u.name },
    { header: "Email", render: (u) => u.email },
    { header: "Role", render: (u) => <Badge color="blue">{u.role?.name || "-"}</Badge> },
    {
      header: "Status",
      render: (u) => (
        <Badge color={u.isActive ? "green" : "red"}>{u.isActive ? "Active" : "Disabled"}</Badge>
      ),
    },
    { header: "Last login", render: (u) => (u.lastLogin ? formatDate(u.lastLogin) : "Never") },
    canEdit && {
      header: "Actions",
      render: (u) =>
        u._id === me?._id ? (
          <span className="text-sm text-gray-500">You</span>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditing(u)}
              title="Edit user"
              aria-label="Edit user"
              className="rounded-lg border border-blue-200 bg-blue-50 p-2 text-blue-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-blue-900"
            >
              <Pencil className="h-4 w-4" strokeWidth={1.8} />
            </button>

            {u.isActive ? (
              <button
                type="button"
                onClick={() => setDisabling(u)}
                title="Disable user"
                aria-label="Disable user"
                className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900"
              >
                <UserX className="h-4 w-4" strokeWidth={1.8} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => updateUser.mutate({ id: u._id, data: { isActive: true } })}
                title="Enable user"
                aria-label="Enable user"
                className="rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-emerald-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900"
              >
                <UserCheck className="h-4 w-4" strokeWidth={1.8} />
              </button>
            )}

            <button
              type="button"
              onClick={() => setResetting(u)}
              title="Reset password"
              aria-label="Reset password"
              className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-amber-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300 dark:hover:bg-amber-900"
            >
              <KeyRound className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>
        ),
    },
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Users</h1>
        {canCreate && (
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 font-semibold text-white shadow-sm shadow-blue-900/15 transition hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
          >
            <UserPlus size={18} strokeWidth={1.8} />
            Create user
          </button>
        )}
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(e) => changeFilter(setSearch, e.target.value)}
          placeholder="Search name or email..."
          className={`${fieldClass} w-full sm:w-64`}
        />
        {roles.length > 0 && (
          <select
            value={roleFilter}
            onChange={(e) => changeFilter(setRoleFilter, e.target.value)}
            className={fieldClass}
          >
            <option value="">All roles</option>
            {roles.map((r) => (
              <option key={r._id} value={r._id}>
                {r.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {isLoading && <Spinner />}
      {isError && <p className="text-center text-red-600">{getErrorMessage(error)}</p>}

      {!isLoading && !isError && (
        <div className={isPlaceholderData ? "opacity-60" : ""}>
          <Table
            columns={columns}
            rows={users}
            emptyText="No users found."
            startIndex={(shownPage - 1) * LIMIT}
          />
          <Pagination pagination={pagination} onPageChange={setPage} disabled={isPlaceholderData} />
        </div>
      )}

      {editing && (
        <Modal title={editing === "new" ? "Create user" : "Edit user"} onClose={() => setEditing(null)}>
          <UserForm
            key={editing === "new" ? "new" : editing._id}
            user={editing === "new" ? null : editing}
            roles={roles}
            saving={createUser.isPending || updateUser.isPending}
            onSubmit={saveUser}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}

      {resetting && (
        <Modal title={`Reset password for ${resetting.name}`} onClose={() => setResetting(null)}>
          <ResetPasswordForm
            saving={resetPassword.isPending}
            onSubmit={saveNewPassword}
            onCancel={() => setResetting(null)}
          />
        </Modal>
      )}

      {disabling && (
        <ConfirmModal
          message={`${disabling.name} will no longer be able to log in.`}
          confirmLabel="Disable"
          onConfirm={confirmDisable}
          onCancel={() => setDisabling(null)}
        />
      )}
    </div>
  );
}

export default Users;
