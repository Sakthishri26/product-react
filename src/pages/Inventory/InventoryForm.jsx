import { useState } from "react";
import { useForm } from "react-hook-form";
import { getErrorMessage } from "../../api/axios";
import Input from "../../components/Input";
import Select from "../../components/Select";
import Button from "../../components/Button";


function InventoryForm({ products, saving, onSubmit, onCancel }) {
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ defaultValues: { product: "", action: "ADD", quantity: "" } });

  
  const selected = products.find((p) => p._id === watch("product"));
  const action = watch("action");
  const quantity = Number(watch("quantity")) || 0;
  const unit = selected?.unit?.code || "";
  const newTotal = selected ? selected.qty + (action === "ADD" ? quantity : -quantity) : null;

  async function submit(values) {
    setServerError("");
    try {
      await onSubmit({
        product: values.product,
        action: values.action,
        quantity: Number(values.quantity),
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

      <Select
        label="Product"
        error={errors.product?.message}
        {...register("product", { required: "Please select a product" })}
      >
        <option value="">Select product</option>
        {products.map((p) => (
          <option key={p._id} value={p._id}>
            {p.name} (stock: {p.qty} {p.unit?.code})
          </option>
        ))}
      </Select>

      <Select label="Add or remove" {...register("action")}>
        <option value="ADD">Add (+)</option>
        <option value="REMOVE">Remove (-)</option>
      </Select>

      <Input
        label="Count"
        type="number"
        placeholder="e.g. 10"
        error={errors.quantity?.message}
        {...register("quantity", {
          required: "Count is required",
          validate: (v) => {
            const n = Number(v);
            if (!Number.isInteger(n) || n < 1) return "Count must be a whole number, at least 1";
            if (action === "REMOVE" && selected && n > selected.qty) {
              return `Only ${selected.qty} in stock`;
            }
            return true;
          },
        })}
      />

      {selected && quantity > 0 && (
        <p className={`text-sm ${newTotal < 0 ? "text-red-600" : "text-gray-600 dark:text-gray-300"}`}>
          Current: {selected.qty} {unit} → New total: {newTotal} {unit}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" loading={saving} loadingText="Saving..." className="flex-1">
          Save
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export default InventoryForm;