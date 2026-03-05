import { createBrowserRouter } from "react-router-dom";
import AuthLayout from "./layouts/AuthLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import Settings from "./pages/Settings";
import Analytics from "./pages/Analytics";
import Organizations from "./pages/Organizations";
import Members from "./pages/Members";
import Roles from "./pages/Roles";
import Notifications from "./pages/Notifications";

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      { path: "/login", element: <Login /> },
      { path: "/register", element: <Register /> },
      { path: "/forgot-password", element: <ForgotPassword /> },
      { path: "/reset-password", element: <ResetPassword /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { path: "/", element: <Dashboard /> },
          { path: "/dashboard", element: <Dashboard /> },
          { path: "/analytics", element: <Analytics /> },
          { path: "/organizations", element: <Organizations /> },
          { path: "/organizations/new", element: <Organizations /> },
          { path: "/members", element: <Members /> },
          { path: "/roles", element: <Roles /> },
          { path: "/notifications", element: <Notifications /> },
          { path: "/settings", element: <Settings /> },
        ],
      },
    ],
  },
]);
