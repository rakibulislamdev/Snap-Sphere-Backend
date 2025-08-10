const { getDb } = require("../config/mongodb");
const { ObjectId } = require("mongodb");
const { v4: uuidv4 } = require("uuid");

class Token {
  static async createPasswordResetToken(userId) {
    const db = getDb();
    const token = uuidv4();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1);
    const tokenDoc = {
      userId,
      token,
      type: "password-reset",
      expiresAt,
      createdAt: new Date(),
    };
    await db.collection("tokens").insertOne(tokenDoc);
    return token;
  }

  static async storeRefreshToken(userId, refreshToken) {
    const db = getDb();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 20);

    const tokenDoc = {
      userId,
      token: refreshToken,
      type: "refresh",
      expiresAt,
      createdAt: new Date(),
    };

    await db.collection("tokens").insertOne(tokenDoc);
    return tokenDoc;
  }

  static async verifyRefreshToken(token) {
    const db = getDb();
    const tokenDoc = await db.collection("tokens").findOne({
      token,
      type: "refresh",
    });

    if (!tokenDoc) {
      throw new Error("Invalid refresh token");
    }

    if (new Date() > new Date(tokenDoc.expiresAt)) {
      await this.deleteToken(token);
      throw new Error("Refresh token has expired");
    }

    return tokenDoc;
  }

  static async deleteRefreshTokensForUser(userId) {
    const db = getDb();
    const result = await db.collection("tokens").deleteMany({
      userId,
      type: "refresh",
    });
    return result.deletedCount;
  }

  static async verifyPasswordResetToken(token) {
    const db = getDb();
    const tokenDoc = await db.collection("tokens").findOne({
      token,
      type: "password-reset",
    });

    if (!tokenDoc) {
      throw new Error("Invalid or expired token");
    }

    if (new Date() > new Date(tokenDoc.expiresAt)) {
      throw new Error("Token has expired");
    }

    return tokenDoc;
  }

  static async deleteToken(token) {
    const db = getDb();
    const result = await db.collection("tokens").deleteOne({ token });
    return result.deletedCount;
  }
}

module.exports = Token;
