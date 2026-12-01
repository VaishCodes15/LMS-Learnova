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
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  useLoginUserMutation,
  useRegisterUserMutation,
  useResendVerificationMutation,
} from "@/features/api/authApi";
import { CheckCircle2, Eye, EyeOff, Loader2, MailWarning } from "lucide-react";
import Logo from "@/components/Logo";
import { toast } from "sonner";
import { Link, useNavigate } from "react-router-dom";

const Login = () => {
  const [signupInput, setSignupInput] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    expertise: "", // instructor only
    portfolioUrl: "", // instructor only
  });

  const [activeTab, setActiveTab] = useState("login");
  const routeLocation = useLocation();
  // navbar "Sign up" button opens the signup tab directly
  useEffect(() => {
    if (routeLocation.state?.tab === "signup") setActiveTab("signup");
  }, [routeLocation.state]);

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
        setSignupInput({ name: "", email: "", password: "", role: "student", expertise: "", portfolioUrl: "" });
        setActiveTab("login");
      } else {
        setUnverifiedEmail("");
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      if (type === "login" && err?.data?.blocked) {
        toast.error(err.data.message, { duration: 8000 });
        return;
      }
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
    <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center gap-10 px-4 py-10 md:px-6 lg:grid-cols-2">
      {/* brand panel (desktop) */}
      <div className="relative hidden h-full max-h-[640px] overflow-hidden rounded-3xl bg-brand-gradient p-10 text-white shadow-xl lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="absolute -right-16 -top-16 size-64 rounded-full bg-white/10 blur-2xl" />
        <div aria-hidden className="absolute -bottom-20 -left-10 size-72 rounded-full bg-amber-300/20 blur-3xl" />
        <div className="relative">
          <Logo size={40} onDark mono />
        </div>
        <div className="relative space-y-5">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            Your learning journey starts here.
          </h2>
          <ul className="space-y-3 text-white/90">
            {[
              "Learn from expert instructors",
              "Resume any lecture where you left off",
              "Free and paid courses, secure payments",
              "Rate courses and help others choose",
            ].map((point) => (
              <li key={point} className="flex items-center gap-3">
                <CheckCircle2 className="size-5 shrink-0 text-amber-300" /> {point}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-white/70">© {new Date().getFullYear()} Learnova</p>
      </div>

      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 text-center lg:text-left">
          <h1 className="text-3xl font-extrabold tracking-tight">
            {activeTab === "signup" ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-1.5 text-muted-foreground">
            {activeTab === "signup"
              ? "Join Learnova and start learning today."
              : "Log in to continue learning."}
          </p>
        </div>
        <Tabs
          defaultValue="login"
          className="flex w-full flex-col gap-3"
          value={activeTab}
          onValueChange={setActiveTab}
        >
          {/* TabsList with light gray background and dark gray text for inactive items */}
          <TabsList className="grid h-11 w-full grid-cols-2 bg-muted p-1 text-muted-foreground">
            <TabsTrigger
              value="signup"
              className="rounded-md font-medium transition-all data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              Signup
            </TabsTrigger>
            <TabsTrigger
              value="login"
              className="rounded-md font-medium transition-all data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              Login
            </TabsTrigger>
          </TabsList>

          <TabsContent value="signup" className="mt-0 w-full">
            <Card className="w-full rounded-2xl p-2 shadow-sm">

              <CardContent className="flex flex-col gap-4 pt-2">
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
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground cursor-pointer"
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
                    className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <option value="student">Student</option>
                    <option value="instructor">Instructor</option>
                  </select>
                </div>

                {/* instructors tell the admin what they will teach (admin approves the account) */}
                {signupInput.role === "instructor" && (
                  <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/50 p-3">
                    <p className="text-xs text-muted-foreground">
                      Instructor accounts are reviewed by our admin before you can publish courses.
                    </p>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="signup-expertise">What will you teach? Your experience</Label>
                      <textarea
                        id="signup-expertise"
                        name="expertise"
                        rows={3}
                        maxLength={500}
                        value={signupInput.expertise}
                        onChange={(e) => changeInputHandler(e, "signup")}
                        placeholder="e.g. 5 years as a React developer, I want to teach React and Node.js"
                        className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                      />
                      <span className="text-right text-xs text-muted-foreground">
                        {(signupInput.expertise || "").length}/500 (min 20)
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="signup-portfolio">LinkedIn / portfolio link (optional)</Label>
                      <Input
                        id="signup-portfolio"
                        name="portfolioUrl"
                        type="url"
                        value={signupInput.portfolioUrl}
                        onChange={(e) => changeInputHandler(e, "signup")}
                        placeholder="https://linkedin.com/in/your-name"
                      />
                    </div>
                  </div>
                )}

                <div className="pt-1">
                  <Button
                    className="h-11 w-full rounded-xl text-[15px] font-semibold"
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
            <Card className="w-full rounded-2xl p-2 shadow-sm">

              <CardContent className="flex flex-col gap-4 pt-2">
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
                      className="text-sm text-primary hover:underline"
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
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground cursor-pointer"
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
                    className="h-11 w-full rounded-xl text-[15px] font-semibold"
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
