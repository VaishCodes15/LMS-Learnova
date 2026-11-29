import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useForgotPasswordMutation } from "@/features/api/authApi";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email.");
      return;
    }
    try {
      const res = await forgotPassword(email.trim()).unwrap();
      toast.success(res?.message || "Reset link sent.");
      setEmailSent(true);
    } catch (err) {
      toast.error(err?.data?.message || "Something went wrong.");
    }
  };

  return (
    <div className="flex w-full items-center justify-center mt-24 px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Forgot password</CardTitle>
          <CardDescription>
            Enter your registered email and we will send you a link to reset your password.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {emailSent ? (
            <div className="flex flex-col items-center gap-3 text-center">
              <MailCheck className="h-12 w-12 text-green-600" />
              <p className="text-sm text-muted-foreground">
                If an account exists for <b>{email}</b>, a reset link has been sent. The link
                expires in 15 minutes. Please check your inbox (and spam folder).
              </p>
              <Button variant="outline" className="cursor-pointer" disabled={isLoading} onClick={submitHandler}>
                {isLoading ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending...</>) : "Resend link"}
              </Button>
            </div>
          ) : (
            <form onSubmit={submitHandler} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="forgot-email">Email</Label>
                <Input id="forgot-email" type="email" value={email}
                  onChange={(e) => setEmail(e.target.value)} placeholder="abc@gmail.com" />
              </div>
              <Button type="submit" className="bg-black text-white hover:bg-zinc-800 cursor-pointer" disabled={isLoading}>
                {isLoading ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Please wait</>) : "Send reset link"}
              </Button>
            </form>
          )}
          <Link to="/login"
            className="mt-4 flex items-center justify-center gap-1 text-sm text-blue-600 hover:underline dark:text-blue-400">
            <ArrowLeft className="h-4 w-4" /> Back to Login
          </Link>
        </CardContent>
      </Card>
    </div>
  );
};

export default ForgotPassword;