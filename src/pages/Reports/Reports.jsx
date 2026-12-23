import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, AlertTriangle, TrendingUp, Award, Layers } from "lucide-react";
import api from "../../api/axios";
import Button from "../../components/Button";
import Spinner from "../../components/Spinner";

const Reports = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [exporting, setExporting] = useState(false);

  // 1. Sales Summary
  const { data: salesRes, isLoading: loadingSales } = useQuery({
    queryKey: ["report-sales-summary", startDate, endDate],
    queryFn: () =>
      api.get("/reports/sales-summary", {
        params: {
          ...(startDate ? { startDate } : {}),
          ...(endDate ? { endDate } : {}),
        },
      }),
  });

  // 2. Top 5 Products
  const { data: topRes, isLoading: loadingTop } = useQuery({
    queryKey: ["report-top-products"],
    queryFn: () => api.get("/reports/top-products"),
  });

  // 3. Category Revenue
  const { data: catRes, isLoading: loadingCat } = useQuery({
    queryKey: ["report-category-revenue"],
    queryFn: () => api.get("/reports/category-revenue"),
  });

  // 4. Low Stock List
  const { data: lowRes, isLoading: loadingLow } = useQuery({
    queryKey: ["report-low-stock"],
    queryFn: () => api.get("/reports/low-stock"),
  });

  const extractList = (res) =>
    Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];

  const salesSummary = extractList(salesRes);
  const topProducts = extractList(topRes);
  const categoryRevenue = extractList(catRes);
  const lowStockItems = extractList(lowRes);

  // 6. Excel Export
  const handleExportExcel = async () => {
    try {
      setExporting(true);
      const response = await api.get("/reports/sales-summary/export", {
        params: {
          ...(startDate ? { startDate } : {}),
          ...(endDate ? { endDate } : {}),
        },
        responseType: "blob",
      });

      const blobData = response instanceof Blob ? response : response.data;
      const url = window.URL.createObjectURL(new Blob([blobData]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "sales-summary.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to export Excel:", err);
      alert("Could not export sales summary.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Reports & Analytics</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Daily sales performance, top products, category revenue, and low stock alerts
        </p>
      </div>

      {/* 1. Sales Summary + Date Filter + Excel Export */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="text-blue-600" size={20} />
            <h2 className="text-lg font-semibold">Sales Summary (By Day)</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
            <span className="text-sm text-gray-400">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
            {(startDate || endDate) && (
              <button
                type="button"
                onClick={() => {
                  setStartDate("");
                  setEndDate("");
                }}
                className="rounded-md border border-gray-300 px-2.5 py-1.5 text-xs hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700"
              >
                Clear
              </button>
            )}
            <Button
              onClick={handleExportExcel}
              loading={exporting}
              loadingText="Exporting..."
              className="inline-flex items-center gap-1.5"
            >
              <Download size={16} />
              Export Excel
            </Button>
          </div>
        </div>

        {loadingSales ? (
          <Spinner />
        ) : salesSummary.length === 0 ? (
          <p className="py-4 text-center text-sm text-gray-500">
            No sales records for the selected period.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-gray-900 text-white dark:bg-black">
                <tr>
                  <th className="px-4 py-2.5">S.No</th>
                  <th className="px-4 py-2.5">Date</th>
                  <th className="px-4 py-2.5 text-right">Total Orders</th>
                  <th className="px-4 py-2.5 text-right">Total Revenue</th>
                </tr>
              </thead>
              <tbody>
                {salesSummary.map((row, idx) => (
                  <tr
                    key={row.date}
                    className="border-b border-gray-200 odd:bg-white even:bg-gray-50 dark:border-gray-700 dark:odd:bg-gray-800 dark:even:bg-gray-700/50"
                  >
                    <td className="px-4 py-2.5">{idx + 1}</td>
                    <td className="px-4 py-2.5 font-medium">{row.date}</td>
                    <td className="px-4 py-2.5 text-right">{row.totalOrders}</td>
                    <td className="px-4 py-2.5 text-right font-semibold text-green-600 dark:text-green-400">
                      ₹{Number(row.totalRevenue).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 2 & 3. Top 5 Products & Revenue per Category */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Top 5 Selling Products */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="mb-4 flex items-center gap-2">
            <Award className="text-amber-500" size={20} />
            <h2 className="text-lg font-semibold">Top 5 Selling Products</h2>
          </div>

          {loadingTop ? (
            <Spinner />
          ) : topProducts.length === 0 ? (
            <p className="py-4 text-center text-sm text-gray-500">No product sales yet.</p>
          ) : (
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-gray-200 text-gray-600 dark:border-gray-700 dark:text-gray-300">
                <tr>
                  <th className="py-2">#</th>
                  <th className="py-2">Product</th>
                  <th className="py-2 text-right">Qty Sold</th>
                  <th className="py-2 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {topProducts.map((item, idx) => (
                  <tr key={item.productId || idx}>
                    <td className="py-2.5 text-gray-500">{idx + 1}</td>
                    <td className="py-2.5 font-medium">{item.productName}</td>
                    <td className="py-2.5 text-right font-semibold">
                      {item.totalQuantity}
                    </td>
                    <td className="py-2.5 text-right">
                      ₹{Number(item.totalRevenue).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Revenue per Category */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="mb-4 flex items-center gap-2">
            <Layers className="text-indigo-500" size={20} />
            <h2 className="text-lg font-semibold">Revenue per Category</h2>
          </div>

          {loadingCat ? (
            <Spinner />
          ) : categoryRevenue.length === 0 ? (
            <p className="py-4 text-center text-sm text-gray-500">No category sales yet.</p>
          ) : (
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-gray-200 text-gray-600 dark:border-gray-700 dark:text-gray-300">
                <tr>
                  <th className="py-2">#</th>
                  <th className="py-2">Category</th>
                  <th className="py-2 text-right">Items Sold</th>
                  <th className="py-2 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {categoryRevenue.map((cat, idx) => (
                  <tr key={cat.categoryId || idx}>
                    <td className="py-2.5 text-gray-500">{idx + 1}</td>
                    <td className="py-2.5 font-medium">{cat.categoryName}</td>
                    <td className="py-2.5 text-right">{cat.itemsSold}</td>
                    <td className="py-2.5 text-right font-semibold text-blue-600 dark:text-blue-400">
                      ₹{Number(cat.totalRevenue).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* 4. Low Stock List */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="mb-4 flex items-center gap-2">
          <AlertTriangle className="text-red-500" size={20} />
          <h2 className="text-lg font-semibold">Low Stock List (Below Minimum Level)</h2>
        </div>

        {loadingLow ? (
          <Spinner />
        ) : lowStockItems.length === 0 ? (
          <p className="py-4 text-center text-sm text-green-600">
            All products are above minimum stock levels!
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-red-50 text-red-900 dark:bg-red-900/20 dark:text-red-300">
                <tr>
                  <th className="px-4 py-2.5">S.No</th>
                  <th className="px-4 py-2.5">Product Name</th>
                  <th className="px-4 py-2.5">Category</th>
                  <th className="px-4 py-2.5 text-right">Current Stock</th>
                  <th className="px-4 py-2.5 text-right">Minimum Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {lowStockItems.map((item, idx) => (
                  <tr key={item._id}>
                    <td className="px-4 py-2.5">{idx + 1}</td>
                    <td className="px-4 py-2.5 font-medium">{item.name}</td>
                    <td className="px-4 py-2.5 text-gray-500">{item.categoryName}</td>
                    <td className="px-4 py-2.5 text-right font-bold text-red-600">
                      {item.currentStock}
                    </td>
                    <td className="px-4 py-2.5 text-right">{item.minLevel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
