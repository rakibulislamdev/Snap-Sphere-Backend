const express = require("express");
const postController = require("../controllers/postController");
const auth = require("../middleware/auth");
const uploadMiddleware = require("../middleware/upload");
const catchAsync = require("../libs/catch-async"); // পাথ সংশোধন

const router = express.Router();

// পোস্ট তৈরি (সুরক্ষিত + ফাইল আপলোড)
router.post(
  "/",
  auth,
  uploadMiddleware.uploadPostImage,
  catchAsync(postController.createPost)
);

// সমস্ত পোস্ট আনা
router.get("/", catchAsync(postController.getPosts));

// ব্যক্তিগত ব্যবহারকারীর পোস্ট
router.get("/user/:userId", catchAsync(postController.getUserPosts));

// একক পোস্ট আনা
router.get("/:id", catchAsync(postController.getPostById));

// পোস্ট আপডেট
router.patch(
  "/:id",
  auth,
  uploadMiddleware.uploadPostImage,
  catchAsync(postController.updatePost)
);

router.delete(
  "/comment/:commentId",
  auth,
  catchAsync(postController.deleteComment)
);

router.patch(
  "/comment/:commentId",
  auth,
  catchAsync(postController.updateComment)
);

// পোস্ট মুছে ফেলা
router.delete("/:id", auth, catchAsync(postController.deletePost));

// লাইক টগল
router.post("/:id/like", auth, catchAsync(postController.toggleLike));

// মন্তব্য যোগ
router.post("/:id/comment", auth, catchAsync(postController.addComment));

module.exports = router;
