import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  CircularProgress,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
} from "@mui/material";
import {
  ChevronLeft,
  ChevronRight,
  FirstPage,
  LastPage,
} from "@mui/icons-material";
import { DataGrid } from "@mui/x-data-grid";
import { useRequest } from "./RequestContext";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Header from "../homePaje/Header";

const Request = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
 const { setSelectedRequest } = useRequest();
  const [dialogRequest, setDialogRequest] = useState(null);

  // Dialog حالة الرفض
  const [openRejectDialog, setOpenRejectDialog] = useState(false);
 
  const [rejectReason, setRejectReason] = useState("");

  const navigate = useNavigate();
  const handleApprove = (row) => {
  if (row.type === "CREATE_JOB") {
    setSelectedRequest({
      id: row.id,
      jobName: row.jobName,
      requiresCertificate: row.requiresCertificate,
      localizations: row.localizations || [],
    });   // ✅ خزن بالقونتكست
    navigate("/Homepage/CreateJob"); // ✅ رح يضل محفوظ بالـ localStorage
  } else {
    updateStatus(row.id, "APPROVED");
  }
};

  useEffect(() => {
    const controller = new AbortController();

    const fetchRequests = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`http://localhost:3000/api/user-request`, {
          params: {
            skip: page * pageSize,
            limit: pageSize,
            status: "PENDING", // ✅ فقط البيندينغ
          },
          signal: controller.signal,
        });

        setRequests(
          res.data.data.map((req, index) => ({
            ...req,
            id: req.id,
            rowNumber: page * pageSize + index + 1,
          }))
        );
        
        setTotalCount(res.data.count);
      } catch (err) {
        if (!axios.isCancel(err)) console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
    return () => controller.abort();
  }, [page, pageSize]);

  // ✅ تحديث حالة الطلب
  const updateStatus = async (id, newStatus, reason = {}) => {
    try {
      await axios.patch(`http://localhost:3000/api/user-request/${id}/status`, {
        status: newStatus,
        ...reason,
      });

      // ✅ بعد التحديث: شيل الطلب من الجدول
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.error(err);
      alert("فشل تحديث الحالة ❌");
    }
  };

  // فتح ديالوج الرفض
  const handleReject = (row) => {
    setDialogRequest(row);
    setRejectReason("");
    setOpenRejectDialog(true);
  };

  // تنفيذ الرفض بعد اختيار السبب
  const confirmReject = () => {
    if (!dialogRequest) return;

    if (dialogRequest.type === "CREATE_JOB") {
      updateStatus(dialogRequest.id, "REJECTED", {
        rejectionReasonJob: rejectReason,
      });
    } else if (dialogRequest.type === "VERIFY_IDENTITY") {
      updateStatus(dialogRequest.id, "REJECTED", {
        rejectionReasonImage: rejectReason,
      });
    }

    setOpenRejectDialog(false);
  };

  const columns = [
    { field: "rowNumber", headerName: "#", width: 70 },
   
    { field: "type", headerName: "Type", flex: 1 },
    { field: "jobName", headerName: "jobName", flex: 1 },
    { field: "userName", headerName: "userName", flex: 1 },
    { field: "userEmail", headerName: "email", flex: 1 },
    {
      field: "requiresCertificate",
      headerName: "RequiresCertificate",
      flex: 1,
    },
    { field: "status", headerName: "Status", flex: 1 },
    {
      field: "documents",
      headerName: "Documents",
      flex: 2,
      renderCell: ({ row }) => {
        
        return (
          <Box sx={{ display: "flex", gap: 1 }}>
            {row.identityUrl && (
              <a
                href={row.identityUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src={row.identityUrl}
                  alt="Identity"
                  style={{
                    width: 60,
                    height: 60,
                    objectFit: "cover",
                    borderRadius: 8,
                    border: "1px solid #ccc",
                  }}
                />
              </a>
            )}
            {row.certificateUrl && (
              <a
                href={row.certificateUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src={row.certificateUrl}
                  alt="Certificate"
                  style={{
                    width: 60,
                    height: 60,
                    objectFit: "cover",
                    borderRadius: 8,
                    border: "1px solid #ccc",
                  }}
                />
              </a>
            )}
          </Box>
        );
      },
    },
    {
      field: "actions",
      headerName: "Actions",
      flex: 1.5,
      renderCell: ({ row }) => (
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            variant="contained"
            color="success"
            onClick={() => handleApprove(row)}
          >
            Approve
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => handleReject(row)}
          >
            Reject
          </Button>
        </Box>
      ),
    },
  ];

  const CustomPagination = () => {
    const totalPages = Math.ceil(totalCount / pageSize);
    const canPrevious = page > 0;
    const canNext = page < totalPages - 1;

    return (
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, p: 1 }}>
        <IconButton onClick={() => setPage(0)} disabled={!canPrevious}>
          <FirstPage />
        </IconButton>
        <IconButton
          onClick={() => setPage((p) => p - 1)}
          disabled={!canPrevious}
        >
          <ChevronLeft />
        </IconButton>
        <Typography>
          الصفحة {page + 1} من {totalPages}
        </Typography>
        <IconButton onClick={() => setPage((p) => p + 1)} disabled={!canNext}>
          <ChevronRight />
        </IconButton>
        <IconButton onClick={() => setPage(totalPages - 1)} disabled={!canNext}>
          <LastPage />
        </IconButton>
      </Box>
    );
  };

  return (
    <Box
      sx={{
        height: "85vh",
        width: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Header title="Requests" subTitle="Manage user requests" />

      <Box sx={{ flex: 1 }}>
        {loading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <CircularProgress />
          </Box>
        ) : (
          <>
            <DataGrid
              rows={requests}
              columns={columns}
              paginationMode="server"
              rowCount={totalCount}
              page={page}
              onPageChange={setPage}
              pageSize={pageSize}
              onPageSizeChange={setPageSize}
              rowsPerPageOptions={[10, 25, 50]}
              disableRowSelectionOnClick
              sx={{
                "& .MuiDataGrid-virtualScroller": {
                  minHeight: "200px",
                  minWidth: "180vh",
                },
                "& .MuiDataGrid-footerContainer": { display: "none" },
              }}
            />
            <CustomPagination />
          </>
        )}
      </Box>

      {/* ✅ Dialog للرفض */}
      <Dialog
        open={openRejectDialog}
        onClose={() => setOpenRejectDialog(false)}
      >
        <DialogTitle>اختر سبب الرفض</DialogTitle>
        <DialogContent>
          {dialogRequest?.type === "CREATE_JOB" && (
            <Select
              fullWidth
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            >
              <MenuItem value="No_CERTIFICATE_NEEDED">
                No Certificate Needed
              </MenuItem>
              <MenuItem value="CERTIFICATE_NEEDED">Certificate Needed</MenuItem>
              <MenuItem value="THE_PROFESSION_ALREADY_EXISTS">
                Profession Already Exists
              </MenuItem>
            </Select>
          )}

          {dialogRequest?.type === "VERIFY_IDENTITY" && (
            <Select
              fullWidth
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            >
              <MenuItem value="INVALID_IDENTITY">Invalid Identity</MenuItem>
              <MenuItem value="INVALID_CERTIFICATE">
                Invalid Certificate
              </MenuItem>
              <MenuItem value="INVALID_IMAGE">Invalid Image</MenuItem>
            </Select>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenRejectDialog(false)}>إلغاء</Button>
          <Button
            onClick={confirmReject}
            disabled={!rejectReason}
            color="error"
            variant="contained"
          >
            تأكيد الرفض
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Request;
