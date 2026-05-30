const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();

/**
 * GET /photosOfUser/:id
 * Return the photos of the user with _id of id.
 * Photos include: _id, user_id, comments, file_name, date_time
 * Comments include: comment, date_time, _id, user (_id, first_name, last_name)
 */
router.get("/:id", async (request, response) => {
  const id = request.params.id;

  // Validate ObjectId format
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: "Invalid user id: " + id });
  }

  try {
    // First check if user exists
    const user = await User.findById(id);
    if (!user) {
      return response.status(400).json({ message: "User not found with id: " + id });
    }

    // Get photos of the user
    const photos = await Photo.find({ user_id: id }).select(
      "_id user_id comments file_name date_time"
    );

    // Process photos to replace comment user_id with user object
    const processedPhotos = await Promise.all(
      photos.map(async (photo) => {
        // Build new photo object with only needed fields
        const photoObj = {
          _id: photo._id,
          user_id: photo.user_id,
          file_name: photo.file_name,
          date_time: photo.date_time,
          comments: [],
        };

        // Process each comment to include user info
        if (photo.comments && photo.comments.length > 0) {
          photoObj.comments = await Promise.all(
            photo.comments.map(async (comment) => {
              const commentUser = await User.findById(comment.user_id).select(
                "_id first_name last_name"
              );

              return {
                _id: comment._id,
                comment: comment.comment,
                date_time: comment.date_time,
                user: commentUser
                  ? {
                      _id: commentUser._id,
                      first_name: commentUser.first_name,
                      last_name: commentUser.last_name,
                    }
                  : null,
              };
            })
          );
        }

        return photoObj;
      })
    );

    response.status(200).json(processedPhotos);
  } catch (error) {
    console.error("Error fetching photos:", error);
    response.status(400).json({ message: "Invalid user id: " + id });
  }
});

const multer = require("multer");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "images");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});
const upload = multer({ storage: storage });

router.post("/new", upload.single("photo"), async (request, response) => {
  if (!request.file) {
    return response.status(400).send("No file uploaded");
  }

  try {
    const newPhoto = await Photo.create({
      file_name: request.file.filename,
      date_time: new Date().toISOString(),
      user_id: request.session.user._id,
      comments: []
    });

    response.status(200).send(newPhoto);
  } catch (error) {
    console.error("Error creating photo:", error);
    response.status(500).send("Internal server error");
  }
});

module.exports = router;
