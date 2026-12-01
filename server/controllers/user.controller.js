import { User } from "../models/user.model.js";
import bcrypt from "bcryptjs";
import { generateToken, toSafeUser } from "../utils/generateToken.js";
import { deleteMediaFromCloudinary, uploadMedia } from "../utils/cloudinary.js";
import crypto from "crypto";
import { sendVerificationEmail, sendResetPasswordEmail, sendPasswordChangedEmail, notifyAdmin, escapeHtml } from "../utils/sendEmail.js";

const createVerificationToken = () => {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto
    .createHash("sha256")
    .update(rawToken)
    .digest("hex");
  return { rawToken, hashedToken };
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const escapeRegex = (text = "") => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// emails are saved in lowercase; old accounts may have capitals, so match ignoring case
const findUserByEmail = (email = "") =>
  User.findOne({
    email: { $regex: `^${escapeRegex(String(email).trim())}$`, $options: "i" },
  });

// checks the extra signup fields of an instructor
const validateInstructorApplication = (body = {}) => {
  const expertise = String(body.expertise || "").trim();
  const portfolioUrl = String(body.portfolioUrl || "").trim();
  if (expertise.length < 20 || expertise.length > 500) {
    return {
      error: "Please describe what you will teach and your experience (20 to 500 characters).",
    };
  }
  if (portfolioUrl && !/^https?:\/\/\S+\.\S+/i.test(portfolioUrl)) {
    return { error: "Portfolio / LinkedIn link must start with http:// or https://" };
  }
  return { data: { expertise, portfolioUrl } };
};

//for signup
export const register = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const { role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }
    if (name.length > 50 || /[<>]/.test(name)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid name (max 50 characters).",
      });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }
    const user = await findUserByEmail(email);
    if (user) {
      return res.status(400).json({
        success: false,
        message: "User already exist with this email.",
      });
    }

    const allowedRoles = ["student", "instructor"];
    const normalizedRole =
      typeof role === "string" && allowedRoles.includes(role.toLowerCase())
        ? role.toLowerCase()
        : "student";

    // instructors must tell the admin what they will teach (checked before approval)
    let instructorFields = {};
    if (normalizedRole === "instructor") {
      const application = validateInstructorApplication(req.body);
      if (application.error) {
        return res.status(400).json({ success: false, message: application.error });
      }
      instructorFields = {
        instructorStatus: "pending",
        instructorApplication: { ...application.data, submittedAt: new Date() },
      };
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    // await User.create({
    //   name,
    //   email,
    //   password: hashedPassword,
    //   role: normalizedRole,
    // });
    // return res.status(201).json({
    //   success: true,
    //   message: "Account created successfully.",
    // });
    const { rawToken, hashedToken } = createVerificationToken();

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: normalizedRole,
      ...instructorFields,
      isVerified: false,
      verificationToken: hashedToken,
      verificationTokenExpiry: Date.now() + 24 * 60 * 60 * 1000,
    });

    try {
      await sendVerificationEmail(newUser, rawToken);
    } catch (mailError) {
      console.log(mailError);
      await User.findByIdAndDelete(newUser._id);
      return res.status(500).json({
        success: false,
        message: "Could not send verification email. Please try again.",
      });
    }

    if (normalizedRole === "instructor") {
      notifyAdmin({
        subject: "New instructor request",
        lines: [
          `<b>${escapeHtml(newUser.name)}</b> (${escapeHtml(newUser.email)}) wants to teach on Learnova.`,
          `Expertise: ${escapeHtml(newUser.instructorApplication?.expertise || "")}`,
        ],
        path: "/admin-panel/instructors",
      });
    }

    return res.status(201).json({
      success: true,
      message:
        normalizedRole === "instructor"
          ? "Account created! Verify your email, then our admin will review your instructor request."
          : "Account created successfully. Please check your email to verify your account.",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Failed to register",
    });
  }
};

//for login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Incorrect email or password.",
      });
    }
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res.status(400).json({
        success: false,
        message: "Incorrect email or password.",
      });
    }
    // blocked by admin -> cannot log in
    if (user.isBlocked) {
      const support = process.env.CONTACT_RECEIVER_EMAIL || process.env.EMAIL_USER;
      return res.status(403).json({
        success: false,
        blocked: true,
        message: `Your account has been blocked. Contact ${support} if you think this is a mistake.`,
      });
    }
    if (!user.isVerified && user.verificationToken) {
      return res.status(403).json({
        success: false,
        needsVerification: true,
        message:
          "Please verify your email before logging in. Check your inbox.",
      });
    }
    generateToken(res, user, `Welcome back ${user.name}`);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Failed to login",
    });
  }
};

//verify email
export const verifyEmail = async (req, res) => {
  try {
    const hashedToken = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");
    const user = await User.findOne({
      verificationToken: hashedToken,
      verificationTokenExpiry: { $gt: Date.now() },
    });
    if (!user) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Verification link is invalid or has expired.",
        });
    }
    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpiry = undefined;
    await user.save();
    return res
      .status(200)
      .json({
        success: true,
        message: "Email verified successfully. You can now log in.",
      });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to verify email" });
  }
};

