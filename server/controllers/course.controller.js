import mongoose from "mongoose";
import { Course } from "../models/course.model.js";
import { Lecture } from "../models/lecture.model.js";
import { User } from "../models/user.model.js";
import { CoursePurchase } from "../models/coursePurchase.model.js";
import { CourseProgress } from "../models/courseProgress.model.js";
import { Review } from "../models/review.model.js";
import { getOwnedCourse, getPublishProblem, refreshCourseFreeStatus } from "../utils/courseAccess.js";
import { escapeHtml, notifyAdmin } from "../utils/sendEmail.js";
import {
  deleteMediaFromCloudinary,
  deleteVideoFromCloudinary,
  uploadMedia,
} from "../utils/cloudinary.js";

const COURSE_LEVELS = ["Beginner", "Medium", "Advance"];

// escape user text before using it inside a RegExp (e.g. "c++" would crash otherwise)
const escapeRegex = (text = "") => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// cloudinary public id from a url like .../upload/v123/abc.jpg -> abc
const publicIdFromUrl = (url = "") => url.split("/").pop().split(".")[0];

// sends the error returned by getOwnedCourse
const sendOwnershipError = (res, error) =>
  res.status(error.status).json({ success: false, message: error.message });

//create course (instructor only - checked in route)
export const createCourse = async (req, res) => {
  try {
    const courseTitle = String(req.body.courseTitle || "").trim();
    const category = String(req.body.category || "").trim();
    if (!courseTitle || !category) {
      return res.status(400).json({
        message: "Course title and category is required.",
      });
    }
    const course = await Course.create({
      courseTitle,
      category,
      creator: req.id,
    });
    // new course has no price -> free until instructor sets a price
    await refreshCourseFreeStatus(course._id);

    return res.status(201).json({
      course,
      message: "Course created.",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Failed to create course",
    });
  }
};

//courses created by the logged-in instructor
export const getCreatorCourses = async (req, res) => {
  try {
    const courses = await Course.find({ creator: req.id }).sort({ createdAt: -1 });
    return res.status(200).json({
      courses,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Failed to get courses",
    });
  }
};

//edit course (owner only)
export const editCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { error, course } = await getOwnedCourse(courseId, req.id);
    if (error) return sendOwnershipError(res, error);

    const { courseTitle, subTitle, description, category, courseLevel, coursePrice } =
      req.body;

    // ---------- validation ----------
    if (courseTitle !== undefined && !String(courseTitle).trim()) {
      return res.status(400).json({ message: "Course title cannot be empty." });
    }
    if (category !== undefined && !String(category).trim()) {
      return res.status(400).json({ message: "Category cannot be empty." });
    }
    if (courseLevel && !COURSE_LEVELS.includes(courseLevel)) {
      return res.status(400).json({ message: "Please select a valid course level." });
    }
    // empty price = free course; otherwise must be a whole number >= 0
    let price = null;
    if (coursePrice !== undefined && String(coursePrice).trim() !== "") {
      price = Number(coursePrice);
      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({ message: "Price must be a positive number." });
      }
      price = Math.round(price);
    }

    // only update fields that were sent
    const updateData = {};
    if (subTitle !== undefined) updateData.subTitle = subTitle;
    if (description !== undefined) updateData.description = description;
    if (coursePrice !== undefined) updateData.coursePrice = price;
    if (courseTitle !== undefined) updateData.courseTitle = String(courseTitle).trim();
    if (category !== undefined) updateData.category = String(category).trim();
    if (courseLevel) updateData.courseLevel = courseLevel;

    // new thumbnail -> upload new, then delete old one
    if (req.file) {
      const uploaded = await uploadMedia(req.file.path);
      if (course.courseThumbnail) {
        await deleteMediaFromCloudinary(publicIdFromUrl(course.courseThumbnail));
      }
      updateData.courseThumbnail = uploaded.secure_url;
    }

    await Course.findByIdAndUpdate(courseId, updateData, { runValidators: true });
    // price may have changed -> recalculate free / paid
    await refreshCourseFreeStatus(courseId);
    const updatedCourse = await Course.findById(courseId);

    return res.status(200).json({
      course: updatedCourse,
      message: "Course updated successfully.",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Failed to edit course",
    });
  }
};

//get one course for the edit page (owner only)
export const getCourseById = async (req, res) => {
  try {
    const { error, course } = await getOwnedCourse(req.params.courseId, req.id);
    if (error) return sendOwnershipError(res, error);
    return res.status(200).json({
      course,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Failed to get course by id",
    });
  }
};

