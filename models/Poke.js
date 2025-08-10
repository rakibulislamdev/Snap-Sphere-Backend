const { getDb } = require("../config/mongodb");
const { ObjectId } = require("mongodb");

class Poke {
  static async create(pokeData) {
    const db = getDb();
    const poke = {
      fromUserId: pokeData.fromUserId,
      toUserId: pokeData.toUserId,
      createdAt: new Date(),
    };

    const result = await db.collection("pokes").insertOne(poke);
    return { ...poke, _id: result.insertedId };
  }

  static async getUserPokes(userId) {
    const db = getDb();
    const pokes = await db
      .collection("pokes")
      .find({ toUserId: userId })
      .sort({ createdAt: -1 })
      .toArray();
    return pokes;
  }
}

module.exports = Poke;
