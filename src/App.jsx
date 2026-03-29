import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import PrivateRoute from "./components/PrivateRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Services from "./pages/Services";
import ServiceDetail from "./pages/ServiceDetail";
import Dashboard from "./pages/Dashboard";
import AddService from "./pages/AddService";
import BookService from "./pages/BookService";
import UserProfile from "./pages/UserProfile";
import Settings from "./pages/Settings";
import { Toaster } from "react-hot-toast";

function App() {
  return (
    <>
      {" "}
      <Toaster />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:id" element={<ServiceDetail />} />

          {/* Protected Routes */}
          <Route element={<PrivateRoute />}>
            <Route path="/book/:serviceId" element={<BookService />} />
            <Route path="/profile" element={<UserProfile />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          <Route element={<PrivateRoute allowedRoles={["professional"]} />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="add-service/:id?" element={<AddService />} />
          </Route>
        </Route>

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </>
  );
}

export default App;
