import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { readError, readData, friendlyError } from "../utils/api";
import ProductForm from "../components/ProductForm";
import Spinner from "../components/Spinner";

function AddProduct() {
  const { authFetch } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [masterError, setMasterError] = useState("");

  useEffect(() => {
    async function loadMasters() {
      try {
        const categoryResponse = await authFetch("/categories?active=true");
        if (!categoryResponse.ok) {
          throw new Error(await readError(categoryResponse, "Can't load categories"));
        }
        setCategories(await readData(categoryResponse));
      } catch (err) {
        setMasterError(friendlyError(err));
      } finally {
        setLoading(false);
      }
    }
    loadMasters();
  }, [authFetch]);

  async function handleSave(product) {
    try {
      const response = await authFetch("/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product),
      });
      if (!response.ok) {
        throw new Error(await readError(response, "Request failed"));
      }
      toast.success("Product added");
      navigate("/products");
      return null;
    } catch (err) {
      const message = friendlyError(err);
      toast.error(message);
      return message;
    }
  }

  return (
    <section className="mx-auto max-w-md">
      <Link
        to="/products"
        className="mb-4 inline-block text-blue-600 hover:underline dark:text-blue-400"
      >
        ← Back to products
      </Link>
      <h1 className="mb-2 text-center text-2xl font-bold">Add Product</h1>
      {loading && <Spinner />}
      {!loading && masterError && (
        <p className="rounded bg-red-100 p-3 text-center text-red-700">{masterError}</p>
      )}
      {!loading && !masterError && (
        <ProductForm
          editingProduct={null}
          categories={categories}
          onSave={handleSave}
          onCancel={() => navigate("/products")}
        />
      )}
    </section>
  );
}

export default AddProduct;