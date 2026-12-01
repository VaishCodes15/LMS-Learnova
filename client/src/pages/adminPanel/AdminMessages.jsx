import { useState } from "react";
import { CheckCircle2, Inbox, Loader2, Mail, RotateCcw, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import Pagination from "@/components/Pagination";
import {
  useGetAdminMessagesQuery,
  useReplyMessageMutation,
  useUpdateMessageStatusMutation,
} from "@/features/api/adminApi";
import StatusTabs from "./StatusTabs";

const TABS = [
  { id: "new", label: "New" },
  { id: "replied", label: "Replied" },
  { id: "resolved", label: "Closed" },
  { id: "", label: "All" },
];

const TOPIC = {
  general: "General",
  course: "Course content",
  payment: "Payment & enrollment",
  technical: "Technical issue",
  instructor: "Become an instructor",
  feedback: "Feedback",
};

const STATUS_STYLE = {
  new: "bg-amber-400/20 text-amber-700 dark:text-amber-300",
  replied: "bg-secondary text-secondary-foreground",
  resolved: "bg-muted text-muted-foreground",
};

const formatDateTime = (value) =>
  new Date(value).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

// Support inbox: messages from the Contact page. Admin replies here -> user gets the reply by email.
const AdminMessages = () => {
  const [status, setStatus] = useState("new");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const { data, isLoading, isError } = useGetAdminMessagesQuery({ status, page }, { refetchOnMountOrArgChange: true });
  const [replyMessage, { isLoading: sending }] = useReplyMessageMutation();
  const [updateStatus, { isLoading: updating }] = useUpdateMessageStatusMutation();

  const messages = data?.messages || [];

  const changeTab = (id) => {
    setStatus(id);
    setPage(1);
    setOpenId(null);
  };

  const sendReply = async (ticket) => {
    if (replyText.trim().length < 10) {
      toast.error("Reply must be at least 10 characters.");
      return;
    }
    try {
      const res = await replyMessage({ messageId: ticket._id, reply: replyText.trim() }).unwrap();
      toast.success(res.message);
      setReplyText("");
      setOpenId(null);
    } catch (err) {
      toast.error(err?.data?.message || "Could not send reply.");
    }
  };

  const setTicketStatus = async (ticket, next) => {
    try {
      const res = await updateStatus({ messageId: ticket._id, status: next }).unwrap();
      toast.success(res.message);
    } catch (err) {
      toast.error(err?.data?.message || "Could not update ticket.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Support inbox</h1>
        <p className="text-muted-foreground">
          Messages from the Contact page. Your reply is emailed to the user from the Learnova email address.
        </p>
      </div>

      <StatusTabs tabs={TABS} value={status} onChange={changeTab} />

      {isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
      ) : isError ? (
        <p className="text-destructive">Failed to load messages.</p>
      ) : messages.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <Inbox className="size-10 text-muted-foreground" />
          <p className="mt-3 font-semibold">No messages here</p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((ticket) => {
            const open = openId === ticket._id;
            return (
              <div key={ticket._id} className="rounded-2xl border border-border bg-card shadow-sm">
                <button
                  type="button"
                  onClick={() => {
                    setOpenId(open ? null : ticket._id);
                    setReplyText("");
                  }}
                  className="flex w-full flex-col gap-1 p-4 text-left sm:flex-row sm:items-center sm:gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${STATUS_STYLE[ticket.status]}`}>
                        {ticket.status === "resolved" ? "closed" : ticket.status}
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">{ticket.ticketId}</span>
                      <span className="text-xs text-muted-foreground">· {TOPIC[ticket.topic] || ticket.topic}</span>
                    </div>
                    <p className="mt-1 truncate font-bold">{ticket.subject}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {ticket.name} · {ticket.email}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">{formatDateTime(ticket.createdAt)}</span>
                </button>

                {open && (
                  <div className="space-y-4 border-t border-border p-4">
                    <div className="whitespace-pre-line rounded-xl bg-muted/60 p-4 text-sm leading-relaxed">{ticket.message}</div>

                    {ticket.reply?.message && (
                      <div className="rounded-xl border-l-4 border-primary bg-secondary/50 p-4 text-sm">
                        <p className="mb-1 text-xs font-bold uppercase tracking-wider text-primary">
                          Reply sent {ticket.reply.at ? formatDateTime(ticket.reply.at) : ""}
                          {ticket.reply.by?.name ? ` by ${ticket.reply.by.name}` : ""}
                        </p>
                        <p className="whitespace-pre-line">{ticket.reply.message}</p>
                      </div>
                    )}

                    {ticket.status !== "resolved" && (
                      <div className="space-y-2">
                        <label htmlFor={`reply-${ticket._id}`} className="text-sm font-semibold">
                          {ticket.reply?.message ? "Send another reply" : "Write a reply"}
                        </label>
                        <textarea
                          id={`reply-${ticket._id}`}
                          rows={5}
                          maxLength={3000}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder={`Hi ${ticket.name}, ...`}
                          className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                        />
                      </div>
                    )}

                    <div className="flex flex-wrap justify-between gap-2">
                      <a href={`mailto:${ticket.email}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
                        <Mail className="size-4" /> {ticket.email}
                      </a>
                      <div className="flex flex-wrap gap-2">
                        {ticket.status === "resolved" ? (
                          <Button variant="outline" className="rounded-xl" onClick={() => setTicketStatus(ticket, "new")} disabled={updating}>
                            <RotateCcw /> Reopen
                          </Button>
                        ) : (
                          <>
                            <Button variant="outline" className="rounded-xl" onClick={() => setTicketStatus(ticket, "resolved")} disabled={updating}>
                              <CheckCircle2 /> Close ticket
                            </Button>
                            <Button className="rounded-xl" onClick={() => sendReply(ticket)} disabled={sending}>
                              {sending ? <Loader2 className="animate-spin" /> : <Send />} Send reply
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  );
};

export default AdminMessages;
