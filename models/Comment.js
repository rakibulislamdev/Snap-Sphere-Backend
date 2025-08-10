const { getDb } = require("../config/mongodb");
const { ObjectId } = require("mongodb");

class Comment {
  static async create(commentData) {
    const db = getDb();
    const comment = {
      postId:
        typeof commentData.postId === "string"
          ? new ObjectId(commentData.postId)
          : commentData.postId,
      userId:
        typeof commentData.userId === "string"
          ? new ObjectId(commentData.userId)
          : commentData.userId,
      text: commentData.text,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("comments").insertOne(comment);

    // পোস্টে কমেন্ট কাউন্ট আপডেট
    await db.collection("posts").updateOne(
      { _id: comment.postId },
      {
        $push: { comments: result.insertedId },
        $set: { updatedAt: new Date() },
      }
    );

    return {
      ...comment,
      _id: result.insertedId,
    };
  }

  static async getPostComments(postId) {
    const db = getDb();
    const comments = await db
      .collection("comments")
      .find({
        postId: typeof postId === "string" ? new ObjectId(postId) : postId,
      })
      .sort({ createdAt: 1 })
      .toArray();

    // কমেন্টের সাথে ব্যবহারকারী তথ্য যোগ
    const commentsWithUserData = await Promise.all(
      comments.map(async (comment) => {
        const user = await db.collection("users").findOne({
          _id: comment.userId,
        });

        return {
          ...comment,
          user: {
            _id: user._id,
            name: user.name,
            avatar: user.avatar,
          },
        };
      })
    );

    return commentsWithUserData;
  }

  static async findById(id) {
    const db = getDb();
    const comment = await db.collection("comments").findOne({
      _id: typeof id === "string" ? new ObjectId(id) : id,
    });

    if (!comment) return null;

    // কমেন্টের সাথে ব্যবহারকারী তথ্য যোগ
    const user = await db.collection("users").findOne({
      _id: comment.userId,
    });

    return {
      ...comment,
      user: {
        _id: user._id,
        name: user.name,
        avatar: user.avatar,
      },
    };
  }

  static async update(id, userId, updateData) {
    const db = getDb();
    const result = await db.collection("comments").updateOne(
      {
        _id: typeof id === "string" ? new ObjectId(id) : id,
        userId: typeof userId === "string" ? new ObjectId(userId) : userId,
      },
      {
        $set: {
          ...updateData,
          updatedAt: new Date(),
        },
      }
    );
    return result.modifiedCount;
  }

  static async delete(id, userId) {
    const db = getDb();
    const comment = await this.findById(id);

    if (!comment) {
      return 0;
    }

    await db.collection("posts").updateOne(
      { _id: comment.postId },
      {
        $pull: { comments: typeof id === "string" ? new ObjectId(id) : id },
        $set: { updatedAt: new Date() },
      }
    );

    const result = await db.collection("comments").deleteOne({
      _id: typeof id === "string" ? new ObjectId(id) : id,
      userId: typeof userId === "string" ? new ObjectId(userId) : userId,
    });

    return result.deletedCount;
  }
}

module.exports = Comment;
