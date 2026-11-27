import { useState } from "react";
import { useForm } from "react-hook-form";
import Input from "./Input";
import Select from "./Select";
import Button from "./Button";

const emptyForm = { name: "", category: "", price: "", qty: "" };

function ProductForm({ editingProduct, categories, onSave, onCancel }) {
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: editingProduct
      ? {
          name: editingProduct.name,
          category: editingProduct.category?._id || "",
          price: String(editingProduct.price),
          qty: String(editingProduct.qty),
        }
      : emptyForm,
  });

  async function submit(values) {
    setServerError("");
    const message = await onSave({
      name: values.name.trim(),
      category: values.category,
      price: Number(values.price),
      qty: Number(values.qty),
    });

    if (message) {
      setServerError(message);
    } else {
      reset(emptyForm);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(submit)}
      noValidate
      className="mx-auto my-6 flex w-full max-w-md flex-col gap-3 rounded-lg bg-white p-6 shadow-md dark:bg-gray-800"
    >
      <h2 className="text-center text-2xl font-bold">
        {editingProduct ? "Edit Product" : "Add Product"}
      </h2>

      {serverError && (
        <p className="rounded bg-red-100 p-2 text-center text-sm text-red-700">
          {serverError}
        </p>
      )}

      <Input
        label="Name"
        placeholder="Product name"
        error={errors.name?.message}
        {...register("name", {
          required: "Name is required",
          validate: (v) => v.trim() !== "" || "Name is required",
        })}
      />

      <Select
        label="Category"
        error={errors.category?.message}
        {...register("category", { required: "Please choose a category" })}
      >
        <option value="">Select category</option>
        {categories.map((c) => (
          <option key={c._id} value={c._id}>
            {c.name}
          </option>
        ))}
      </Select>

      <Input
        label="Price"
        type="number"
        placeholder="Price"
        error={errors.price?.message}
        {...register("price", {
          required: "Price is required",
          validate: (v) => Number(v) > 0 || "Price must be a positive number",
        })}
      />

      <Input
        label="Quantity"
        type="number"
        placeholder="Quantity"
        error={errors.qty?.message}
        {...register("qty", {
          required: "Quantity is required",
          min: { value: 0, message: "Quantity can't be negative" },
          validate: (v) => Number.isInteger(Number(v)) || "Quantity must be a whole number",
        })}
      />

      <Button type="submit" loading={isSubmitting} loadingText="Saving..." className="w-full">
        {editingProduct ? "Update" : "Add"}
      </Button>

      {editingProduct && (
        <Button type="button" variant="secondary" onClick={onCancel} className="w-full">
          Cancel
        </Button>
      )}
    </form>
  );
}

export default ProductForm;