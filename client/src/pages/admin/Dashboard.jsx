import { BookOpen, IndianRupee, ShoppingBag, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useGetPurchasedCoursesQuery } from "@/features/api/purchaseApi";

const formatINR = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

const StatCard = ({ icon: Icon, label, value, hint }) => (
  <Card className="shadow-sm">
    <CardContent className="flex items-center gap-4 p-5">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
        <Icon className="size-6" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="truncate text-2xl font-extrabold tracking-tight">{value}</p>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const { data, isError, isLoading } = useGetPurchasedCoursesQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
    );
  }
  if (isError) return <p className="text-destructive">Failed to load sales data.</p>;

  const purchases = data?.purchasedCourse || [];
  const totalRevenue = purchases.reduce((sum, p) => sum + (p.amount || 0), 0);
  const totalSales = purchases.length;

  // revenue + sales grouped by course
  const byCourse = Object.values(
    purchases.reduce((acc, p) => {
      const title = p.courseId?.courseTitle || "Deleted course";
      acc[title] = acc[title] || { name: title, revenue: 0, sales: 0 };
      acc[title].revenue += p.amount || 0;
      acc[title].sales += 1;
      return acc;
    }, {})
  ).sort((a, b) => b.revenue - a.revenue);

  const topCourse = byCourse[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Sales overview of your courses.</p>
        </div>
        <Button asChild className="rounded-xl">
          <Link to="/admin/course/create">+ New course</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={IndianRupee} label="Total revenue" value={formatINR(totalRevenue)} />
        <StatCard icon={ShoppingBag} label="Courses sold" value={totalSales} />
        <StatCard icon={BookOpen} label="Courses with sales" value={byCourse.length} />
        <StatCard
          icon={TrendingUp}
          label="Top course"
          value={topCourse ? formatINR(topCourse.revenue) : "—"}
          hint={topCourse?.name}
        />
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Revenue by course</CardTitle>
          <CardDescription>Total earned from each of your paid courses.</CardDescription>
        </CardHeader>
        <CardContent>
          {byCourse.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No sales yet. When students buy your courses, they will appear here.
            </p>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byCourse} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                    tickFormatter={(v) => (v.length > 14 ? `${v.slice(0, 14)}…` : v)}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                    tickFormatter={(v) => `₹${v}`}
                    axisLine={false}
                    tickLine={false}
                    width={60}
                  />
                  <Tooltip
                    cursor={{ fill: "var(--muted)" }}
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: 12,
                      color: "var(--popover-foreground)",
                    }}
                    formatter={(value, key, item) => [
                      `${formatINR(value)} (${item.payload.sales} sold)`,
                      "Revenue",
                    ]}
                  />
                  <Bar dataKey="revenue" fill="var(--chart-1)" radius={[8, 8, 0, 0]} maxBarSize={56} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
