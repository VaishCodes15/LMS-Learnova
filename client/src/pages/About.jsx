import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  BadgeCheck,
  BarChart3,
  BookOpen,
  Compass,
  CreditCard,
  Eye,
  Gift,
  GraduationCap,
  HeartHandshake,
  Layers,
  LineChart,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Upload,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetPublishedCourseQuery } from "@/features/api/courseApi";

const features = [
  {
    icon: ShieldCheck,
    title: "Secure, verified enrollment",
    text: "Payments run through Stripe Checkout, and a course unlocks only after the payment is confirmed. Cancelled or incomplete payments never give access.",
  },
  {
    icon: LineChart,
    title: "Track your progress",
    text: "Mark lectures as you watch them and always know how far you are in every course you are learning.",
  },
  {
    icon: Star,
    title: "Honest reviews",
    text: "Only learners enrolled in a course can rate it, so every star and comment comes from a real student.",
  },
  {
    icon: Gift,
    title: "Free and paid courses",
    text: "Start with free courses at no cost, and invest in paid courses when you are ready to go deeper.",
  },
  {
    icon: BarChart3,
    title: "Tools for instructors",
    text: "Instructors create courses, upload lectures, publish when ready and track their own sales and revenue on a personal dashboard.",
  },
  {
    icon: Layers,
    title: "Learn anywhere",
    text: "A clean, responsive interface that works on laptop, tablet and phone, so learning fits into your day.",
  },
];

const studentSteps = [
  { icon: Compass, title: "Discover", text: "Search and filter courses by category and price, and read reviews from other learners." },
  { icon: CreditCard, title: "Enroll", text: "Start free courses instantly or buy paid courses through secure Stripe checkout." },
  { icon: GraduationCap, title: "Learn & grow", text: "Watch lectures at your own pace, track progress and share your feedback." },
];

const instructorSteps = [
  { icon: BookOpen, title: "Create", text: "Add your course details, price, level and an eye-catching thumbnail." },
  { icon: Upload, title: "Upload", text: "Add lectures with videos and choose which ones are free previews." },
  { icon: BarChart3, title: "Publish & track", text: "Publish your course and follow your sales and revenue on your dashboard." },
];

const values = [
  { icon: Sparkles, title: "Quality first", text: "Well-structured courses with clear goals and practical content." },
  { icon: Eye, title: "Transparency", text: "Clear prices, honest ratings and no hidden surprises." },
  { icon: Users, title: "Accessibility", text: "Learning for everyone, including free courses for those starting out." },
  { icon: HeartHandshake, title: "Community", text: "Learners and instructors helping each other grow." },
];

