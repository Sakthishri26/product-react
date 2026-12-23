import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Banknote,
  Boxes,
  ChartNoAxesColumnIncreasing,
  TriangleAlert,
  ShoppingBag,
  IndianRupee,
  Clock,
} from "lucide-react";
import api, { getErrorMessage } from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import usePermission from "../../hooks/usePermission";
import { useProductSummary } from "../../hooks/useProducts";
import { formatPrice } from "../../utils/format";
import Spinner from "../../components/Spinner";

const chartTicks = [1, 0.75, 0.5, 0.25, 0];

function StatCard({ label, value, Icon, color }) {
  const iconColors = {
    blue: "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
    violet: "bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300",
    amber: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
    green: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  };

  return (
    <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
          <p className="mt-3 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            {value}
          </p>
        </div>
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            iconColors[color] || iconColors.blue
          }`}
        >
          <Icon size={21} strokeWidth={1.8} />
        </span>
      </div>
    </div>
  );
}

function StockValueChart({ categories }) {
  const maxValue = Math.max(...categories.map(({ value }) => Number(value) || 0), 0);
  const scaleMax = maxValue || 1;

  return (
    <div className="overflow-x-auto">
      <div className="relative min-w-[36rem] pt-2">
        <div className="absolute left-0 top-2 bottom-12 flex w-20 flex-col justify-between pr-3 text-right text-xs text-gray-500 dark:text-gray-400">
          {chartTicks.map((tick) => (
            <span key={tick}>{formatPrice(scaleMax * tick)}</span>
          ))}
        </div>

        <div className="relative ml-20 h-72">
          <div className="absolute inset-x-0 top-0 bottom-12">
            {chartTicks.map((tick) => (
              <div
                key={tick}
                className="absolute inset-x-0 border-t border-dashed border-gray-200 dark:border-gray-700"
                style={{ top: `${(1 - tick) * 100}%` }}
              />
            ))}
          </div>

          <div className="absolute inset-x-0 top-0 bottom-12 flex items-end justify-around gap-3 px-2">
            {categories.map(({ category, value }) => {
              const amount = Number(value) || 0;
              const height = amount > 0 ? (amount / scaleMax) * 100 : 0;

              return (
                <div
                  key={category}
                  className="flex h-full min-w-14 flex-1 flex-col items-center justify-end"
                  title={`${category}: ${formatPrice(amount)}`}
                >
                  <span className="mb-2 max-w-full truncate text-xs font-medium text-gray-600 dark:text-gray-300">
                    {formatPrice(amount)}
                  </span>
                  <div
                    className="w-full max-w-12 rounded-t-lg bg-gradient-to-t from-blue-700 to-cyan-400 shadow-sm transition-all duration-300 hover:brightness-110"
                    style={{ height: `${height}%` }}
                  />
                </div>
              );
            })}
          </div>

          <div className="absolute inset-x-0 bottom-0 flex h-10 items-start justify-around gap-3 px-2">
            {categories.map(({ category }) => (
              <span
                key={category}
                className="min-w-14 flex-1 truncate text-center text-xs font-medium text-gray-600 dark:text-gray-300"
                title={category}
              >
                {category}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Dashboard() {
  const { user } = useAuth();
  const canViewProducts = usePermission("PRODUCT_VIEW");
  const canViewReports = usePermission("REPORT_VIEW");

  const { data, isLoading, isError, error } = useProductSummary({ enabled: canViewProducts });

  const { data: orderStatsRes } = useQuery({
    queryKey: ["dashboard-cards"],
    queryFn: () => api.get("/reports/dashboard"),
    enabled: canViewReports,
  });

  const orderCards = orderStatsRes?.data || orderStatsRes || {
    todaysOrders: 0,
    todaysRevenue: 0,
    pendingOrders: 0,
  };

  const summary = data?.data;
  const byCategory = summary?.byCategory || [];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-blue-700 dark:text-blue-300">
            Overview
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Your inventory & orders at a glance · {user?.role}
          </p>
        </div>
        {canViewProducts && (
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:text-blue-300"
          >
            <Boxes size={17} strokeWidth={1.8} />
            View products
          </Link>
        )}
      </div>

      {/* Today's Orders, Today's Revenue & Pending Orders Cards */}
      {canViewReports && (
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Today's orders"
            value={orderCards.todaysOrders ?? 0}
            Icon={ShoppingBag}
            color="blue"
          />
          <StatCard
            label="Today's revenue"
            value={formatPrice(orderCards.todaysRevenue ?? 0)}
            Icon={IndianRupee}
            color="green"
          />
          <StatCard
            label="Pending orders"
            value={orderCards.pendingOrders ?? 0}
            Icon={Clock}
            color="amber"
          />
        </div>
      )}

      {isLoading && <Spinner />}
      {isError && <p className="text-red-600">{getErrorMessage(error)}</p>}

      {summary && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Total products" value={summary.totalProducts} Icon={Boxes} color="blue" />
            <StatCard
              label="Total stock value"
              value={formatPrice(summary.stockValue)}
              Icon={Banknote}
              color="violet"
            />
            <StatCard
              label="Low stock (5 or fewer)"
              value={summary.lowStock}
              Icon={TriangleAlert}
              color="amber"
            />
          </div>

          <section className="mt-6 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Stock value by category
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Inventory value distribution across categories
                </p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                <ChartNoAxesColumnIncreasing size={20} strokeWidth={1.8} />
              </span>
            </div>
            {byCategory.length > 0 ? (
              <StockValueChart categories={byCategory} />
            ) : (
              <p className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">
                No category stock values to display yet.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default Dashboard;
