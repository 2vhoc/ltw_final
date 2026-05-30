import {
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  Box,
  Chip
} from "@mui/material";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import CommentIcon from "@mui/icons-material/Comment";
import { Link } from "react-router-dom";
import React, { useState, useEffect } from "react";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";



/**
 * Define UserList, a React component of Project 4.
 */
function UserList() {
  const [users, setUsers] = useState([]);
  useEffect(() => {
    fetchModel('/user/listWithCounts').then(data => {
      setUsers(data);
    }).catch(() => {
      // Fallback to regular list if counts endpoint not available
      fetchModel('/user/list').then(data => {
        setUsers(data);
      });
    });
  }, []);
  return (
    <div>
      <List component="nav">
        {users.map((item) => (
          <React.Fragment key={item._id}>
            <ListItem disablePadding>
              <ListItemButton component={Link} to={`/users/${item._id}`}>
                <ListItemText primary={`${item.first_name} ${item.last_name}`} />
                {item.photoCount !== undefined && (
                  <Box sx={{ display: 'flex', gap: 1, ml: 1 }}>
                    <Chip
                      icon={<PhotoCameraIcon sx={{ fontSize: 16 }} />}
                      label={item.photoCount}
                      size="small"
                      sx={{
                        backgroundColor: '#4caf50',
                        color: 'white',
                        fontWeight: 'bold',
                        '& .MuiChip-icon': { color: 'white' },
                      }}
                    />
                    <Chip
                      icon={<CommentIcon sx={{ fontSize: 16 }} />}
                      label={item.commentCount}
                      size="small"
                      component={Link}
                      to={`/comments/${item._id}`}
                      clickable
                      onClick={(e) => e.stopPropagation()}
                      sx={{
                        backgroundColor: '#f44336',
                        color: 'white',
                        fontWeight: 'bold',
                        '& .MuiChip-icon': { color: 'white' },
                        textDecoration: 'none',
                      }}
                    />
                  </Box>
                )}
              </ListItemButton>
            </ListItem>
            <Divider />
          </React.Fragment>
        ))}
      </List>
    </div>
  );
}

export default UserList;
