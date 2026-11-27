import { useState } from "react";
import { useForm } from "react-hook-form";
import { getErrorMessage } from "../api/axios";
import Input from "./Input";
import Select from "./Select";
import Button from "./Button";

const withCurrent = (list, current) =>
  current && !list.some((item) => item._id === current._id) ? [...list, current] : list;

function ProductForm({ product, categories, units, saving, onSubmit, onCancel }) {
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: product?.name ?? "",
      category: product?.category?._id ?? "",
      unit: product?.unit?._id ?? "",
      price: product ? String(product.price) : "",
      qty: product ? String(product.qty) : "",
    },
  });

  async function submit(values) {
    setServerError("");
    try {
      await onSubmit({
        name: values.name.trim(),
        category: values.category,
        unit: values.unit,
        price: Number(values.price),
        qty: Number(values.qty),
      });
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="flex flex-col gap-3">
      {serverError && (
        <p className="rounded bg-red-100 p-2 text-center text-sm text-red-700">{serverError}</p>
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
        {withCurrent(categories, product?.category).map((c) => (
          <option key={c._id} value={c._id}>
            {c.name}
          </option>
        ))}
      </Select>

      <Select
        label="Unit"
        error={errors.unit?.message}
        {...register("unit", { required: "Please choose a unit" })}
      >
        <option value="">Select unit</option>
        {withCurrent(units, product?.unit).map((u) => (
          <option key={u._id} value={u._id}>
            {u.name} ({u.code})
          </option>
        ))}
      </Select>

      <Input
        label="Price"
        type="number"
        step="0.01"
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

      <div className="flex gap-2">
        <Button type="submit" loading={saving} loadingText="Saving..." className="flex-1">
          {product ? "Update" : "Add product"}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export default ProductForm;
