import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { readError, readData, friendlyError } from "../utils/api";
import ProductForm from "../components/ProductForm";
import ProductFilters from "../components/ProductFilters";
import ProductTable from "../components/ProductTable";
import ConfirmModal from "../components/ConfirmModal";
import Spinner from "../components/Spinner";

function Products() {
  const { authFetch, hasPermission } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const formRef = useRef(null);
  const [categoryList, setCategoryList] = useState([]);

const loadMasters = useCallback(async () => {
  try {
    const categoryResponse = await authFetch("/categories?active=true");
    if (categoryResponse.ok) setCategoryList(await readData(categoryResponse));
  } catch {
    setCategoryList([]);
  }
}, [authFetch]);

const loadProducts = useCallback(async () => {
  try {
    const response = await authFetch("/products?limit=100");
    if (!response.ok) {
      throw new Error(await readError(response, "Can't load products"));
    }
    setProducts(await readData(response));
    setError("");
  } catch (err) {
    setError(friendlyError(err));
  } finally {
    setLoading(false);
  }
}, [authFetch]);

useEffect(() => {
  const timeoutId = setTimeout(() => {
    loadProducts();
    loadMasters();
  }, 0);
  return () => clearTimeout(timeoutId);
}, [loadMasters, loadProducts]);

  
  async function handleSave(product) {
    const isEditing = editingProduct !== null;
    const path = isEditing ? `/products/${editingProduct._id}` : "/products";

    try {
      const response = await authFetch(path, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product),
      });
      if (!response.ok) {
        throw new Error(await readError(response, "Request failed"));
      }
      toast.success(isEditing ? "Product updated" : "Product added");
      setEditingProduct(null);
      await loadProducts();
      return null;
    } catch (err) {
      const message = friendlyError(err);
      toast.error(message); 
      return message;
    }
  }

  async function confirmDelete() {
    const id = deleteId;
    setDeleteId(null);

    try {
      const response = await authFetch(`/products/${id}`, { method: "DELETE" });
      if (!response.ok) {
        throw new Error(await readError(response, "Delete failed"));
      }
      toast.success("Product deleted");
      await loadProducts();
    } catch (err) {
      toast.error(friendlyError(err));
    }
  }

  
  function handleEdit(product) {
    setEditingProduct(product);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  }

  const categories = [
  "All",
  ...new Set(products.map((p) => p.category?.name).filter(Boolean)),
];

  const filteredProducts = products
   .filter((p) => String(p.name || "").toLowerCase().includes(search.trim().toLowerCase()))
   .filter((p) => categoryFilter === "All" || p.category?.name === categoryFilter);

  const visibleProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "price-asc") return a.price - b.price;
    if (sortBy === "price-desc") return b.price - a.price;
    if (sortBy === "qty-asc") return a.qty - b.qty;
    if (sortBy === "qty-desc") return b.qty - a.qty;
    return 0;
  });

  const totalStockValue = products.reduce(
    (sum, p) => sum + Number(p.price || 0) * Number(p.qty || 0),
    0
  );

  
  const showEditForm = editingProduct !== null;

  return (
    <div>
      <section className="mx-auto max-w-5xl text-center">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">Products</h1>
          {hasPermission("PRODUCT_CREATE") && (
            <button
              type="button"
              onClick={() => navigate("/products/new")}
              className="rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold tracking-wide text-white shadow-md shadow-blue-900/15 transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            >
              Add Product
            </button>
          )}
        </div>

        {loading && <Spinner />}
        {error && <p className="text-red-600">{error}</p>}
        {!loading && (
          <>
            <ProductFilters
              search={search}
              onSearchChange={setSearch}
              category={categoryFilter}
              onCategoryChange={setCategoryFilter}
              categories={categories}
              sortBy={sortBy}
              onSortChange={setSortBy}
            />

            <ProductTable
              products={visibleProducts}
              onEdit={handleEdit}
              onDelete={setDeleteId}
              canEdit={hasPermission("PRODUCT_EDIT")}
              canDelete={hasPermission("PRODUCT_DELETE")}
            />

            <p className="mt-4 text-xl font-bold">
              Total stock value: ₹{totalStockValue.toFixed(2)}
            </p>

            {showEditForm && (
              <div ref={formRef} className="mt-8 flex justify-center">
                <ProductForm
                  key={editingProduct ? editingProduct._id : "new"}
                  editingProduct={editingProduct}
                  categories={categoryList}
                  onSave={handleSave}
                  onCancel={() => setEditingProduct(null)}
                />
              </div>
            )}
          </>
        )}
      </section>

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