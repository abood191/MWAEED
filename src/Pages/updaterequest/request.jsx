import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Avatar,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  IconButton,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import EditIcon from "@mui/icons-material/Edit";
import axios from "axios";

const ProviderRequests = () => {
  const providerId = JSON.parse(localStorage.getItem("userData"))?.id;
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [jobName, setJobName] = useState("");
  const [identityFile, setIdentityFile] = useState(null);
  const [certificateFile, setCertificateFile] = useState(null);
  const [message, setMessage] = useState(null);

  const accessToken = localStorage.getItem("accessToken");

  // 🔹 جلب كل الريكويستات
  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `http://localhost:3000/api/user-request/user/${providerId}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      setRequests(res.data || []);
    } catch (err) {
      console.error("خطأ بجلب الريكويستات:", err);
      setMessage("❌ فشل بجلب الريكويستات");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [providerId]);

  // 🔹 فتح الديالوج للتعديل
  const handleEdit = (request) => {
    setSelectedRequest(request);
    setJobName(request.jobName || "");
    setIdentityFile(null);
    setCertificateFile(null);
  };

  // 🔹 تعديل الريكويست
  const handleUpdate = async () => {
    if (!selectedRequest) return;

    const formData = new FormData();
    formData.append("jobName", jobName);
    if (identityFile) formData.append("identityImage", identityFile);
    if (certificateFile) formData.append("certificateImage", certificateFile);

    try {
      await axios.patch(
        `http://localhost:3000/api/user-request/${selectedRequest.id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      setMessage("✅ تم تعديل الريكويست بنجاح");
      setSelectedRequest(null);
      fetchRequests();
    } catch (err) {
      console.error("خطأ بتعديل الريكويست:", err);
      setMessage("❌ فشل تعديل الريكويست");
    }
  };

  if (loading) return <CircularProgress />;

  // 🔹 تعريف الأعمدة للـ DataGrid
  const columns = [
    { field: "id", headerName: "ID", width: 70 },
    { field: "type", headerName: "نوع الطلب", flex: 1 },
    { field: "status", headerName: "الحالة", flex: 1 },
    { field: "userName", headerName: "الاسم", flex: 1 },
    { field: "userEmail", headerName: "الإيميل", flex: 1.5 },
    { field: "jobName", headerName: "الوظيفة", flex: 1 },
    {
      field: "identityUrl",
      headerName: "الهوية",
      flex: 1,
      renderCell: (params) =>
        params.value ? (
          <Avatar src={params.value} variant="rounded" />
        ) : (
          "—"
        ),
    },
    {
      field: "certificateUrl",
      headerName: "الشهادة",
      flex: 1,
      renderCell: (params) =>
        params.value ? (
          <Avatar src={params.value} variant="rounded" />
        ) : (
          "—"
        ),
    },
    {
      field: "actions",
      headerName: "إجراءات",
      width: 100,
      renderCell: (params) => (
        <IconButton onClick={() => handleEdit(params.row)}>
          <EditIcon />
        </IconButton>
      ),
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" mb={2}>
        طلبات البروفايدر
      </Typography>

      {message && <Alert severity="info">{message}</Alert>}

      <Box sx={{ height: 500, width: "100%", bgcolor: "white" }}>
        <DataGrid
          rows={requests}
          columns={columns}
          pageSize={5}
          rowsPerPageOptions={[5, 20]}
          disableRowSelectionOnClick
            sx={{
                "& .MuiDataGrid-virtualScroller": {
                  minHeight: "200px",
                  minWidth: "180vh",
                },
                "& .MuiDataGrid-footerContainer": { display: "none" }, // إخفاء التذييل الافتراضي
              }}
        />
      </Box>

      {/* Dialog التعديل */}
      <Dialog
        open={!!selectedRequest}
        onClose={() => setSelectedRequest(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>تعديل الريكويست</DialogTitle>
      <DialogContent
  sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 2 }}
>
  <TextField
    label="Job Name"
    value={jobName}
    onChange={(e) => setJobName(e.target.value)}
    fullWidth
  />

  {/* زر رفع الهوية (دائمًا موجود) */}
  <Button variant="outlined" component="label">
    رفع هوية جديدة
    <input
      type="file"
      accept="image/*"
      hidden
      onChange={(e) => setIdentityFile(e.target.files[0])}
    />
  </Button>

  {/* شرط: زر الشهادة يظهر فقط إذا نوع الطلب ليس VERIFY_IDENTITY */}
  {selectedRequest?.type !== "VERIFY_IDENTITY" && (
    <Button variant="outlined" component="label">
      رفع شهادة جديدة
      <input
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => setCertificateFile(e.target.files[0])}
      />
    </Button>
  )}
</DialogContent>

        <DialogActions>
          <Button onClick={() => setSelectedRequest(null)}>إلغاء</Button>
          <Button variant="contained" onClick={handleUpdate}>
            حفظ
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProviderRequests;
 