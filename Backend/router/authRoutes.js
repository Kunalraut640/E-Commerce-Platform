import express from "express";
import {getUser,login,logout,resetPassword, register,updateProfile,forgotPassword,updatePassword } from "../controllers/authController.js";
import { isAuthenticatedUser } from "../controllers/authMiddleware.js";

const router=express.Router();

router.post("/register",register);
router.post("/login",login);
router.get("/logout",isAuthenticatedUser,logout);
router.get("/me",isAuthenticatedUser,getUser);
router.post("/password/forgot",forgotPassword);
router.put("/password/reset/:token",resetPassword);
router.put("/profile/update", isAuthenticatedUser,updateProfile);
router.put(
  "/password/update",
  isAuthenticatedUser,
  updatePassword
);

export default router;