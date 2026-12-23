import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  BarChart3,
  Users,
  ShieldCheck,
  ScrollText,
  Tags,
  Ruler,
  UserCheck,
  User,
  ChevronsLeft,
  ChevronsRight,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";


const mainLinks = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/products", label: "Products", icon: Package, permission: "PRODUCT_VIEW" },
  { to: "/inventory", label: "Inventory", icon: Boxes, permission: "INVENTORY_VIEW" },
  { to: "/orders", label: "Orders", icon: ShoppingCart, permission: "ORDER_VIEW" },
  { to: "/reports", label: "Reports", icon: BarChart3, permission: "REPORT_VIEW", end: true },
  { to: "/users", label: "Users", icon: Users, permission: "USER_VIEW" },
  { to: "/roles", label: "Roles", icon: ShieldCheck, permission: "ROLE_MANAGE", end: true },
  { to: "/audit-logs", label: "Audit Logs", icon: ScrollText, permission: "AUDIT_VIEW", end: true },
];

const masterLinks = [
  { to: "/masters/categories", label: "Categories", icon: Tags, permission: "MASTER_VIEW", end: true },
  { to: "/masters/units", label: "Units", icon: Ruler, permission: "MASTER_VIEW", end: true },
  { to: "/masters/customers", label: "Customers", icon: UserCheck, permission: "CUSTOMER_VIEW", end: true },
];


const accountLinks = [
  { to: "/profile", label: "Profile", icon: User, end: true },
];

function Sidebar({ open, onClose, collapsed, onToggleCollapse }) {
  const { hasPermission } = useAuth();

 
  useEffect(() => {
    if (!open) return;
    function handleKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  function renderLink({ to, label, icon: Icon, end }) {
    return (
      <NavLink
        key={to}
        to={to}
        end={end}
        title={label}
        onClick={onClose}
        className={({ isActive }) =>
          `group flex items-center gap-3 rounded-xl px-3 py-2 ${
            collapsed ? "md:justify-center md:px-2" : ""
          } ${
            isActive
              ? "bg-blue-600 font-semibold text-white shadow-sm shadow-blue-900/20"
              : "text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
          }`
        }
      >
        {({ isActive }) => (
          <>
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                isActive
                  ? "bg-white/15 text-white"
                  : "bg-gray-100 text-gray-500 group-hover:bg-blue-50 group-hover:text-blue-700 dark:bg-gray-700 dark:text-gray-300 dark:group-hover:bg-gray-600"
              }`}
            >
              <Icon size={19} strokeWidth={1.8} />
            </span>
            <span className={collapsed ? "md:hidden" : ""}>{label}</span>
          </>
        )}
      </NavLink>
    );
  }

    const visibleMasterLinks = masterLinks.filter(
    (link) => !link.permission || hasPermission(link.permission)
  );


  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 cursor-pointer bg-black/50 md:hidden"
          onClick={onClose}
        ></div>
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-gray-200 bg-white transition-all duration-200 dark:border-gray-700 dark:bg-gray-800 md:static md:translate-x-0 ${
          collapsed ? "md:w-16" : "md:w-64"
        } ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-6 py-4 text-xl font-bold md:hidden">
          Menu
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"
          >
            <X size={20} strokeWidth={1.8} />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          {mainLinks
            .filter((link) => !link.permission || hasPermission(link.permission))
            .map(renderLink)}

                    {visibleMasterLinks.length > 0 && (
            <>
              <p
                className={`mt-3 px-3 text-xs font-semibold uppercase text-gray-400 ${
                  collapsed ? "md:hidden" : ""
                }`}
              >
                Masters
              </p>
              {collapsed && <hr className="my-2 hidden border-gray-200 dark:border-gray-700 md:block" />}
              {visibleMasterLinks.map(renderLink)}
            </>
          )}


          <hr className="my-2 border-gray-200 dark:border-gray-700" />
          {accountLinks.map(renderLink)}
        </nav>

        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden items-center gap-3 border-t border-gray-200 px-6 py-3 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-700 md:flex"
        >
          {collapsed ? (
            <ChevronsRight size={20} strokeWidth={1.8} />
          ) : (
            <ChevronsLeft size={20} strokeWidth={1.8} />
          )}
          <span className={collapsed ? "md:hidden" : ""}>Collapse</span>
        </button>
      </aside>
    </>
  );
}

export default Sidebar;