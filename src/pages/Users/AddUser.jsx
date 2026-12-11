import { Link, useNavigate } from "react-router-dom";
import usePermission from "../../hooks/usePermission";
import { useRoles } from "../../hooks/useRoles";
import { useCreateUser } from "../../hooks/useUsers";
import { getErrorMessage } from "../../api/axios";
import Spinner from "../../components/Spinner";
import UserForm from "../../components/UserForm";

function AddUser() {
  const navigate = useNavigate();
  const canSeeRoles = usePermission("ROLE_MANAGE");
  const rolesQuery = useRoles({ enabled: canSeeRoles });
  const createUser = useCreateUser();
  const roles = rolesQuery.data?.data ?? [];

  async function handleSubmit(data) {
    await createUser.mutateAsync(data);
    navigate("/users");
  }

  return (
    <section className="mx-auto max-w-md">
      <Link
        to="/users"
        className="mb-4 inline-block text-blue-600 hover:underline dark:text-blue-400"
      >
        ← Back to users
      </Link>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-md dark:border-gray-700 dark:bg-gray-800">
        <h1 className="mb-4 text-center text-2xl font-bold">Create User</h1>

        {canSeeRoles && rolesQuery.isLoading && <Spinner />}
        {canSeeRoles && rolesQuery.error && (
          <p className="rounded bg-red-100 p-3 text-center text-red-700">
            {getErrorMessage(rolesQuery.error)}
          </p>
        )}

        {(!canSeeRoles || (!rolesQuery.isLoading && !rolesQuery.error)) && (
          <UserForm
            user={null}
            roles={roles}
            saving={createUser.isPending}
            onSubmit={handleSubmit}
            onCancel={() => navigate("/users")}
          />
        )}
      </div>
    </section>
  );
}

export default AddUser;
