import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import {
  BookOpen,
  Home,
  Info,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Search,
  User,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "./ui/sheet";
import DarkMode from "@/DarkMode";
import Logo from "./Logo";
import { useLogoutUserMutation } from "@/features/api/authApi";
import { authApi } from "@/features/api/authApi";
import { courseApi } from "@/features/api/courseApi";
import { purchaseApi } from "@/features/api/purchaseApi";
import { courseProgressApi } from "@/features/api/courseProgressApi";
import { reviewApi } from "@/features/api/reviewApi";
import { contactApi } from "@/features/api/contactApi";
import { adminApi } from "@/features/api/adminApi";

// main navigation links (desktop center + mobile menu)
const navLinks = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/course/search?query=", match: "/course/search", label: "Courses", icon: BookOpen },
  { to: "/about", label: "About", icon: Info },
  { to: "/contact", label: "Contact", icon: Mail },
];

const initials = (name = "") =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "U";

// small search box (desktop navbar + mobile menu)
const NavSearch = ({ onDone, className = "" }) => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const submit = (e) => {
    e.preventDefault();
    navigate(`/course/search?query=${encodeURIComponent(query.trim())}`);
    setQuery("");
    onDone?.();
  };
  return (
    <form onSubmit={submit} className={`relative ${className}`} role="search">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search courses..."
        aria-label="Search courses"
        className="h-10 w-full rounded-full border border-border bg-muted/60 pl-9 pr-4 text-sm outline-none transition placeholder:text-muted-foreground focus:border-ring focus:bg-background focus:ring-3 focus:ring-ring/20"
      />
    </form>
  );
};

