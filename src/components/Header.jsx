import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "./ThemeToggle";
import { ChevronDown, Menu } from "lucide-react";

function getInitials(name = "") {
  const letters = name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return letters || "U";
}

function Header({ onMenuClick }) {
  const { user, logout, authFetch } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

    async function handleLogout() {
     setMenuOpen(false);
     await logout(); // tells the API, then clears the token and the cache
     navigate("/login");
    }

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-800">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          aria-label="Open menu"
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 md:hidden"
        >
          <Menu size={21} strokeWidth={1.8} />
        </button>
        <span className="text-xl font-bold">Smartmart</span>
      </div>

      <div className="flex items-center gap-4">
        <ThemeToggle dark={dark} onToggle={() => setDark(!dark)} />
          
        <div className="relative" ref={menuRef}>
         <button
           onClick={() => setMenuOpen(!menuOpen)}
           aria-haspopup="menu"
           aria-expanded={menuOpen}
          className="flex items-center gap-2 rounded-full border border-gray-200 bg-white p-1 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:hover:bg-gray-700"
         >
          <span className="relative flex h-[3.25rem] w-16 shrink-0 items-start justify-center">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-sm font-bold text-white shadow-sm">
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt=""
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                getInitials(user?.name)
              )}
            </span>
            <span
              title={user?.role || "User"}
              className="absolute bottom-0 left-1/2 z-10 flex min-w-14 max-w-full -translate-x-1/2 justify-center truncate rounded-full border border-white bg-slate-900 px-2 py-0.5 text-[9px] font-semibold leading-none text-white dark:border-gray-800 dark:bg-slate-100 dark:text-slate-900"
            >
              {user?.role || "User"}
            </span>
          </span>

          <span className="hidden pr-1 sm:inline">{user?.name}</span>
          <ChevronDown
            size={16}
            strokeWidth={1.8}
            className={`mr-1 text-gray-500 transition-transform duration-200 dark:text-gray-300 ${menuOpen ? "rotate-180" : ""}`}
          />
        </button>

          {menuOpen && (
           <div
             role="menu"
             className="absolute right-0 z-50 mt-2 w-44 rounded-xl border border-gray-200 bg-white p-1 shadow-xl dark:border-gray-600 dark:bg-gray-800"
           >
              <Link
                to="/profile"
                onClick={() => setMenuOpen(false)}
               role="menuitem"
               className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                My Profile
              </Link>
              <button
                onClick={handleLogout}
               role="menuitem"
               className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
              >
               Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;