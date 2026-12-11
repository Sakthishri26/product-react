import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import usePermission from "../../hooks/usePermission";
import { useInventory } from "../../hooks/useInventory";
import { getErrorMessage } from "../../api/axios";
import { formatDate } from "../../utils/format";
import Table from "../../components/Table";
import Pagination from "../../components/Pagination";
import Badge from "../../components/Badge";
import Spinner from "../../components/Spinner";

const LIMIT = 10;

function Inventory() {
  const canManage = usePermission("INVENTORY_MANAGE");
  const [page, setPage] = useState(1);

  const params = {
    page,
    limit: LIMIT,
  };

  const { data: result, isLoading, isError, error, isPlaceholderData } = useInventory(params);
  const entries = result?.data ?? [];
  const pagination = result?.pagination;

  useEffect(() => {
    if (pagination && pagination.totalPages > 0 && page > pagination.totalPages) {
      setPage(pagination.totalPages);
    }
  }, [pagination, page]);

  const columns = [
    {
      header: "Product name",
      render: (e) => e.product?.name || `${e.productName} (deleted)`,
    },
    {
      header: "Total count",
      render: (e) => `${e.totalAfter} ${e.product?.unit?.code || ""}`.trim(),
    },
    {
      header: "Action",
      render: (e) => (
        <Badge color={e.action === "ADD" ? "green" : "red"}>
          {e.action === "ADD" ? `Add +${e.quantity}` : `Remove -${e.quantity}`}
        </Badge>
      ),
    },
    { header: "Updated by", render: (e) => e.updatedBy?.name || "Unknown" },
    { header: "Updated at", render: (e) => formatDate(e.createdAt) },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Inventory</h1>
        {canManage && (
          <Link
            to="/inventory/new"
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Add
          </Link>
        )}
      </div>
      <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
        Each row is one stock change. Total count is the product's stock after that change.
      </p>

      {isLoading && <Spinner />}
      {isError && <p className="text-center text-red-600">{getErrorMessage(error)}</p>}

      {!isLoading && !isError && (
        <div className={isPlaceholderData ? "opacity-60" : ""}>
          <Table columns={columns} rows={entries} emptyText="No inventory changes yet." />
          <Pagination pagination={pagination} onPageChange={setPage} disabled={isPlaceholderData} />
        </div>
      )}

    </div>
  );
}

export default Inventory;