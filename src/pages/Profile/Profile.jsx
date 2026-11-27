import { useForm } from "react-hook-form";
import { useAuth } from "../../context/AuthContext";
import { useUpdateProfile, useChangePassword } from "../../hooks/useAccount";
import Input from "../../components/Input";
import Button from "../../components/Button";

const card = "flex flex-col gap-3 rounded-lg bg-white p-6 shadow-md dark:bg-gray-800";

function Profile() {
  const { user } = useAuth();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();

  const nameForm = useForm({ defaultValues: { name: user?.name ?? "" } });
  const passwordForm = useForm({ defaultValues: { oldPassword: "", newPassword: "" } });

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <form
        onSubmit={nameForm.handleSubmit((values) => updateProfile.mutate({ name: values.name.trim() }))}
        noValidate
        className={card}
      >
        <h1 className="text-2xl font-bold">My Profile</h1>
        <p className="text-gray-500 dark:text-gray-400">
          {user?.email} ({user?.role})
        </p>
        <Input
          label="Name"
          error={nameForm.formState.errors.name?.message}
          {...nameForm.register("name", { required: "Name is required" })}
        />
        <Button type="submit" loading={updateProfile.isPending} loadingText="Saving...">
          Save name
        </Button>
      </form>

      <form
        onSubmit={passwordForm.handleSubmit((values) =>
          changePassword.mutate(values, { onSuccess: () => passwordForm.reset() })
        )}
        noValidate
        className={card}
      >
        <h2 className="text-xl font-bold">Change password</h2>
        <Input
          label="Old password"
          type="password"
          error={passwordForm.formState.errors.oldPassword?.message}
          {...passwordForm.register("oldPassword", { required: "Old password is required" })}
        />
        <Input
          label="New password"
          type="password"
          error={passwordForm.formState.errors.newPassword?.message}
          {...passwordForm.register("newPassword", {
            required: "New password is required",
            minLength: { value: 6, message: "Password must be at least 6 characters" },
          })}
        />
        <Button type="submit" loading={changePassword.isPending} loadingText="Saving...">
          Change password
        </Button>
      </form>
    </div>
  );
}

export default Profile;
