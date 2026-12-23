import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api, { getErrorMessage } from "../../api/axios";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Spinner from "../../components/Spinner";
import useApiMutation from "../../hooks/useApiMutation";

const CustomerForm = ({ customer, updateCustomer, onCancel }) => {
  const [formData, setFormData] = useState({
    name: customer.name,
    phone: customer.phone,
    address: customer.address,
  });

  const handleChange = (e) => {
    setFormData((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateCustomer.mutate(formData);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800"
    >
      <Input
        label="Customer Name"
        name="name"
        value={formData.name}
        onChange={handleChange}
        required
      />
      <Input
        label="Phone Number"
        name="phone"
        value={formData.phone}
        onChange={handleChange}
        required
      />
      <label className="flex flex-col gap-1 font-medium">
        Address
        <textarea
          name="address"
          rows="3"
          value={formData.address}
          onChange={handleChange}
          required
          className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
        />
      </label>

      <div className="flex justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={updateCustomer.isPending}
        >
          Cancel
        </Button>
        <Button type="submit" loading={updateCustomer.isPending}>
          Update Customer
        </Button>
      </div>
    </form>
  );
};

const EditCustomer = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["customer", id],
    queryFn: () => api.get(`/customers/${id}`),
    initialData: location.state?.customer
      ? { success: true, data: location.state.customer }
      : undefined,
  });

  const customer = data?.data ?? data;

  const updateCustomer = useApiMutation(
    (payload) => api.put(`/customers/${id}`, payload),
    {
      success: "Customer updated",
      invalidate: [["customers"]],
      onSuccess: () => navigate("/masters/customers"),
    }
  );

  return (
    <div className="mx-auto max-w-xl">
      <Link
        to="/masters/customers"
        className="mb-4 inline-block text-blue-600 hover:underline dark:text-blue-400"
      >
        ← Back to customers
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold">Edit Customer</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Update customer contact details
        </p>
      </div>

      {isLoading && <Spinner />}

      {isError && (
        <p className="rounded-lg bg-red-100 p-4 text-red-700">
          {getErrorMessage(error)}
        </p>
      )}

      {!isLoading && !isError && customer && (
        <CustomerForm
          customer={customer}
          updateCustomer={updateCustomer}
          onCancel={() => navigate("/masters/customers")}
        />
      )}
    </div>
  );
};

export default EditCustomer;
