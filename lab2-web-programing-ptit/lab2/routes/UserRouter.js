const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const router = express.Router();

/**
 * GET /user/list
 * Return the list of users for the navigation sidebar.
 * Only returns: _id, first_name, last_name
 */
router.get("/list", async (request, response) => {
  try {
    const users = await User.find({}).select("_id first_name last_name").lean();
    response.status(200).json(users);
  } catch (error) {
    console.error("Error fetching user list:", error);
    response.status(500).json({ message: "Internal server error" });
  }
});

/**
 * GET /user/listWithCounts
 * Return users with photo count (green bubble) and comment count (red bubble)
 */
router.get("/listWithCounts", async (request, response) => {
  try {
    const users = await User.find({}).select("_id first_name last_name").lean();
    const allPhotos = await Photo.find({}).select("user_id comments").lean();

    const usersWithCounts = users.map((user) => {
      const userId = user._id.toString();

      // Count photos by this user
      const photoCount = allPhotos.filter(
        (p) => p.user_id.toString() === userId
      ).length;

      // Count comments authored by this user across all photos
      let commentCount = 0;
      for (const photo of allPhotos) {
        if (photo.comments) {
          for (const comment of photo.comments) {
            if (comment.user_id && comment.user_id.toString() === userId) {
              commentCount++;
            }
          }
        }
      }

      return {
        _id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
        photoCount: photoCount,
        commentCount: commentCount,
      };
    });

    response.status(200).json(usersWithCounts);
  } catch (error) {
    console.error("Error fetching user list with counts:", error);
    response.status(500).json({ message: "Internal server error" });
  }
});

/**
 * GET /user/:id
 * Return detailed information of the user with _id of id.
 * Returns: _id, first_name, last_name, location, description, occupation
 */
router.get("/:id", async (request, response) => {
  const id = request.params.id;

  // Validate ObjectId format
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: "Invalid user id: " + id });
  }

  try {
    const user = await User.findById(id).select(
      "_id first_name last_name location description occupation"
    );

    if (!user) {
      return response.status(400).json({ message: "User not found with id: " + id });
    }

    response.status(200).json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    response.status(400).json({ message: "Invalid user id: " + id });
  }
});

router.post("/", async (request, response) => {
  try {
    const { login_name, password, first_name, last_name, location, description, occupation } = request.body;

    if (!login_name) return response.status(400).send("login_name is required");
    if (!password) return response.status(400).send("password is required");
    if (!first_name) return response.status(400).send("first_name is required");
    if (!last_name) return response.status(400).send("last_name is required");

    const existingUser = await User.findOne({ login_name: login_name });
    if (existingUser) {
      return response.status(400).send("login_name already exists");
    }

    const newUser = await User.create({
      login_name,
      password,
      first_name,
      last_name,
      location: location || "",
      description: description || "",
      occupation: occupation || ""
    });

    response.status(200).send({
      _id: newUser._id,
      login_name: newUser.login_name,
      first_name: newUser.first_name,
      last_name: newUser.last_name
    });
  } catch (error) {
    console.error("Error creating user:", error);
    response.status(400).send("Error creating user");
  }
});

module.exports = router;