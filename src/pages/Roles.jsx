import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { readError, readData, friendlyError } from "../utils/api";
import Spinner from "../components/Spinner";
import Modal from "../components/Modal";
import Button from "../components/Button";
import { Pencil, Plus, Trash2 } from "lucide-react";

function Roles() {
  const { authFetch } = useAuth();
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingRoleId, setSavingRoleId] = useState("");
  const [permissionEditor, setPermissionEditor] = useState(null);
  const [permissionError, setPermissionError] = useState("");
  const [savingPermission, setSavingPermission] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [rolesResponse, permissionsResponse] = await Promise.all([
          authFetch("/roles"),
          authFetch("/roles/permissions"),
        ]);
        if (!rolesResponse.ok) {
          throw new Error(await readError(rolesResponse, "Can't load roles"));
        }
        if (!permissionsResponse.ok) {
          throw new Error(await readError(permissionsResponse, "Can't load permissions"));
        }
        setRoles(await readData(rolesResponse));
        setPermissions(await readData(permissionsResponse));
      } catch (err) {
        setError(friendlyError(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [authFetch]);

  async function savePermissions(role, next) {
    setSavingRoleId(role._id);
    try {
      const response = await authFetch(`/roles/${role._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permissions: next }),
      });
      if (!response.ok) {
        throw new Error(await readError(response, "Update failed"));
      }
      const updated = await readData(response);
      setRoles((prev) => prev.map((current) => (current._id === updated._id ? updated : current)));
      toast.success(`${role.name} permissions updated`);
    } catch (err) {
      toast.error(friendlyError(err));
    } finally {
      setSavingRoleId("");
    }
  }

  function toggle(role, permission) {
    const next = role.permissions.includes(permission)
      ? role.permissions.filter((item) => item !== permission)
      : [...role.permissions, permission];
    return savePermissions(role, next);
  }

  function openPermissionEditor(permission = null) {
    setPermissionError("");
    setPermissionEditor({
      originalName: permission?.name || "",
      isSystem: permission?.isSystem || false,
      name: permission ? (permission.label || permission.name) : "",
    });
  }

  async function savePermission(event) {
    event.preventDefault();
    if (!permissionEditor) return;

    const name = permissionEditor.name.trim().toUpperCase();
    const originalName = permissionEditor.originalName;
    const editing = Boolean(originalName);
    setSavingPermission(true);
    setPermissionError("");
    try {
      const path = editing
        ? `/roles/permissions/${encodeURIComponent(originalName)}`
        : "/roles/permissions";
      const body = editing && permissionEditor.isSystem ? { label: name } : { name };
      const response = await authFetch(path, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        throw new Error(await readError(response, "Couldn't save permission"));
      }

      const savedPermission = await readData(response);
      if (editing) {
        setPermissions((prev) =>
          prev
            .map((permission) => (permission.name === originalName ? savedPermission : permission))
            .sort((a, b) => (a.label || a.name).localeCompare(b.label || b.name))
        );
        if (!permissionEditor.isSystem) {
          setRoles((prev) =>
            prev.map((role) => ({
              ...role,
              permissions: role.permissions.map((permission) =>
                permission === originalName ? name : permission
              ),
            }))
          );
        }
      } else {
        setPermissions((prev) =>
          [...prev, savedPermission].sort((a, b) =>
            (a.label || a.name).localeCompare(b.label || b.name)
          )
        );
      }

      toast.success(editing ? "Permission renamed" : "Permission added");
      setPermissionEditor(null);
    } catch (err) {
      setPermissionError(friendlyError(err));
    } finally {
      setSavingPermission(false);
    }
  }

  async function deletePermission(permission) {
    if (permission.name === "ROLE_MANAGE") return;
    if (
      !window.confirm(
        `Delete ${permission.name}? It will also be removed from every role.`
      )
    ) {
      return;
    }

    setSavingPermission(true);
    try {
      const response = await authFetch(
        `/roles/permissions/${encodeURIComponent(permission.name)}`,
        { method: "DELETE" }
      );
      if (!response.ok) {
        throw new Error(await readError(response, "Couldn't delete permission"));
      }
      setPermissions((prev) => prev.filter((item) => item.name !== permission.name));
      setRoles((prev) =>
        prev.map((role) => ({
          ...role,
          permissions: role.permissions.filter((item) => item !== permission.name),
        }))
      );
      toast.success("Permission deleted");
    } catch (err) {
      toast.error(friendlyError(err));
    } finally {
      setSavingPermission(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Roles and permissions</h1>
        <Button
          type="button"
          onClick={() => openPermissionEditor()}
          aria-label="Add permission"
          title="Add permission"
          className="!inline-flex !h-10 !w-10 !items-center !justify-center !px-0 !py-0"
        >
          <Plus size={18} aria-hidden="true" />
        </Button>
      </div>
      <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
        Add, rename, or remove permissions, then assign them to roles with the checkboxes.
        Built-in permissions are tied to existing app features; custom permission names need a
        matching feature check before they control access.
      </p>

      {loading && <Spinner />}
      {error && <p className="text-center text-red-600">{error}</p>}

      {!loading && !error && (
        <div className="overflow-x-auto rounded-lg shadow-md">
          <table className="w-full min-w-[500px] bg-white text-center dark:bg-gray-800">
            <thead className="bg-gray-900 text-white dark:bg-black">
              <tr>
                <th className="px-4 py-3 text-left">Permission</th>
                {roles.map((role) => (
                  <th key={role._id} className="px-4 py-3">
                    {role.name}
                    <span className="mt-1 block text-xs font-normal text-gray-300">
                      {role.permissions.length} enabled
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {permissions.map((permission) => (
                <tr
                  key={permission.name}
                  className="border-b border-gray-200 hover:bg-blue-50 dark:border-gray-700 dark:hover:bg-gray-700"
                >
                  <td className="px-4 py-3 text-left">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm">
                        {permission.label || permission.name}
                        {permission.label && permission.label !== permission.name && (
                          <span className="ml-2 text-xs text-gray-500" title="Permission key">
                            ({permission.name})
                          </span>
                        )}
                      </span>
                      <div className="ml-auto flex gap-2">
                        <button
                          type="button"
                          onClick={() => openPermissionEditor(permission)}
                          disabled={savingPermission}
                          aria-label={`Edit ${permission.label || permission.name}`}
                          title="Edit permission"
                          className="rounded-lg border border-blue-200 bg-blue-50 p-2 text-blue-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-100 disabled:opacity-50 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-blue-900"
                        >
                          <Pencil size={15} aria-hidden="true" />
                        </button>
                        {permission.name !== "ROLE_MANAGE" && (
                          <button
                            type="button"
                            onClick={() => deletePermission(permission)}
                            disabled={savingPermission}
                            aria-label={`Delete ${permission.label || permission.name}`}
                            title="Delete permission"
                            className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900"
                          >
                            <Trash2 size={15} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  </td>
                  {roles.map((role) => (
                    <td key={role._id} className="px-4 py-3">
                      <input
                        type="checkbox"
                        className="h-4 w-4"
                        checked={role.permissions.includes(permission.name)}
                        disabled={
                          savingRoleId !== "" ||
                          savingPermission ||
                          (role.name === "Admin" && permission.name === "ROLE_MANAGE")
                        }
                        onChange={() => toggle(role, permission.name)}
                        aria-label={`${role.name} ${permission.name}`}
                      />
                    </td>
                  ))}
                </tr>
              ))}
              {permissions.length === 0 && (
                <tr>
                  <td colSpan={roles.length + 1} className="px-4 py-8 text-center text-gray-500">
                    No permissions yet. Add one to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {permissionEditor && (
        <Modal
          title={permissionEditor.originalName ? "Edit permission" : "Add permission"}
          onClose={() => setPermissionEditor(null)}
        >
          <form onSubmit={savePermission} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1 text-sm font-medium">
              {permissionEditor.isSystem ? "Display label" : "Permission key"}
              <input
                autoFocus
                required
                minLength={permissionEditor.isSystem ? 1 : 2}
                maxLength={64}
                pattern={permissionEditor.isSystem ? undefined : "[A-Z][A-Z0-9_]{1,63}"}
                value={permissionEditor.name}
                onChange={(event) =>
                  setPermissionEditor((current) => ({
                    ...current,
                    name: permissionEditor.isSystem
                      ? event.target.value
                      : event.target.value.toUpperCase(),
                  }))
                }
                placeholder={permissionEditor.isSystem ? "Permission label" : "e.g. PRODUCT_PREVIEW"}
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:focus:ring-blue-900"
              />
              <span className="font-normal text-gray-500 dark:text-gray-400">
                {permissionEditor.isSystem
                  ? `This changes the label only. The permission key ${permissionEditor.originalName} stays the same.`
                  : "Use uppercase letters, numbers, and underscores."}
              </span>
            </label>
            {permissionError && <p className="text-sm text-red-600">{permissionError}</p>}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setPermissionEditor(null)}
              >
                Cancel
              </Button>
              <Button type="submit" loading={savingPermission} loadingText="Saving...">
                Save permission
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default Roles;
