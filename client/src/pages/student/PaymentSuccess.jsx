import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useVerifyPaymentSessionMutation } from "@/features/api/purchaseApi";
import { authApi } from "@/features/api/authApi";

// Stripe redirects here after payment: /payment-success?session_id=cs_test_...
const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [verifyPaymentSession] = useVerifyPaymentSessionMutation();
  const [status, setStatus] = useState("verifying"); // verifying | success | failed
  const [message, setMessage] = useState("");
  const [courseId, setCourseId] = useState(null);
  const calledRef = useRef(false); // avoid double call in React StrictMode

  useEffect(() => {
    if (calledRef.current) return;
    calledRef.current = true;

    if (!sessionId) {
      setStatus("failed");
      setMessage("Payment session not found.");
      return;
    }

    const verify = async () => {
      try {
        const res = await verifyPaymentSession(sessionId).unwrap();
        setCourseId(res.courseId);
        setStatus("success");
        toast.success(res?.message || "Payment successful!");
        // refresh user so My Learning / Profile show the new course
        dispatch(authApi.endpoints.loadUser.initiate(undefined, { forceRefetch: true }));
        setTimeout(() => {
          navigate(`/course-progress/${res.courseId}`, { replace: true });
        }, 1500);
      } catch (err) {
        setCourseId(err?.data?.courseId || null);
        setStatus("failed");
        setMessage(err?.data?.message || "Could not verify your payment.");
      }
    };
    verify();
  }, [sessionId, verifyPaymentSession, navigate, dispatch]);

  return (
    <div className="flex w-full items-center justify-center mt-24 px-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="flex justify-center mb-2">
            {status === "verifying" && <Loader2 className="h-12 w-12 animate-spin text-muted-foreground" />}
            {status === "success" && <CheckCircle2 className="h-12 w-12 text-green-600" />}
            {status === "failed" && <XCircle className="h-12 w-12 text-red-600" />}
          </div>
          <CardTitle>
            {status === "verifying" && "Confirming your payment..."}
            {status === "success" && "Payment successful!"}
            {status === "failed" && "Payment not confirmed"}
          </CardTitle>
          <CardDescription>
            {status === "verifying" && "Please wait, do not close this page."}
            {status === "success" && "Taking you to your course..."}
            {status === "failed" && message}
          </CardDescription>
        </CardHeader>
        {status === "failed" && (
          <CardContent className="flex justify-center gap-2">
            {courseId && (
              <Link to={`/course-detail/${courseId}`}>
                <Button variant="outline" className="cursor-pointer">Back to course</Button>
              </Link>
            )}
            <Link to="/">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer">Go to Home</Button>
            </Link>
          </CardContent>
        )}
      </Card>
    </div>
  );
};

export default PaymentSuccess;