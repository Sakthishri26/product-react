import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";

function ProductRow({ product, index, onEdit, onDelete, canEdit, canDelete }) {
  return (
    <tr className="border-b border-gray-200 odd:bg-white even:bg-gray-100 hover:bg-blue-50 dark:border-gray-700 dark:odd:bg-gray-800 dark:even:bg-gray-700 dark:hover:bg-gray-600">
      <td className="px-4 py-3">{index + 1}</td>
      <td className="px-4 py-3">
        <Link
          to={`/products/${product._id}`}
          className="font-medium text-blue-600 hover:underline dark:text-blue-400"
        >
          {product.name}
        </Link>
      </td>
      <td className="px-4 py-3">{product.category?.name || "-"}</td>
      <td className="px-4 py-3">₹{Number(product.price).toFixed(2)}</td>
      <td className="px-4 py-3">{product.qty}</td>
      <td className="px-4 py-3">{product.unit?.code || "-"}</td>
      <td className="px-4 py-3">{product.createdBy?.name || "-"}</td>
      <td className="px-4 py-3">
        <div className="flex justify-center gap-2">
          {canEdit && (
            <button
              type="button"
              onClick={() => onEdit(product)}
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
              onClick={() => onDelete(product._id)}
              title="Delete"
              aria-label="Delete"
              className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.8} />
            </button>
          )}
          {!canEdit && !canDelete && <span className="text-gray-400">-</span>}
        </div>
      </td>
    </tr>
  );
}

export default ProductRow;
