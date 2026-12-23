import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Truck, CheckCircle2, XCircle } from "lucide-react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import Spinner from "../../components/Spinner";
import Button from "../../components/Button";
import ConfirmModal from "../../components/ConfirmModal";

const statusColors = {
  Pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  Shipped: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  Delivered: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  Cancelled: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { hasPermission } = useAuth();
  const [actionError, setActionError] = useState("");
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const { data: res, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn: () => api.get(`/orders/${id}`),
  });

  const order = res?.data?._id ? res.data : res?._id ? res : null;

  const statusMutation = useMutation({
    mutationFn: (nextStatus) =>
      api.patch(`/orders/${id}/status`, { status: nextStatus }),
    onSuccess: () => {
      setActionError("");
      queryClient.invalidateQueries({ queryKey: ["order", id] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (err) => {
      setActionError(
        err?.response?.data?.message || err?.message || "Failed to update status"
      );
    },
  });

  const cancelMutation = useMutation({
    mutationFn: () => api.patch(`/orders/${id}/cancel`),
    onSuccess: () => {
      setActionError("");
      queryClient.invalidateQueries({ queryKey: ["order", id] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (err) => {
      setActionError(
        err?.response?.data?.message || err?.message || "Failed to cancel order"
      );
    },
  });

  if (isLoading) return <Spinner />;
  if (!order) {
    return (
      <div className="py-10 text-center text-gray-500">Order not found.</div>
    );
  }

  const canUpdateStatus = hasPermission("ORDER_STATUS");
  const canCancel = hasPermission("ORDER_CANCEL");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/orders")}
            className="rounded-lg border border-gray-300 p-2 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{order.orderNumber}</h1>
              <span
                className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                  statusColors[order.status] || "bg-gray-100 text-gray-800"
                }`}
              >
                {order.status}
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Created on{" "}
              {new Date(order.createdAt).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}{" "}
              {order.createdBy?.name ? `by ${order.createdBy.name}` : ""}
            </p>
          </div>
        </div>

        {/* Permission-Gated Status Actions */}
        <div className="flex flex-wrap gap-2">
          {order.status === "Pending" && canUpdateStatus && (
            <Button
              onClick={() => statusMutation.mutate("Shipped")}
              loading={statusMutation.isPending}
              loadingText="Updating..."
              className="inline-flex items-center gap-1.5"
            >
              <Truck size={16} />
              Mark Shipped
            </Button>
          )}

          {order.status === "Shipped" && canUpdateStatus && (
            <Button
              onClick={() => statusMutation.mutate("Delivered")}
              loading={statusMutation.isPending}
              loadingText="Updating..."
              className="inline-flex items-center gap-1.5"
            >
              <CheckCircle2 size={16} />
              Mark Delivered
            </Button>
          )}

          {order.status === "Pending" && canCancel && (
            <Button
              variant="danger"
              onClick={() => setShowCancelConfirm(true)}
              loading={cancelMutation.isPending}
              loadingText="Cancelling..."
              className="inline-flex items-center gap-1.5"
            >
              <XCircle size={16} />
              Cancel Order
            </Button>
          )}
        </div>
      </div>

      {showCancelConfirm && (
        <ConfirmModal
          message="Cancel this order? Ordered quantities will be restored to stock."
          confirmLabel="Cancel Order"
          onConfirm={() => {
            setShowCancelConfirm(false);
            cancelMutation.mutate();
          }}
          onCancel={() => setShowCancelConfirm(false)}
        />
      )}

      {actionError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-900/30 dark:text-red-400">
          {actionError}
        </div>
      )}

      {/* Customer Summary Card */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-gray-400">
          Customer Information
        </h2>
        <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
          <div>
            <span className="text-gray-500 dark:text-gray-400">Name: </span>
            <span className="font-medium">{order.customerName}</span>
          </div>
          <div>
            <span className="text-gray-500 dark:text-gray-400">Phone: </span>
            <span className="font-medium">{order.customerPhone}</span>
          </div>
          {order.customer?.address && (
            <div>
              <span className="text-gray-500 dark:text-gray-400">Address: </span>
              <span className="font-medium">{order.customer.address}</span>
            </div>
          )}
        </div>
      </div>

      {/* Ordered Products Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="border-b border-gray-200 px-5 py-3.5 dark:border-gray-700">
          <h2 className="text-base font-semibold">Ordered Products</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-gray-50 text-gray-600 dark:bg-gray-700/50 dark:text-gray-300">
              <tr>
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">Product Name</th>
                <th className="px-5 py-3 text-right">Unit Price</th>
                <th className="px-5 py-3 text-right">Quantity</th>
                <th className="px-5 py-3 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {order.items?.map((item, idx) => (
                <tr key={idx}>
                  <td className="px-5 py-3 text-gray-500">{idx + 1}</td>
                  <td className="px-5 py-3 font-medium">{item.productName}</td>
                  <td className="px-5 py-3 text-right">
                    ₹{Number(item.unitPrice).toFixed(2)}
                  </td>
                  <td className="px-5 py-3 text-right">{item.quantity}</td>
                  <td className="px-5 py-3 text-right font-semibold">
                    ₹{Number(item.lineTotal).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-gray-200 bg-gray-50/70 dark:border-gray-700 dark:bg-gray-700/30">
              <tr>
                <td colSpan="4" className="px-5 py-3.5 text-right font-semibold">
                  Order Total
                </td>
                <td className="px-5 py-3.5 text-right text-lg font-bold text-blue-600 dark:text-blue-400">
                  ₹{Number(order.orderTotal).toFixed(2)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
