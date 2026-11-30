import mongoose from "mongoose"

const lectureProgressSchema = new mongoose.Schema({
  lectureId:{type:String},
  viewed:{type:Boolean}
});

const courseProgressSchema = new mongoose.Schema({
  userId:{type:String},
  courseId:{type:String},
  completed:{type:Boolean},
  lectureProgress:[lectureProgressSchema],
  // "resume where you left off"
  lastLectureId:{type:String},
  lastPosition:{type:Number, default:0} // seconds into lastLectureId video
},{timestamps:true});

export const CourseProgress = mongoose.model("CourseProgress",courseProgressSchema);
