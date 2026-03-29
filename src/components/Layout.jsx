import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Chatbot from "./Chatbot";
import { Toaster } from "react-hot-toast";

const Layout = () => {
  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Navbar />
      <main>
        <Outlet />
      </main>
      <footer className="bg-gray-800 text-white py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p>
            &copy; {new Date().getFullYear()} JaldiKaam. All rights reserved.
          </p>
        </div>
      </footer>
      <Chatbot />
    </div>
  );
};

export default Layout;
