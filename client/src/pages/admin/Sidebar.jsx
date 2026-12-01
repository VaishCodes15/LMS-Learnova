import { LayoutDashboard, PlusCircle, SquareLibrary } from "lucide-react";
import { Link, Outlet, useLocation } from "react-router-dom";

const links = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, match: (p) => p === "/admin" || p.startsWith("/admin/dashboard") },
  { to: "/admin/course", label: "My Courses", icon: SquareLibrary, match: (p) => p.startsWith("/admin/course") && p !== "/admin/course/create" },
  { to: "/admin/course/create", label: "Create Course", icon: PlusCircle, match: (p) => p === "/admin/course/create" },
];

const Sidebar = () => {
  const { pathname } = useLocation();

  const linkClass = (active) =>
    `flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
      active
        ? "bg-primary text-primary-foreground shadow-sm"
        : "text-muted-foreground hover:bg-muted hover:text-foreground"
    }`;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-muted/40 lg:flex-row">
      {/* desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-card lg:block">
        <div className="sticky top-16 p-5">
          <p className="mb-3 px-3.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Instructor
          </p>
          <nav className="space-y-1">
            {links.map(({ to, label, icon: Icon, match }) => (
              <Link key={to} to={to} className={linkClass(match(pathname))}>
                <Icon className="size-5" /> {label}
              </Link>
            ))}
          </nav>
        </div>
      </aside>

      {/* mobile / tablet tabs */}
      <nav className="flex gap-2 overflow-x-auto border-b border-border bg-card px-4 py-3 lg:hidden">
        {links.map(({ to, label, icon: Icon, match }) => (
          <Link key={to} to={to} className={linkClass(match(pathname))}>
            <Icon className="size-4" /> {label}
          </Link>
        ))}
      </nav>

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-10">
        <Outlet />
      </main>
    </div>
  );
};

export default Sidebar;
