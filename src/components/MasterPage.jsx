import { useState } from "react";
import { useForm } from "react-hook-form";
import { CircleCheck, CircleX, Pencil, Plus, Trash2 } from "lucide-react";
import usePermission from "../hooks/usePermission";
import { getErrorMessage } from "../api/axios";
import Table from "./Table";
import Badge from "./Badge";
import Modal from "./Modal";
import ConfirmModal from "./ConfirmModal";
import Input from "./Input";
import Button from "./Button";
import Spinner from "./Spinner";

function MasterForm({ fields, item, saving, onSubmit, onCancel }) {
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: Object.fromEntries(fields.map((f) => [f.name, item?.[f.name] ?? ""])),
  });

  async function submit(values) {
    setServerError("");
    try {
      await onSubmit(values);
    } catch (err) {
      setServerError(getErrorMessage(err)); // e.g. "Name already exists"
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="flex flex-col gap-3">
      {serverError && (
        <p className="rounded bg-red-100 p-2 text-center text-sm text-red-700">{serverError}</p>
      )}
      {fields.map((f) => (
        <Input
          key={f.name}
          label={f.label}
          error={errors[f.name]?.message}
          {...register(
            f.name,
            f.required
              ? {
                  required: `${f.label} is required`,
                  validate: (v) => v.trim() !== "" || `${f.label} is required`,
                }
              : {}
          )}
        />
      ))}
      <div className="flex gap-2">
        <Button type="submit" loading={saving} loadingText="Saving..." className="flex-1">
          {item ? "Update" : "Add"}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

// one page used for both Categories and Units
function MasterPage({ config }) {
  const { title, singular, fields, hooks, tableFields = fields } = config;
  const canManage = usePermission("MASTER_MANAGE");
  const [editing, setEditing] = useState(null); // "new" or an item
  const [deleting, setDeleting] = useState(null);

  const { data, isLoading, isError, error } = hooks.useList();
  const create = hooks.useCreate();
  const update = hooks.useUpdate();
  const setActive = hooks.useSetActive();
  const remove = hooks.useDelete();
  const items = data?.data ?? [];

  async function save(values) {
    if (editing === "new") {
      await create.mutateAsync(values);
    } else {
      await update.mutateAsync({ id: editing._id, data: values });
    }
    setEditing(null);
  }

  function confirmDelete() {
    remove.mutate(deleting._id); // "... is in use" comes back as a toast
    setDeleting(null);
  }

  const columns = [
    ...tableFields.map((f) => ({ header: f.label, render: (item) => item[f.name] || "-" })),
    {
      header: "Status",
      render: (item) => (
        <Badge color={item.isActive ? "green" : "gray"}>
          {item.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    canManage && {
      header: "Actions",
      render: (item) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActive.mutate({ id: item._id, active: !item.isActive })}
            title={`${item.isActive ? "Deactivate" : "Activate"} ${singular}`}
            aria-label={`${item.isActive ? "Deactivate" : "Activate"} ${singular} ${item.name}`}
            disabled={setActive.isPending}
            className={`rounded-lg border p-2 shadow-sm transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 ${
              item.isActive
                ? "border-rose-200 bg-rose-50 text-rose-700 hover:border-rose-300 hover:bg-rose-100 focus-visible:outline-rose-400 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900"
                : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-100 focus-visible:outline-emerald-400 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900"
            }`}
          >
            {item.isActive ? (
              <CircleX className="h-4 w-4" strokeWidth={1.8} />
            ) : (
              <CircleCheck className="h-4 w-4" strokeWidth={1.8} />
            )}
          </button>
          <button
            type="button"
            onClick={() => setEditing(item)}
            title="Edit"
            aria-label="Edit"
            className="rounded-lg border border-blue-200 bg-blue-50 p-2 text-blue-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-blue-900"
          >
            <Pencil className="h-4 w-4" strokeWidth={1.8} />
          </button>
          <button
            type="button"
            onClick={() => setDeleting(item)}
            title="Delete"
            aria-label="Delete"
            className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>
      ),
    },
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{title}</h1>
        {canManage && (
          <Button
            type="button"
            onClick={() => setEditing("new")}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-semibold tracking-normal transition hover:-translate-y-0.5"
          >
            <Plus size={18} strokeWidth={1.8} />
            Add {singular}
          </Button>
        )}
      </div>

      {isLoading && <Spinner />}
      {isError && <p className="text-center text-red-600">{getErrorMessage(error)}</p>}
      {!isLoading && !isError && (
        <Table columns={columns} rows={items} emptyText={`No ${title.toLowerCase()} yet.`} />
      )}

      {editing && (
        <Modal
          title={editing === "new" ? `Add ${singular}` : `Edit ${singular}`}
          onClose={() => setEditing(null)}
        >
          <MasterForm
            key={editing === "new" ? "new" : editing._id}
            fields={fields}
            item={editing === "new" ? null : editing}
            saving={create.isPending || update.isPending}
            onSubmit={save}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}

      {deleting && (
        <ConfirmModal
          message={`Delete "${deleting.name}"? If a product uses it, deactivate it instead.`}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}

export default MasterPage;