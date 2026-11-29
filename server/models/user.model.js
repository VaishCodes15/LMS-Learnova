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
    enum:["instructor","student"],
    default: 'student',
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