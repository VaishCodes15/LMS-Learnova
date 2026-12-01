import { useParams, Link } from "react-router-dom";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useVerifyEmailQuery } from "@/features/api/authApi";

const VerifyEmail = () => {
  const { token } = useParams();
  const { data, error, isLoading, isSuccess } = useVerifyEmailQuery(token);

  return (
    <div className="flex w-full items-center justify-center mt-24 px-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="flex justify-center mb-2">
            {isLoading && <Loader2 className="h-12 w-12 animate-spin text-muted-foreground" />}
            {isSuccess && <CheckCircle2 className="h-12 w-12 text-green-600" />}
            {error && <XCircle className="h-12 w-12 text-red-600" />}
          </div>
          <CardTitle>
            {isLoading && "Verifying your email..."}
            {isSuccess && "Email verified!"}
            {error && "Verification failed"}
          </CardTitle>
          <CardDescription>
            {isSuccess && data?.message}
            {error && (error?.data?.message || "Verification link is invalid or has expired.")}
          </CardDescription>
        </CardHeader>
        {!isLoading && (
          <CardContent>
            <Link to="/login">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer">
                {isSuccess ? "Go to Login" : "Back to Login"}
              </Button>
            </Link>
          </CardContent>
        )}
      </Card>
    </div>
  );
};

export default VerifyEmail;