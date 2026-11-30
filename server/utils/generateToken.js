import jwt from "jsonwebtoken";

// never send password hash or secret tokens to the browser
export const toSafeUser = (user) => {
  const obj = typeof user?.toObject === "function" ? user.toObject() : { ...user };
  delete obj.password;
  delete obj.verificationToken;
  delete obj.verificationTokenExpiry;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpiry;
  return obj;
};

export const generateToken = (res, user, message) => {
  const token = jwt.sign({ userId: user._id }, process.env.SECRET_KEY, {
    expiresIn: "1d",
  });

  return res
    .status(200)
    .cookie("token", token, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      maxAge: 24 * 60 * 60 * 1000, //1 day
    })
    .json({
      success: true,
      message,
      user: toSafeUser(user),
    });
};
