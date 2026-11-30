import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  HelpCircle,
  Loader2,
  Mail,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSendContactMessageMutation } from "@/features/api/contactApi";

// set VITE_SUPPORT_EMAIL in client/.env to show your support address
const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL;

const TOPICS = [
  { value: "general", label: "General question" },
  { value: "course", label: "Course content" },
  { value: "payment", label: "Payment & enrollment" },
  { value: "technical", label: "Technical issue" },
  { value: "instructor", label: "Become an instructor" },
  { value: "feedback", label: "Feedback & suggestions" },
];

const FAQS = [
  {
    q: "I paid for a course but it is still locked. What should I do?",
    a: "After a successful payment you are redirected to a confirmation page that unlocks the course automatically. If the course is still locked, refresh the course page once. If it stays locked, contact us with the topic \"Payment & enrollment\" and the email you used to pay.",
  },
  {
    q: "How do free courses work?",
    a: "Free courses show \"Free course\" instead of a price. Click \"Continue course\" and the course is added to My Learning instantly, without any payment.",
  },
  {
    q: "How can I become an instructor?",
    a: "Sign up and choose the \"Instructor\" role. You can then create courses, upload lectures, publish them and track your sales from the instructor dashboard.",
  },
  {
    q: "I did not receive the verification or password reset email.",
    a: "Check your spam or promotions folder first. You can request a new verification email from the login page, and a new reset link from \"Forgot password?\". Reset links expire after 15 minutes.",
  },
  {
    q: "Who can review a course?",
    a: "Only students enrolled in a course can rate and review it, so every review comes from a real learner. You can edit or delete your own review at any time.",
  },
];

const emptyForm = { name: "", email: "", topic: "general", subject: "", message: "" };

