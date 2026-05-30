const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const router = express.Router();

router.post("/:photo_id", async (request, response) => {
  const photo_id = request.params.photo_id;
  const { comment } = request.body;

  if (!comment) {
    return response.status(400).send("Comment text is required");
  }

  if (!mongoose.Types.ObjectId.isValid(photo_id)) {
    return response.status(400).send("Invalid photo id");
  }

  try {
    const photo = await Photo.findById(photo_id);
    if (!photo) {
      return response.status(400).send("Photo not found");
    }

    const newComment = {
      comment: comment,
      date_time: new Date().toISOString(),
      user_id: request.session.user._id
    };

    photo.comments.push(newComment);
    await photo.save();

    response.status(200).send("Comment added successfully");
  } catch (error) {
    console.error("Error adding comment", error);
    response.status(500).send("Internal server error");
  }
});

module.exports = router;
