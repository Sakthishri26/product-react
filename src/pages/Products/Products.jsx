import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { PackagePlus, Pencil, Trash2 } from "lucide-react";
import usePermission from "../../hooks/usePermission";
import useDebounce from "../../hooks/useDebounce";
import {
  useProducts,
  useProductSummary,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
} from "../../hooks/useProducts";
import { useCategories } from "../../hooks/useCategories";
import { useUnits } from "../../hooks/useUnits";
import { getErrorMessage } from "../../api/axios";
import { formatPrice } from "../../utils/format";
import { fieldClass } from "../../utils/styles";
import Table from "../../components/Table";
import Pagination from "../../components/Pagination";
import Modal from "../../components/Modal";
import ConfirmModal from "../../components/ConfirmModal";
import Spinner from "../../components/Spinner";
import ProductForm from "../../components/ProductForm";

const LIMIT = 10;

const SORTS = [
  { value: "", label: "Newest first" },
  { value: "price", label: "Price: Low to High" },
  { value: "-price", label: "Price: High to Low" },
  { value: "qty", label: "Quantity: Low to High" },
  { value: "-qty", label: "Quantity: High to Low" },
  { value: "name", label: "Name: A to Z" },
  { value: "-name", label: "Name: Z to A" },
];

function Products() {
  const canCreate = usePermission("PRODUCT_CREATE");
  const canEdit = usePermission("PRODUCT_EDIT");
  const canDelete = usePermission("PRODUCT_DELETE");

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("");
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const debouncedSearch = useDebounce(search);
  const params = {
    page,
    limit: LIMIT,
    search: debouncedSearch.trim() || undefined,
    category: category || undefined,
    sort: sort || undefined,
  };

  const { data: result, isLoading, isError, error, isPlaceholderData } = useProducts(params);
  const products = result?.data ?? [];
  const pagination = result?.pagination;

  const summary = useProductSummary();
  const allCategories = useCategories().data?.data ?? []; // the filter lists every category
  const activeCategories = useCategories({ active: true }).data?.data ?? []; // the form only active ones
  const activeUnits = useUnits({ active: true }).data?.data ?? [];

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const mastersReady = activeCategories.length > 0 && activeUnits.length > 0;

  // if the last item of the last page was deleted, step back one page
  useEffect(() => {
    if (pagination && pagination.totalPages > 0 && page > pagination.totalPages) {
      setPage(pagination.totalPages);
    }
  }, [pagination, page]);

  function changeFilter(setter, value) {
    setter(value);
    setPage(1);
  }

  async function handleSubmit(data) {
    if (editing === "new") {
      await createProduct.mutateAsync(data);
    } else {
      await updateProduct.mutateAsync({ id: editing._id, data });
    }
    setEditing(null);
  }

  function confirmDelete() {
    deleteProduct.mutate(deleteId);
    setDeleteId(null);
  }

  const shownPage = pagination?.page ?? page;
  const columns = [
    {
      header: "Name",
      render: (p) => (
        <Link
          to={`/products/${p._id}`}
          className="font-medium text-blue-600 hover:underline dark:text-blue-400"
        >
          {p.name}
        </Link>
      ),
    },
    { header: "Category", render: (p) => p.category?.name || "-" },
    { header: "Price", render: (p) => formatPrice(p.price) },
    { header: "Qty", render: (p) => `${p.qty} ${p.unit?.code || ""}`.trim() },
    { header: "Created by", render: (p) => p.createdBy?.name || "Unknown" },
    (canEdit || canDelete) && {
      header: "Actions",
      render: (p) => (
        <div className="flex gap-2">
          {canEdit && (
            <button
              type="button"
              onClick={() => setEditing(p)}
              title="Edit"
              aria-label="Edit"
              className="rounded-lg border border-blue-200 bg-blue-50 p-2 text-blue-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-blue-900"
            >
              <Pencil className="h-4 w-4" strokeWidth={1.8} />
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={() => setDeleteId(p._id)}
              title="Delete"
              aria-label="Delete"
              className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.8} />
            </button>
          )}
        </div>
      ),
    },
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Products</h1>
        {canCreate && (
          <button
            type="button"
            onClick={() => setEditing("new")}
            disabled={!mastersReady}
            title={mastersReady ? "" : "Add an active category and unit first"}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 font-semibold text-white shadow-sm shadow-blue-900/15 transition hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <PackagePlus size={18} strokeWidth={1.8} />
            Add product
          </button>
        )}
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(e) => changeFilter(setSearch, e.target.value)}
          placeholder="Search by name..."
          className={`${fieldClass} w-full sm:w-64`}
        />
        <select
          value={category}
          onChange={(e) => changeFilter(setCategory, e.target.value)}
          className={fieldClass}
        >
          <option value="">All categories</option>
          {allCategories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => changeFilter(setSort, e.target.value)}
          className={fieldClass}
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {isLoading && <Spinner />}
      {isError && <p className="text-center text-red-600">{getErrorMessage(error)}</p>}

      {!isLoading && !isError && (
        <div className={isPlaceholderData ? "opacity-60" : ""}>
          <Table
            columns={columns}
            rows={products}
            emptyText="No products found."
            startIndex={(shownPage - 1) * LIMIT}
          />
          <Pagination pagination={pagination} onPageChange={setPage} disabled={isPlaceholderData} />
        </div>
      )}

      {summary.data && (
        <p className="mt-4 text-center text-xl font-bold">
          Total stock value: {formatPrice(summary.data.data.stockValue)}
        </p>
      )}

      {editing && (
        <Modal
          title={editing === "new" ? "Add product" : "Edit product"}
          onClose={() => setEditing(null)}
        >
          <ProductForm
            key={editing === "new" ? "new" : editing._id}
            product={editing === "new" ? null : editing}
            categories={activeCategories}
            units={activeUnits}
            saving={createProduct.isPending || updateProduct.isPending}
            onSubmit={handleSubmit}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}

      {deleteId && (
        <ConfirmModal
          message="This will permanently delete the product."
          onConfirm={confirmDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}

export default Products;