//lecture create logic (owner only)
export const createLecture = async (req, res) => {
  try {
    const { courseId } = req.params;
    const lectureTitle = String(req.body.lectureTitle || "").trim();
    if (!lectureTitle) {
      return res.status(400).json({
        message: "Lecture title is required",
      });
    }

    const { error, course } = await getOwnedCourse(courseId, req.id);
    if (error) return sendOwnershipError(res, error);

    const lecture = await Lecture.create({ lectureTitle, isPreviewFree: false });
    course.lectures.push(lecture._id);
    await course.save();
    // new lecture is locked by default -> recalculate free / paid
    await refreshCourseFreeStatus(courseId);

    return res.status(201).json({
      lecture,
      message: "Lecture created successfully.",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Failed to create lecture",
    });
  }
};

//search published courses (public)
export const searchCourse = async (req, res) => {
  try {
    const { query = "", categories = [], sortByPrice = "" } = req.query;
    // pagination: ?page=1&limit=12 (limit max 48)
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(48, Math.max(1, parseInt(req.query.limit, 10) || 12));

    const rawQuery = typeof query === "string" ? query.trim() : "";
    const cleanQuery =
      rawQuery === "" ||
      rawQuery.toLowerCase() === "null" ||
      rawQuery.toLowerCase() === "undefined"
        ? ""
        : rawQuery;

    const searchCriteria = {
      isPublished: true,
    };
    if (cleanQuery !== "") {
      const safeQuery = escapeRegex(cleanQuery);
      searchCriteria.$or = [
        { courseTitle: { $regex: safeQuery, $options: "i" } },
        { subTitle: { $regex: safeQuery, $options: "i" } },
        { category: { $regex: safeQuery, $options: "i" } },
      ];
    }

    const categoryList = Array.isArray(categories)
      ? categories
      : typeof categories === "string" && categories.trim() !== ""
        ? categories
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean)
        : [];

    if (categoryList.length > 0) {
      searchCriteria.category = {
        $in: categoryList.map((cat) => new RegExp(`^${escapeRegex(cat)}$`, "i")),
      };
    }

    const sortOptions = {};
    if (sortByPrice === "low") {
      sortOptions.coursePrice = 1; //sort by price in ascending order
    } else if (sortByPrice === "high") {
      sortOptions.coursePrice = -1; //descending order
    }
    sortOptions.createdAt = -1; // newest first (also breaks price ties)
    sortOptions._id = -1; // stable order between pages

    const [total, courses] = await Promise.all([
      Course.countDocuments(searchCriteria),
      Course.find(searchCriteria)
        .populate({ path: "creator", select: "name photoUrl" })
        .sort(sortOptions)
        .skip((page - 1) * limit)
        .limit(limit),
    ]);

    return res.status(200).json({
      success: true,
      courses: courses || [],
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Failed to search courses",
    });
  }
};

//get published course (show to students on Home)
// ?limit=8 -> only the newest 8 (Home page). Also returns total for "View all" button.
export const getPublishedCourse = async (req, res) => {
  try {
    const limit = Math.min(48, Math.max(0, parseInt(req.query.limit, 10) || 0));
    const filter = { isPublished: true };
    let findQuery = Course.find(filter)
      .populate({ path: "creator", select: "name photoUrl" })
      .sort({ createdAt: -1, _id: -1 });
    if (limit) findQuery = findQuery.limit(limit);

    const [courses, total] = await Promise.all([findQuery, Course.countDocuments(filter)]);
    return res.status(200).json({
      courses,
      total,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Failed to get published courses",
    });
  }
};

//get all lectures of a course (owner only - instructor lecture page)
export const getCourseLecture = async (req, res) => {
  try {
    const { error, course } = await getOwnedCourse(req.params.courseId, req.id);
    if (error) return sendOwnershipError(res, error);
    await course.populate("lectures");
    return res.status(200).json({
      lectures: course.lectures,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Failed to get lectures",
    });
  }
};

