const express = require("express");
const authController = require("../controllers/authController");
const auth = require("../middleware/auth");
const catchAsync = require("../libs/catch-async"); // পাথ সংশোধন

const router = express.Router();

// সাইনআপ রাউট
router.post("/signup", catchAsync(authController.signup));

// লগইন রাউট
router.post("/login", catchAsync(authController.login));

// রিফ্রেশ টোকেন রাউট
router.post("/refresh-token", catchAsync(authController.refreshToken));

// লগআউট রাউট (সুরক্ষিত)
router.post("/logout", auth, catchAsync(authController.logout));

// পাসওয়ার্ড ভুলে গেলে
router.post("/forgot-password", catchAsync(authController.forgotPassword));
router.post("/reset-password", catchAsync(authController.resetPassword));

module.exports = router;
