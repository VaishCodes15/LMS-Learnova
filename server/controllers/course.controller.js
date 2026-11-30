import { response } from "express";
import { Course } from "../models/course.model.js";
import { Lecture } from "../models/lecture.model.js";
import { refreshCourseFreeStatus } from "../utils/courseAccess.js";
import {
  deleteMediaFromCloudinary,
  deleteVideoFromCloudinary,
  uploadMedia,
} from "../utils/cloudinary.js";
import { populate } from "dotenv";

export const createCourse = async (req, res) => {
  try {
    const { courseTitle, category } = req.body;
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

//get courses logic
export const getCreatorCourses = async (req, res) => {
  try {
    const userId = req.id;
    const courses = await Course.find({ creator: userId });
    if (!courses) {
      return res.status(400).json({
        courses: [],
        message: "Course not found",
      });
    }
    return res.status(200).json({
      courses,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Failed to create course",
    });
  }
};

//edit course
export const editCourse = async (req, res) => {
  try {
    const courseId = req.params.courseId;
    const {
      courseTitle,
      subTitle,
      description,
      category,
      courseLevel,
      coursePrice,
    } = req.body;
    const thumbnail = req.file;

    let course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        message: "Course not found!",
      });
    }
    let courseThumbnail;
    if (thumbnail) {
      if (course.courseThumbnail) {
        //delete old thumbnail
        const publicId = course.courseThumbnail.split("/").pop().split(".")[0];
        await deleteMediaFromCloudinary(publicId);
      }
      //upload a thumbnail on cloudinary
      courseThumbnail = await uploadMedia(thumbnail.path);
    }
    const updateData = {
      courseTitle,
      subTitle,
      description,
      category,
      courseLevel,
      coursePrice,
      courseThumbnail: courseThumbnail?.secure_url,
    };

    // course = await Course.findByIdAndUpdate(courseId, updateData, {
    //   new: true,
    // });
    await Course.findByIdAndUpdate(courseId, updateData);
    // price may have changed -> recalculate free / paid
    await refreshCourseFreeStatus(courseId);
    course = await Course.findById(courseId);
    return res.status(200).json({
      course,
      message: "Course updated successfully.",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Failed to edit course",
    });
  }
};

export const getCourseById = async (req, res) => {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        message: "Course not found!",
      });
    }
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

