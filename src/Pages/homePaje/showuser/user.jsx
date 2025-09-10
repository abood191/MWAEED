import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  useTheme,
  CircularProgress,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
} from "@mui/material";
import {
  AdminPanelSettingsOutlined,
  LockOpenOutlined,
  SupervisorAccountOutlined,
  PeopleAltOutlined,
  BusinessOutlined,
  ChevronLeft,
  ChevronRight,
  FirstPage,
  LastPage,
  DeleteOutline,
} from "@mui/icons-material";
import { DataGrid } from "@mui/x-data-grid";
import axios from "axios";
import Header from "../Header";

const roleMap = {
  1: {
    label: "Super Admin",
    icon: <SupervisorAccountOutlined sx={{ color: "#fff" }} />,
    color: "#1E88E5",
  },
  2: {
    label: "Client",
    icon: <PeopleAltOutlined sx={{ color: "#fff" }} />,
    color: "#43A047",
  },
  3: {
    label: "Provider",
    icon: <BusinessOutlined sx={{ color: "#fff" }} />,
    color: "#FB8C00",
  },
  4: {
    label: "Admin",
    icon: <AdminPanelSettingsOutlined sx={{ color: "#fff" }} />,
    color: "#6A1B9A",
  },
};

const Users = () => {
  const theme = useTheme();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [totalCount, setTotalCount] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    const controller = new AbortController();

    const fetchUsers = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`http://localhost:3000/api/user`, {
          params: { skip: page * pageSize, limit: pageSize },
          signal: controller.signal,
        });

        setUsers(
          res.data.data.map((user, index) => ({
            ...user,
            id: user.id,
            rowNumber: page * pageSize + index + 1,
          }))
        );

        setTotalCount(res.data.count);
      } catch (err) {
        if (!axios.isCancel(err)) {
          console.error("Error:", err);
          setSnackbar({
            open: true,
            message: "فشل في تحميل بيانات المستخدمين",
            severity: "error",
          });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
    return () => controller.abort();
  }, [page, pageSize]);

  const handleDeleteClick = (user) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await axios.delete(`http://localhost:3000/api/user/${userToDelete.id}`);
      
      // إعادة تحميل البيانات بدلاً من التحديث المحلي لتجنب المشاكل
      const res = await axios.get(`http://localhost:3000/api/user`, {
        params: { skip: page * pageSize, limit: pageSize },
      });

      setUsers(
        res.data.data.map((user, index) => ({
          ...user,
          id: user.id,
          rowNumber: page * pageSize + index + 1,
        }))
      );

      setTotalCount(res.data.count);
      
      setSnackbar({
        open: true,
        message: `تم حذف المستخدم ${userToDelete.name} بنجاح`,
        severity: "success",
      });
    } catch (err) {
      console.error("Error deleting user:", err);
      setSnackbar({
        open: true,
        message: "فشل في حذف المستخدم",
        severity: "error",
      });
    } finally {
      setDeleteDialogOpen(false);
      setUserToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setUserToDelete(null);
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const columns = [
    {
      field: "rowNumber",
      headerName: "#",
      width: 80,
      align: "center",
      headerAlign: "center",
    }, 
    {
      field: "name",
      headerName: "Name",
      flex: 1,
      align: "center",
      headerAlign: "center",
    },
    {
      field: "email",
      headerName: "Email",
      flex: 1.5,
      align: "center",
      headerAlign: "center",
    },
    {
      field: "phoneNumber",
      headerName: "Phone",
      flex: 1,
      align: "center",
      headerAlign: "center",
    },
    {
      field: "roleId",
      headerName: "Role",
      flex: 1,
      align: "center",
      headerAlign: "center",
      renderCell: ({ row: { roleId } }) => {
        const role = roleMap[roleId] || {
          label: "Unknown",
          icon: <LockOpenOutlined sx={{ color: "#fff" }} />,
          color: "#757575",
        };
        return (
          <Box
            sx={{
              bgcolor: role.color,
              width: "100%",
              p: 1,
              borderRadius: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 1,
            }}
          >
            {role.icon}
            <Typography sx={{ color: "#fff", fontSize: 13 }}>
              {role.label}
            </Typography>
          </Box>
        );
      },
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 80,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        <IconButton
          color="error"
          size="small"
          onClick={() => handleDeleteClick(params.row)}
          sx={{ mx: 'auto' }}
        >
          <DeleteOutline />
        </IconButton>
      ),
    },
  ];

  // مكون أزرار الترحيل المخصصة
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

        <Box sx={{ flex: 1 }} />
        <Typography>
          {page * pageSize + 1}-{Math.min((page + 1) * pageSize, totalCount)} من{" "}
          {totalCount}
        </Typography>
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
      <Header title="Users" subTitle="Managing the Application Members" />

      <Box sx={{ flex: 1, position: "relative" }}>
        {loading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
            }}
          >
            <CircularProgress />
          </Box>
        ) : (
          <>
            <DataGrid
              rows={users}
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
                "& .MuiDataGrid-footerContainer": { display: "none" }, // إخفاء التذييل الافتراضي
              }}
            />
            {/* أزرار الترحيل المخصصة */}
            <Box
              sx={{
                position: "sticky",
                bottom: 0,
                bgcolor: "background.paper",
                borderTop: 1,
                borderColor: "divider",
                p: 1,
              }}
            >
              <CustomPagination />
            </Box>
          </>
        )}
      </Box>

      {/* نافذة تأكيد الحذف */}
      <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel}>
        <DialogTitle>تأكيد الحذف</DialogTitle>
        <DialogContent>
          <Typography>
            هل أنت متأكد من أنك تريد حذف المستخدم{" "}
            <strong>{userToDelete?.name}</strong>؟ هذا الإجراء لا يمكن التراجع عنه.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>إلغاء</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            حذف
          </Button>
        </DialogActions>
      </Dialog>

      {/* رسائل التنبيه */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Users;