const express = require("express");
const postController = require("../controllers/postController");
const auth = require("../middleware/auth");
const uploadMiddleware = require("../middleware/upload");
const catchAsync = require("../libs/catch-async"); // Path corrected

const router = express.Router();

// Create a post (protected + file upload)
router.post(
  "/",
  auth,
  uploadMiddleware.uploadPostImage,
  catchAsync(postController.createPost)
);

// Get all posts
router.get("/", catchAsync(postController.getPosts));

// Get posts by a specific user
router.get("/user/:userId", catchAsync(postController.getUserPosts));

// Get a single post
router.get("/:id", catchAsync(postController.getPostById));

// Update a post
router.patch(
  "/:id",
  auth,
  uploadMiddleware.uploadPostImage,
  catchAsync(postController.updatePost)
);

// Delete a comment
router.delete(
  "/comment/:commentId",
  auth,
  catchAsync(postController.deleteComment)
);

// Update a comment
router.patch(
  "/comment/:commentId",
  auth,
  catchAsync(postController.updateComment)
);

// Delete a post
router.delete("/:id", auth, catchAsync(postController.deletePost));

// Toggle like
router.post("/:id/like", auth, catchAsync(postController.toggleLike));

// Add a comment
router.post("/:id/comment", auth, catchAsync(postController.addComment));

module.exports = router;
