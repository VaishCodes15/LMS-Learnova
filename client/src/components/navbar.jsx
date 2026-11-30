import React, { useEffect } from "react";
import logo from "../assets/lms-bgremove-navbarlogo.png";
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
import DarkMode from "@/DarkMode";
import {
  Sheet,
  SheetContent,
  SheetClose,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";
import { Separator } from "@radix-ui/react-dropdown-menu";
import { Menu } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useLogoutUserMutation } from "@/features/api/authApi";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { authApi } from "@/features/api/authApi";
import { courseApi } from "@/features/api/courseApi";
import { purchaseApi } from "@/features/api/purchaseApi";
import { courseProgressApi } from "@/features/api/courseProgressApi";
import { reviewApi } from "@/features/api/reviewApi";
import { contactApi } from "@/features/api/contactApi";

// main navigation links (shown in desktop center + mobile menu)
const navLinks = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact Us" },
];

const desktopLinkClass = ({ isActive }) =>
  `px-3.5 py-1.5 text-md font-medium transition-colors duration-200 border-b-2 ${
    isActive
      ? "text-blue-700 border-blue-700"
      : "border-transparent hover:text-blue-800"
  }`;

const Navbar = () => {
  const { user } = useSelector((store) => store.auth);
  const [logoutUser, { data, isSuccess }] = useLogoutUserMutation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const logoutHandler = async () => {
    await logoutUser();
    // clear all cached data so the next user never sees the previous user's courses
    [authApi, courseApi, purchaseApi, courseProgressApi, reviewApi, contactApi].forEach(
      (api) => dispatch(api.util.resetApiState())
    );
  };

  useEffect(() => {
    if (isSuccess) {
      toast.success(data.message || "User log out.");
      navigate("/login");
    }
  }, [isSuccess]);

  return (
    <div className="h-16 dark:bg-[#f9f9f9] bg-white border-b dark:border-b-gray-800 border-b-gray-200 fixed top-0 left-0 right-0 duration-300 z-10 flex items-center px-5 md:px-22 justify-between">
      {/* desktop*/}
      <div className="hidden md:flex items-center justify-between w-full">
        <div className="flex items-center gap-2">
          <Link to="/">
            <img
              src={logo}
              alt="Learnova Logo"
              className="h-35 w-auto object-contain"
            />
          </Link>
        </div>

        {/* Center: main links (Desktop Only) */}
        <nav className="flex items-center gap-2">
          {navLinks.map(({ to, label }) => (
            <NavLink key={to} to={to} end className={desktopLinkClass}>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-5">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Avatar className="cursor-pointer">
                  <AvatarImage
                    src={
                      user?.photoUrl ||
                      "https://static.vecteezy.com/system/resources/thumbnails/022/014/184/small/user-icon-member-login-isolated-vector.jpg"
                    }
                  />
                  <AvatarFallback>CN</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-white">
                <DropdownMenuLabel className="font-bold">
                  My Account
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem className="cursor-pointer">
                    <Link to="my-learning">My Learning</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer">
                    <Link to="profile">Edit Profile</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={logoutHandler}
                  >
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                {user?.role == "instructor" && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="cursor-pointer">
                      <Link to="/admin/dashboard">Dashboard</Link>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="cursor-pointer"
                onClick={() => navigate("/login")}
              >
                Login
              </Button>
              <Button
                className="cursor-pointer"
                onClick={() => navigate("/login")}
              >
                Signup
              </Button>
            </div>
          )}
          {/* {dark mode} */}
          {/* <DarkMode /> */}
        </div>
      </div>

      {/* mobile device */}
      <div className="flex md:hidden items-center justify-between w-full">
        <div className="flex items-center">
          <Link to="/">
            <img
              src={logo}
              alt="Learnova Logo"
              className="h-35 w-auto object-contain"
            />
          </Link>
        </div>

        <div>
          <MobileNavbar user={user} logoutHandler={logoutHandler} />
        </div>
      </div>
    </div>
  );
};

export default Navbar;

const MobileNavbar = ({ user, logoutHandler }) => {
  const navigate = useNavigate();
  const handleMobileLogout = async () => {
    if (logoutHandler) {
      await logoutHandler();
    }
  };
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          size="icon"
          className="rounded-full hover:bg-gray-200 bg-gray-50 cursor-pointer"
          variant="outline"
        >
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-[300px] sm:w-[350px] p-6 flex flex-col justify-between bg-white dark:bg-[#f9f9f9]"
      >
        <div>
          <SheetHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <SheetTitle className="flex items-center gap-2">
              <Link to="/">
                <img
                  src={logo}
                  alt="Learnova Logo"
                  className="px-20 h-30 w-auto object-contain"
                />
              </Link>
            </SheetTitle>
            {/* <div className="pr-6">
              <DarkMode />
            </div> */}
          </SheetHeader>

          <Separator className="my-4" />
          {/* main links for everyone */}
          <nav className="mb-4 flex flex-col space-y-3">
            {navLinks.map(({ to, label }) => (
              <SheetClose asChild key={to}>
                <NavLink
                  to={to}
                  end
                  className={({ isActive }) =>
                    `cursor-pointer font-medium ${isActive ? "text-blue-700" : ""}`
                  }
                >
                  {label}
                </NavLink>
              </SheetClose>
            ))}
          </nav>
          
          {user ? (
            <nav className="flex flex-col space-y-4">
              <Link to="/my-learning" className="cursor-pointer">
                My Learning
              </Link>
              <Link to="/profile" className="cursor-pointer">
                Edit Profile
              </Link>
              <button
                type="button"
                onClick={handleMobileLogout}
                className="cursor-pointer text-red-600 text-left"
              >
                Log out
              </button>
            </nav>
          ) : (
            <div className="flex flex-col gap-3">
              <SheetClose asChild>
                <Button
                  variant="outline"
                  className="w-full cursor-pointer"
                  onClick={() => navigate("/login")}
                >
                  Login
                </Button>
              </SheetClose>
              <SheetClose asChild>
                <Button
                  className="w-full cursor-pointer"
                  onClick={() => navigate("/login")}
                >
                  Signup
                </Button>
              </SheetClose>
            </div>
          )}
          {user?.role === "instructor" && (
            <SheetFooter>
              <SheetClose asChild>
                <Button
                  onClick={() => navigate("/admin/dashboard")}
                  className="bg-black text-white cursor-pointer"
                  type="submit"
                >
                  Dashboard
                </Button>
              </SheetClose>
            </SheetFooter>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};
