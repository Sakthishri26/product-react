const colors = {
  green: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  red: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200",
  blue: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  yellow: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  purple: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  gray: "bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-gray-100",
};

function Badge({ color = "gray", children }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${colors[color] || colors.gray}`}
    >
      {children}
    </span>
  );
}

export default Badge;