const Contact = () => {
  const { user } = useSelector((store) => store.auth);
  const [searchParams] = useSearchParams();
  const [sendContactMessage, { isLoading }] = useSendContactMessageMutation();
  const [form, setForm] = useState(emptyForm);
  const [ticketId, setTicketId] = useState("");

  // pre-fill name & email for logged-in users, and topic from ?topic=payment
  useEffect(() => {
    const topicParam = searchParams.get("topic");
    setForm((prev) => ({
      ...prev,
      name: prev.name || user?.name || "",
      email: prev.email || user?.email || "",
      topic: TOPICS.some((t) => t.value === topicParam) ? topicParam : prev.topic,
    }));
  }, [user, searchParams]);

  const changeHandler = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    const { name, email, subject, message } = form;
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      toast.error("Please fill in all fields.");
      return;
    }
    if (message.trim().length < 10) {
      toast.error("Please write at least 10 characters in your message.");
      return;
    }
    try {
      const res = await sendContactMessage(form).unwrap();
      setTicketId(res.ticketId);
      toast.success(res?.message || "Message sent.");
    } catch (err) {
      toast.error(err?.data?.message || "Failed to send message.");
    }
  };

  const sendAnother = () => {
    setTicketId("");
    setForm({ ...emptyForm, name: user?.name || "", email: user?.email || "" });
  };

  const inputClass =
    "w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

  return (
    <div className="bg-white dark:bg-gray-950">
      {/* ---------- Hero ---------- */}
      <section className="bg-gradient-to-r from-blue-500 to-indigo-600 dark:from-gray-800 dark:to-gray-900 px-4 py-16 text-center">
        <div className="mx-auto max-w-2xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-blue-100">
            Contact Us
          </p>
          <h1 className="mb-4 text-3xl font-bold text-white md:text-5xl">
            We&apos;re here to help
          </h1>
          <p className="text-blue-100 md:text-lg">
            Questions about a course, a payment or teaching on Learnova? Send us
            a message and our team will get back to you.
          </p>
        </div>
      </section>

      {/* ---------- Info cards + form ---------- */}
      <section className="mx-auto -mt-8 grid max-w-6xl gap-6 px-4 pb-16 lg:grid-cols-3">
        {/* left: contact info */}
        <div className="space-y-4">
          <div className="rounded-xl border bg-white p-5 shadow-sm dark:bg-gray-900">
            <Mail className="mb-3 h-6 w-6 text-blue-600" />
            <h3 className="font-semibold">Email us</h3>
            {SUPPORT_EMAIL ? (
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="break-all text-sm text-blue-600 hover:underline dark:text-blue-400"
              >
                {SUPPORT_EMAIL}
              </a>
            ) : (
              <p className="text-sm text-muted-foreground">
                Use the form and we will reply to your email.
              </p>
            )}
          </div>
          <div className="rounded-xl border bg-white p-5 shadow-sm dark:bg-gray-900">
            <Clock className="mb-3 h-6 w-6 text-blue-600" />
            <h3 className="font-semibold">Response time</h3>
            <p className="text-sm text-muted-foreground">
              We usually reply within 24–48 hours, Monday to Saturday.
            </p>
          </div>
          <div className="rounded-xl border bg-white p-5 shadow-sm dark:bg-gray-900">
            <HelpCircle className="mb-3 h-6 w-6 text-blue-600" />
            <h3 className="font-semibold">Quick answers</h3>
            <p className="text-sm text-muted-foreground">
              Many common questions are answered in our{" "}
              <a href="#faq" className="text-blue-600 hover:underline dark:text-blue-400">
                FAQ below
              </a>
              .
            </p>
          </div>
        </div>

        {/* right: form */}
        <div className="rounded-xl border bg-white p-6 shadow-sm dark:bg-gray-900 lg:col-span-2">
          {ticketId ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <CheckCircle2 className="h-14 w-14 text-green-600" />
              <h2 className="text-2xl font-bold">Message sent!</h2>
              <p className="max-w-md text-sm text-muted-foreground">
                Thanks for reaching out. We have emailed a confirmation to{" "}
                <b>{form.email}</b>. Our team will reply within 24–48 hours.
              </p>
              <p className="rounded-md bg-gray-100 px-4 py-2 text-sm dark:bg-gray-800">
                Your ticket ID: <b>{ticketId}</b>
              </p>
              <div className="mt-2 flex gap-2">
                <Button variant="outline" className="cursor-pointer" onClick={sendAnother}>
                  Send another message
                </Button>
                <Link to="/">
                  <Button className="cursor-pointer bg-black text-white hover:bg-zinc-800">
                    Back to Home
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={submitHandler} className="space-y-4">
              <div>
                <h2 className="text-xl font-bold">Send us a message</h2>
                <p className="text-sm text-muted-foreground">
                  Fill in the form and we will get back to you by email.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="contact-name">Full name</Label>
                  <Input id="contact-name" name="name" value={form.name}
                    onChange={changeHandler} maxLength={100} placeholder="Your name" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact-email">Email</Label>
                  <Input id="contact-email" name="email" type="email" value={form.email}
                    onChange={changeHandler} placeholder="abc@gmail.com" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="contact-topic">Topic</Label>
                  <select id="contact-topic" name="topic" value={form.topic}
                    onChange={changeHandler} className={`${inputClass} h-9 py-0`}>
                    {TOPICS.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact-subject">Subject</Label>
                  <Input id="contact-subject" name="subject" value={form.subject}
                    onChange={changeHandler} maxLength={150} placeholder="How can we help?" />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="contact-message">Message</Label>
                <textarea id="contact-message" name="message" rows={6} maxLength={2000}
                  value={form.message} onChange={changeHandler} className={inputClass}
                  placeholder="Describe your question or issue. For payment issues, mention the course name." />
                <p className="text-right text-xs text-muted-foreground">
                  {form.message.length}/2000
                </p>
              </div>

              <Button type="submit" disabled={isLoading}
                className="w-full cursor-pointer bg-black text-white hover:bg-zinc-800 sm:w-auto">
                {isLoading ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...</>
                ) : (
                  <><Send className="mr-2 h-4 w-4" /> Send message</>
                )}
              </Button>
            </form>
          )}
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section id="faq" className="scroll-mt-20 bg-gray-50 px-4 py-16 dark:bg-gray-900">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-2 text-center text-2xl font-bold md:text-3xl">
            Frequently asked questions
          </h2>
          <p className="mb-8 text-center text-muted-foreground">
            Find quick answers before sending a message.
          </p>
          <div className="space-y-3">
            {FAQS.map((faq) => (
              <details key={faq.q}
                className="group rounded-lg border bg-white p-4 dark:bg-gray-950">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {faq.q}
                  <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm text-muted-foreground">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
