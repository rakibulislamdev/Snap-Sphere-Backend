const { verifyAccessToken } = require("../config/jwt");
const User = require("../models/User");
const { ObjectId } = require("mongodb");

const auth = async (req, res, next) => {
  try {
    // টোকেন হেডার যাচাই
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "সত্তা যাচাইকরণ ব্যর্থ",
      });
    }

    // টোকেন বের করা
    const token = authHeader.split(" ")[1];

    // টোকেন ডিকোড
    const decoded = verifyAccessToken(token);

    // ব্যবহারকারী খুঁজে বের করা
    const user = await User.findById(new ObjectId(decoded.id));
    if (!user) {
      return res.status(404).json({
        message: "ব্যবহারকারী পাওয়া যায়নি",
      });
    }

    // ব্যবহারকারী তথ্য সংযুক্ত করা
    req.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
    };

    next();
  } catch (error) {
    console.error("সত্তা যাচাইকরণ ত্রুটি:", error);
    res.status(401).json({
      message: "অবৈধ সত্তা",
    });
  }
};

module.exports = auth;
