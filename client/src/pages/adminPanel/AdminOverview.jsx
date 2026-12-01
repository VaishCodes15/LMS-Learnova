import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookCheck,
  BookOpen,
  GraduationCap,
  IndianRupee,
  LifeBuoy,
  ShieldOff,
  UserCheck,
  Users,
} from "lucide-react";
import { useGetAdminOverviewQuery } from "@/features/api/adminApi";

const formatINR = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

// readable text for each admin action saved in AdminLog
const ACTION_LABEL = {
  instructor_approved: "approved instructor",
  instructor_rejected: "rejected instructor",
  course_approved: "approved course",
  course_rejected: "rejected course",
  course_taken_down: "took down course",
  user_blocked: "blocked user",
  user_unblocked: "unblocked user",
  message_replied: "replied to ticket",
  message_resolved: "closed ticket",
};

const StatCard = ({ icon: Icon, label, value, hint, tone = "bg-secondary text-primary" }) => (
  <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
    <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${tone}`}>
      <Icon className="size-6" />
    </span>
    <div className="min-w-0">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="text-xl font-extrabold tracking-tight sm:text-2xl">{value}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  </div>
);

const AdminOverview = () => {
  const { data, isLoading, isError } = useGetAdminOverviewQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
    );
  }
  if (isError) return <p className="text-destructive">Failed to load the overview.</p>;

  const s = data.stats;
  const todo = [
    { count: s.pendingInstructors, label: "instructor requests waiting", to: "/admin-panel/instructors", icon: UserCheck },
    { count: s.pendingCourses, label: "courses waiting for review", to: "/admin-panel/courses", icon: BookCheck },
    { count: s.openMessages, label: "new support messages", to: "/admin-panel/messages", icon: LifeBuoy },
  ].filter((item) => item.count > 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Admin overview</h1>
        <p className="text-muted-foreground">How Learnova is doing and what needs your attention.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={GraduationCap} label="Students" value={s.students} />
        <StatCard icon={Users} label="Approved instructors" value={s.approvedInstructors} hint={`${s.pendingInstructors} waiting`} />
        <StatCard icon={BookOpen} label="Live courses" value={s.liveCourses} hint={`${s.totalCourses} total · ${s.pendingCourses} in review`} />
        <StatCard icon={IndianRupee} label="Total revenue" value={formatINR(s.totalRevenue)} hint={`${s.totalSales} sales`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {/* needs attention */}
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-bold">Needs your attention</h2>
          {todo.length === 0 ? (
            <p className="rounded-xl bg-muted/60 p-4 text-sm text-muted-foreground">
              All caught up! No pending requests, reviews or messages. 🎉
            </p>
          ) : (
            <ul className="space-y-2">
              {todo.map(({ count, label, to, icon: Icon }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="flex items-center gap-3 rounded-xl border border-border p-3.5 transition hover:border-primary/50 hover:bg-muted/50"
                  >
                    <span className="grid size-10 place-items-center rounded-xl bg-amber-400/15 text-amber-600 dark:text-amber-300">
                      <Icon className="size-5" />
                    </span>
                    <span className="flex-1 text-sm">
                      <span className="text-lg font-extrabold">{count}</span> {label}
                    </span>
                    <ArrowRight className="size-4 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldOff className="size-4" /> {s.blockedUsers} blocked {s.blockedUsers === 1 ? "account" : "accounts"}
          </div>
        </section>

        {/* audit log */}
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="mb-1 text-lg font-bold">Recent admin activity</h2>
          <p className="mb-4 text-xs text-muted-foreground">
            Every admin action is recorded with its reason, so nothing happens silently.
          </p>
          {data.recentActivity.length === 0 ? (
            <p className="rounded-xl bg-muted/60 p-4 text-sm text-muted-foreground">No admin actions yet.</p>
          ) : (
            <ol className="space-y-3">
              {data.recentActivity.map((item) => (
                <li key={item._id} className="flex gap-3 text-sm">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
                  <div className="min-w-0">
                    <p>
                      <span className="font-semibold">{item.admin?.name || "Admin"}</span>{" "}
                      {ACTION_LABEL[item.action] || item.action}{" "}
                      <span className="font-semibold">{item.targetLabel}</span>
                    </p>
                    {item.note && <p className="truncate text-xs text-muted-foreground">“{item.note}”</p>}
                    <p className="text-xs text-muted-foreground">
                      {new Date(item.createdAt).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
};

export default AdminOverview;
