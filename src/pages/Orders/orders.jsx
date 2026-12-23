import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Plus, Eye } from "lucide-react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import Table from "../../components/Table";
import Pagination from "../../components/Pagination";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Spinner from "../../components/Spinner";

const statusBadge = {
  Pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  Shipped: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  Delivered: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  Cancelled: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const Orders = () => {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [date, setDate] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data: res, isLoading } = useQuery({
    queryKey: ["orders", page, search, status, date],
    queryFn: () =>
      api.get("/orders", {
        params: {
          page,
          limit,
          ...(search.trim() ? { search: search.trim() } : {}),
          ...(status ? { status } : {}),
          ...(date ? { startDate: date, endDate: date } : {}),
        },
      }),
  });

  const orders = Array.isArray(res)
    ? res
    : Array.isArray(res?.data)
      ? res.data
      : [];
  const pagination = res?.pagination || null;

  const handleReset = () => {
    setSearch("");
    setStatus("");
    setDate("");
    setPage(1);
  };

  const columns = [
    {
      header: "Order Number",
      render: (row) => (
        <span className="font-semibold text-blue-600 dark:text-blue-400">
          {row.orderNumber}
        </span>
      ),
    },
    {
      header: "Customer",
      render: (row) => (
        <div>
          <p className="font-medium text-gray-900 dark:text-white">
            {row.customerName}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {row.customerPhone}
          </p>
        </div>
      ),
    },
    {
      header: "Total",
      render: (row) => (
        <span className="font-semibold">₹{Number(row.orderTotal).toFixed(2)}</span>
      ),
    },
    {
      header: "Status",
      render: (row) => (
        <span
          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            statusBadge[row.status] || "bg-gray-100 text-gray-800"
          }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      header: "Date",
      render: (row) =>
        new Date(row.createdAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
    },
    {
      header: "Action",
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/orders/${row._id}`);
          }}
          className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
        >
          <Eye size={14} />
          View
        </button>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Orders</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Manage customer orders, shipping status, and order history
          </p>
        </div>

        {hasPermission("ORDER_CREATE") && (
          <Button
            onClick={() => navigate("/orders/new")}
            className="inline-flex items-center gap-2"
          >
            <Plus size={18} />
            Create Order
          </Button>
        )}
      </div>

      {/* Search & Filters */}
      <div className="mb-5 grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Input
            type="text"
            placeholder="Search by order # or customer..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
          <option value="Cancelled">Cancelled</option>
        </select>

        <div className="flex gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
          {(search || status || date) && (
            <button
              type="button"
              onClick={handleReset}
              className="rounded-md border border-gray-300 px-3 py-2 text-xs font-medium hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <Spinner />
      ) : (
        <>
          <Table
            columns={columns}
            rows={orders}
            startIndex={(page - 1) * limit}
            onRowClick={(row) => navigate(`/orders/${row._id}`)}
            emptyText="No orders found."
          />
          {pagination && (
            <Pagination pagination={pagination} onPageChange={setPage} />
          )}
        </>
      )}
    </div>
  );
};

export default Orders;
