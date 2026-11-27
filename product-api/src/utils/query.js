const ID_REGEX = /^[0-9a-fA-F]{24}$/;

const isObjectId = (value) => typeof value === "string" && ID_REGEX.test(value);

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function getPagination(query) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100); // max 100
  return { page, limit, skip: (page - 1) * limit };
}

function paginationMeta(total, page, limit) {
  return { page, limit, total, totalPages: Math.ceil(total / limit) };
}

function parseSort(raw, allowed, fallback = { createdAt: -1 }) {
  const value = typeof raw === "string" ? raw : "";
  const desc = value.startsWith("-");
  const field = desc ? value.slice(1) : value;
  if (!allowed.includes(field)) {
    return { ...fallback, _id: 1 };
  }
  return { [field]: desc ? -1 : 1, _id: 1 }; 
}

module.exports = { isObjectId, escapeRegex, getPagination, paginationMeta, parseSort };