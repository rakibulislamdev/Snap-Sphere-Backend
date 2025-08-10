const { getDb } = require("../config/mongodb");
const { ObjectId } = require("mongodb");

class Notification {
  static async create(notificationData) {
    const db = getDb();
    const newNotification = {
      type: notificationData.type,
      userId:
        typeof notificationData.userId === "string"
          ? new ObjectId(notificationData.userId)
          : notificationData.userId,
      fromUserId:
        typeof notificationData.fromUserId === "string"
          ? new ObjectId(notificationData.fromUserId)
          : notificationData.fromUserId,
      postId:
        typeof notificationData.postId === "string"
          ? new ObjectId(notificationData.postId)
          : notificationData.postId,
      isRead: false,
      createdAt: new Date(),
    };

    const result = await db
      .collection("notifications")
      .insertOne(newNotification);
    return { ...newNotification, _id: result.insertedId };
  }

  static async getUserNotifications(userId) {
    const db = getDb();
    return await db
      .collection("notifications")
      .find({
        userId: typeof userId === "string" ? new ObjectId(userId) : userId,
      })
      .sort({ createdAt: -1 })
      .toArray();
  }

  static async markAsRead(notificationId, userId) {
    const db = getDb();
    const result = await db.collection("notifications").updateOne(
      {
        _id:
          typeof notificationId === "string"
            ? new ObjectId(notificationId)
            : notificationId,
        userId: typeof userId === "string" ? new ObjectId(userId) : userId,
      },
      { $set: { isRead: true } }
    );
    return result.modifiedCount;
  }

  static async markAsUnread(notificationId, userId) {
    const db = getDb();
    const result = await db.collection("notifications").updateOne(
      {
        _id:
          typeof notificationId === "string"
            ? new ObjectId(notificationId)
            : notificationId,
        userId: typeof userId === "string" ? new ObjectId(userId) : userId,
      },
      { $set: { isRead: false } }
    );
    return result.modifiedCount;
  }

  static async clearAllNotifications(userId) {
    const db = getDb();
    const result = await db.collection("notifications").deleteMany({
      userId: typeof userId === "string" ? new ObjectId(userId) : userId,
    });
    return result.deletedCount;
  }
}

module.exports = Notification;