//lecture create logic
export const createLecture = async (req, res) => {
  try {
    const { lectureTitle } = req.body;
    const { courseId } = req.params;

    if (!lectureTitle || !courseId) {
      return res.status(400).json({
        message: "Lecture title is required",
      });
    }

    //create lecture
    const lecture = await Lecture.create({ lectureTitle });
    const course = await Course.findById(courseId);
    if (course) {
      course.lectures.push(lecture._id);
      await course.save();
      // new lecture is locked by default -> recalculate free / paid
      await refreshCourseFreeStatus(courseId);
    }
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

export const searchCourse = async (req, res) => {
  try {
    const { query = "", categories = [], sortByPrice = "" } = req.query;

    const rawQuery = typeof query === "string" ? query.trim() : "";
    const cleanQuery =
      rawQuery === "" ||
      rawQuery.toLowerCase() === "null" ||
      rawQuery.toLowerCase() === "undefined"
        ? ""
        : rawQuery;

    //create search query
    const searchCriteria = {
      isPublished: true,
    };
    // $or: [
    //   { courseTitle: { $regex: query, $options: "i" } },
    //   { subTitle: { $regex: query, $options: "i" } },
    //   { category: { $regex: query, $options: "i" } },
    // ],
    if (cleanQuery !== "") {
      searchCriteria.$or = [
        { courseTitle: { $regex: cleanQuery, $options: "i" } },
        { subTitle: { $regex: cleanQuery, $options: "i" } },
        { category: { $regex: cleanQuery, $options: "i" } },
      ];
    }

    // Convert comma-separated string into array & match case-insensitively
    const categoryList = Array.isArray(categories)
      ? categories
      : typeof categories === "string" && categories.trim() !== ""
        ? categories
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean)
        : [];

    // if categories selected
    // if (categories.length > 0) {
    //   searchCriteria.category = { $in: categories };
    // }
    if (categoryList.length > 0) {
      searchCriteria.category = {
        $in: categoryList.map(
          (cat) =>
            new RegExp(`^${cat.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
        ),
      };
    }
    //define sorting order
    const sortOptions = {};
    if (sortByPrice === "low") {
      sortOptions.coursePrice = 1; //sort by price in ascending order
    } else if (sortByPrice === "high") {
      sortOptions.coursePrice = -1; //descending order
    }
    const courses = await Course.find(searchCriteria)
      .populate({ path: "creator", select: "name photoUrl" })
      .sort(sortOptions);

    return res.status(200).json({
      success: true,
      courses: courses || [],
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Failed to search courses",
    });
  }
};

//get published course(show to students)
export const getPublishedCourse = async (_, res) => {
  try {
    const courses = await Course.find({ isPublished: true }).populate({
      path: "creator",
      select: "name photoUrl",
    });
    if (!courses) {
      res.status(404).json({
        message: "Course not found!",
      });
    }
    res.status(200).json({
      courses,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Failed to get published lecture",
    });
  }
};

//get lecture logic
export const getCourseLecture = async (req, res) => {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId).populate("lectures");
    if (!course) {
      return res.status(404).json({
        message: "Lectures not found",
      });
    }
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

//edit lecture
export const editLecture = async (req, res) => {
  try {
    const { lectureTitle, videoInfo, isPreviewFree } = req.body;
    const { courseId, lectureId } = req.params;
    const lecture = await Lecture.findById(lectureId);
    if (!lecture) {
      return res.status(404).json({
        message: "Lecture not found!",
      });
    }
    //update lecture
    if (lectureTitle) lecture.lectureTitle = lectureTitle;
    if (videoInfo?.videoUrl) lecture.videoUrl = videoInfo.videoUrl;
    if (videoInfo?.publicId) lecture.publicId = videoInfo.publicId;
    lecture.isPreviewFree = isPreviewFree;

    await lecture.save();

    //ensure course still has lecture id , if it wasn't already there
    const course = await Course.findById(courseId);
    if (course && !course.lectures.includes(lecture._id)) {
      course.lectures.push(lecture._id);
      await course.save();
    }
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

//remove lecture
export const removeLecture = async (req, res) => {
  try {
    const { lectureId } = req.params;
    const lecture = await Lecture.findByIdAndDelete(lectureId);
    if (!lecture) {
      return res.status(404).json({
        message: "Lecture not found!",
      });
    }
    //delete lectures from cloudinary also
    if (lecture.publicId) {
      await deleteVideoFromCloudinary(lecture.publicId);
    }
    //remove lecture reference from same course
    // await Course.updateOne(
    //   { lectures: lectureId }, //find course that contain that lecture
    //   { $pull: { lectures: lectureId } }, // remove lecture id from lecture's array
    // );
        //remove lecture reference from same course
    const parentCourse = await Course.findOne({ lectures: lectureId }).select("_id");
    await Course.updateOne(
      { lectures: lectureId }, //find course that contain that lecture
      { $pull: { lectures: lectureId } }, // remove lecture id from lecture's array
    );
    // lecture list changed -> recalculate free / paid
    if (parentCourse) {
      await refreshCourseFreeStatus(parentCourse._id);
    }
    return res.status(200).json({
      message: "Lecture removed!",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Failed to remove lectures",
    });
  }
};

//get lecture by id
export const getLectureById = async (req, res) => {
  try {
    const { lectureId } = req.params;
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
      message: "Failed to get lecture's id",
    });
  }
};

//publish-unpublish course logic
export const togglePublishCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { publish } = req.query; //true/false value
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        message: "Course not found!",
      });
    }
    //publish status based on query parameter
    course.isPublished = publish === "true";
    await course.save();
    const statusMessage = course.isPublished ? "Published" : "Unpublished";
    return res.status(200).json({
      message: `Course is ${statusMessage}`,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Failed to update status",
    });
  }
};

// Remove course along with its lectures and Cloudinary media
export const removeCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found!",
      });
    }

    // 1. Delete course thumbnail from Cloudinary if present
    if (course.courseThumbnail) {
      const thumbPublicId = course.courseThumbnail
        .split("/")
        .pop()
        .split(".")[0];
      if (thumbPublicId) {
        await deleteMediaFromCloudinary(thumbPublicId);
      }
    }

    // 2. Find all lectures belonging to this course and delete their videos from Cloudinary
    const lectures = await Lecture.find({
      _id: { $in: course.lectures || [] },
    });
    for (const lecture of lectures) {
      if (lecture.publicId) {
        await deleteVideoFromCloudinary(lecture.publicId);
      }
    }

    // 3. Delete all lectures associated with this course from MongoDB
    await Lecture.deleteMany({ _id: { $in: course.lectures || [] } });

    // 4. Clean up enrolledCourses reference from Users (if User model is available)
    try {
      const { User } = await import("../models/user.model.js");
      await User.updateMany(
        { enrolledCourses: courseId },
        { $pull: { enrolledCourses: courseId } },
      );
    } catch (userCleanupErr) {
      console.log(
        "User enrolledCourses cleanup skipped:",
        userCleanupErr.message,
      );
    }

    // 5. Clean up CoursePurchase records for this course (if CoursePurchase model is available)
    try {
      const { CoursePurchase } =
        await import("../models/coursePurchase.model.js");
      await CoursePurchase.deleteMany({ courseId });
    } catch (purchaseCleanupErr) {
      console.log(
        "CoursePurchase cleanup skipped:",
        purchaseCleanupErr.message,
      );
    }

    //6.Delete all reviews of this course
    try {
      const { Review } = await import("../models/review.model.js");
      await Review.deleteMany({ courseId });
    } catch (reviewCleanupErr) {
      console.log("Review cleanup skipped:", reviewCleanupErr.message);
    }

    // 7. Delete the course itself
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
