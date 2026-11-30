import Stripe from "stripe";
import mongoose from "mongoose";
import { Course } from "../models/course.model.js";
import { CoursePurchase } from "../models/coursePurchase.model.js";
import { User } from "../models/user.model.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

export const createCheckoutSession = async (req, res) => {
  try {
    const userId = req.id;
    const { courseId } = req.body;

    const course = await Course.findById(courseId);
    if (!course || !course.isPublished) {
      return res.status(404).json({ success: false, message: "Course not found!" });
    }
    if (String(course.creator) === String(userId)) {
      return res.status(400).json({
        success: false,
        message: "You cannot buy your own course.",
      });
    }

        // free courses never go to Stripe
    if (course.isFree) {
      return res.status(400).json({
        success: false,
        message: "This is a free course. No purchase needed.",
      });
    }

    // Agar user ne already course complete kar liya hai toh dobara checkout mat banao
    const alreadyPurchased = await CoursePurchase.findOne({
      userId,
      courseId,
      status: "completed",
    });
    if (alreadyPurchased) {
      return res.status(400).json({
        success: false,
        message: "You have already purchased this course.",
      });
    }

    // Purana pending purchase ho toh use reuse karein, warna naya pending record banayein
    let purchaseRecord = await CoursePurchase.findOne({
      userId,
      courseId,
      status: "pending",
    });

    if (!purchaseRecord) {
      purchaseRecord = new CoursePurchase({
        courseId,
        userId,
        amount: course.coursePrice,
        status: "pending",
      });
    } else {
      purchaseRecord.amount = course.coursePrice;
    }

    //create a stripe checkout session
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: course.courseTitle,
              images: course.courseThumbnail ? [course.courseThumbnail] : [],
            },
            unit_amount: Math.round(Number(course.coursePrice) * 100), // Amount in paise (lowest denomination)
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${CLIENT_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`, // once payment successful redirect to course progress page
      cancel_url: `${CLIENT_URL}/course-detail/${courseId}`,
      metadata: {
        courseId: courseId,
        userId: userId,
      },
      shipping_address_collection: {
        allowed_countries: ["IN"],
      },
    });

    if (!session.url) {
      return res
        .status(400)
        .json({ success: false, message: "Error while creating session" });
    }

    // Save the purchase record with latest checkout session id
    purchaseRecord.paymentId = session.id;
    await purchaseRecord.save();

    return res.status(200).json({
      success: true,
      url: session.url,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Failed to create checkout session",
    });
  }
};

// export const stripeWebhook = async (req, res) => {
//   let event;

//   try {
//     const sig = req.headers["stripe-signature"];
//     const secret = process.env.WEBHOOK_ENDPOINT_SECRET;

//     event = stripe.webhooks.constructEvent(req.body, sig, secret);
//   } catch (error) {
//     console.error("Webhook error:", error.message);
//     return res.status(400).send(`Webhook error: ${error.message}`);
//   }

//   // Handle the checkout session completed event
//   if (event.type === "checkout.session.completed") {
//     console.log("check session complete is called");

//     try {
//       const session = event.data.object;

//       const purchase = await CoursePurchase.findOne({
//         paymentId: session.id,
//       }).populate({ path: "courseId" });

//       if (!purchase) {
//         return res.status(404).json({ message: "Purchase not found" });
//       }

//       if (session.amount_total) {
//         purchase.amount = session.amount_total / 100;
//       }
//       purchase.status = "completed";

//       // Make all lectures visible by setting `isPreviewFree` to true
//       if (purchase.courseId && purchase.courseId.lectures.length > 0) {
//         await Lecture.updateMany(
//           { _id: { $in: purchase.courseId.lectures } },
//           { $set: { isPreviewFree: true } },
//         );
//       }

//       await purchase.save();

//       // Update user's enrolledCourses
//       await User.findByIdAndUpdate(
//         purchase.userId,
//         { $addToSet: { enrolledCourses: purchase.courseId._id } },
//         { new: true },
//       );

//       // Update course to add user ID to enrolledStudents
//       await Course.findByIdAndUpdate(
//         purchase.courseId._id,
//         { $addToSet: { enrolledStudents: purchase.userId } },
//         { new: true },
//       );
//     } catch (error) {
//       console.error("Error handling event:", error);
//       return res.status(500).json({ message: "Internal Server Error" });
//     }
//   }

//   // Agar session expire ya cancel ho toh pending ko failed/cancelled mark kar sakte hain
//   if (event.type === "checkout.session.expired") {
//     try {
//       const session = event.data.object;
//       await CoursePurchase.findOneAndUpdate(
//         { paymentId: session.id, status: "pending" },
//         { status: "failed" },
//       );
//     } catch (error) {
//       console.error("Error handling expired session:", error);
//     }
//   }

//   res.status(200).send();
// };

// Marks a purchase as completed and enrolls the student.
// Used by BOTH the Stripe webhook and the payment-success verification,
// so it is safe to call more than once for the same session.
const fulfillPurchase = async (session) => {
  const purchase = await CoursePurchase.findOne({ paymentId: session.id });
  if (!purchase) return null;
  if (purchase.status === "completed") return purchase; // already done

  if (session.amount_total) {
    purchase.amount = session.amount_total / 100;
  }
  purchase.status = "completed";
  await purchase.save();

  await User.findByIdAndUpdate(purchase.userId, {
    $addToSet: { enrolledCourses: purchase.courseId },
  });
  await Course.findByIdAndUpdate(purchase.courseId, {
    $addToSet: { enrolledStudents: purchase.userId },
  });

  return purchase;
};

export const stripeWebhook = async (req, res) => {
  let event;
  try {
    const sig = req.headers["stripe-signature"];
    const secret = process.env.WEBHOOK_ENDPOINT_SECRET;
    event = stripe.webhooks.constructEvent(req.body, sig, secret);
  } catch (error) {
    console.error("Webhook error:", error.message);
    return res.status(400).send(`Webhook error: ${error.message}`);
  }

  if (event.type === "checkout.session.completed") {
    console.log("check session complete is called");
    try {
      const session = event.data.object;
      if (session.payment_status === "paid") {
        const purchase = await fulfillPurchase(session);
        if (!purchase) {
          return res.status(404).json({ message: "Purchase not found" });
        }
      }
    } catch (error) {
      console.error("Error handling event:", error);
      return res.status(500).json({ message: "Internal Server Error" });
    }
  }

  if (event.type === "checkout.session.expired") {
    try {
      const session = event.data.object;
      await CoursePurchase.findOneAndUpdate(
        { paymentId: session.id, status: "pending" },
        { status: "failed" }
      );
    } catch (error) {
      console.error("Error handling expired session:", error);
    }
  }

  res.status(200).send();
};

// Called by the /payment-success page after Stripe redirects back.
// Asks Stripe directly whether the session is paid, so access is
// granted even if the webhook is late or not reaching the server.
export const verifyCheckoutSession = async (req, res) => {
  try {
    const userId = req.id;
    const { sessionId } = req.params;

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const courseId = session?.metadata?.courseId;

    if (!session || session.metadata?.userId !== String(userId)) {
      return res.status(403).json({ success: false, message: "This payment does not belong to your account." });
    }
    if (session.payment_status !== "paid") {
      return res.status(400).json({ success: false, courseId, message: "Payment is not completed yet." });
    }

    const purchase = await fulfillPurchase(session);
    if (!purchase) {
      return res.status(404).json({ success: false, courseId, message: "Purchase record not found." });
    }

    return res.status(200).json({ success: true, courseId, message: "Payment successful! You are now enrolled." });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to verify payment" });
  }
};

// Enroll in a FREE course (no Stripe). Adds course to "My Learning".
export const enrollFreeCourse = async (req, res) => {
  try {
    const userId = req.id;
    const { courseId } = req.params;

    const course = await Course.findById(courseId);
    if (!course || !course.isPublished) {
      return res.status(404).json({ success: false, message: "Course not found!" });
    }
    if (!course.isFree) {
      return res.status(400).json({
        success: false,
        message: "This course is paid. Please purchase it to continue.",
      });
    }

    await User.findByIdAndUpdate(userId, { $addToSet: { enrolledCourses: course._id } });
    await Course.findByIdAndUpdate(course._id, { $addToSet: { enrolledStudents: userId } });

    return res.status(200).json({ success: true, message: "You are enrolled in this free course." });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to enroll in course" });
  }
};

//course details in details page to student
export const getCourseDetailWithPurchaseStatus = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.id; // undefined when visitor is not logged in

    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(404).json({ message: "Course not found!" });
    }

    const course = await Course.findById(courseId)
      .populate({ path: "creator", select: "name photoUrl" }) // never send creator's email/password
      .populate({ path: "lectures", select: "lectureTitle videoUrl isPreviewFree" });

    if (!course) {
      return res.status(404).json({ message: "Course not found!" });
    }

    let purchased = false;
    let enrolled = false;
    const isCreator = Boolean(userId) && String(course.creator?._id) === String(userId);
    if (userId) {
      // only a COMPLETED payment counts as purchased
      purchased = Boolean(
        await CoursePurchase.exists({ userId, courseId, status: "completed" })
      );
      enrolled = course.enrolledStudents.some((id) => String(id) === String(userId));
    }

    // unpublished course: only its creator and already-enrolled students can open it
    if (!course.isPublished && !isCreator && !enrolled && !purchased) {
      return res.status(404).json({ message: "Course not found!" });
    }

    const isFree = Boolean(course.isFree);
    // can open course-progress page: bought it, it's free, already enrolled, or creator
    const hasAccess = purchased || isFree || enrolled || isCreator;

    // hide video links of locked lectures so paid videos cannot be watched for free
    const courseData = course.toObject();
    courseData.lectures = (courseData.lectures || []).map((lecture) =>
      hasAccess || lecture.isPreviewFree ? lecture : { ...lecture, videoUrl: undefined }
    );
    courseData.enrolledCount = course.enrolledStudents.length;
    delete courseData.enrolledStudents; // do not expose other students' ids

    return res.status(200).json({
      course: courseData,
      purchased,
      isFree,
      enrolled,
      isCreator,
      isLoggedIn: Boolean(userId),
      hasAccess,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Failed to get course details",
    });
  }
};

// Display sales data belonging only to the logged-in instructor
export const getAllPurchasedCourse = async (req, res) => {
  try {
    const instructorId = req.id;

    const allCompletedPurchases = await CoursePurchase.find({
      status: "completed",
    }).populate({
      path: "courseId",
      select: "courseTitle coursePrice creator",
    });

    const purchasedCourse = (allCompletedPurchases || []).filter(
      (item) =>
        item.courseId &&
        item.courseId.creator &&
        item.courseId.creator.toString() === instructorId.toString(),
    );

    return res.status(200).json({
      purchasedCourse,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Failed to get purchased courses",
    });
  }
};