//edit lecture (owner only)
export const editLecture = async (req, res) => {
  try {
    const { lectureTitle, videoInfo, isPreviewFree } = req.body;
    const { courseId, lectureId } = req.params;

    const { error, course } = await getOwnedCourse(courseId, req.id);
    if (error) return sendOwnershipError(res, error);

    // lecture must belong to this course
    if (!course.lectures.some((id) => String(id) === String(lectureId))) {
      return res.status(404).json({ message: "Lecture not found in this course!" });
    }
    const lecture = await Lecture.findById(lectureId);
    if (!lecture) {
      return res.status(404).json({
        message: "Lecture not found!",
      });
    }

    if (lectureTitle !== undefined) {
      const title = String(lectureTitle).trim();
      if (!title) {
        return res.status(400).json({ message: "Lecture title cannot be empty." });
      }
      lecture.lectureTitle = title;
    }
    // new video uploaded -> delete old video from cloudinary
    if (videoInfo?.videoUrl && videoInfo.videoUrl !== lecture.videoUrl) {
      if (lecture.publicId && lecture.publicId !== videoInfo.publicId) {
        await deleteVideoFromCloudinary(lecture.publicId);
      }
      lecture.videoUrl = videoInfo.videoUrl;
      lecture.publicId = videoInfo.publicId;
    }
    lecture.isPreviewFree = Boolean(isPreviewFree);
    await lecture.save();

    // free toggle may have changed -> recalculate free / paid
    await refreshCourseFreeStatus(courseId);
    return res.status(200).json({
      lecture,
      message: "Lecture updated successfully.",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Failed to edit lecture",
    });
  }
};

//remove lecture (owner only)
export const removeLecture = async (req, res) => {
  try {
    const { lectureId } = req.params;
    if (!mongoose.isValidObjectId(lectureId)) {
      return res.status(400).json({ message: "Invalid lecture id." });
    }

    const parentCourse = await Course.findOne({ lectures: lectureId }).select("_id");
    if (!parentCourse) {
      return res.status(404).json({ message: "Lecture not found!" });
    }
    const { error, course } = await getOwnedCourse(parentCourse._id, req.id);
    if (error) return sendOwnershipError(res, error);

    const lecture = await Lecture.findByIdAndDelete(lectureId);
    if (lecture?.publicId) {
      await deleteVideoFromCloudinary(lecture.publicId);
    }

    course.lectures = course.lectures.filter((id) => String(id) !== String(lectureId));
    // no lectures left -> course cannot stay published
    let autoUnpublished = false;
    if (course.lectures.length === 0 && (course.isPublished || course.reviewStatus === "pending")) {
      course.isPublished = false;
      course.reviewStatus = "draft";
      autoUnpublished = true;
    }
    await course.save();

    // remove this lecture from students' progress
    await CourseProgress.updateMany(
      { courseId: String(course._id) },
      { $pull: { lectureProgress: { lectureId: String(lectureId) } } },
    );
    await refreshCourseFreeStatus(course._id);

    return res.status(200).json({
      message: autoUnpublished
        ? "Lecture removed! Course was unpublished because it has no lectures."
        : "Lecture removed!",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Failed to remove lecture",
    });
  }
};

//get lecture by id (owner only - instructor edit lecture page)
export const getLectureById = async (req, res) => {
  try {
    const { lectureId } = req.params;
    if (!mongoose.isValidObjectId(lectureId)) {
      return res.status(400).json({ message: "Invalid lecture id." });
    }
    const parentCourse = await Course.findOne({ lectures: lectureId }).select("_id");
    if (!parentCourse) {
      return res.status(404).json({ message: "Lecture not found!" });
    }
    const { error } = await getOwnedCourse(parentCourse._id, req.id);
    if (error) return sendOwnershipError(res, error);

    const lecture = await Lecture.findById(lectureId);
    if (!lecture) {
      return res.status(404).json({
        message: "Lecture not found!",
      });
    }
    return res.status(200).json({
      lecture,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Failed to get lecture",
    });
  }
};

//publish-unpublish course logic (owner only)
// Instructor: publish=true -> SUBMIT FOR ADMIN REVIEW, publish=false -> unpublish / withdraw.
// A course goes live (isPublished = true) only when the ADMIN approves it.
export const togglePublishCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { publish } = req.query; //true/false value

    const { error, course } = await getOwnedCourse(courseId, req.id);
    if (error) return sendOwnershipError(res, error);

    if (publish === "true") {
      if (course.reviewStatus === "pending") {
        return res.status(400).json({ message: "This course is already waiting for admin review." });
      }
      if (course.isPublished) {
        return res.status(400).json({ message: "This course is already live." });
      }
      // ---------- same rules as before publishing ----------
      const problem = await getPublishProblem(course);
      if (problem) return res.status(400).json({ message: problem });

      course.reviewStatus = "pending";
      course.submittedAt = new Date();
      course.reviewNote = undefined;
      await course.save();
      notifyAdmin({
        subject: "New course waiting for review",
        lines: [`<b>${escapeHtml(course.courseTitle)}</b> was submitted for review.`],
        path: "/admin-panel/courses",
      });
      return res.status(200).json({
        message: "Course submitted for review. It will go live after the admin approves it.",
      });
    }

    // unpublish a live course, or withdraw a pending submission -> back to draft
    course.isPublished = false;
    course.reviewStatus = "draft";
    await course.save();
    return res.status(200).json({ message: "Course is unpublished (draft)." });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Failed to update status",
    });
  }
};

