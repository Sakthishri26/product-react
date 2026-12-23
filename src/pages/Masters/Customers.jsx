import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import Table from "../../components/Table";
import Pagination from "../../components/Pagination";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Spinner from "../../components/Spinner";

const Customers = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();

  const canCreate = hasPermission("CUSTOMER_CREATE");
  const canEdit = hasPermission("CUSTOMER_EDIT");
  const canDelete = hasPermission("CUSTOMER_DELETE");

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data: res, isLoading } = useQuery({
    queryKey: ["customers", page, search],
    queryFn: () =>
      api.get("/customers", {
        params: { page, limit, search },
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/customers/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
  });

  const customers = Array.isArray(res)
    ? res
    : Array.isArray(res?.data)
      ? res.data
      : [];
  const pagination = res?.pagination || null;

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleDelete = (row) => {
    if (window.confirm(`Delete customer "${row.name}"?`)) {
      deleteMutation.mutate(row._id);
    }
  };

  const columns = [
    {
      header: "Customer Name",
      render: (row) => row.name,
    },
    {
      header: "Phone Number",
      render: (row) => row.phone,
    },
    {
      header: "Address",
      render: (row) => row.address,
    },
    ...(canEdit || canDelete
      ? [
          {
            header: "Actions",
            render: (row) => (
              <div className="flex items-center gap-2">
                {canEdit && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/masters/customers/${row._id}/edit`);
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                  >
                    <Pencil size={13} />
                    Edit
                  </button>
                )}
                {canDelete && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(row);
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
                  >
                    <Trash2 size={13} />
                    Delete
                  </button>
                )}
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Customers</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Manage customer directory and contact details
          </p>
        </div>

        {canCreate && (
          <Button onClick={() => navigate("/masters/customers/add")}>
            + Add Customer
          </Button>
        )}
      </div>

      <div className="mb-4 max-w-xs">
        <Input
          type="text"
          placeholder="Search by name, phone, or address..."
          value={search}
          onChange={handleSearchChange}
        />
      </div>

      {isLoading ? (
        <Spinner />
      ) : (
        <>
          <Table
            columns={columns}
            rows={customers}
            startIndex={(page - 1) * limit}
            emptyText="No customers found."
          />
          {pagination && (
            <Pagination pagination={pagination} onPageChange={setPage} />
          )}
        </>
      )}
    </div>
  );
};

export default Customers;
