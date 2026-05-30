import React, { useState, useEffect } from "react";
import { AppBar, Toolbar, Typography, Checkbox, FormControlLabel, Button } from "@mui/material";
import { useLocation } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

import "./styles.css";

/**
 * Define TopBar, a React component of Project 4.
 */
function TopBar({ advancedMode, setAdvancedMode, loggedInUser, setLoggedInUser }) {
  const location = useLocation();

  const pathParts = location.pathname.split('/');
  const viewType = pathParts[1]; 
  const userId = pathParts[2];   

  const [contextText, setContextText] = useState("");

  useEffect(() => {
    if (userId) {
      fetchModel("/user/" + userId).then((user) => {
        if (user) {
          if (viewType === "users") {
            setContextText(user.first_name + " " + user.last_name);
          } else if (viewType === "photos") {
            setContextText("Photos of " + user.first_name + " " + user.last_name);
          }
        }
      }).catch((err) => console.error("Error fetching user for TopBar:", err));
    } else {
      setContextText("");
    }
  }, [userId, viewType]);

  const handleLogout = async () => {
    try {
      await fetch("http://localhost:8081/admin/logout", { method: "POST", credentials: "include" });
      setLoggedInUser(null);
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  const handleUploadPhoto = async (e) => {
    e.preventDefault();
    if (e.target.files.length > 0) {
      const formData = new FormData();
      formData.append("photo", e.target.files[0]);

      try {
        const response = await fetch("http://localhost:8081/photos/new", {
          method: "POST",
          body: formData,
          credentials: "include"
        });
        if (response.ok) {
          alert("Photo uploaded successfully!");
          // Force a reload or some state update to show the new photo
          window.location.reload(); 
        } else {
          alert("Failed to upload photo");
        }
      } catch (err) {
        console.error("Upload error", err);
      }
    }
  };

  return (
    <AppBar className="topbar-appBar" position="absolute">
      <Toolbar>
        <Typography variant="h5" color="inherit">
          Vũ Văn Học
        </Typography>

        <FormControlLabel 
          control={
            <Checkbox 
              checked={advancedMode || false} 
              onChange={(e) => setAdvancedMode(e.target.checked)} 
              style={{color: "white", marginLeft: "20px"}} 
            />
          } 
          label="Enable Advanced Features" 
        />

        <div style={{ flexGrow: 1 }}></div>

        <Typography variant="h5" color="inherit" style={{ marginRight: '20px' }}>
          {contextText}
        </Typography>

        {loggedInUser ? (
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant="h6" style={{ marginRight: '15px' }}>
              Hi {loggedInUser.first_name}
            </Typography>
            <Button variant="contained" component="label" style={{ marginRight: '15px' }}>
              Add Photo
              <input type="file" hidden onChange={handleUploadPhoto} />
            </Button>
            <Button variant="contained" color="secondary" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        ) : (
          <Typography variant="h6">
            Please Login
          </Typography>
        )}

      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
