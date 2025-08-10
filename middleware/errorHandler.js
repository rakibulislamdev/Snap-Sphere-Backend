const errorHandler = (err, req, res, next) => {
  console.error("ত্রুটি লগ:", err);

  // বিভিন্ন ধরনের ত্রুটি হ্যান্ডলিং
  if (err.name === "ValidationError") {
    return res.status(400).json({
      message: "ভ্যালিডেশন ত্রুটি",
      details: err.message,
    });
  }

  if (err.name === "MongoError" && err.code === 11000) {
    return res.status(400).json({
      message: "ডুপ্লিকেট কী ত্রুটি",
      field: Object.keys(err.keyPattern)[0],
    });
  }

  if (err.name === "UnauthorizedError") {
    return res.status(401).json({
      message: "অনধিকৃত অ্যাক্সেস",
    });
  }

  // ডিফল্ট সার্ভার ত্রুটি
  res.status(500).json({
    message: "আভ্যন্তরীণ সার্ভার ত্রুটি",
    error: process.env.NODE_ENV === "development" ? err.message : null,
  });
};

module.exports = { errorHandler };
