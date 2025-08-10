const Notification = require("../models/Notification");
const User = require("../models/User");
const { ObjectId } = require("mongodb");

exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.getUserNotifications(req.user._id);

    const enrichedNotifications = await Promise.all(
      notifications.map(async (notification) => {
        const fromUser = await User.findById(notification.fromUserId);
        return {
          ...notification,
          fromUser: {
            _id: fromUser._id,
            name: fromUser.name,
            avatar: fromUser.avatar,
          },
        };
      })
    );

    res.json(enrichedNotifications);
  } catch (error) {
    console.error("Error fetching notifications:", error);
    res.status(500).json({
      message: "Error fetching notifications",
    });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const notificationId = req.params.id;

    if (!ObjectId.isValid(notificationId)) {
      return res.status(400).json({
        message: "Invalid notification ID",
      });
    }

    const result = await Notification.markAsRead(notificationId, req.user._id);

    if (result === 0) {
      return res.status(404).json({
        message: "Notification not found",
      });
    }

    res.json({ message: "Notification marked as read" });
  } catch (error) {
    console.error("Error marking notification as read:", error);
    res.status(500).json({
      message: "Error marking notification as read",
    });
  }
};

exports.markAsUnread = async (req, res) => {
  try {
    const notificationId = req.params.id;

    if (!ObjectId.isValid(notificationId)) {
      return res.status(400).json({
        message: "Invalid notification ID",
      });
    }

    const result = await Notification.markAsUnread(
      notificationId,
      req.user._id
    );

    if (result === 0) {
      return res.status(404).json({
        message: "Notification not found",
      });
    }

    res.json({ message: "Notification marked as unread" });
  } catch (error) {
    console.error("Error marking notification as unread:", error);
    res.status(500).json({
      message: "Error marking notification as unread",
    });
  }
};

exports.clearAllNotifications = async (req, res) => {
  try {
    const result = await Notification.clearAllNotifications(req.user._id);

    res.json({
      message: "All notifications cleared",
      count: result,
    });
  } catch (error) {
    console.error("Error clearing notifications:", error);
    res.status(500).json({
      message: "Error clearing notifications",
    });
  }
};
