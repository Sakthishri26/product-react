import ProductRow from "./ProductRow";

function ProductTable({ products, onEdit, onDelete, canEdit, canDelete, startIndex = 0 }) {
  if (products.length === 0) {
    return <p className="py-6 text-center text-gray-500">No products found.</p>;
  }

  return (
    <div className="mx-auto w-full overflow-x-auto rounded-lg shadow-md">
      <table className="w-full min-w-[700px] border-collapse bg-white text-center dark:bg-gray-800">
        <thead className="bg-gray-900 text-white dark:bg-black">
          <tr>
            <th className="px-4 py-3">S.No</th>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Price</th>
            <th className="px-4 py-3">Qty</th>
            <th className="px-4 py-3">Unit</th>  
            <th className="px-4 py-3">Created by</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p, index) => (
            <ProductRow
              key={p._id}
              product={p}
              index={startIndex + index}
              onEdit={onEdit}
              onDelete={onDelete}
              canEdit={canEdit}
              canDelete={canDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ProductTable;