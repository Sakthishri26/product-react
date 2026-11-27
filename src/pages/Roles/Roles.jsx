import { useState } from "react";
import { useRoles, usePermissionList, useCreateRole, useUpdateRole } from "../../hooks/useRoles";
import { getErrorMessage } from "../../api/axios";
import { fieldClass } from "../../utils/styles";
import Spinner from "../../components/Spinner";
import Button from "../../components/Button";

function Roles() {
  const rolesQuery = useRoles();
  const permissionsQuery = usePermissionList();
  const updateRole = useUpdateRole();
  const createRole = useCreateRole();
  const [newName, setNewName] = useState("");

  const roles = rolesQuery.data?.data ?? [];
  const permissions = permissionsQuery.data?.data ?? [];
  const isLoading = rolesQuery.isLoading || permissionsQuery.isLoading;
  const error = rolesQuery.error || permissionsQuery.error;

  function toggle(role, permissionName) {
    const next = role.permissions.includes(permissionName)
      ? role.permissions.filter((p) => p !== permissionName)
      : [...role.permissions, permissionName];
    updateRole.mutate({ id: role._id, data: { permissions: next } });
  }

  function addRole(e) {
    e.preventDefault();
    createRole.mutate({ name: newName.trim() }, { onSuccess: () => setNewName("") });
  }

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-2 text-2xl font-bold">Roles and permissions</h1>
      <p className="mb-4 text-gray-500 dark:text-gray-400">
        Tick a box to give a role that permission. It is saved immediately.
      </p>

      <form onSubmit={addRole} className="mb-6 flex flex-wrap gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New role name"
          className={`${fieldClass} w-full sm:w-64`}
        />
        <Button type="submit" loading={createRole.isPending} loadingText="Adding..." disabled={!newName.trim()}>
          Add role
        </Button>
      </form>

      {isLoading && <Spinner />}
      {error && <p className="text-center text-red-600">{getErrorMessage(error)}</p>}

      {!isLoading && !error && (
        <div className="overflow-x-auto rounded-lg shadow-md">
          <table className="w-full min-w-[500px] bg-white text-center dark:bg-gray-800">
            <thead className="bg-gray-900 text-white dark:bg-black">
              <tr>
                <th className="px-4 py-3">S.No</th>
                <th className="px-4 py-3 text-left">Permission</th>
                {roles.map((role) => (
                  <th key={role._id} className="px-4 py-3">
                    {role.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {permissions.map((perm, index) => {
                const permName = typeof perm === "string" ? perm : perm.name;
                const permLabel = typeof perm === "string" ? perm : perm.label || perm.name;
                return (
                  <tr
                    key={permName}
                    className="border-b border-gray-200 hover:bg-blue-50 dark:border-gray-700 dark:hover:bg-gray-700"
                  >
                    <td className="px-4 py-3">{index + 1}</td>
                    <td className="px-4 py-3 text-left font-mono text-sm">{permLabel}</td>
                    {roles.map((role) => (
                      <td key={role._id} className="px-4 py-3">
                        <input
                          type="checkbox"
                          className="h-4 w-4"
                          checked={role.permissions.includes(permName)}
                          disabled={
                            (updateRole.isPending && updateRole.variables?.id === role._id) ||
                            (role.name === "Admin" && permName === "ROLE_MANAGE")
                          }
                          onChange={() => toggle(role, permName)}
                          aria-label={`${role.name} ${permName}`}
                        />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Roles;
