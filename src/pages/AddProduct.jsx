import { Link, useNavigate } from "react-router-dom";
import { useCategories } from "../hooks/useCategories";
import { useUnits } from "../hooks/useUnits";
import { useCreateProduct } from "../hooks/useProducts";
import { getErrorMessage } from "../api/axios";
import ProductForm from "../components/ProductForm";
import Spinner from "../components/Spinner";

function AddProduct() {
  const navigate = useNavigate();
  const categoriesQuery = useCategories({ active: true });
  const unitsQuery = useUnits({ active: true });
  const createProduct = useCreateProduct();

  const categories = categoriesQuery.data?.data ?? [];
  const units = unitsQuery.data?.data ?? [];
  const isLoading = categoriesQuery.isLoading || unitsQuery.isLoading;
  const error = categoriesQuery.error || unitsQuery.error;

  async function handleSubmit(data) {
    await createProduct.mutateAsync(data);
    navigate("/products");
  }

  return (
    <section className="mx-auto max-w-md">
      <Link
        to="/products"
        className="mb-4 inline-block text-blue-600 hover:underline dark:text-blue-400"
      >
        ← Back to products
      </Link>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-md dark:border-gray-700 dark:bg-gray-800">
        <h1 className="mb-4 text-center text-2xl font-bold">Add Product</h1>

        {isLoading && <Spinner />}
        {error && (
          <p className="rounded bg-red-100 p-3 text-center text-red-700">
            {getErrorMessage(error)}
          </p>
        )}

        {!isLoading && !error && (
          <ProductForm
            product={null}
            categories={categories}
            units={units}
            saving={createProduct.isPending}
            onSubmit={handleSubmit}
            onCancel={() => navigate("/products")}
          />
        )}
      </div>
    </section>
  );
}

export default AddProduct;
