
import { useEffect, useState } from "react";

import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
  Alert,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

import axios from "axios";

const ProviderAppointments = ({ jobId, userId }) => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Dialogs
  const [openCancelDialog, setOpenCancelDialog] = useState(false);
  const [openCompleteDialog, setOpenCompleteDialog] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");

  const accessToken = localStorage.getItem("accessToken");
     jobId = localStorage.getItem("currentJobId");
     userId = JSON.parse(localStorage.getItem("userData"))?.id;
     jobId=Number(jobId);

  // 🟢 Fetch appointments
  const fetchAppointments = async () => {
    setLoading(true);
    
    try {
      const res = await axios.post(
        "http://localhost:3000/api/appointments/by-provider-job", 
        { jobId, userId },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      setAppointments(res.data || []);
    } catch (err) {
      console.error(err);
      setMessage("❌ فشل بجلب المواعيد");
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    
    fetchAppointments();
  }, [jobId, userId]);

  // 🟢 Cancel appointment
  const handleCancel = async () => {
    try {
      const res = await axios.post(
        "http://localhost:3000/api/appointment-cancellations",
        { appointmentId: selectedAppointment.id, reason },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      setMessage(`✅ تم إلغاء الموعد: ${res.data.reason}`);
      setOpenCancelDialog(false);
      fetchAppointments();
    } catch (err) {
      console.error(err);
      setMessage(err||err.message||"❌ فشل إلغاء الموعد");
    }
  };

  // 🟢 Complete appointment
  const handleComplete = async () => {
    try {
      const res = await axios.post(
        "http://localhost:3000/api/appointment-completions",
        { appointmentId: selectedAppointment.id, notes },
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      setMessage(`✅ الموعد اكتمل: ${res.data.notes}`);
      setOpenCompleteDialog(false);
      fetchAppointments();
    } catch (err) {
      console.error(err);
      setMessage(err.message||"❌ فشل إكمال الموعد");
    }
  };

  // 🟢 Columns for DataGrid
  const columns = [
    { field: "id", headerName: "ID", width: 70 },
    { field: "appointmentDate", headerName: "Date", flex: 1 },
    { field: "startTime", headerName: "Start", flex: 1 },
    { field: "endTime", headerName: "End", flex: 1 },
    { field: "status", headerName: "Status", flex: 1 },
    { field: "clientName", headerName: "clientName", flex: 1 },
    { field: "serviceName", headerName: "serviceName", flex: 1 },
    { field: "remainingAmount", headerName: "remainingAmount", flex: 1 },
     { field: "totalPaid", headerName: "totalPaid", flex: 1 },
  { field: "isFullyPaid", headerName: "isFullyPaid", flex: 1 },
    { field: "notes", headerName: "Notes", flex: 1 }, 
    {
  field: "actions",
  headerName: "Actions",
  flex: 2,
  renderCell: ({ row }) => (
    <Box sx={{ display: "flex", gap: 1 }}>
      {(row.status === "PENDING" || row.status === "CONFIRMED") && (
        <>
          <Button
            color="error"
            variant="contained"
            onClick={() => {
              setSelectedAppointment(row);
              setReason("");
              setOpenCancelDialog(true);
            }}
          >
            Cancel
          </Button>
          <Button
            color="success"
            variant="contained"
            onClick={() => {
              setSelectedAppointment(row);
              setNotes("");
              setOpenCompleteDialog(true);
            }}
          >
            Complete
          </Button>
        </>
      )}

      {(row.status === "CANCELLED" || row.status === "COMPLETED") && (
        <Typography variant="body2" color="textSecondary">
          {row.status}
        </Typography>
      )}
    </Box>
  ),
},
  ];

  return (
    <Box sx={{ p: 3, height: "80vh", display: "flex", flexDirection: "column" }}>
      <Typography variant="h5" mb={2}>
        المواعيد الخاصة بك
      </Typography>

      {message && <Alert severity="info">{message}</Alert>}

      {loading ? (
        <CircularProgress />
      ) : (
        <DataGrid
          rows={appointments}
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

      {/* Cancel Dialog */}
      <Dialog open={openCancelDialog} onClose={() => setOpenCancelDialog(false)}>
        <DialogTitle>سبب الإلغاء</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            multiline
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="أدخل سبب الإلغاء"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCancelDialog(false)}>إلغاء</Button>
          <Button onClick={handleCancel} color="error" variant="contained" disabled={!reason}>
            تأكيد الإلغاء
          </Button>
        </DialogActions>
      </Dialog>

      {/* Complete Dialog */}
      <Dialog open={openCompleteDialog} onClose={() => setOpenCompleteDialog(false)}>
        <DialogTitle>إكمال الموعد</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            multiline
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="ملاحظات عند الإكمال"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCompleteDialog(false)}>إلغاء</Button>
          <Button onClick={handleComplete} color="success" variant="contained" disabled={!notes}>
            تأكيد الإكمال
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProviderAppointments;
