import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, PlayCircle, Search, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

const POPULAR = ["React JS", "Python", "Data Science", "Node JS", "UI/UX Design", "Docker"];

const HeroSection = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const searchHandler = (e) => {
    e.preventDefault();
    navigate(`/course/search?query=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery("");
  };

  return (
    <section className="relative overflow-hidden border-b border-border bg-hero-glow">
      {/* subtle grid pattern */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.15] [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
      />
      <div className="relative mx-auto max-w-4xl px-4 pb-16 pt-14 text-center sm:pb-20 sm:pt-20 md:px-6">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3.5 py-1.5 text-xs font-semibold text-muted-foreground shadow-sm backdrop-blur sm:text-sm">
          <Sparkles className="size-4 text-spark" />
          Learn new skills, at your own pace
        </span>

        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-5xl md:text-6xl">
          Learn without limits.{" "}
          <span className="text-brand-gradient">Grow without boundaries.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
          Practical video courses from expert instructors. Watch anytime, track your
          progress and pick up right where you left off.
        </p>

        {/* search */}
        <form
          onSubmit={searchHandler}
          role="search"
          className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-lg shadow-teal-900/5"
        >
          <Search className="ml-2 size-5 shrink-0 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="What do you want to learn today?"
            aria-label="Search courses"
            className="h-11 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
          />
          <Button type="submit" size="lg" className="h-11 shrink-0 rounded-xl px-5 font-semibold">
            Search
          </Button>
        </form>

        {/* popular searches */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm">
          <span className="text-muted-foreground">Popular:</span>
          {POPULAR.map((topic) => (
            <Link
              key={topic}
              to={`/course/search?query=${encodeURIComponent(topic)}`}
              className="rounded-full border border-border bg-card/70 px-3 py-1 font-medium text-foreground/80 transition hover:border-primary/50 hover:text-primary"
            >
              {topic}
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-12 w-full rounded-xl px-6 text-[15px] font-semibold sm:w-auto">
            <Link to="/course/search?query=">
              Explore all courses <ArrowRight />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-12 w-full rounded-xl px-6 text-[15px] font-semibold sm:w-auto">
            <Link to="/login" state={{ tab: "signup" }}>
              Start learning for free
            </Link>
          </Button>
        </div>

        {/* highlights */}
        <ul className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-3 text-left sm:grid-cols-3">
          {[
            { icon: PlayCircle, title: "Learn by watching", text: "HD video lessons" },
            { icon: TrendingUp, title: "Track progress", text: "Resume where you left off" },
            { icon: ShieldCheck, title: "Secure payments", text: "Powered by Stripe" },
          ].map(({ icon: Icon, title, text }) => (
            <li
              key={title}
              className="flex items-center gap-3 rounded-2xl border border-border bg-card/70 p-3.5 backdrop-blur"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
                <Icon className="size-5" />
              </span>
              <span>
                <span className="block text-sm font-bold text-foreground">{title}</span>
                <span className="block text-xs text-muted-foreground">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default HeroSection;
