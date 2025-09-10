import React, { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Typography,
  CircularProgress,
  IconButton,
} from "@mui/material";
import axios from "axios";
import StarIcon from "@mui/icons-material/Star";
import EditIcon from "@mui/icons-material/Edit";

const ProviderProfile = ({ providerId }) => {
  const [profileImage, setProfileImage] = useState(null);
  const [averageRating, setAverageRating] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const accessToken = localStorage.getItem("accessToken");

  // 🔹 جلب الـ average rating
  const fetchAverage = async () => {
    try {
      const res = await axios.get(
        `http://localhost:3000/api/ratings/provider/${providerId}/average`
      );
      setAverageRating(res.data.average || 0);
    } catch (err) {
      console.error("خطأ بجلب التقييم:", err);
    }
  };

  // 🔹 رفع صورة جديدة
  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("profileImage", file);

    try {
      setUploading(true);
      const res = await axios.post(
        "http://localhost:3000/api/user/upload-profile-image",
        formData,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (res.data?.profileImageUrl) {
        const newUrl = res.data.profileImageUrl;
        setProfileImage(newUrl);

        // ✅ تحديث localStorage.userData
        const userData = JSON.parse(localStorage.getItem("userData")) || {};
        userData.profileImagePath = newUrl;
        localStorage.setItem("userData", JSON.stringify(userData));
      }
    } catch (err) {
      console.error("خطأ برفع الصورة:", err);
    } finally {
      setUploading(false);
    }
  };

  // 🔹 عند أول تحميل → جلب الصورة من localStorage
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("userData"));
    if (userData?.profileImagePath) {
      setProfileImage(userData.profileImagePath);
    }
    fetchAverage();
    setLoading(false);
  }, [providerId]);

  if (loading) return <CircularProgress />;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        p: 2,
      }}
    >
      {/* صورة البروفايدر */}
      <Box sx={{ position: "relative" }}>
        <Avatar
          sx={{
            width: 88,
            height: 88,
            border: "2px solid grey",
            mb: 1,
          }}
          src={profileImage || ""}
          alt="Provider Image"
        />
        {/* زر تعديل الصورة */}
        <IconButton
          component="label"
          size="small"
          sx={{
            position: "absolute",
            bottom: 5,
            right: 5,
            backgroundColor: "white",
            boxShadow: 2,
          }}
        >
          <EditIcon fontSize="small" />
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={handleImageUpload}
          />
        </IconButton>
      </Box>

      {uploading && (
        <Typography variant="body2" color="textSecondary">
          جاري رفع الصورة...
        </Typography>
      )}

      {/* تقييم البروفايدر */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        {Array.from({ length: 5 }, (_, i) => (
          <StarIcon
            key={i}
            sx={{
              color: i < Math.round(averageRating) ? "#FFD700" : "#ccc",
            }}
          />
        ))}
        <Typography variant="body2" sx={{ ml: 1 }}>
          {averageRating?.toFixed(1)} / 5
        </Typography>
      </Box>
    </Box>
  );
};

export default ProviderProfile;
