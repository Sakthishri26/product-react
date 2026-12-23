function Table({
  columns,
  rows = [],
  rowKey = "_id",
  onRowClick,
  emptyText = "No records found.",
  startIndex = 0,
}) {
  if (rows.length === 0) {
    return <p className="py-6 text-center text-gray-500 dark:text-gray-400">{emptyText}</p>;
  }

  const numberedColumns = [
    { header: "S.No", render: (_, index) => startIndex + index + 1 },
    ...columns,
  ];

  return (
    <div className="w-full overflow-x-auto rounded-lg shadow-md">
      <table className="w-full min-w-[640px] border-collapse bg-white text-left dark:bg-gray-800">
        <thead className="bg-gray-900 text-white dark:bg-black">
          <tr>
            {numberedColumns.map((col) => (
              <th key={col.header} className={`px-4 py-3 ${col.className || ""}`}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr
              key={row[rowKey]}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`border-b border-gray-200 odd:bg-white even:bg-gray-100 hover:bg-blue-50 dark:border-gray-700 dark:odd:bg-gray-800 dark:even:bg-gray-700 dark:hover:bg-gray-600 ${
                onRowClick ? "cursor-pointer" : ""
              }`}
            >
              {numberedColumns.map((col) => (
                <td key={col.header} className={`px-4 py-3 ${col.className || ""}`}>
                  {col.render(row, index)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
