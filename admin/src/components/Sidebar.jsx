import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { logout } from "../redux/authSlice";
import { IoMdAdd } from "react-icons/io";
import {
  FaList,
  FaUsers,
  FaBox,
  FaChevronDown,
  FaChevronRight,
  FaSignOutAlt,
  FaTags,
} from "react-icons/fa";
import { MdAnalytics, MdDashboard } from "react-icons/md";
import { HiOutlineClipboardList } from "react-icons/hi";

const Sidebar = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [expandedCategories, setExpandedCategories] = useState({
    Products: false,
  });

  const toggleCategory = (categoryName) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryName]: !prev[categoryName],
    }));
  };

  const handleLogout = () => {
    dispatch(logout());
    toast.success("Logged out successfully");
    navigate("/admin/login");
  };

  const sidebarItems = [
    {
      title: "Analytics",
      icon: <MdAnalytics />,
      path: "/admin/analytics",
      description: "View analytics & insights",
      // badge: "New",
    },
    // {
    //   title: "Add Product",
    //   icon: <IoMdAdd />,
    //   path: "/admin/add",
    //   description: "Add new products",
    // },
    {
      title: "Product List",
      icon: <FaList />,
      path: "/admin/list",
      description: "Manage all products",
    },
    {
      title: "Users",
      icon: <FaUsers />,
      path: "/admin/users",
      description: "User management",
    },
    {
      title: "Sellers",
      icon: <HiOutlineClipboardList />,
      path: "/admin/sellers",
      description: "Manage sellers",
      badge: null,
    },

    {
      title: "Categories",
      icon: <FaTags />,
      path: "/admin/categories",
      description: "Manage categories",
    },
    {
      title: "Brands",
      icon: <FaBox />,
      path: "/admin/brands",
      description: "Manage brands",
    },
  ];

  const sellerSidebarItems = [
    {
      title: "Dashboard",
      icon: <MdDashboard />,
      path: "/seller/home",
      description: "Dashboard overview",
      badge: null,
    },
    {
      title: "Add Product",
      icon: <IoMdAdd />,
      path: "/seller/add",
      description: "Add new products",
    },
    {
      title: "My Products",
      icon: <FaList />,
      path: "/seller/list",
      description: "Manage all products",
    },
    {
      title: "Orders",
      icon: <HiOutlineClipboardList />,
      path: "/seller/orders",
      description: "Manage customer orders",
      badge: null,
    },
  ];

  const renderNavItem = (item, isChild = false) => {
    if (item.isCategory) {
      const isExpanded = expandedCategories[item.title];

      return (
        <div key={item.title} className="mb-2">
          <button
            onClick={() => toggleCategory(item.title)}
            className="w-full flex items-center justify-between gap-2 sm:gap-3 px-2 sm:px-3 py-2 sm:py-2.5 mx-1 sm:mx-2 rounded-lg text-gray-700 hover:bg-gray-50 transition-all duration-200 group"
          >
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <span className="text-base sm:text-lg transition-transform group-hover:scale-110 flex-shrink-0">
                {item.icon}
              </span>
              <span className="hidden sm:inline-flex font-medium truncate">
                {item.title}
              </span>
            </div>
            <span className="hidden sm:inline-flex flex-shrink-0">
              {isExpanded ? <FaChevronDown /> : <FaChevronRight />}
            </span>
          </button>
          <div
            className={`ml-3 sm:ml-4 space-y-1 transition-all duration-300 overflow-hidden ${
              isExpanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
            }`}
          >
            {item.children?.map((child) => renderNavItem(child, true))}
          </div>
        </div>
      );
    }

    return (
      <NavLink
        key={item.title}
        to={item.path}
        className={({ isActive }) =>
          `flex items-center justify-between gap-2 sm:gap-3 px-2 sm:px-3 py-2 sm:py-2.5 mx-1 sm:mx-2 rounded-lg transition-all duration-200 group ${
            isActive
              ? "bg-gradient-to-r from-black to-gray-800 text-white shadow-lg"
              : "text-gray-700 hover:bg-gray-50 hover:text-black"
          } ${isChild ? "text-sm" : ""}`
        }
        title={item.description}
      >
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <span
            className={`${
              isChild ? "text-sm sm:text-base" : "text-base sm:text-lg"
            } transition-transform group-hover:scale-110 flex-shrink-0`}
          >
            {item.icon}
          </span>
          <div className="hidden sm:flex flex-col min-w-0 flex-1">
            <span
              className={`font-medium truncate ${isChild ? "text-sm" : ""}`}
            >
              {item.title}
            </span>
            {!isChild && (
              <span className="text-xs text-gray-400 group-hover:text-gray-600 truncate">
                {item.description}
              </span>
            )}
          </div>
        </div>
        {item.badge && (
          <span className="hidden lg:inline-flex px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full flex-shrink-0">
            {item.badge}
          </span>
        )}
      </NavLink>
    );
  };

  return (
    <div className="w-full bg-white border-r border-gray-200 flex flex-col overflow-x-hidden">
      {/* Logo/Header */}
      <div className="p-3 sm:p-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white flex-shrink-0">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-black to-gray-700 rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg">
            <FaBox className="text-white text-sm sm:text-lg" />
          </div>
          <div className="hidden sm:block">
            <h1 className="font-bold text-lg sm:text-xl text-gray-900">
              SeuMart {user?.role === "admin" ? "Admin" : "Seller"}
            </h1>
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Dashboard Active
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-2 sm:py-4 overflow-y-auto overflow-x-hidden">
        <div className="space-y-1 px-1 sm:px-0">
          {user?.role === "admin" ? (
            <>{sidebarItems.map((item) => renderNavItem(item))}</>
          ) : (
            <>{sellerSidebarItems.map((item) => renderNavItem(item))}</>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 sm:p-4 border-t border-gray-100 bg-gray-50 flex-shrink-0">
        <div className={`${user?.role === "admin" ? "mt-12" : "mt-44"}`}>
          {/* Logout Button */}
          <div className="mb-3">
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center sm:justify-start gap-2 sm:gap-3 px-2 sm:px-3 py-2 sm:py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-200 group"
            >
              <FaSignOutAlt className="text-sm sm:text-base group-hover:scale-110 transition-transform duration-200" />
              <span className="hidden sm:inline font-medium">Logout</span>
            </button>
          </div>

          {/* System Status */}
          <div className="text-center text-xs text-gray-400">
            <div className="hidden sm:block">
              <div className="flex items-center justify-center gap-2 mb-1">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                <span>System Healthy</span>
              </div>
              <p className="text-gray-500">
                © 2025 SeuMart {user?.role === "admin" ? "Admin" : "Seller"}{" "}
                v1.0.0
              </p>
            </div>
            <div className="sm:hidden flex flex-col items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-xs text-gray-500">v1.0.0</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
