const fieldClass =
  "rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white";

function ProductFilters({ search, onSearchChange, category, onCategoryChange, categories, sortBy, onSortChange }) {
  return (
    <div className="mb-5 flex flex-wrap justify-center gap-3">
      <input
        type="text"
        placeholder="Search by name..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className={`${fieldClass} w-full sm:w-64`}
      />

      <select value={category} onChange={(e) => onCategoryChange(e.target.value)} className={fieldClass}>
        <option value="">All categories</option>
        {categories.map((c) => (
          <option key={c._id} value={c._id}>{c.name}</option>
        ))}
      </select>

      <select value={sortBy} onChange={(e) => onSortChange(e.target.value)} className={fieldClass}>
        <option value="">Newest first</option>
        <option value="price">Price: Low to High</option>
        <option value="-price">Price: High to Low</option>
        <option value="qty">Quantity: Low to High</option>
        <option value="-qty">Quantity: High to Low</option>
      </select>
    </div>
  );
}

export default ProductFilters;