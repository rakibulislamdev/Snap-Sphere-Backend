const { getDb } = require("../config/mongodb");
const { ObjectId } = require("mongodb");
const bcrypt = require("bcrypt");

class User {
  static async create(userData) {
    const db = getDb();

    // ইমেইল ইতিমধ্যে বিদ্যমান কিনা যাচাই
    const existingUser = await db.collection("users").findOne({
      email: userData.email,
    });

    if (existingUser) {
      throw new Error("এই ইমেইল ইতিমধ্যে ব্যবহৃত হয়েছে");
    }

    // পাসওয়ার্ড হ্যাশ
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);

    const newUser = {
      name: userData.name,
      email: userData.email,
      password: hashedPassword,
      avatar: null,
      bio: "",
      gender: userData.gender || null,
      website: userData.website || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("users").insertOne(newUser);

    return {
      ...newUser,
      _id: result.insertedId,
      password: undefined,
    };
  }

  static async findByEmail(email) {
    const db = getDb();
    return await db.collection("users").findOne({ email });
  }

  static async findById(id) {
    const db = getDb();
    return await db.collection("users").findOne({
      _id: typeof id === "string" ? new ObjectId(id) : id,
    });
  }

  static async update(id, updateData) {
    const db = getDb();
    const result = await db.collection("users").updateOne(
      { _id: typeof id === "string" ? new ObjectId(id) : id },
      {
        $set: {
          ...updateData,
          updatedAt: new Date(),
        },
      }
    );
    return result.modifiedCount;
  }

  static async updateAvatar(id, avatarPath) {
    const db = getDb();
    const result = await db.collection("users").updateOne(
      { _id: typeof id === "string" ? new ObjectId(id) : id },
      {
        $set: {
          avatar: avatarPath,
          updatedAt: new Date(),
        },
      }
    );
    return result.modifiedCount;
  }

  static async comparePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  // অতিরিক্ত ব্যবহারী সংক্রান্ত মেথড
  static async searchUsers(query, limit = 10) {
    const db = getDb();
    return await db
      .collection("users")
      .find({
        $or: [
          { name: { $regex: query, $options: "i" } },
          { email: { $regex: query, $options: "i" } },
        ],
      })
      .limit(limit)
      .toArray();
  }
}

module.exports = User;
