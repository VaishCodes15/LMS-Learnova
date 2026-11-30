import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useLocation } from "react-router-dom";
import {
  useLoginUserMutation,
  useRegisterUserMutation,
  useResendVerificationMutation,
} from "@/features/api/authApi";
import { Eye, EyeOff, Loader2, MailWarning } from "lucide-react";
import { toast } from "sonner";
import { Link, useNavigate } from "react-router-dom";

const Login = () => {
  const [signupInput, setSignupInput] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
  });

  const [activeTab, setActiveTab] = useState("login");

  const [loginInput, setLoginInput] = useState({ email: "", password: "" });

  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const [registerUser, { isLoading: registerIsLoading }] =
    useRegisterUserMutation();

  const [loginUser, { isLoading: loginIsLoading }] = useLoginUserMutation();

  const [resendVerification, { isLoading: resendIsLoading }] =
    useResendVerificationMutation();
  const [unverifiedEmail, setUnverifiedEmail] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  // page to return to after login (set by protected pages / buy button)
  const redirectTo = location.state?.from || "/";

  const changeInputHandler = (e, type) => {
    const { name, value } = e.target;
    if (type === "signup") {
      setSignupInput({ ...signupInput, [name]: value });
    } else {
      setLoginInput({ ...loginInput, [name]: value });
    }
  };

  // const handleRegistration = async (type) => {
  //   const inputData = type === "signup" ? signupInput : loginInput;
  //   const action = type == "signup" ? registerUser : loginUser;
  //   try {
  //     const res = await action(inputData).unwrap();
  //     toast.success(
  //       res?.message || `${type === "signup" ? "Signup" : "Login"} successful.`,
  //     );
  //     if (type === "signup") {
  //       setActiveTab("login");
  //     } else {
  //       navigate("/");
  //     }
  //   } catch (err) {
  //     toast.error(err?.data?.message || "Something went wrong.");
  //   }
  // };
  const handleRegistration = async (type) => {
    const inputData = type === "signup" ? signupInput : loginInput;
    const action = type == "signup" ? registerUser : loginUser;
    try {
      const res = await action(inputData).unwrap();
      toast.success(
        res?.message || `${type === "signup" ? "Signup" : "Login"} successful.`,
      );
      if (type === "signup") {
        setLoginInput({ email: signupInput.email, password: "" });
        setUnverifiedEmail(signupInput.email);
        setSignupInput({ name: "", email: "", password: "", role: "student" });
        setActiveTab("login");
      } else {
        setUnverifiedEmail("");
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      if (type === "login" && err?.data?.needsVerification) {
        setUnverifiedEmail(loginInput.email);
      }
      toast.error(err?.data?.message || "Something went wrong.");
    }
  };

  const handleResendVerification = async () => {
    try {
      const res = await resendVerification(unverifiedEmail).unwrap();
      toast.success(res?.message || "Verification email sent.");
    } catch (err) {
      toast.error(err?.data?.message || "Could not resend email.");
    }
  };

  return (
    <div className="flex w-full items-center justify-center mt-10">
      <div className="w-full max-w-md">
        <Tabs
          defaultValue="login"
          className="flex w-full flex-col gap-3"
          value={activeTab}
          onValueChange={setActiveTab}
        >
          {/* TabsList with light gray background and dark gray text for inactive items */}
          <TabsList className="grid h-11 w-full grid-cols-2 bg-slate-100 p-1 text-slate-600">
            <TabsTrigger
              value="signup"
              className="rounded-md font-medium transition-all data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm"
            >
              Signup
            </TabsTrigger>
            <TabsTrigger
              value="login"
              className="rounded-md font-medium transition-all data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm"
            >
              Login
            </TabsTrigger>
          </TabsList>

          <TabsContent value="signup" className="mt-0 w-full">
            <Card className="w-full">
              <CardHeader className="pb-4">
                <CardTitle>Signup</CardTitle>
                <CardDescription>
                  Create a new account and click signup when you're done.
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="signup-name">Name</Label>
                  <Input
                    id="signup-name"
                    type="text"
                    name="name"
                    value={signupInput.name}
                    onChange={(e) => changeInputHandler(e, "signup")}
                    placeholder="Patel"
                    className="w-full"
                    required="true"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="signup-email">Email</Label>
                  <Input
                    id="signup-email"
                    type="email"
                    name="email"
                    value={signupInput.email}
                    onChange={(e) => changeInputHandler(e, "signup")}
                    placeholder="abc@gmail.com"
                    className="w-full"
                    required="true"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="signup-password">Password</Label>
                  <div className="relative">
                    <Input
                      id="signup-password"
                      type={showSignupPassword ? "text" : "password"}
                      name="password"
                      value={signupInput.password}
                      onChange={(e) => changeInputHandler(e, "signup")}
                      placeholder="Password"
                      className="w-full pr-10"
                      required="true"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignupPassword((prev) => !prev)}
                      aria-label={
                        showSignupPassword ? "Hide password" : "Show password"
                      }
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-800 cursor-pointer"
                    >
                      {showSignupPassword ? (
                        <Eye className="h-4 w-4" />
                      ) : (
                        <EyeOff className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="signup-role">Role</Label>
                  <select
                    id="signup-role"
                    name="role"
                    value={signupInput.role}
                    onChange={(e) => changeInputHandler(e, "signup")}
                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="student">Student</option>
                    <option value="instructor">Instructor</option>
                  </select>
                </div>

                <div className="pt-1">
                  <Button
                    className="bg-black text-white hover:bg-zinc-800 hover:cursor-pointer"
                    disabled={registerIsLoading}
                    onClick={() => handleRegistration("signup")}
                  >
                    {registerIsLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Please wait
                      </>
                    ) : (
                      "Signup"
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="login" className="mt-0 w-full">
            <Card className="w-full">
              <CardHeader className="pb-4">
                <CardTitle>Login</CardTitle>
                <CardDescription>
                  Welcome back! Enter your details to log in.
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="login-email">Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    name="email"
                    value={loginInput.email}
                    onChange={(e) => changeInputHandler(e, "login")}
                    placeholder="abc@gmail.com"
                    className="w-full"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  {/* <Label htmlFor="login-password">Password</Label> */}
                  <div className="flex items-center justify-between">
                    <Label htmlFor="login-password">Password</Label>
                    <Link
                      to="/forgot-password"
                      className="text-sm text-blue-600 hover:underline dark:text-blue-400"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Input
                      id="login-password"
                      type={showLoginPassword ? "text" : "password"}
                      name="password"
                      value={loginInput.password}
                      onChange={(e) => changeInputHandler(e, "login")}
                      placeholder="Password"
                      className="w-full pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      aria-label={
                        showLoginPassword ? "Hide password" : "Show password"
                      }
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-800 cursor-pointer"
                    >
                      {showLoginPassword ? (
                        <Eye className="h-4 w-4" />
                      ) : (
                        <EyeOff className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
                {unverifiedEmail && (
                  <div className="flex flex-col gap-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
                    <div className="flex items-center gap-2">
                      <MailWarning className="h-4 w-4 shrink-0" />
                      <span>
                        Verify your email (<b>{unverifiedEmail}</b>) before
                        logging in. Didn't get the email?
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-fit cursor-pointer"
                      disabled={resendIsLoading}
                      onClick={handleResendVerification}
                    >
                      {resendIsLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        "Resend verification email"
                      )}
                    </Button>
                  </div>
                )}
                <div className="pt-1">
                  <Button
                    className="bg-black text-white hover:bg-zinc-800 hover:cursor-pointer"
                    disabled={loginIsLoading}
                    onClick={() => handleRegistration("login")}
                  >
                    {loginIsLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Please wait
                      </>
                    ) : (
                      "Login"
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Login;
