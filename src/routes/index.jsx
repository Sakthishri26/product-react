import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import Layout from "../layouts/Layout";
import Login from "../pages/Auth/Login";
import Register from "../pages/Auth/Register";
import Dashboard from "../pages/Dashboard/Dashboard";
import Products from "../pages/Products/Products";
import ProductDetails from "../pages/Products/ProductDetails";
import Users from "../pages/Users/Users";
import Roles from "../pages/Roles/Roles";
import AuditLogs from "../pages/AuditLogs/AuditLogs";
import Profile from "../pages/Profile/Profile";
import NotFound from "../pages/NotFound/NotFound";
import Categories from "../pages/Masters/Categories";
import Units from "../pages/Masters/Units";
import AddProduct from "../pages/AddProduct";
import Inventory from "../pages/Inventory";
import AddInventory from "../pages/Inventory/AddInventory";
import AddUser from "../pages/Users/AddUser";


function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route element={<ProtectedRoute permission="PRODUCT_VIEW" />}>
            <Route path="/products" element={<Products />} />
            <Route element={<ProtectedRoute permission="PRODUCT_CREATE" />}>
            <Route path="/products/new" element={<AddProduct />} />
            </Route>

            <Route path="/products/:id" element={<ProductDetails />} />
          </Route>
          <Route element={<ProtectedRoute permission="USER_VIEW" />}>
            <Route path="/users" element={<Users />} />
          </Route>
          <Route element={<ProtectedRoute permission="USER_CREATE" />}>
            <Route path="/users/new" element={<AddUser />} />
          </Route>
          <Route element={<ProtectedRoute permission="ROLE_MANAGE" />}>
            <Route path="/roles" element={<Roles />} />
          </Route>
          <Route element={<ProtectedRoute permission="MASTER_VIEW" />}>
            <Route path="/masters/categories" element={<Categories />} />
            <Route path="/masters/units" element={<Units />} />
          </Route>
          <Route element={<ProtectedRoute permission="AUDIT_VIEW" />}>
            <Route path="/audit-logs" element={<AuditLogs />} />
          </Route>
          <Route element={<ProtectedRoute permission="INVENTORY_VIEW" />}>
            <Route path="/inventory" element={<Inventory />} />
          </Route>
          <Route element={<ProtectedRoute permission="INVENTORY_MANAGE" />}>
            <Route path="/inventory/new" element={<AddInventory />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default AppRoutes;