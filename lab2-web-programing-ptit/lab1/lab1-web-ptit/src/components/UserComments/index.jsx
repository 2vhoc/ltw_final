import React, { useState, useEffect } from "react";
import {
  Typography,
  Card,
  CardContent,
  CardMedia,
  Divider,
  Box,
} from "@mui/material";
import { Link, useParams } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import { API_URL } from "../../config";
import "./styles.css";

/**
 * UserComments - Shows all comments authored by a specific user.
 * Each comment shows a thumbnail of the photo and the comment text.
 * Clicking on the comment or photo navigates to the photo detail view.
 */
function UserComments() {
  const { userId } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchModel("/comments/" + userId)
      .then((result) => {
        setData(result);
      })
      .catch((err) => {
        console.error("Lỗi khi tải comments:", err);
      });
  }, [userId]);

  const formatDate = (dateString) => {
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (!data) {
    return (
      <Typography variant="h6">Đang tải bình luận...</Typography>
    );
  }

  return (
    <div className="user-comments">
      <Typography variant="h4" gutterBottom>
        Bình luận của {data.user.first_name} {data.user.last_name}
      </Typography>
      <Typography variant="body2" color="textSecondary" gutterBottom>
        Tổng cộng: {data.comments.length} bình luận
      </Typography>
      <Divider sx={{ mb: 2 }} />

      {data.comments.length === 0 && (
        <Typography variant="body1" color="textSecondary">
          Người dùng này chưa viết bình luận nào.
        </Typography>
      )}

      {data.comments.map((item) => (
        <Card
          key={item._id}
          sx={{ mb: 2, cursor: "pointer", "&:hover": { boxShadow: 4 } }}
          component={Link}
          to={`/photos/${item.photo.user_id}`}
          style={{ textDecoration: "none" }}
        >
          <Box sx={{ display: "flex", flexDirection: "row" }}>
            <CardMedia
              component="img"
              sx={{ width: 120, height: 120, objectFit: "cover" }}
              image={`${API_URL}/images/${item.photo.file_name}`}
              alt={item.photo.file_name}
            />
            <CardContent sx={{ flex: 1 }}>
              <Typography variant="caption" color="textSecondary" display="block">
                {formatDate(item.date_time)}
              </Typography>
              <Typography variant="body1" sx={{ mt: 1 }}>
                {item.comment}
              </Typography>
              <Typography
                variant="caption"
                color="textSecondary"
                display="block"
                sx={{ mt: 1 }}
              >
                Trên ảnh: {item.photo.file_name}
              </Typography>
            </CardContent>
          </Box>
        </Card>
      ))}
    </div>
  );
}

export default UserComments;
