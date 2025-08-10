const Post = require("../models/Post");
const Comment = require("../models/Comment");
const User = require("../models/User");
const Notification = require("../models/Notification"); // Newly added
const { ObjectId } = require("mongodb");

// Create a post
exports.createPost = async (req, res) => {
  try {
    const { caption } = req.body;
    const image = req.file ? req.file.path : null;

    const post = await Post.create({
      userId: req.user._id,
      caption,
      image,
    });

    // Attach user info after post creation
    const user = await User.findById(req.user._id);

    res.status(201).json({
      ...post,
      user: {
        _id: user._id,
        name: user.name,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Post creation error:", error);
    res.status(500).json({
      message: "Problem occurred while creating post",
    });
  }
};

// Get all posts
exports.getPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const posts = await Post.findAll(page, limit);

    // Additional info for each post
    const enrichedPosts = await Promise.all(
      posts.map(async (post) => {
        // User info
        const user = await User.findById(post.userId);

        // Get comments
        const comments = await Comment.getPostComments(post._id);

        return {
          ...post,
          user: {
            _id: user._id,
            name: user.name,
            avatar: user.avatar,
          },
          likesCount: post.likes ? post.likes.length : 0,
          commentsCount: comments.length,
          comments: await Promise.all(
            comments.map(async (comment) => {
              const commentUser = await User.findById(comment.userId);
              return {
                ...comment,
                user: {
                  _id: commentUser._id,
                  name: commentUser.name,
                  avatar: commentUser.avatar,
                },
              };
            })
          ),
        };
      })
    );

    res.json(enrichedPosts);
  } catch (error) {
    console.error("Error fetching posts:", error);
    res.status(500).json({
      message: "Problem occurred while fetching posts",
    });
  }
};

// Get user's posts
exports.getUserPosts = async (req, res) => {
  try {
    const userId = req.params.userId;

    // Validate ObjectId
    if (!ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const posts = await Post.getUserPosts(userId);

    // Get user info
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Add additional info for each post
    const enrichedPosts = await Promise.all(
      posts.map(async (post) => {
        // Get comments
        const comments = await Comment.getPostComments(post._id);

        return {
          ...post,
          user: {
            _id: user._id,
            name: user.name,
            avatar: user.avatar,
          },
          likesCount: post.likes ? post.likes.length : 0,
          commentsCount: comments.length,
          comments: await Promise.all(
            comments.map(async (comment) => {
              const commentUser = await User.findById(comment.userId);
              return {
                ...comment,
                user: {
                  _id: commentUser._id,
                  name: commentUser.name,
                  avatar: commentUser.avatar,
                },
              };
            })
          ),
        };
      })
    );

    res.json(enrichedPosts);
  } catch (error) {
    console.error("Error fetching user posts:", error);
    res.status(500).json({
      message: "Problem occurred while fetching user's posts",
    });
  }
};

// Get single post
exports.getPostById = async (req, res) => {
  try {
    const postId = req.params.id;

    // Validate ObjectId
    if (!ObjectId.isValid(postId)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    // Attach user info
    const user = await User.findById(post.userId);

    // Get comments
    const comments = await Comment.getPostComments(post._id);

    const enrichedPost = {
      ...post,
      user: {
        _id: user._id,
        name: user.name,
        avatar: user.avatar,
      },
      likesCount: post.likes ? post.likes.length : 0,
      commentsCount: comments.length,
      comments: await Promise.all(
        comments.map(async (comment) => {
          const commentUser = await User.findById(comment.userId);
          return {
            ...comment,
            user: {
              _id: commentUser._id,
              name: commentUser.name,
              avatar: commentUser.avatar,
            },
          };
        })
      ),
    };

    res.json(enrichedPost);
  } catch (error) {
    console.error("Error fetching post:", error);
    res.status(500).json({
      message: "Problem occurred while fetching post",
    });
  }
};

// Update post
exports.updatePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const { caption } = req.body;
    const image = req.file ? req.file.path : undefined;

    // Validate ObjectId
    if (!ObjectId.isValid(postId)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    // Find the post
    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    // Check if owner
    if (post.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Not authorized to update this post",
      });
    }

    // Data to update
    const updateData = {
      caption: caption,
      updatedAt: new Date(),
    };

    // Update image if exists
    if (image) {
      updateData.image = image;
    }

    // Update
    await Post.update(postId, updateData);

    // Send updated post
    const updatedPost = await Post.findById(postId);
    const user = await User.findById(req.user._id);

    res.json({
      ...updatedPost,
      user: {
        _id: user._id,
        name: user.name,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Post update error:", error);
    res.status(500).json({
      message: "Problem occurred while updating post",
    });
  }
};

// Delete post
exports.deletePost = async (req, res) => {
  try {
    const postId = req.params.id;

    if (!ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.userId.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Unauthorized to delete this post" });
    }

    await Post.delete(postId);

    await Comment.deletePostComments(postId);

    console.log(`Post ${postId} deleted successfully`);

    res.json({ message: "Post deleted successfully" });
  } catch (error) {
    console.error("Error deleting post:", error);
    res.status(500).json({ message: "Error deleting post" });
  }
};

exports.toggleLike = async (req, res) => {
  try {
    const postId = new ObjectId(req.params.id);
    const userId = req.user._id;

    const result = await Post.toggleLike(postId, userId);

    if (result.liked) {
      const post = await Post.findById(postId);

      if (post && post.userId.toString() !== userId.toString()) {
        try {
          await Notification.create({
            type: "like",
            userId: post.userId,
            fromUserId: userId,
            postId: postId,
            isRead: false,
          });
          console.log("Notification created for like");
        } catch (notificationError) {
          console.error(
            "Failed to create like notification:",
            notificationError
          );
        }
      }
    }

    res.json({
      message: result.liked ? "Post liked" : "Post unliked",
      liked: result.liked,
      user: result.user,
    });
  } catch (error) {
    console.error("Error liking post:", error);
    res.status(500).json({
      message: "Error processing like",
    });
  }
};

exports.addComment = async (req, res) => {
  try {
    const postId = new ObjectId(req.params.id);
    const { text } = req.body;
    const userId = req.user._id;

    if (!text) {
      return res.status(400).json({
        message: "Comment text is required",
      });
    }

    const comment = await Comment.create({
      postId,
      userId: userId,
      text,
    });

    const user = await User.findById(userId);

    const post = await Post.findById(postId);

    if (post && post.userId.toString() !== userId.toString()) {
      try {
        await Notification.create({
          type: "comment",
          userId: post.userId,
          fromUserId: userId,
          postId: postId,
          isRead: false,
        });
        console.log("Notification created for comment");
      } catch (notificationError) {
        console.error(
          "Failed to create comment notification:",
          notificationError
        );
      }
    }

    res.status(201).json({
      ...comment,
      user: {
        _id: user._id,
        name: user.name,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Error adding comment:", error);
    res.status(500).json({
      message: "Error adding comment",
    });
  }
};

exports.updateComment = async (req, res) => {
  try {
    const commentId = new ObjectId(req.params.commentId);
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({
        message: "Comment text is required",
      });
    }

    const updatedCount = await Comment.update(commentId, req.user._id, {
      text,
    });

    if (updatedCount === 0) {
      return res.status(404).json({
        message: "Comment not found or not authorized to update",
      });
    }

    const updatedComment = await Comment.findById(commentId);
    const user = await User.findById(req.user._id);

    res.json({
      ...updatedComment,
      user: {
        _id: user._id,
        name: user.name,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Error updating comment:", error);
    res.status(500).json({
      message: "Error updating comment",
    });
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const commentId = new ObjectId(req.params.commentId);

    const deletedCount = await Comment.delete(commentId, req.user._id);

    if (deletedCount === 0) {
      return res.status(404).json({
        message: "Comment not found or not authorized to delete",
      });
    }

    res.json({ message: "Comment deleted successfully" });
  } catch (error) {
    console.error("Error deleting comment:", error);
    res.status(500).json({
      message: "Error deleting comment",
    });
  }
};
