import React from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "./ui/button";
import { useCreateCheckoutSessionMutation } from "@/features/api/purchaseApi";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

const BuyCourseButton = ({ courseId }) => {
  const { isAuthenticated } = useSelector((store) => store.auth);
  const navigate = useNavigate();
  const location = useLocation();
  const [createCheckoutSession, { isLoading }] = useCreateCheckoutSessionMutation();

  const purchaseCourseHandler = async () => {
    // visitors must log in first, then come back to this course
    if (!isAuthenticated) {
      toast.info("Please log in to purchase this course.");
      navigate("/login", { state: { from: location.pathname } });
      return;
    }
    try {
      const res = await createCheckoutSession(courseId).unwrap();
      if (res?.url) {
        window.location.href = res.url; //redirect to stripe checkout url
      } else {
        toast.error("Invalid response from server.");
      }
    } catch (err) {
      toast.error(err?.data?.message || "Failed to create checkout session.");
    }
  };

  return (
    <Button
      disabled={isLoading}
      onClick={purchaseCourseHandler}
      size="lg"
      className="h-12 w-full rounded-xl text-[15px] font-semibold"
    >
      {isLoading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait...
        </>
      ) : (
        "Purchase course"
      )}
    </Button>
  );
};

export default BuyCourseButton;
