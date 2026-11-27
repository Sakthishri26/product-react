const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

export const formatPrice = (value) => money.format(Number(value) || 0);

export const formatDate = (value) =>
  value ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "-";