import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Mail, ShieldCheck } from "lucide-react";
import logo from "../assets/lms-bgremove-navbarlogo.png";

// same variable the Contact page uses (client/.env -> VITE_SUPPORT_EMAIL)
const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL;

const linkClass = "text-sm text-slate-400 transition-colors hover:text-white";

const FooterColumn = ({ title, links }) => (
  <div>
    <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
      {title}
    </h3>
    <ul className="space-y-2.5">
      {links.map(({ to, label }) => (
        <li key={label}>
          <Link to={to} className={linkClass}>
            {label}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

const Footer = () => {
  const { user } = useSelector((store) => store.auth);
  const year = new Date().getFullYear();

  const exploreLinks = [
    { to: "/", label: "Home" },
    { to: "/course/search?query=", label: "Browse Courses" },
    { to: "/my-learning", label: "My Learning" },
    { to: "/profile", label: "My Profile" },
  ];

  const companyLinks = [
    { to: "/about", label: "About Us" },
    { to: "/contact", label: "Contact Us" },
  ];

  const supportLinks = [
    { to: "/contact#faq", label: "Help & FAQ" },
    { to: "/contact?topic=payment", label: "Payment & Enrollment" },
    // forgot-password page is only for logged-out users
    ...(!user ? [{ to: "/forgot-password", label: "Forgot Password" }] : []),
  ];

  const instructorLinks = [
    { to: "/admin/dashboard", label: "Dashboard" },
    { to: "/admin/course", label: "My Courses" },
    { to: "/admin/course/create", label: "Create a Course" },
  ];

  return (
    <footer className="mt-16 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
          {/* Brand */}
          <div className="col-span-2 space-y-4">
            <Link to="/" aria-label="Learnova home" className="inline-block">
              {/* logo image has empty space around it, so crop it with a box */}
              <div className="relative h-[52px] w-[176px] overflow-hidden rounded-md bg-white">
                <img
                  src={logo}
                  alt="Learnova"
                  className="absolute left-[-14px] top-[-64px] h-[192px] w-[192px] max-w-none"
                />
              </div>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-slate-400">
              Learn new skills from expert instructors. Watch lectures, track
              your progress and learn at your own pace, anytime, anywhere.
            </p>
            {SUPPORT_EMAIL && (
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
              >
                <Mail className="h-4 w-4" />
                {SUPPORT_EMAIL}
              </a>
            )}
          </div>

          <FooterColumn title="Explore" links={exploreLinks} />
          <FooterColumn title="Company" links={companyLinks} />
          {user?.role === "instructor" ? (
            <FooterColumn title="Instructor" links={instructorLinks} />
          ) : (
            <FooterColumn title="Support" links={supportLinks} />
          )}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-sm text-slate-500 md:flex-row">
          <p>© {year} Learnova. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-green-500" />
            Secure payments powered by Stripe
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;