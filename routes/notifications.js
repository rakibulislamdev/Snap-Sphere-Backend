const express = require("express");
const notificationController = require("../controllers/notificationController");
const auth = require("../middleware/auth");
const catchAsync = require("../libs/catch-async");

const router = express.Router();

router.get("/", auth, catchAsync(notificationController.getNotifications));

router.patch("/:id/read", auth, catchAsync(notificationController.markAsRead));

router.patch(
  "/:id/unread",
  auth,
  catchAsync(notificationController.markAsUnread)
);

router.delete(
  "/clear",
  auth,
  catchAsync(notificationController.clearAllNotifications)
);

module.exports = router;
