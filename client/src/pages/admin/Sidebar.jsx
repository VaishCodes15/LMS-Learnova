import { ChartNoAxesColumn, SquareLibrary } from "lucide-react";
import React from "react";
import { Link, Outlet,useLocation } from "react-router-dom";

const Sidebar = () => {
  const { pathname } = useLocation();

  const linkClass = (path) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      pathname.includes(path)
        ? "bg-blue-600 text-white"
        : "text-gray-700 hover:bg-gray-200"
    }`;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-gray-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[260px] shrink-0 border-r border-gray-200 bg-white p-5">
        <div className="space-y-2 mt-4">
          <Link to="dashboard" className={linkClass("dashboard")}>
            <ChartNoAxesColumn size={20} />
            <span>Dashboard</span>
          </Link>
          <Link to="course" className={linkClass("course")}>
            <SquareLibrary size={20} />
            <span>Courses</span>
          </Link>
        </div>
      </aside>

      {/* Mobile / Tablet Admin Sub-Navigation */}
      <div className="lg:hidden flex items-center gap-2 px-4 py-3 bg-white border-b border-gray-200 overflow-x-auto">
        <Link to="dashboard" className={linkClass("dashboard")}>
          <ChartNoAxesColumn size={18} />
          <span>Dashboard</span>
        </Link>
        <Link to="course" className={linkClass("course")}>
          <SquareLibrary size={18} />
          <span>Courses</span>
        </Link>
      </div>

      {/* Main Admin Content Area */}
      <main className="flex-1 p-4 sm:p-6 lg:p-10 overflow-x-auto">
        <Outlet />
      </main>
    </div>
  );
};


export default Sidebar;
