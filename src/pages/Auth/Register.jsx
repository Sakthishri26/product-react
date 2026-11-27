import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useRegister } from "../../hooks/useAccount";
import { getErrorMessage } from "../../api/axios";
import Input from "../../components/Input";
import Button from "../../components/Button";

function Register() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const registerUser = useRegister();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { name: "", email: "", password: "" } });

  if (token) {
    return <Navigate to="/" replace />;
  }

  async function onSubmit(values) {
    setServerError("");
    try {
      await registerUser.mutateAsync(values);
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setServerError(getErrorMessage(err)); 
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4 dark:bg-gray-900">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex w-full max-w-sm flex-col gap-3 rounded-lg bg-white p-6 shadow-md dark:bg-gray-800 dark:text-gray-100"
      >
        <h1 className="text-center text-2xl font-bold">Create an account</h1>

        {serverError && (
          <p className="rounded bg-red-100 p-2 text-center text-sm text-red-700">{serverError}</p>
        )}

        <Input
          label="Name"
          placeholder="Your name"
          error={errors.name?.message}
          {...register("name", { required: "Name is required" })}
        />
        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email", {
            required: "Email is required",
            pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email" },
          })}
        />
        <Input
          label="Password"
          type="password"
          placeholder="At least 6 characters"
          error={errors.password?.message}
          {...register("password", {
            required: "Password is required",
            minLength: { value: 6, message: "Password must be at least 6 characters" },
          })}
        />

        <Button type="submit" loading={registerUser.isPending} loadingText="Creating..." className="w-full">
          Register
        </Button>

        <p className="text-center text-sm">
          Already registered?{" "}
          <Link to="/login" className="text-blue-600 hover:underline dark:text-blue-400">
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Register;
