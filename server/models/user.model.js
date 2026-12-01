import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name:{
    type:String,
    required:true
  },
  email:{
    type:String,
    required:true
  },
  password:{
    type:String,
    required:true
  },
  role:{
    type:String,
    enum:["instructor","student","admin"],
    default: 'student',
  },
  // ---------- instructor verification (admin approves new instructors) ----------
  // missing value on old instructor accounts = treated as "approved"
  instructorStatus:{
    type:String,
    enum:["pending","approved","rejected"]
  },
  instructorApplication:{
    expertise:{ type:String, trim:true, maxlength:500 },   // what they will teach / experience
    portfolioUrl:{ type:String, trim:true, maxlength:300 }, // LinkedIn / website (optional)
    submittedAt:{ type:Date }
  },
  instructorReviewNote:{ type:String, trim:true, maxlength:500 }, // reason when rejected
  // ---------- blocking (only admin, only with a listed reason) ----------
  isBlocked:{
    type:Boolean,
    default:false
  },
  block:{
    reason:{ type:String },                 // one of BLOCK_REASONS
    note:{ type:String, maxlength:500 },    // evidence written by admin
    at:{ type:Date },
    by:{ type:mongoose.Schema.Types.ObjectId, ref:'User' }
  },
  enrolledCourses:[
    {
      type:mongoose.Schema.Types.ObjectId,
      ref:'Course'
    }
  ],
  photoUrl:{
    type:String,
    default:""
  },
   isVerified:{
    type:Boolean,
    default:false
  },
  verificationToken:{
    type:String
  },
  verificationTokenExpiry:{
    type:Date
  },
   resetPasswordToken:{
    type:String
  },
  resetPasswordExpiry:{
    type:Date
  }
},{timestamps:true});

export const User = mongoose.model("User",userSchema);