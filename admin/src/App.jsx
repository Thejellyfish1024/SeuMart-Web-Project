import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";
import Add from "./pages/Add";
import { useSelector } from "react-redux";
import Categories from "./pages/Categories";
import Brands from "./pages/Brands";
import List from "./pages/List";
import Orders from "./pages/Orders";
import Users from "./pages/Users";
import Sellers from "./pages/Sellers";
import SellerHome from "./pages/SellerHome";
import SellerProducts from "./pages/SellerProducts";
import Analytics from "./pages/Analytics";

function App() {
  const { token } = useSelector((state) => state.auth);

  return (
    <main className="bg-gray-50 min-h-screen">
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected Routes */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div className="min-h-screen">
                <Navbar />
                <div className="flex w-full">
                  <div className="w-16 sm:w-64 lg:w-72 fixed min-h-screen border-r-2 z-10">
                    <Sidebar />
                  </div>
                  <div className="flex-1 px-3 sm:px-5 py-2 ml-16 sm:ml-64 lg:ml-72">
                    <Routes>
                      <Route
                        path="/admin/analytics"
                        element={<Analytics token={token} />}
                      />

                      <Route
                        path="/admin/list"
                        element={<List token={token} />}
                      />
                      <Route
                        path="/admin/categories"
                        element={<Categories />}
                      />
                      <Route path="/admin/brands" element={<Brands />} />
                      <Route
                        path="/admin/sellers"
                        element={<Sellers token={token} />}
                      />
                      <Route
                        path="/admin/users"
                        element={<Users token={token} />}
                      />

                      {/* seller routes */}
                      <Route path="/seller/home" element={<SellerHome />} />
                      <Route
                        path="/seller/add"
                        element={<Add token={token} />}
                      />
                      <Route
                        path="/seller/orders"
                        element={<Orders token={token} />}
                      />
                      <Route
                        path="/seller/list"
                        element={<SellerProducts token={token} />}
                      />
                    </Routes>
                  </div>
                </div>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </main>
  );
}

export default App;
