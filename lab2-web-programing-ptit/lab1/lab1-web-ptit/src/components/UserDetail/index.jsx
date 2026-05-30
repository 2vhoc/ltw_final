import { Typography, Button } from "@mui/material";
import { Link, useParams } from "react-router-dom";
import React, { useState, useEffect } from "react";
import fetchModel from "../../lib/fetchModelData";

import "./styles.css";

/**
 * Define UserDetail, a React component of Project 4.
 */
function UserDetail() {
  const { userId } = useParams();
  // 1. Tổ chức dữ liệu vào state (Mặc định null nghĩa là màn hình đang load)
  const [user, setUser] = useState(null);
  // 2. Gọi fetch() hướng tới API của server.
  // Lưu ý: mỗi khi userId thay đổi, useEffect này cần phải chạy lại báo mạng
  useEffect(() => {
    fetchModel('/user/' + userId).then(data => {
      setUser(data);
    }).catch(err => {
      console.error("Lỗi khi kéo User:", err);
    });
  }, [userId]);
  // ^ [userId] ở kia nghĩa là: Lắng nghe, hễ ID đổi thì phải gọi lại Fetch để tải user kia 

  // Khúc xử lý Loading 
  if (!user) {
    return <Typography variant="h6">Đang tải dữ liệu người dùng...</Typography>;
  }


  return (
    <div className="user-detail">
      <Typography variant="h4" gutterBottom>
        {user.first_name} {user.last_name}
      </Typography>
      <Typography variant="body1" paragraph>
        <strong>Location:</strong> {user.location}
      </Typography>
      <Typography variant="body1" paragraph>
        <strong>Occupation:</strong> {user.occupation}
      </Typography>
      <Typography variant="body1" paragraph>
        <strong>Description:</strong> {user.description}
      </Typography>

      <Button
        variant="contained"
        color="primary"
        component={Link}
        to={`/photos/${user._id}`}
        style={{ marginTop: '16px' }}
      >
        View Photos
      </Button>
    </div>
  );
}

export default UserDetail;
