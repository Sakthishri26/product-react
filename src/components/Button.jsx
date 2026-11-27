const styles = {
  primary:
    "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-900/15 hover:from-blue-700 hover:to-indigo-700 focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2",
  danger:
    "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-sm shadow-red-900/15 hover:from-red-700 hover:to-rose-700 focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2",
  secondary:
    "border border-gray-200 bg-white text-gray-700 shadow-sm hover:border-gray-300 hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-gray-300 focus-visible:ring-offset-2 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600",
};

function Button({
  children,
  loading = false,
  loadingText = "Saving...",
  variant = "primary",
  className = "",
  ...props
}) {
  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      className={`rounded-lg px-4 py-2.5 font-medium tracking-wide transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`}
    >
      {loading ? loadingText : children}
    </button>
  );
}

export default Button;