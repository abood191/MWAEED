import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  useTheme,
  CircularProgress,
  Card,
  CardContent,
  Chip,
  Grid,
  TextField,
  InputAdornment,
  IconButton,
  Pagination,
  Alert,
  Container,
  Breadcrumbs,
  Link,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Snackbar,
  FormControl,
  InputLabel,
  OutlinedInput,
  CardActions
} from "@mui/material";
import {
  Search,
  Clear,
  AccessTime,
  AttachMoney,
  Home,
  Work,
  Edit,
  AccountBalanceWallet
} from "@mui/icons-material";
import axios from "axios";
import Header from "../homePaje/Header";

const Services = () => {
  const theme = useTheme();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [currentJobId, setCurrentJobId] = useState(localStorage.getItem("currentJobId"));
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success"
  });
  const pageSize = 9;

  // جلب البيانات من localStorage
  const userData = JSON.parse(localStorage.getItem("userData") || "{}");
  const userId = userData.id;

  // مراقبة تغييرات localStorage
  useEffect(() => {
    const handleStorageChange = () => {
      const newJobId = localStorage.getItem("currentJobId");
      if (newJobId !== currentJobId) {
        setCurrentJobId(newJobId);
        setPage(1);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    const interval = setInterval(handleStorageChange, 1000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [currentJobId]);

  useEffect(() => {
    fetchServices();
  }, [page, searchTerm, userId, currentJobId]);

  const fetchServices = async () => {
    if (!userId || !currentJobId) {
      setError("بيانات المستخدم أو المهنة غير متوفرة");
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const params = {
        skip: (page - 1) * pageSize,
        limit: pageSize,
        userId: userId,
        jobId: currentJobId
      };

      if (searchTerm) {
        params.search = searchTerm;
      }

      const res = await axios.get("http://localhost:3000/api/services", {
        params: params
      });

      setServices(res.data.data);
      setTotalCount(res.data.total);
      setError("");
    } catch (err) {
      console.error("Error fetching services:", err);
      setError("فشل في تحميل الخدمات");
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (service) => {
    setEditingService({ 
      ...service,
      depositAmount: service.depositAmount || 0
    });
    setEditDialogOpen(true);
  };

  const handleEditSave = async () => {
    try {
      const response = await axios.patch(
        `http://localhost:3000/api/services/${editingService.id}`,
        {
          name: editingService.name,
          description: editingService.description,
          price: Number(editingService.price),
          depositAmount: Number(editingService.depositAmount || 0),
          durationInMin: Number(editingService.durationInMin),
          userId: Number(editingService.userId),
          jobId: Number(editingService.jobId)
        }
      );

      setServices(services.map(service => 
        service.id === editingService.id ? response.data : service
      ));

      setSnackbar({
        open: true,
        message: "تم تحديث الخدمة بنجاح",
        severity: "success"
      });
      
      setEditDialogOpen(false);
      setEditingService(null);
    } catch (err) {
      console.error("Error updating service:", err);
      setSnackbar({
        open: true,
        message: "فشل في تحديث الخدمة",
        severity: "error"
      });
    }
  };

  const handleEditCancel = () => {
    setEditDialogOpen(false);
    setEditingService(null);
  };

  const handleInputChange = (field, value) => {
    setEditingService(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setPage(1);
  };

  const clearSearch = () => {
    setSearchTerm("");
    setPage(1);
  };

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div aria-hidden="false">
      <Container maxWidth="xl" sx={{ padding: 2 }}>
        <Header title="الخدمات" subTitle="عرض الخدمات المتاحة" />
    
        <Box sx={{ 
          mb: 4, 
          display: "flex", 
          justifyContent: "center",
          mx: 'auto',
          maxWidth: 600
        }}>
          <TextField
            fullWidth
            placeholder="ابحث عن خدمة..."
            value={searchTerm}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
              endAdornment: searchTerm && (
                <InputAdornment position="end">
                  <IconButton onClick={clearSearch} size="small">
                    <Clear />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Box>

     
        {error && (
          <Alert severity="error" sx={{ mb: 2, textAlign: 'center' }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
            <CircularProgress />
          </Box>
        ) : services.length === 0 ? (
          <Box sx={{ textAlign: "center", mt: 4 }}>
            <Typography variant="h6" color="textSecondary">
              {searchTerm ? "لم يتم العثور على خدمات تطابق بحثك" : "لا توجد خدمات متاحة"}
            </Typography>
          </Box>
        ) : (
          <>
            {/* استخدام Grid v2 الصحيح */}
            <Grid container spacing={3} justifyContent="center">
              {services.map((service) => (
                <Grid key={service.id} xs={12} sm={6} md={4} lg={3}>
                  <Card 
                    sx={{ 
                      height: "100%", 
                      display: "flex", 
                      flexDirection: "column",
                      transition: "transform 0.2s, box-shadow 0.2s",
                      "&:hover": {
                        transform: "translateY(-4px)",
                        boxShadow: theme.shadows[4],
                      }
                    }}
                  >
                    <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                      <Box sx={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'flex-start',
                        mb: 2 
                      }}>
                        <Typography 
                          variant="h6" 
                          sx={{ 
                            flex: 1, 
                            textAlign: 'center',
                            fontWeight: 'bold',
                            fontSize: '1.1rem',
                            lineHeight: 1.2,
                            minHeight: '2.4rem'
                          }}
                        >
                          {service.name}
                        </Typography>
                      </Box>
                      
                      <Typography 
                        variant="body2" 
                        color="textSecondary" 
                        sx={{ 
                          mb: 2,
                          display: "-webkit-box",
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                          textAlign: 'center',
                          minHeight: '3.6rem'
                        }}
                      >
                        {service.description}
                      </Typography>
                      
                      <Box sx={{ 
                        display: "flex", 
                        flexDirection: "column",
                        gap: 1,
                      }}>
                        <Chip
                          icon={<AttachMoney />}
                          label={`السعر: ${service.price} $`}
                          color="primary"
                          variant="outlined"
                          size="small"
                        />
                        
                        <Chip
                          icon={<AccountBalanceWallet />}
                          label={`الدفعة: ${service.depositAmount || 0} $`}
                          color="info"
                          variant="outlined"
                          size="small"
                        />
                        
                        <Chip
                          icon={<AccessTime />}
                          label={`المدة: ${service.durationInMin} دقيقة`}
                          color="secondary"
                          variant="outlined"
                          size="small"
                        />
                      </Box>
                    </CardContent>
                    
                    <CardActions sx={{ justifyContent: 'center', pt: 0 }}>
                      <Button 
                        size="small" 
                        color="primary"
                        startIcon={<Edit />}
                        onClick={() => handleEditClick(service)}
                      >
                        تعديل
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {totalPages > 1 && (
              <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={handlePageChange}
                  color="primary"
                  size="large"
                />
              </Box>
            )}
          </>
        )}

        <Dialog open={editDialogOpen} onClose={handleEditCancel} maxWidth="sm" fullWidth>
          <DialogTitle>تعديل الخدمة</DialogTitle>
          <DialogContent>
            {editingService && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
                <TextField
                  label="اسم الخدمة"
                  value={editingService.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  fullWidth
                />
                
                <TextField
                  label="وصف الخدمة"
                  value={editingService.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  multiline
                  rows={3}
                  fullWidth
                />
                
                <FormControl fullWidth>
                  <InputLabel htmlFor="price">السعر ($)</InputLabel>
                  <OutlinedInput
                    id="price"
                    type="number"
                    value={editingService.price}
                    onChange={(e) => handleInputChange('price', e.target.value)}
                    startAdornment={<InputAdornment position="start">$</InputAdornment>}
                    label="السعر"
                  />
                </FormControl>
                
                <FormControl fullWidth>
                  <InputLabel htmlFor="deposit">الدفعة المقدمة ($)</InputLabel>
                  <OutlinedInput
                    id="deposit"
                    type="number"
                    value={editingService.depositAmount || 0}
                    onChange={(e) => handleInputChange('depositAmount', e.target.value)}
                    startAdornment={<InputAdornment position="start">$</InputAdornment>}
                    label="الدفعة المقدمة"
                  />
                </FormControl>
                
                <FormControl fullWidth>
                  <InputLabel htmlFor="duration">المدة (دقيقة)</InputLabel>
                  <OutlinedInput
                    id="duration"
                    type="number"
                    value={editingService.durationInMin}
                    onChange={(e) => handleInputChange('durationInMin', e.target.value)}
                    endAdornment={<InputAdornment position="end">دقيقة</InputAdornment>}
                    label="المدة"
                  />
                </FormControl>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleEditCancel}>إلغاء</Button>
            <Button onClick={handleEditSave} variant="contained">حفظ التغييرات</Button>
          </DialogActions>
        </Dialog>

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
      </Container>
    </div>
  );
};

export default Services;