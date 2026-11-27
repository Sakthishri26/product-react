import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { readError, readData, friendlyError } from "../utils/api";
import Spinner from "../components/Spinner";

function StatCard({ label, value }) {
  return (
    <div className="rounded-lg bg-white p-5 shadow-md dark:bg-gray-800">
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}

function Dashboard() {
  const { user, authFetch, hasPermission } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(() => hasPermission("PRODUCT_VIEW"));
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const response = await authFetch("/products/summary");
        if (!response.ok) {
          throw new Error(await readError(response, "Can't load dashboard data"));
        }
        setSummary(await readData(response));
      } catch (err) {
        setError(friendlyError(err));
      } finally {
        setLoading(false);
      }
    }
    // the summary needs PRODUCT_VIEW
    if (hasPermission("PRODUCT_VIEW")) {
      load();
    }
  }, [authFetch, hasPermission]);

  const byCategory = summary?.byCategory || [];
  const max = Math.max(...byCategory.map((c) => c.value), 1);

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-1 text-2xl font-bold">Welcome back, {user?.name}</h1>
      <p className="mb-6 text-gray-500 dark:text-gray-400">
        You are logged in as {user?.role}.
      </p>

      {loading && <Spinner />}
      {error && <p className="text-red-600">{error}</p>}

      {summary && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Total products" value={summary.totalProducts} />
            <StatCard label="Total stock value" value={`₹${summary.stockValue.toFixed(2)}`} />
            <StatCard label="Low stock (5 or fewer)" value={summary.lowStock} />
          </div>

          <div className="mt-6 rounded-lg bg-white p-5 shadow-md dark:bg-gray-800">
            <h2 className="mb-4 text-lg font-bold">Stock value by category</h2>
            {byCategory.length === 0 ? (
              <p className="py-12 text-center text-gray-500">No stock data available.</p>
            ) : (
              <div className="overflow-x-auto">
                <div
                  role="img"
                  aria-label="Bar chart showing stock value by category"
                  className="grid min-w-[32rem] grid-cols-1"
                >
                  <div className="flex h-64 items-end gap-4 border-b border-gray-300 bg-[linear-gradient(to_top,transparent_24.7%,rgb(209_213_219)_25%,transparent_25.3%,transparent_49.7%,rgb(209_213_219)_50%,transparent_50.3%,transparent_74.7%,rgb(209_213_219)_75%,transparent_75.3%)] px-4 dark:border-gray-600 dark:bg-[linear-gradient(to_top,transparent_24.7%,rgb(75_85_99)_25%,transparent_25.3%,transparent_49.7%,rgb(75_85_99)_50%,transparent_50.3%,transparent_74.7%,rgb(75_85_99)_75%,transparent_75.3%)]">
                    {byCategory.map(({ category, value }) => {
                      const height = (value / max) * 80;
                      return (
                        <div
                          key={category}
                          className="group relative h-full min-w-0 flex-1"
                          title={`${category}: ₹${value.toFixed(2)}`}
                        >
                          <span
                            className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-medium text-gray-600 dark:text-gray-300"
                            style={{ bottom: `calc(${height}% + 0.25rem)` }}
                          >
                            ₹{value.toFixed(0)}
                          </span>
                          <div
                            className="absolute bottom-0 left-1/2 w-7 -translate-x-1/2 rounded-t-md bg-gradient-to-t from-blue-700 to-sky-400 transition-[filter] group-hover:brightness-110 sm:w-9"
                            style={{ height: `${height}%` }}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex gap-4 px-4 pt-2">
                    {byCategory.map(({ category }) => (
                      <span
                        key={category}
                        className="min-w-0 flex-1 truncate text-center text-xs text-gray-600 dark:text-gray-300"
                        title={category}
                      >
                        {category}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {hasPermission("PRODUCT_VIEW") && (
        <Link
          to="/products"
          className="mt-6 inline-block rounded-md bg-blue-600 px-5 py-2.5 text-white hover:bg-blue-700"
        >
          Go to products
        </Link>
      )}
    </div>
  );
}

export default Dashboard;