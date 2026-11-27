const btn =
  "rounded-md border border-gray-300 px-4 py-2 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:hover:bg-gray-700";

function Pagination({ pagination, onPageChange, disabled }) {
  if (!pagination || pagination.total === 0) {
    return null;
  }
  const { page, totalPages, total } = pagination;

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {total} {total === 1 ? "record" : "records"}
      </p>
      <div className="flex items-center gap-3">
        <button className={btn} disabled={disabled || page <= 1} onClick={() => onPageChange(page - 1)}>
          Previous
        </button>
        <span className="text-sm">
          Page {page} of {totalPages}
        </span>
        <button
          className={btn}
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default Pagination;