// Remove course along with its lectures, media and all related records (owner only)
export const removeCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { error, course } = await getOwnedCourse(courseId, req.id);
    if (error) return sendOwnershipError(res, error);

    // 1. thumbnail
    if (course.courseThumbnail) {
      await deleteMediaFromCloudinary(publicIdFromUrl(course.courseThumbnail));
    }

    // 2. lecture videos + lectures
    const lectures = await Lecture.find({ _id: { $in: course.lectures || [] } });
    for (const lecture of lectures) {
      if (lecture.publicId) {
        await deleteVideoFromCloudinary(lecture.publicId);
      }
    }
    await Lecture.deleteMany({ _id: { $in: course.lectures || [] } });

    // 3. related records
    await User.updateMany(
      { enrolledCourses: courseId },
      { $pull: { enrolledCourses: courseId } },
    );
    await CoursePurchase.deleteMany({ courseId });
    await Review.deleteMany({ courseId });
    await CourseProgress.deleteMany({ courseId: String(courseId) });

    // 4. course itself
    await Course.findByIdAndDelete(courseId);

    return res.status(200).json({
      success: true,
      message: "Course and all its lectures removed successfully.",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Failed to remove course",
    });
  }
};

//change lecture order (owner only). body: { lectureIds: [id1, id2, ...] }
export const reorderLectures = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { lectureIds } = req.body;

    const { error, course } = await getOwnedCourse(courseId, req.id);
    if (error) return sendOwnershipError(res, error);

    // new order must contain exactly the same lectures as the course
    const current = course.lectures.map(String);
    const next = Array.isArray(lectureIds) ? lectureIds.map(String) : [];
    const sameLectures =
      next.length === current.length &&
      new Set(next).size === next.length &&
      next.every((id) => current.includes(id));
    if (!sameLectures) {
      return res.status(400).json({ message: "Invalid lecture order. Please refresh and try again." });
    }

    course.lectures = next;
    await course.save();
    return res.status(200).json({ success: true, message: "Lecture order updated." });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Failed to reorder lectures" });
  }
};

//students enrolled in a course + their progress (owner only)
export const getCourseStudents = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { error, course } = await getOwnedCourse(courseId, req.id);
    if (error) return sendOwnershipError(res, error);

    const studentIds = course.enrolledStudents.map(String);
    const [students, purchases, progresses] = await Promise.all([
      // email is not shared with instructors (student privacy)
      User.find({ _id: { $in: studentIds } }).select("name photoUrl"),
      CoursePurchase.find({ courseId, status: "completed" }).select("userId amount createdAt"),
      CourseProgress.find({ courseId: String(courseId), userId: { $in: studentIds } }),
    ]);

    const lectureIds = course.lectures.map(String);
    const totalLectures = lectureIds.length;

    const list = students.map((student) => {
      const id = String(student._id);
      const purchase = purchases.find((p) => String(p.userId) === id);
      const progress = progresses.find((p) => String(p.userId) === id);
      const completedLectures = (progress?.lectureProgress || []).filter(
        (p) => p.viewed && lectureIds.includes(String(p.lectureId))
      ).length;
      return {
        _id: student._id,
        name: student.name,
        photoUrl: student.photoUrl,
        enrollmentType: purchase ? "paid" : "free",
        amountPaid: purchase?.amount || 0,
        enrolledAt: purchase?.createdAt || progress?.createdAt || null,
        completedLectures,
        totalLectures,
        percent: totalLectures ? Math.round((completedLectures / totalLectures) * 100) : 0,
        lastActivity: progress?.updatedAt || null,
      };
    });
    list.sort((a, b) => b.percent - a.percent);

    const completedCount = list.filter((s) => totalLectures > 0 && s.percent === 100).length;
    const averageProgress = list.length
      ? Math.round(list.reduce((sum, s) => sum + s.percent, 0) / list.length)
      : 0;

    return res.status(200).json({
      success: true,
      course: { _id: course._id, courseTitle: course.courseTitle, totalLectures },
      summary: { totalStudents: list.length, completedCount, averageProgress },
      students: list,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Failed to load students" });
  }
};
