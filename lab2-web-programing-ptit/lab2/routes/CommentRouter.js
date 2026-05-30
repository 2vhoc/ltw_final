const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();

/**
 * GET /comments/:id
 * Return all comments authored by the user with _id of id.
 * Each comment includes the photo info (thumbnail) and comment text.
 */
router.get("/:id", async (request, response) => {
  const id = request.params.id;

  // Validate ObjectId format
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: "Invalid user id: " + id });
  }

  try {
    // Check if user exists
    const user = await User.findById(id).select("_id first_name last_name");
    if (!user) {
      return response.status(400).json({ message: "User not found with id: " + id });
    }

    // Find all photos that have comments by this user
    const photos = await Photo.find({
      "comments.user_id": new mongoose.Types.ObjectId(id),
    }).select("_id file_name user_id comments");

    // Extract comments by this user with photo info
    const userComments = [];
    for (const photo of photos) {
      for (const comment of photo.comments) {
        if (comment.user_id.toString() === id) {
          userComments.push({
            _id: comment._id,
            comment: comment.comment,
            date_time: comment.date_time,
            photo: {
              _id: photo._id,
              file_name: photo.file_name,
              user_id: photo.user_id,
            },
          });
        }
      }
    }

    // Sort by date descending
    userComments.sort(
      (a, b) => new Date(b.date_time) - new Date(a.date_time)
    );

    response.status(200).json({
      user: user,
      comments: userComments,
    });
  } catch (error) {
    console.error("Error fetching user comments:", error);
    response.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;