const Navbar = () => {
  const { user } = useSelector((store) => store.auth);
  const [logoutUser] = useLogoutUserMutation();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [scrolled, setScrolled] = useState(false);

  // stronger shadow once the page is scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const logoutHandler = async () => {
    try {
      const res = await logoutUser().unwrap();
      toast.success(res?.message || "Logged out successfully.");
    } catch {
      toast.success("Logged out.");
    }
    // clear all cached data so the next user never sees the previous user's courses
    [authApi, courseApi, purchaseApi, courseProgressApi, reviewApi, contactApi, adminApi].forEach((api) =>
      dispatch(api.util.resetApiState())
    );
    navigate("/login");
  };

  const isActive = (link) =>
    link.end ? location.pathname === link.to : location.pathname.startsWith(link.match || link.to);

  const isInstructor = user?.role === "instructor";
  const isSiteAdmin = user?.role === "admin";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 h-16 border-b border-border/70 bg-background/80 backdrop-blur-xl transition-shadow duration-300 supports-[backdrop-filter]:bg-background/70 ${
        scrolled ? "shadow-sm" : ""
      }`}
    >
      <nav className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        {/* ---------- left: logo ---------- */}
        <Link to="/" aria-label="Learnova home" className="shrink-0">
          <Logo size={34} />
        </Link>

        {/* ---------- center: links (desktop) ---------- */}
        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <li key={link.label}>
              <NavLink
                to={link.to}
                className={`relative rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
                  isActive(link)
                    ? "bg-secondary text-secondary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* ---------- right (desktop) ---------- */}
        <div className="hidden items-center gap-2 md:flex">
          <NavSearch className="hidden w-56 lg:block xl:w-64" />
          <DarkMode />
          {user ? (
            <>
              {isInstructor && (
                <Button asChild variant="outline" size="lg" className="hidden rounded-full px-4 lg:inline-flex">
                  <Link to="/admin/dashboard">
                    <LayoutDashboard /> Dashboard
                  </Link>
                </Button>
              )}
              {isSiteAdmin && (
                <Button asChild variant="outline" size="lg" className="hidden rounded-full px-4 lg:inline-flex">
                  <Link to="/admin-panel">
                    <ShieldCheck /> Admin Panel
                  </Link>
                </Button>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="rounded-full ring-offset-2 ring-offset-background transition hover:ring-2 hover:ring-ring/40 focus-visible:ring-2 focus-visible:ring-ring outline-none"
                    aria-label="Open account menu"
                  >
                    <Avatar className="size-9">
                      <AvatarImage src={user?.photoUrl || undefined} alt={user?.name} />
                      <AvatarFallback className="bg-brand-gradient text-xs font-bold text-white">
                        {initials(user?.name)}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" sideOffset={10} className="w-60 p-1.5">
                  <DropdownMenuLabel className="px-2 py-2">
                    <p className="truncate text-sm font-semibold text-foreground">{user?.name}</p>
                    <p className="truncate text-xs font-normal text-muted-foreground">{user?.email}</p>
                    <span className="mt-1.5 inline-block rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold capitalize text-secondary-foreground">
                      {user?.role}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem asChild className="cursor-pointer px-2 py-2">
                      <Link to="/my-learning">
                        <GraduationCap /> My Learning
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="cursor-pointer px-2 py-2">
                      <Link to="/profile">
                        <User /> My Profile
                      </Link>
                    </DropdownMenuItem>
                    {isInstructor && (
                      <DropdownMenuItem asChild className="cursor-pointer px-2 py-2">
                        <Link to="/admin/dashboard">
                          <LayoutDashboard /> Instructor Dashboard
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isSiteAdmin && (
                      <DropdownMenuItem asChild className="cursor-pointer px-2 py-2">
                        <Link to="/admin-panel">
                          <ShieldCheck /> Admin Panel
                        </Link>
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={logoutHandler}
                    className="cursor-pointer px-2 py-2"
                  >
                    <LogOut /> Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="lg" className="rounded-full px-4 font-semibold">
                <Link to="/login">Log in</Link>
              </Button>
              <Button asChild size="lg" className="rounded-full px-5 font-semibold shadow-sm">
                <Link to="/login" state={{ tab: "signup" }}>
                  Sign up
                </Link>
              </Button>
            </>
          )}
        </div>

        {/* ---------- right (mobile) ---------- */}
        <div className="flex items-center gap-1 md:hidden">
          <DarkMode />
          <MobileMenu user={user} isActive={isActive} onLogout={logoutHandler} />
        </div>
      </nav>
    </header>
  );
};

const MobileMenu = ({ user, isActive, onLogout }) => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const isInstructor = user?.role === "instructor";
  const isSiteAdmin = user?.role === "admin";

  const itemClass = (active) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold transition-colors ${
      active ? "bg-secondary text-secondary-foreground" : "text-foreground hover:bg-muted"
    }`;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-lg" className="rounded-full" aria-label="Open menu">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="flex w-[86%] max-w-sm flex-col gap-0 p-0"
        onOpenAutoFocus={(e) => e.preventDefault()} // do not pop up the phone keyboard
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <div className="border-b border-border p-4 pr-12">
          <Logo size={32} />
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {user && (
            <div className="mb-4 flex items-center gap-3 rounded-2xl bg-muted/70 p-3">
              <Avatar className="size-11">
                <AvatarImage src={user?.photoUrl || undefined} alt={user?.name} />
                <AvatarFallback className="bg-brand-gradient font-bold text-white">
                  {initials(user?.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate font-semibold">{user?.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </div>
          )}

          <NavSearch onDone={close} className="mb-4" />

          <p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Menu
          </p>
          <nav className="space-y-1">
            {navLinks.map((link) => (
              <SheetClose asChild key={link.label}>
                <Link to={link.to} className={itemClass(isActive(link))}>
                  <link.icon className="size-5 text-primary" /> {link.label}
                </Link>
              </SheetClose>
            ))}
          </nav>

          {user && (
            <>
              <p className="mb-1 mt-5 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Account
              </p>
              <nav className="space-y-1">
                <SheetClose asChild>
                  <Link to="/my-learning" className={itemClass(false)}>
                    <GraduationCap className="size-5 text-primary" /> My Learning
                  </Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link to="/profile" className={itemClass(false)}>
                    <User className="size-5 text-primary" /> My Profile
                  </Link>
                </SheetClose>
                {isInstructor && (
                  <SheetClose asChild>
                    <Link to="/admin/dashboard" className={itemClass(false)}>
                      <LayoutDashboard className="size-5 text-primary" /> Instructor Dashboard
                    </Link>
                  </SheetClose>
                )}
                {isSiteAdmin && (
                  <SheetClose asChild>
                    <Link to="/admin-panel" className={itemClass(false)}>
                      <ShieldCheck className="size-5 text-primary" /> Admin Panel
                    </Link>
                  </SheetClose>
                )}
              </nav>
            </>
          )}
        </div>

        <div className="border-t border-border p-4">
          {user ? (
            <Button
              variant="destructive"
              size="lg"
              className="h-11 w-full rounded-xl text-[15px] font-semibold"
              onClick={() => {
                close();
                onLogout();
              }}
            >
              <LogOut /> Log out
            </Button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <SheetClose asChild>
                <Button asChild variant="outline" size="lg" className="h-11 rounded-xl font-semibold">
                  <Link to="/login">Log in</Link>
                </Button>
              </SheetClose>
              <SheetClose asChild>
                <Button asChild size="lg" className="h-11 rounded-xl font-semibold">
                  <Link to="/login" state={{ tab: "signup" }}>
                    Sign up
                  </Link>
                </Button>
              </SheetClose>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default Navbar;
