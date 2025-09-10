import { useEffect, useState } from "react";
import {
  Box,
  CircularProgress,
  Typography,
  Alert,
  Avatar,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import axios from "axios";

const ProviderRatings = () => {
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const userId = JSON.parse(localStorage.getItem("userData"))?.id;
  const accessToken = localStorage.getItem("accessToken");

  const fetchRatings = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await axios.get(
        `http://localhost:3000/api/ratings/provider/${userId}`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      setRatings(res.data || []);
    } catch (err) {
      console.error(err);
      setMessage("❌ فشل بجلب التقييمات");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRatings();
  }, []);

  const columns = [
    {
      field: "client",
      headerName: "عميل",
      flex: 1,
      renderCell: (params) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Avatar
            src={params.value.profileImagePath || ""}
            alt={params.value.name}
            sx={{ width: 32, height: 32 }}
          />
          <Typography variant="body2">{params.value.name}</Typography>
        </Box>
      ),
    },
    {
      field: "score",
      headerName: "التقييم",
      flex: 0.5,
      renderCell: (params) => (
        <Typography variant="body2">{params.value}/5</Typography>
      ),
    },
    {
      field: "comment",
      headerName: "التعليق",
      flex: 2,
    },
    {
      field: "createdAt",
      headerName: "التاريخ",
      flex: 1,
      
    },
  ];

  return (
    <Box sx={{ p: 3, height: "80vh", display: "flex", flexDirection: "column" }}>
      <Typography variant="h5" mb={2}>
        تقييمات العملاء
      </Typography>

      {message && <Alert severity="error">{message}</Alert>}

      {loading ? (
        <CircularProgress />
      ) : (
        <DataGrid
          rows={ratings}
          columns={columns}
          getRowId={(row) => row.id}
          disableRowSelectionOnClick
          sx={{
                "& .MuiDataGrid-virtualScroller": {
                  minHeight: "200px",
                  minWidth: "180vh",
                },
                "& .MuiDataGrid-footerContainer": { display: "none" }, // إخفاء التذييل الافتراضي
              }}
        />
      )}
    </Box>
  );
};

export default ProviderRatings;
