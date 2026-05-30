const express = require("express");
const router = express.Router();
const User = require("../db/userModel");

router.post("/login", async (request, response) => {
  try {
    const { login_name, password } = request.body;
    
    if (!login_name || !password) {
      return response.status(400).send("Login name and password are required");
    }

    const user = await User.findOne({ login_name: login_name });
    
    if (!user || user.password !== password) {
      return response.status(400).send("Invalid login name or password");
    }

    request.session.user = {
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name
    };

    response.status(200).send(request.session.user);
  } catch (error) {
    console.error("Login error", error);
    response.status(500).send("Internal server error");
  }
});

router.post("/logout", (request, response) => {
  if (!request.session.user) {
    return response.status(400).send("Not logged in");
  }

  request.session.destroy((err) => {
    if (err) {
      return response.status(500).send("Failed to logout");
    }
    response.status(200).send("Logged out successfully");
  });
});

module.exports = router;
