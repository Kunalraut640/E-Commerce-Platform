import ErrorHandler from "../middlewares/errorMiddleware.js";
import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import database from "../Database/db.js";
import bcrypt from "bcrypt";
import { sendToken } from "../utils/jwtToken.js";
import { generateResetPasswordToken } from "../utils/generateResetPasswordToken.js"
import crypto from "crypto";
import { sendEmail } from "../utils/sendEmail.js";
import { generateEmailTemplate } from "../utils/generateForgotPasswordEmailTemplate.js";
import { v2 as cloudinary } from "cloudinary";

export const register = catchAsyncErrors(async (req, res, next) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return next(new ErrorHandler("Please provide all required fields.", 400));
  }

  // Check if user is already registered
  const isAlreadyRegistered = await database.query(
    'SELECT * FROM users WHERE email = $1',
    [email]
  );

  if (isAlreadyRegistered.rows.length > 0) {
    return next(new ErrorHandler("User already registered with this email.", 400));
  }

  // Logic for hashing password and inserting user would go here...
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await database.query(
    'INSERT INTO users (name, email, password) VALUES($1, $2, $3) RETURNING *',
    [name, email, hashedPassword]
  );
  sendToken(user.rows[0], 201, "Registered Successfully", res);
});
//study sql injection and its prevention



export const login = catchAsyncErrors(async (req, res, next) => {//catchasyncerrors used to catch error in async functions some type of errors=
  // Logic for login
  const { email, password } = req.body;
  if (!email || !password) {
    return next(new ErrorHandler("Please provide email and password.", 400));
  }
  // Check if user exists, $1 means first parameter in the array passed after query e.g [email] here
  const userResult = await database.query(
    'SELECT * FROM users WHERE email = $1',
    [email]
  );

  //
  const user = userResult.rows[0];
  if (!user) {
    return next(new ErrorHandler("Invalid email or password.", 401));
  }
  const isPasswordMatched = await bcrypt.compare(password, user.password);
  if (!isPasswordMatched) {
    return next(new ErrorHandler("Invalid email or password.", 401));
  }
  sendToken(user, 200, "Logged in Successfully", res);
});

export const logout = catchAsyncErrors(async (req, res, next) => {
  // Logic for logout
  //if not loggedin then show login first

  res.cookie("token", null, {
    expires: new Date(Date.now()),
    httpOnly: true,
  });
  res.status(200).json({
    success: true,
    message: "Logged Out Successfully",
  });
});

export const getUser = catchAsyncErrors(async (req, res, next) => {
  // Logic for getting user details
  const { user } = req;
  res.status(200).json({
    success: true,
    user,
  });
});


export const forgotPassword = catchAsyncErrors(async (req, res, next) => {
  const { email } = req.body;

  const userResult = await database.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );

  if (userResult.rows.length === 0) {
    return next(new ErrorHandler("User not found", 404));
  }

  const user = userResult.rows[0];

  // Generate token
  const { resetToken, hashedToken } = generateResetPasswordToken();
  // const resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000);
  const resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000);
  // Save in DB
  await database.query(
    `UPDATE users
     SET reset_password_token = $1,
         reset_password_expires = $2
     WHERE id = $3`,
    [hashedToken, resetPasswordExpire, user.id]
  );

  // Create URL
  const resetPasswordUrl = `${process.env.FRONTEND_URL}/password/reset/${resetToken}`;

  // Email template
  const message = generateEmailTemplate(resetPasswordUrl, user.name);

  // Send email
  await sendEmail({
    email: user.email,
    subject: "Password Reset Request",
    message,
  });

  res.status(200).json({
    success: true,
    message: "Password reset email sent successfully",
  });
});

export const resetPassword = catchAsyncErrors(async (req, res, next) => {
  const { token } = req.params;
  const { password } = req.body;

  const hashedToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const userResult = await database.query(
    `SELECT * FROM users 
     WHERE reset_password_token = $1 
     AND reset_password_expires > $2`,
    [hashedToken, new Date()]
  );

  if (userResult.rows.length === 0) {
    return next(new ErrorHandler("Reset Password Token is invalid or expired", 400));
  }

  const user = userResult.rows[0];
  const hashedPassword = await bcrypt.hash(password, 10);

  await database.query(
    `UPDATE users
     SET password = $1,
         reset_password_token = NULL,
         reset_password_expires = NULL
     WHERE id = $2`,
    [hashedPassword, user.id]
  );

  sendToken(user, 200, "Password Reset Successfully", res);
});
export const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    let avatarData = req.user.avatar;
    console.log("REQ.USER:", req.user);
    console.log("REQ.FILES:", req.files);
    console.log("REQ.BODY:", req.body);

    if (req.files?.avatar) {
      if (req.user.avatar?.public_id) {
        await cloudinary.uploader.destroy(
          req.user.avatar.public_id
        );
      }

      const result = await cloudinary.uploader.upload(
        req.files.avatar.tempFilePath,
        {
          folder: "avatars",
          width: 150,
          crop: "scale",
        }
      );

      avatarData = {
        public_id: result.public_id,
        url: result.secure_url,
      };
    }

    const updatedUser = await database.query(
      `UPDATE users
       SET name = $1, email = $2, avatar = $3
       WHERE id = $4
       RETURNING *`,
      [name, email, avatarData, req.user.id]
    );

    res.status(200).json({
      success: true,
      user: updatedUser.rows[0],
    });

  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


export const updatePassword = catchAsyncErrors(async (req, res, next) => {
  const { currentPassword, newPassword, confirmNewPassword } = req.body;

  if (!currentPassword || !newPassword || !confirmNewPassword) {
    return next(new ErrorHandler("All fields are required", 400));
  }

  if (newPassword !== confirmNewPassword) {
    return next(new ErrorHandler("Passwords do not match", 400));
  }

  // Get logged-in user
  const userResult = await database.query(
    "SELECT * FROM users WHERE id = $1",
    [req.user.id]
  );

  const user = userResult.rows[0];

  // Check current password
  const isPasswordMatched = await bcrypt.compare(
    currentPassword,
    user.password
  );

  if (!isPasswordMatched) {
    return next(new ErrorHandler("Current password is incorrect", 400));
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Update password
  await database.query(
    "UPDATE users SET password = $1 WHERE id = $2",
    [hashedPassword, req.user.id]
  );

  res.status(200).json({
    success: true,
    message: "Password updated successfully",
  });
});
