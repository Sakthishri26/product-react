import { Link, useNavigate } from "react-router-dom";
import { useInventoryProducts, useAddInventoryEntry } from "../../hooks/useInventory";
import { getErrorMessage } from "../../api/axios";
import Spinner from "../../components/Spinner";
import InventoryForm from "./InventoryForm";

function AddInventory() {
  const navigate = useNavigate();
  const productsQuery = useInventoryProducts();
  const addEntry = useAddInventoryEntry();
  const products = productsQuery.data?.data ?? [];

  async function handleSubmit(data) {
    await addEntry.mutateAsync(data);
    navigate("/inventory");
  }

  return (
    <section className="mx-auto max-w-md">
      <Link
        to="/inventory"
        className="mb-4 inline-block text-blue-600 hover:underline dark:text-blue-400"
      >
        ← Back to inventory
      </Link>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-md dark:border-gray-700 dark:bg-gray-800">
        <h1 className="mb-4 text-center text-2xl font-bold">Add or Remove Stock</h1>

        {productsQuery.isLoading && <Spinner />}
        {productsQuery.error && (
          <p className="rounded bg-red-100 p-3 text-center text-red-700">
            {getErrorMessage(productsQuery.error)}
          </p>
        )}

        {!productsQuery.isLoading && !productsQuery.error && (
          <InventoryForm
            products={products}
            saving={addEntry.isPending}
            onSubmit={handleSubmit}
            onCancel={() => navigate("/inventory")}
          />
        )}
      </div>
    </section>
  );
}

export default AddInventory;
