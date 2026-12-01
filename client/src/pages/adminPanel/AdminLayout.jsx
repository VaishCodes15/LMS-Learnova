import { BookCheck, LayoutDashboard, LifeBuoy, ShieldCheck, UserCheck, Users } from "lucide-react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useGetAdminOverviewQuery } from "@/features/api/adminApi";

// Admin Panel layout: sidebar (desktop) / scrollable tabs (mobile) + page content
const AdminLayout = () => {
  const { pathname } = useLocation();
  const { data } = useGetAdminOverviewQuery(undefined, { pollingInterval: 60000 });
  const stats = data?.stats || {};

  const links = [
    { to: "/admin-panel", label: "Overview", icon: LayoutDashboard, exact: true },
    { to: "/admin-panel/instructors", label: "Instructor requests", icon: UserCheck, badge: stats.pendingInstructors },
    { to: "/admin-panel/courses", label: "Course reviews", icon: BookCheck, badge: stats.pendingCourses },
    { to: "/admin-panel/users", label: "Users", icon: Users },
    { to: "/admin-panel/messages", label: "Support inbox", icon: LifeBuoy, badge: stats.openMessages },
  ];
  const isActive = (link) => (link.exact ? pathname === link.to : pathname.startsWith(link.to));

  const linkClass = (active) =>
    `flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
      active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"
    }`;

  const Badge = ({ value, active }) =>
    value > 0 ? (
      <span
        className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-bold ${
          active ? "bg-primary-foreground/20" : "bg-amber-400 text-amber-950"
        }`}
      >
        {value}
      </span>
    ) : null;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-muted/40 lg:flex-row">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-card lg:block">
        <div className="sticky top-16 p-5">
          <p className="mb-3 flex items-center gap-2 px-3.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            <ShieldCheck className="size-4 text-primary" /> Admin panel
          </p>
          <nav className="space-y-1">
            {links.map((link) => {
              const active = isActive(link);
              return (
                <Link key={link.to} to={link.to} className={linkClass(active)}>
                  <link.icon className="size-5" /> {link.label}
                  <Badge value={link.badge} active={active} />
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      <nav className="flex gap-2 overflow-x-auto border-b border-border bg-card px-4 py-3 lg:hidden">
        {links.map((link) => {
          const active = isActive(link);
          return (
            <Link key={link.to} to={link.to} className={linkClass(active)}>
              <link.icon className="size-4" /> {link.label}
              <Badge value={link.badge} active={active} />
            </Link>
          );
        })}
      </nav>

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-10">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