const About = () => {
  const { user } = useSelector((store) => store.auth);
  const { data, isLoading } = useGetPublishedCourseQuery();

  // live numbers calculated from published courses
  const stats = useMemo(() => {
    const courses = data?.courses || [];
    const instructors = new Set();
    const learners = new Set();
    const categories = new Set();
    courses.forEach((course) => {
      if (course.creator?._id) instructors.add(String(course.creator._id));
      (course.enrolledStudents || []).forEach((id) => learners.add(String(id)));
      if (course.category) categories.add(course.category.trim().toLowerCase());
    });
    return [
      { icon: BookOpen, label: "Published courses", value: courses.length },
      { icon: Users, label: "Instructors", value: instructors.size },
      { icon: GraduationCap, label: "Enrolled learners", value: learners.size },
      { icon: Layers, label: "Categories", value: categories.size },
    ];
  }, [data]);

  return (
    <div className="bg-white dark:bg-gray-950">
      {/* ---------- Hero ---------- */}
      <section className="bg-gradient-to-r from-blue-500 to-indigo-600 dark:from-gray-800 dark:to-gray-900 px-4 py-20 text-center">
        <div className="mx-auto max-w-3xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-blue-100">
            About Learnova
          </p>
          <h1 className="mb-5 text-3xl font-bold text-white md:text-5xl">
            Learning that fits your goals
          </h1>
          <p className="text-base text-blue-50 md:text-lg">
            Learnova is an online learning platform that connects curious
            learners with passionate instructors. We make it simple to find the
            right course, learn at your own pace and share knowledge with the
            world.
          </p>
        </div>
      </section>

      {/* ---------- Live stats ---------- */}
      <section className="mx-auto -mt-10 max-w-5xl px-4">
        <div className="grid grid-cols-2 gap-4 rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900 md:grid-cols-4">
          {stats.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex flex-col items-center text-center">
              <Icon className="mb-2 h-6 w-6 text-blue-600" />
              <span className="text-2xl font-bold md:text-3xl">
                {isLoading ? "–" : value}
              </span>
              <span className="text-sm text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Our story ---------- */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2">
        <div>
          <h2 className="mb-4 text-2xl font-bold md:text-3xl">Our story</h2>
          <div className="space-y-4 text-muted-foreground">
            <p>
              Learnova started with a simple observation: online learning was
              often scattered. Course videos lived in one place, payments in
              another, and learners had no easy way to know whether a course was
              worth their time.
            </p>
            <p>
              We built Learnova to bring everything together in one place.
              Instructors can create, publish and manage their courses, while
              learners can discover courses, enroll securely and track their
              progress lecture by lecture.
            </p>
            <p>
              Today, Learnova keeps growing with every course published and every
              review shared, and our goal stays the same: make quality learning
              simple, honest and accessible.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: BadgeCheck, text: "Verified learner reviews" },
            { icon: ShieldCheck, text: "Secure Stripe payments" },
            { icon: LineChart, text: "Lecture-level progress" },
            { icon: Gift, text: "Free courses available" },
          ].map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex flex-col items-center justify-center gap-3 rounded-xl border border-blue-100 bg-blue-50 dark:border-gray-800 p-6 text-center dark:bg-gray-900"
            >
              <Icon className="h-8 w-8 text-blue-600" />
              <span className="text-sm font-medium">{text}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Mission & vision ---------- */}
      <section className="bg-gray-50 px-4 py-16 dark:bg-gray-900">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-white p-8 shadow-sm dark:bg-gray-950">
            <Target className="mb-4 h-10 w-10 text-blue-600" />
            <h3 className="mb-2 text-xl font-bold">Our mission</h3>
            <p className="text-muted-foreground">
              To make quality education easy to find, fair to access and
              rewarding to complete, for every learner and every instructor on
              our platform.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-8 shadow-sm dark:bg-gray-950">
            <Eye className="mb-4 h-10 w-10 text-indigo-600" />
            <h3 className="mb-2 text-xl font-bold">Our vision</h3>
            <p className="text-muted-foreground">
              A world where anyone can learn a new skill from a trusted
              instructor, at their own pace, from anywhere.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- What makes us different ---------- */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-10 text-center">
          <h2 className="mb-3 text-2xl font-bold md:text-3xl">
            What makes Learnova different
          </h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            Everything you need to learn and teach online, in one simple
            platform.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="rounded-xl border border-gray-200 p-6 transition-shadow dark:border-gray-800 hover:shadow-lg"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950">
                <Icon className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="mb-2 font-semibold">{title}</h3>
              <p className="text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="bg-gray-50 px-4 py-16 dark:bg-gray-900">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-10 text-center text-2xl font-bold md:text-3xl">
            How Learnova works
          </h2>
          <div className="grid gap-10 md:grid-cols-2">
            {[
              { heading: "For learners", steps: studentSteps },
              { heading: "For instructors", steps: instructorSteps },
            ].map(({ heading, steps }) => (
              <div key={heading}>
                <h3 className="mb-6 text-lg font-semibold text-blue-600">
                  {heading}
                </h3>
                <ol className="space-y-6">
                  {steps.map(({ icon: Icon, title, text }, index) => (
                    <li key={title} className="flex gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
                        {index + 1}
                      </div>
                      <div>
                        <p className="flex items-center gap-2 font-semibold">
                          <Icon className="h-4 w-4 text-blue-600" /> {title}
                        </p>
                        <p className="text-sm text-muted-foreground">{text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Values ---------- */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="mb-10 text-center text-2xl font-bold md:text-3xl">
          Our values
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map(({ icon: Icon, title, text }) => (
            <div key={title} className="text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-950">
                <Icon className="h-7 w-7 text-indigo-600" />
              </div>
              <h3 className="mb-1 font-semibold">{title}</h3>
              <p className="text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Call to action ---------- */}
      <section className="px-4 pb-20">
        <div className="mx-auto max-w-5xl rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-12 text-center text-white">
          <h2 className="mb-3 text-2xl font-bold md:text-3xl">
            Ready to start learning?
          </h2>
          <p className="mx-auto mb-8 max-w-xl text-blue-100">
            Explore our courses today, or share your knowledge by becoming an
            instructor.
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Link to={user ? "/course/search?query" : "/login"}>
              <Button className="w-full cursor-pointer bg-white text-blue-600 hover:bg-gray-100 sm:w-auto">
                Explore courses
              </Button>
            </Link>
            {user?.role === "instructor" ? (
              <Link to="/admin/dashboard">
                <Button
                  variant="outline"
                  className="w-full cursor-pointer border-white bg-transparent text-white hover:bg-white/10 hover:text-white sm:w-auto"
                >
                  Go to dashboard
                </Button>
              </Link>
            ) : !user ? (
              <Link to="/login">
                <Button
                  variant="outline"
                  className="w-full cursor-pointer border-white bg-transparent text-white hover:bg-white/10 hover:text-white sm:w-auto"
                >
                  Become an instructor
                </Button>
              </Link>
            ) : null}
          </div>
          <p className="mt-6 text-sm text-blue-100">
            Have a question?{" "}
            <Link to="/contact" className="font-semibold text-white underline">
              Contact our team
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
};

export default About;
