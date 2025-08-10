const express = require("express");
const authController = require("../controllers/authController");
const auth = require("../middleware/auth");
const catchAsync = require("../libs/catch-async");

const router = express.Router();

// Signup route
router.post("/signup", catchAsync(authController.signup));

// Login route
router.post("/login", catchAsync(authController.login));

// Refresh token route
router.post("/refresh-token", catchAsync(authController.refreshToken));

// Logout route (protected)
router.post("/logout", auth, catchAsync(authController.logout));

// Forgot and reset password routes
router.post("/forgot-password", catchAsync(authController.forgotPassword));
router.post("/reset-password", catchAsync(authController.resetPassword));

module.exports = router;
