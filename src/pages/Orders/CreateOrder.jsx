import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Search, UserCheck, X } from "lucide-react";
import api from "../../api/axios";
import Button from "../../components/Button";

const CreateOrder = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Customer search & selection state
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerDropdownOpen, setCustomerDropdownOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Order product rows state (each row has its own search text & dropdown open state)
  const [rows, setRows] = useState([
    { productId: "", productSearch: "", dropdownOpen: false, quantity: 1 },
  ]);
  const [error, setError] = useState("");

  // Fetch customers for searchable dropdown
  const { data: customerRes } = useQuery({
    queryKey: ["customers-dropdown", customerSearch],
    queryFn: () =>
      api.get("/customers", {
        params: { page: 1, limit: 20, search: customerSearch },
      }),
  });

  const customers = Array.isArray(customerRes)
    ? customerRes
    : Array.isArray(customerRes?.data)
      ? customerRes.data
      : [];

  // Fetch products (using limit: 100 and extracting any nested array shape)
  const { data: productRes } = useQuery({
    queryKey: ["products-for-order"],
    queryFn: () => api.get("/products", { params: { page: 1, limit: 100 } }),
  });

  const products = useMemo(() => {
    const raw = productRes?.data ?? productRes;
    if (Array.isArray(raw)) return raw;
    if (Array.isArray(raw?.items)) return raw.items;
    if (Array.isArray(raw?.products)) return raw.products;
    if (Array.isArray(raw?.docs)) return raw.docs;
    const foundArray = Object.values(raw || {}).find((v) => Array.isArray(v));
    return foundArray || [];
  }, [productRes]);

  const productMap = useMemo(() => {
    const map = new Map();
    products.forEach((p) => map.set(p._id, p));
    return map;
  }, [products]);

  const computedRows = useMemo(() => {
    return rows.map((row) => {
      const product = productMap.get(row.productId);
      const unitPrice = product?.price || 0;
      const availableStock = product?.qty ?? 0;
      const qty = Number(row.quantity) || 0;
      const lineTotal = unitPrice * qty;
      const exceedsStock = Boolean(product && qty > availableStock);

      // Filter products for this row's search input
      const query = row.productSearch.trim().toLowerCase();
      const filteredProducts = query
        ? products.filter((p) => p.name.toLowerCase().includes(query))
        : products;

      return {
        ...row,
        product,
        unitPrice,
        availableStock,
        lineTotal,
        exceedsStock,
        filteredProducts,
      };
    });
  }, [rows, productMap, products]);

  const orderTotal = useMemo(
    () => computedRows.reduce((sum, r) => sum + r.lineTotal, 0),
    [computedRows]
  );

  const handleSelectCustomer = (customer) => {
    setSelectedCustomer(customer);
    setCustomerSearch(customer.name);
    setCustomerDropdownOpen(false);
    setError("");
  };

  const handleClearCustomer = () => {
    setSelectedCustomer(null);
    setCustomerSearch("");
  };

  const handleSelectProduct = (index, prod) => {
    setError("");
    setRows((prev) =>
      prev.map((row, idx) =>
        idx === index
          ? {
              ...row,
              productId: prod._id,
              productSearch: prod.name,
              dropdownOpen: false,
            }
          : row
      )
    );
  };

  const handleProductSearchChange = (index, value) => {
    setError("");
    setRows((prev) =>
      prev.map((row, idx) =>
        idx === index
          ? {
              ...row,
              productId: "",
              productSearch: value,
              dropdownOpen: true,
            }
          : row
      )
    );
  };

  const handleToggleProductDropdown = (index, isOpen) => {
    setRows((prev) =>
      prev.map((row, idx) =>
        idx === index ? { ...row, dropdownOpen: isOpen } : row
      )
    );
  };

  const handleClearProduct = (index) => {
    setRows((prev) =>
      prev.map((row, idx) =>
        idx === index
          ? { ...row, productId: "", productSearch: "", dropdownOpen: true }
          : row
      )
    );
  };

  const handleQuantityChange = (index, value) => {
    setError("");
    setRows((prev) =>
      prev.map((row, idx) =>
        idx === index ? { ...row, quantity: value } : row
      )
    );
  };

  const handleAddRow = () => {
    setRows((prev) => [
      ...prev,
      { productId: "", productSearch: "", dropdownOpen: false, quantity: 1 },
    ]);
  };

  const handleRemoveRow = (index) => {
    if (rows.length === 1) return;
    setRows((prev) => prev.filter((_, idx) => idx !== index));
  };

  const { mutate, isPending } = useMutation({
    mutationFn: (payload) => api.post("/orders", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["products-for-order"] });
      navigate("/orders");
    },
    onError: (err) => {
      setError(
        err?.response?.data?.message || err?.message || "Failed to place order"
      );
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!selectedCustomer) {
      setError("Please search and select a customer from the dropdown.");
      return;
    }

    const validItems = computedRows.filter((r) => r.productId);
    if (validItems.length === 0) {
      setError("Please search and select at least one product.");
      return;
    }

    const qtyByProduct = new Map();
    for (const item of validItems) {
      if (item.quantity < 1) {
        setError(`Quantity for "${item.product.name}" must be at least 1.`);
        return;
      }
      const totalQty =
        (qtyByProduct.get(item.productId) || 0) + Number(item.quantity);
      qtyByProduct.set(item.productId, totalQty);

      if (totalQty > item.availableStock) {
        setError(
          `Cannot order ${totalQty} of "${item.product.name}". Only ${item.availableStock} left in stock.`
        );
        return;
      }
    }

    mutate({
      customer: selectedCustomer._id,
      customerName: selectedCustomer.name,
      customerPhone: selectedCustomer.phone,
      customerAddress: selectedCustomer.address,
      items: validItems.map((item) => ({
        product: item.productId,
        quantity: Number(item.quantity),
      })),
    });
  };

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        to="/orders"
        className="mb-4 inline-block text-blue-600 hover:underline dark:text-blue-400"
      >
        ← Back to orders
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold">Create Order</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Select a customer and search products to place a new order
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-600 dark:border-red-800 dark:bg-red-900/30 dark:text-red-400">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Customer Search Dropdown */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-3 text-base font-semibold">1. Customer Details</h2>

          <div className="relative">
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Search Customer by Name
            </label>
            <div className="relative">
              <Search
                size={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Type customer name to search..."
                value={customerSearch}
                onFocus={() => setCustomerDropdownOpen(true)}
                onChange={(e) => {
                  setCustomerSearch(e.target.value);
                  setSelectedCustomer(null);
                  setCustomerDropdownOpen(true);
                }}
                className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-10 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
              {customerSearch && (
                <button
                  type="button"
                  onClick={handleClearCustomer}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {customerDropdownOpen && !selectedCustomer && (
              <div className="absolute z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg dark:border-gray-600 dark:bg-gray-800">
                {customers.length === 0 ? (
                  <div className="px-4 py-3 text-sm text-gray-500">
                    No matching customers found.
                  </div>
                ) : (
                  customers.map((cust) => (
                    <button
                      key={cust._id}
                      type="button"
                      onClick={() => handleSelectCustomer(cust)}
                      className="flex w-full flex-col border-b border-gray-100 px-4 py-2.5 text-left transition hover:bg-blue-50 last:border-b-0 dark:border-gray-700 dark:hover:bg-gray-700"
                    >
                      <span className="font-medium text-gray-900 dark:text-white">
                        {cust.name}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {cust.phone} • {cust.address}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {selectedCustomer && (
            <div className="mt-4 flex items-start justify-between rounded-lg border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-800 dark:bg-blue-900/20">
              <div className="flex items-start gap-3">
                <UserCheck
                  className="mt-0.5 text-blue-600 dark:text-blue-400"
                  size={20}
                />
                <div className="space-y-1 text-sm">
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {selectedCustomer.name}
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    <span className="font-medium">Phone:</span>{" "}
                    {selectedCustomer.phone}
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    <span className="font-medium">Address:</span>{" "}
                    {selectedCustomer.address}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClearCustomer}
                className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                Change
              </button>
            </div>
          )}
        </div>

        {/* Section 2: Order Items with Searchable Product Dropdown */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold">2. Order Items</h2>
            <button
              type="button"
              onClick={handleAddRow}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400"
            >
              <Plus size={16} />
              Add Product
            </button>
          </div>

          <div className="overflow-visible">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-gray-600 dark:border-gray-700 dark:text-gray-300">
                  <th className="pb-2 pr-3">Product (Search)</th>
                  <th className="pb-2 px-3">Unit Price</th>
                  <th className="pb-2 px-3">Available</th>
                  <th className="pb-2 px-3 w-28">Quantity</th>
                  <th className="pb-2 px-3 text-right">Line Total</th>
                  <th className="pb-2 pl-2 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {computedRows.map((row, index) => (
                  <tr key={index}>
                    {/* Searchable Product Dropdown Cell */}
                    <td className="relative py-3 pr-3 min-w-[240px]">
                      <div className="relative">
                        <Search
                          size={15}
                          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          type="text"
                          placeholder="Search product name..."
                          value={row.productSearch}
                          onFocus={() =>
                            handleToggleProductDropdown(index, true)
                          }
                          onChange={(e) =>
                            handleProductSearchChange(index, e.target.value)
                          }
                          className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-8 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        />
                        {row.productSearch && (
                          <button
                            type="button"
                            onClick={() => handleClearProduct(index)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>

                      {row.dropdownOpen && !row.productId && (
                        <div className="absolute left-0 right-3 z-30 mt-1 max-h-56 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg dark:border-gray-600 dark:bg-gray-800">
                          {row.filteredProducts.length === 0 ? (
                            <div className="px-3 py-2.5 text-xs text-gray-500">
                              No products found.
                            </div>
                          ) : (
                            row.filteredProducts.map((prod) => {
                              const stk = prod.qty ?? 0;
                              const outOfStock = stk <= 0;
                              return (
                                <button
                                  key={prod._id}
                                  type="button"
                                  disabled={outOfStock}
                                  onClick={() =>
                                    handleSelectProduct(index, prod)
                                  }
                                  className={`flex w-full items-center justify-between border-b border-gray-100 px-3 py-2 text-left text-xs last:border-b-0 dark:border-gray-700 ${
                                    outOfStock
                                      ? "cursor-not-allowed opacity-50"
                                      : "hover:bg-blue-50 dark:hover:bg-gray-700"
                                  }`}
                                >
                                  <div>
                                    <p className="font-medium text-gray-900 dark:text-white">
                                      {prod.name}
                                    </p>
                                    <p className="text-gray-500 dark:text-gray-400">
                                      ₹{Number(prod.price).toFixed(2)}
                                    </p>
                                  </div>
                                  <span
                                    className={`rounded-full px-2 py-0.5 font-medium ${
                                      outOfStock
                                        ? "bg-red-100 text-red-700"
                                        : "bg-green-100 text-green-700"
                                    }`}
                                  >
                                    {outOfStock ? "Out of stock" : `${stk} left`}
                                  </span>
                                </button>
                              );
                            })
                          )}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-3 font-medium">
                      ₹{row.unitPrice.toFixed(2)}
                    </td>

                    <td className="py-3 px-3">
                      {row.product ? (
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            row.availableStock > 0
                              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                              : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                          }`}
                        >
                          {row.availableStock} left
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>

                    <td className="py-3 px-3">
                      <input
                        type="number"
                        min="1"
                        max={row.availableStock || undefined}
                        value={row.quantity}
                        onChange={(e) =>
                          handleQuantityChange(index, e.target.value)
                        }
                        className={`w-24 rounded-lg border px-2.5 py-1.5 text-sm focus:outline-none dark:bg-gray-700 dark:text-white ${
                          row.exceedsStock
                            ? "border-red-500 ring-1 ring-red-400"
                            : "border-gray-300 dark:border-gray-600"
                        }`}
                        required
                      />
                    </td>

                    <td className="py-3 px-3 text-right font-semibold">
                      ₹{row.lineTotal.toFixed(2)}
                    </td>

                    <td className="py-3 pl-2 text-right">
                      {rows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveRow(index)}
                          className="rounded p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                          title="Remove item"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-4 dark:border-gray-700">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Order Number will be generated automatically (e.g., ORD-0001)
            </span>
            <div className="text-right">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Order Total:{" "}
              </span>
              <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                ₹{orderTotal.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate("/orders")}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={isPending}
            loadingText="Placing Order..."
          >
            Place Order
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateOrder;
