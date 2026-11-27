import { useParams, Link } from "react-router-dom";
import { useProduct } from "../../hooks/useProducts";
import { getErrorMessage } from "../../api/axios";
import { formatPrice, formatDate } from "../../utils/format";
import Spinner from "../../components/Spinner";

function ProductDetails() {
  const { id } = useParams();
  const { data, isLoading, isError, error } = useProduct(id);
  const product = data?.data;

 
  const notFound = isError && [400, 404].includes(error.response?.status);

  return (
    <section className="mx-auto max-w-lg">
      <Link to="/products" className="mb-6 inline-block text-blue-600 hover:underline dark:text-blue-400">
        ← Back to products
      </Link>

      {isLoading && <Spinner />}

      {notFound && (
        <p className="rounded-lg bg-red-100 p-6 text-center text-xl text-red-700">Product not found</p>
      )}
      {isError && !notFound && (
        <p className="rounded-lg bg-red-100 p-6 text-center text-xl text-red-700">
          {getErrorMessage(error)}
        </p>
      )}

      {product && (
        <div className="rounded-lg border border-gray-200 bg-white p-8 shadow-md dark:border-gray-700 dark:bg-gray-800">
          <h1 className="mb-2 text-3xl font-bold">{product.name}</h1>
          <p className="mb-4 text-gray-500 dark:text-gray-400">
            {product.category?.name || "No category"}
          </p>
          <p className="mb-4 text-3xl font-bold text-blue-600 dark:text-blue-400">
            {formatPrice(product.price)}
          </p>

          <dl className="grid grid-cols-2 gap-3 text-gray-700 dark:text-gray-300">
            <dt className="font-medium">Quantity in stock</dt>
            <dd>
              {product.qty} {product.unit?.code}
            </dd>
            <dt className="font-medium">Stock value</dt>
            <dd>{formatPrice(product.price * product.qty)}</dd>
            <dt className="font-medium">Created by</dt>
            <dd>{product.createdBy?.name || "Unknown"}</dd>
            <dt className="font-medium">Added on</dt>
            <dd>{formatDate(product.createdAt)}</dd>
          </dl>
        </div>
      )}
    </section>
  );
}

export default ProductDetails;
