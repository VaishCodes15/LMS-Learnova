import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Ban, RotateCcw, Search, Users } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import Pagination from "@/components/Pagination";
import { useBlockUserMutation, useGetAdminUsersQuery, useUnblockUserMutation } from "@/features/api/adminApi";
import ReasonDialog from "./ReasonDialog";

const ROLE_STYLE = {
  student: "bg-muted text-muted-foreground",
  instructor: "bg-secondary text-secondary-foreground",
  admin: "bg-amber-400/20 text-amber-700 dark:text-amber-300",
};

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

const selectClass =
  "h-10 rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

const AdminUsers = () => {
  const { user: me } = useSelector((store) => store.auth);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [blocking, setBlocking] = useState(null);
  const [unblocking, setUnblocking] = useState(null);

  // search 400ms after the admin stops typing
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const { data, isLoading, isFetching, isError } = useGetAdminUsersQuery({ search, role, status, page });
  const [blockUser, { isLoading: blockingNow }] = useBlockUserMutation();
  const [unblockUser, { isLoading: unblockingNow }] = useUnblockUserMutation();

  const users = data?.users || [];

  const doBlock = async ({ reason, note }) => {
    try {
      const res = await blockUser({ userId: blocking._id, reason, note }).unwrap();
      toast.success(res.message);
      setBlocking(null);
    } catch (err) {
      toast.error(err?.data?.message || "Could not block user.");
    }
  };
  const doUnblock = async ({ note }) => {
    try {
      const res = await unblockUser({ userId: unblocking._id, note }).unwrap();
      toast.success(res.message);
      setUnblocking(null);
    } catch (err) {
      toast.error(err?.data?.message || "Could not unblock user.");
    }
  };

  const canBlock = (u) => u.role !== "admin" && u._id !== me?._id;

  const ActionButton = ({ u }) =>
    u.isBlocked ? (
      <Button variant="outline" size="sm" className="rounded-lg" onClick={() => setUnblocking(u)}>
        <RotateCcw /> Unblock
      </Button>
    ) : canBlock(u) ? (
      <Button variant="outline" size="sm" className="rounded-lg text-destructive hover:text-destructive" onClick={() => setBlocking(u)}>
        <Ban /> Block
      </Button>
    ) : null;

  const StatusCell = ({ u }) =>
    u.isBlocked ? (
      <div>
        <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-semibold text-destructive">Blocked</span>
        <p className="mt-1 max-w-[220px] text-xs text-muted-foreground">
          {u.blockReasonLabel} · {formatDate(u.block?.at)}
          {u.block?.by?.name ? ` by ${u.block.by.name}` : ""}
        </p>
      </div>
    ) : !u.isVerified ? (
      <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">Email not verified</span>
    ) : (
      <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">Active</span>
    );

  const roleLabel = (u) =>
    u.role === "instructor" && u.instructorStatus && u.instructorStatus !== "approved"
      ? `instructor (${u.instructorStatus})`
      : u.role;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Users</h1>
        <p className="text-muted-foreground">
          Search accounts and block them only for a clear rule violation. Every block needs a listed reason and is recorded.
        </p>
      </div>

      {/* filters */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name or email"
            aria-label="Search users"
            className="h-10 w-full rounded-lg border border-input bg-card pl-9 pr-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} className={selectClass} aria-label="Filter by role">
            <option value="">All roles</option>
            <option value="student">Students</option>
            <option value="instructor">Instructors</option>
            <option value="admin">Admins</option>
          </select>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={selectClass} aria-label="Filter by status">
            <option value="">Any status</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
      ) : isError ? (
        <p className="text-destructive">Failed to load users.</p>
      ) : users.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <Users className="size-10 text-muted-foreground" />
          <p className="mt-3 font-semibold">No users found</p>
        </div>
      ) : (
        <div className={isFetching ? "opacity-60 transition-opacity" : ""}>
          <p className="mb-2 text-sm text-muted-foreground">{data.total} users</p>
          {/* desktop table */}
          <div className="hidden overflow-x-auto rounded-2xl border border-border bg-card md:block">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-left text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-3 py-3 font-semibold">Role</th>
                  <th className="px-3 py-3 font-semibold">Activity</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-3 py-3 font-semibold">Joined</th>
                  <th className="px-5 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                          <AvatarImage src={u.photoUrl || undefined} alt={u.name} />
                          <AvatarFallback className="bg-secondary text-xs font-bold text-primary">{u.name?.charAt(0)?.toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="max-w-[200px] truncate font-semibold">{u.name}{u._id === me?._id ? " (you)" : ""}</p>
                          <p className="max-w-[220px] truncate text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${ROLE_STYLE[u.role]}`}>{roleLabel(u)}</span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-muted-foreground">
                      {u.role === "instructor" ? `${u.courseCount} courses` : `${u.enrolledCount} enrolled`}
                    </td>
                    <td className="px-3 py-3"><StatusCell u={u} /></td>
                    <td className="whitespace-nowrap px-3 py-3 text-muted-foreground">{formatDate(u.createdAt)}</td>
                    <td className="px-5 py-3 text-right"><ActionButton u={u} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* mobile cards */}
          <div className="space-y-3 md:hidden">
            {users.map((u) => (
              <div key={u._id} className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-center gap-3">
                  <Avatar className="size-10">
                    <AvatarImage src={u.photoUrl || undefined} alt={u.name} />
                    <AvatarFallback className="bg-secondary text-xs font-bold text-primary">{u.name?.charAt(0)?.toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{u.name}{u._id === me?._id ? " (you)" : ""}</p>
                    <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${ROLE_STYLE[u.role]}`}>{u.role}</span>
                </div>
                <div className="mt-3 flex items-end justify-between gap-3">
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <StatusCell u={u} />
                    <p>Joined {formatDate(u.createdAt)}</p>
                  </div>
                  <ActionButton u={u} />
                </div>
              </div>
            ))}
          </div>

          <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
        </div>
      )}

      <ReasonDialog
        open={Boolean(blocking)}
        onOpenChange={(open) => !open && setBlocking(null)}
        title={`Block ${blocking?.name || "user"}?`}
        description={
          blocking?.role === "instructor"
            ? "They will be logged out and cannot log in. Their live courses will be unpublished (enrolled students keep access). They get an email with the reason."
            : "They will be logged out and cannot log in. They get an email with the reason and can contact support."
        }
        reasons={data?.blockReasons}
        noteLabel="What happened? (evidence, shown to the user)"
        notePlaceholder="e.g. Posted the same advertisement in 12 course reviews on 2 Dec."
        confirmText="Block user"
        loading={blockingNow}
        onConfirm={doBlock}
      />
      <ReasonDialog
        open={Boolean(unblocking)}
        onOpenChange={(open) => !open && setUnblocking(null)}
        title={`Unblock ${unblocking?.name || "user"}?`}
        description="They will be able to log in again and will get an email."
        noteLabel="Note (optional)"
        notePlaceholder="e.g. Issue resolved after talking to the user."
        noteRequired={false}
        destructive={false}
        confirmText="Unblock"
        loading={unblockingNow}
        onConfirm={doUnblock}
      />
    </div>
  );
};

export default AdminUsers;
