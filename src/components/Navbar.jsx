import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Menu, X, User, LogOut, Briefcase } from "lucide-react";
import Notifications from "./Notifications";
import photo from "../assets/icon.png";
const Navbar = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const ProfileAvatar = ({ size = "h-7 w-7", textSize = "text-xs" }) => {
    if (user?.personalInfo?.profileImage) {
      return (
        <img
          src={user.personalInfo.profileImage}
          alt=""
          className={`${size} rounded-full object-cover`}
        />
      );
    }
    return <User className={size === "h-7 w-7" ? "h-5 w-5" : "h-5 w-5"} />;
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center">
              {/* <Briefcase className="h-8 w-8 text-indigo-600" /> */}
              <img src={photo} className="h-12 w-12 m-4 rounded-full m-3"></img>
              <span className="ml-2 text-xl font-bold text-gray-900">
                JaldiKaam
              </span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-4">
            <Link
              to="/"
              className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md font-medium"
            >
              Home
            </Link>
            <Link
              to="/services"
              className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md font-medium"
            >
              Services
            </Link>

            {user ? (
              <div className="flex items-center space-x-4 ml-4">
                <Notifications />
                <Link
                  to={user.role === "professional" ? "/dashboard" : "/profile"}
                  className="flex items-center text-gray-700 hover:text-indigo-600"
                >
                  <div className="mr-2">
                    <ProfileAvatar />
                  </div>
                  <span>{user.personalInfo?.fullName || user.email}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center text-gray-700 hover:text-red-600"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2 ml-4">
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-indigo-600 px-3 py-2 font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            {user && <Notifications />}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-700 hover:text-indigo-600 focus:outline-none"
            >
              {isOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white pb-4 px-4 shadow-lg">
          <div className="flex flex-col space-y-2">
            <Link
              to="/"
              className="text-gray-700 hover:text-indigo-600 py-2"
              onClick={() => setIsOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/services"
              className="text-gray-700 hover:text-indigo-600 py-2"
              onClick={() => setIsOpen(false)}
            >
              Services
            </Link>
            {user ? (
              <>
                <Link
                  to={user.role === "professional" ? "/dashboard" : "/profile"}
                  className="flex items-center text-gray-700 hover:text-indigo-600 py-2"
                  onClick={() => setIsOpen(false)}
                >
                  <div className="mr-2">
                    <ProfileAvatar />
                  </div>
                  Profile
                </Link>
                <Link
                  to="/settings"
                  className="text-gray-700 hover:text-indigo-600 py-2"
                  onClick={() => setIsOpen(false)}
                >
                  Settings
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setIsOpen(false);
                  }}
                  className="text-left text-gray-700 hover:text-red-600 py-2"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-indigo-600 py-2"
                  onClick={() => setIsOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="text-indigo-600 font-medium py-2"
                  onClick={() => setIsOpen(false)}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