//resend verification email
export const resendVerificationEmail = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email)
      return res
        .status(400)
        .json({ success: false, message: "Email is required." });
    const user = await findUserByEmail(email);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "No account found with this email." });
    if (user.isVerified)
      return res
        .status(400)
        .json({
          success: false,
          message: "Email is already verified. Please log in.",
        });

    const { rawToken, hashedToken } = createVerificationToken();
    user.verificationToken = hashedToken;
    user.verificationTokenExpiry = Date.now() + 24 * 60 * 60 * 1000;
    await user.save();
    await sendVerificationEmail(user, rawToken);
    return res
      .status(200)
      .json({
        success: true,
        message: "Verification email sent again. Please check your inbox.",
      });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Failed to resend verification email" });
  }
};

//forgot password - send reset link to email
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required." });
    }
    const genericMessage = "If an account exists with this email, a password reset link has been sent.";

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(200).json({ success: true, message: genericMessage });
    }

    const { rawToken, hashedToken } = createVerificationToken();
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpiry = Date.now() + 15 * 60 * 1000; // 15 minutes
    await user.save();

    try {
      await sendResetPasswordEmail(user, rawToken);
    } catch (mailError) {
      console.log(mailError);
      user.resetPasswordToken = undefined;
      user.resetPasswordExpiry = undefined;
      await user.save();
      return res.status(500).json({ success: false, message: "Could not send reset email. Please try again." });
    }

    return res.status(200).json({ success: true, message: genericMessage });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to process request" });
  }
};

//reset password - user submits new password with token from email
export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters." });
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpiry: { $gt: Date.now() },
    });
    if (!user) {
      return res.status(400).json({ success: false, message: "Reset link is invalid or has expired." });
    }

    user.password = await bcrypt.hash(password, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpiry = undefined;
    // user proved they own this email, so mark it verified too
    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpiry = undefined;
    await user.save();

    return res.status(200).json({ success: true, message: "Password reset successfully. You can now log in." });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to reset password" });
  }
};

//logout logic
export const logout = async (_, res) => {
  try {
    return res.status(200).cookie("token", "", { maxAge: 0 }).json({
      message: "Logged out successfully.",
      success: true,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Failed to logout",
    });
  }
};

//getting user profile info
export const getUserProfile = async (req, res) => {
  try {
    const userId = req.id;
    const user = await User.findById(userId)
      .select("-password -verificationToken -verificationTokenExpiry -resetPasswordToken -resetPasswordExpiry")
      .populate({
        path: "enrolledCourses",
        populate: {
          path: "creator",
          select: "name photoUrl",
        },
      });
    if (!user) {
      return res.status(404).json({
        message: "Profile not found",
        success: false,
      });
    }
    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Failed to load user",
    });
  }
};

//update profile info logic
export const updateProfile = async (req, res) => {
  try {
    const userId = req.id;
    const name = String(req.body.name || "").trim();
    const profilePhoto = req.file;
    if (!name || name.length > 50 || /[<>]/.test(name)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid name (max 50 characters).",
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        message: "User not found",
        success: false,
      });
    }

    let photoUrl = user.photoUrl; //default old photo keep

    //extract public id of the old image from url is it exists;
    if (profilePhoto) {
      if (user.photoUrl) {
        const publicId = user.photoUrl.split("/").pop().split(".")[0];
        await deleteMediaFromCloudinary(publicId);
      }

      //upload new photo
      const cloudResponse = await uploadMedia(profilePhoto.path);
      photoUrl = cloudResponse.secure_url;
    }

    const updatedData = { name, photoUrl };
    const updatedUser = await User.findByIdAndUpdate(userId, updatedData, {
      new: true,
    });
    return res.status(200).json({
      success: true,
      user: toSafeUser(updatedUser),
      message: "Profile updated successfully.",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Failed to update profile",
    });
  }
};


//change password (logged-in user, from Profile page)
export const changePassword = async (req, res) => {
  try {
    const currentPassword = String(req.body.currentPassword || "");
    const newPassword = String(req.body.newPassword || "");

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: "All fields are required." });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters.",
      });
    }
    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from the current password.",
      });
    }

    const user = await User.findById(req.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Current password is incorrect." });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    // any old "forgot password" link should stop working
    user.resetPasswordToken = undefined;
    user.resetPasswordExpiry = undefined;
    await user.save();

    // security notice (do not fail the request if the email cannot be sent)
    sendPasswordChangedEmail(user).catch((err) => console.log(err));

    return res.status(200).json({ success: true, message: "Password changed successfully." });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to change password" });
  }
};


//instructor whose request was rejected can update the details and apply again
export const reapplyInstructor = async (req, res) => {
  try {
    const user = await User.findById(req.id);
    if (!user || user.role !== "instructor") {
      return res.status(403).json({ success: false, message: "Only instructor accounts can apply." });
    }
    if (user.instructorStatus !== "rejected") {
      return res.status(400).json({
        success: false,
        message: user.instructorStatus === "pending"
          ? "Your request is already waiting for review."
          : "Your instructor account is already approved.",
      });
    }
    const application = validateInstructorApplication(req.body);
    if (application.error) {
      return res.status(400).json({ success: false, message: application.error });
    }
    user.instructorStatus = "pending";
    user.instructorApplication = { ...application.data, submittedAt: new Date() };
    user.instructorReviewNote = undefined;
    await user.save();
    notifyAdmin({
      subject: "Instructor request sent again",
      lines: [`<b>${escapeHtml(user.name)}</b> (${escapeHtml(user.email)}) updated their details and applied again.`],
      path: "/admin-panel/instructors",
    });
    return res.status(200).json({
      success: true,
      user: toSafeUser(user),
      message: "Your request has been sent again. The admin will review it soon.",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Failed to send request" });
  }
};
