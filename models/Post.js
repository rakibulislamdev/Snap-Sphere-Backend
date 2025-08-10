const { getDb } = require("../config/mongodb");
const { ObjectId } = require("mongodb");
const User = require("./User"); // User মডেল ইম্পোর্ট করুন

class Post {
  static async create(postData) {
    const db = getDb();
    const newPost = {
      userId:
        typeof postData.userId === "string"
          ? new ObjectId(postData.userId)
          : postData.userId,
      caption: postData.caption,
      image: postData.image,
      likes: [], // লাইকের জন্য অ্যারে
      comments: [], // কমেন্টের জন্য অ্যারে
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("posts").insertOne(newPost);
    return { ...newPost, _id: result.insertedId };
  }

  static async findAll(page = 1, limit = 10) {
    const db = getDb();
    const skip = (page - 1) * limit;

    return await db
      .collection("posts")
      .find({})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();
  }

  static async findById(id) {
    const db = getDb();
    return await db.collection("posts").findOne({
      _id: typeof id === "string" ? new ObjectId(id) : id,
    });
  }

  static async getUserPosts(userId) {
    const db = getDb();
    return await db
      .collection("posts")
      .find({
        userId: typeof userId === "string" ? new ObjectId(userId) : userId,
      })
      .sort({ createdAt: -1 })
      .toArray();
  }

  static async update(id, updateData) {
    const db = getDb();
    const result = await db
      .collection("posts")
      .updateOne(
        { _id: typeof id === "string" ? new ObjectId(id) : id },
        { $set: updateData }
      );
    return result.modifiedCount;
  }

  static async delete(id) {
    try {
      const db = getDb();
      const result = await db.collection("posts").deleteOne({
        _id: typeof id === "string" ? new ObjectId(id) : id,
      });

      console.log(`Delete result for post ${id}:`, result);

      return result.deletedCount;
    } catch (error) {
      console.error(`Error deleting post ${id}:`, error);
      throw error;
    }
  }

  static async toggleLike(postId, userId) {
    const db = getDb();
    const post = await this.findById(postId);

    if (!post) {
      throw new Error("Post not found");
    }

    // ব্যবহারকারীর সম্পূর্ণ তথ্য আনা
    const user = await User.findById(userId);

    if (!user) {
      throw new Error("User not found");
    }

    const userIdObj =
      typeof userId === "string" ? new ObjectId(userId) : userId;

    // লাইক করা আছে কিনা যাচাই
    const isLiked = post.likes
      ? post.likes.some((like) => like._id.toString() === userIdObj.toString())
      : false;

    let updateResult;
    if (isLiked) {
      // আনলাইক
      updateResult = await db.collection("posts").updateOne(
        { _id: typeof postId === "string" ? new ObjectId(postId) : postId },
        {
          $pull: {
            likes: { _id: userIdObj },
          },
          $set: { updatedAt: new Date() },
        }
      );

      return {
        liked: false,
        user: {
          _id: user._id,
          name: user.name,
          avatar: user.avatar,
        },
      };
    } else {
      // লাইক
      updateResult = await db.collection("posts").updateOne(
        { _id: typeof postId === "string" ? new ObjectId(postId) : postId },
        {
          $push: {
            likes: {
              _id: user._id,
              name: user.name,
              avatar: user.avatar,
            },
          },
          $set: { updatedAt: new Date() },
        }
      );

      return {
        liked: true,
        user: {
          _id: user._id,
          name: user.name,
          avatar: user.avatar,
        },
      };
    }
  }
}

module.exports = Post;
