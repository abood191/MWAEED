import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Checkbox,
  FormControlLabel,
  Alert,
  Grid,
  Card,
  CardContent,
  CardActions,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  IconButton
} from "@mui/material";
import {
  Add as AddIcon,
  Close as CloseIcon,
  Upload as UploadIcon
} from "@mui/icons-material";
import axios from "axios";
import { useTranslation } from "react-i18next";

const JobRequestPage = () => {
  const { i18n, t } = useTranslation();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [skip, setSkip] = useState(0);
  const [limit] = useState(20);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);

  // لطلب مهنة جديدة
  const [newJobName, setNewJobName] = useState("");
  const [requiresCertificate, setRequiresCertificate] = useState(false);
  const [certificateImage, setCertificateImage] = useState(null);
  const [certificateName, setCertificateName] = useState("");
  const [openDialog, setOpenDialog] = useState(false);

  const [message, setMessage] = useState(null);
const accessToken = localStorage.getItem("accessToken");
console.log(accessToken , "token in job request");  
  const userData = JSON.parse(localStorage.getItem("userData"));
  const userId = userData?.id;

  // 🟢 جلب المهن
  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:3000/api/jobs", {
        params: {
          skip,
          limit,
          locale: i18n.language,
          search: searchQuery || undefined,
        },
      });

      const filteredJobs = (response.data.data || []).filter((job) =>
        job.localizations.some((loc) => loc.locale === i18n.language)
      );

      setJobs(filteredJobs);
    } catch (err) {
      console.error(err);
      setMessage("❌ فشل تحميل المهن");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [skip, searchQuery, i18n.language]);

  // 🟢 اختيار وظيفة موجودة
  const handleSelectJob = async (jobId) => {
    try {
     await axios.post(
      "http://localhost:3000/api/jobs/assign",
      { jobId },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`, // ✅ أرسل التوكن بالهيدر
        },
      }
    );
      setMessage("✅ تم اختيار الوظيفة بنجاح");
      setSelectedJob(null);
    } catch (err) {
      console.error(err);
      setMessage("❌ فشل اختيار الوظيفة");
    }
  };

  // 🟢 طلب وظيفة جديدة
  const handleCreateJobRequest = async () => {
    if (!newJobName) {
      setMessage("⚠️ أدخل اسم المهنة الجديدة");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("type", "CREATE_JOB");
      formData.append("userId", userId);
      formData.append("jobName", newJobName);
      formData.append("requiresCertificate", requiresCertificate);

      if (certificateImage) {
        formData.append("certificateImage", certificateImage);
      }

      await axios.post("http://localhost:3000/api/user-request", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setMessage("✅ تم إرسال طلب المهنة الجديدة");
      setNewJobName("");
      setRequiresCertificate(false);
      setCertificateImage(null);
      setCertificateName("");
      setOpenDialog(false);
    } catch (err) {
      console.error(err);
      setMessage("❌ فشل إرسال طلب المهنة");
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCertificateImage(file);
      setCertificateName(file.name);
    }
  };

  const handleRemoveFile = () => {
    setCertificateImage(null);
    setCertificateName("");
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1200, margin: "0 auto" }}>
      <Typography variant="h4" mb={3} textAlign="center" color="primary">
        اختر مهنة أو اطلب مهنة جديدة
      </Typography>

      {message && (
        <Alert 
          severity={message.includes("✅") ? "success" : message.includes("❌") ? "error" : "warning"} 
          sx={{ mb: 3 }}
          onClose={() => setMessage(null)}
        >
          {message}
        </Alert>
      )}

      {/* 🟢 البحث وإضافة مهنة جديدة */}
      <Box sx={{ display: "flex", gap: 2, mb: 4, alignItems: "center" }}>
        <TextField
          label="بحث عن مهنة"
          fullWidth
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ flexGrow: 1 }}
        />
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpenDialog(true)}
          sx={{ minWidth: 200, height: 56 }}
        >
          طلب مهنة جديدة
        </Button>
      </Box>

      {/* 🟢 قائمة المهن */}
      {loading ? (
        <Box display="flex" justifyContent="center" my={4}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid 
  container 
  spacing={3} 
  justifyContent="center" // 🟢 خليهن يتوسطن
>
  {jobs.map((job) => (
    <Grid item xs={12} sm={6} md={4} lg={3} key={job.id}>
      <Card
        sx={{
          height: 220, // 🟢 كبرنا البطاقة
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          borderRadius: 3,
          boxShadow: 3,
          transition: "0.3s",
          "&:hover": {
            transform: "translateY(-6px)",
            boxShadow: 6,
          },
        }}
      >
        <CardContent sx={{ textAlign: "center" }}>
          <Typography 
            variant="h6" 
            gutterBottom 
            sx={{ fontWeight: "bold", fontSize: "1.2rem" }}
          >
            {job.localizations.find((loc) => loc.locale === i18n.language)?.name}
          </Typography>

          {job.requiresCertificate && (
            <Chip 
              label="تتطلب شهادة" 
              color="secondary" 
              size="small" 
              sx={{ mt: 1 }}
            />
          )}
        </CardContent>

        <CardActions sx={{ p: 2 }}>
          <Button
            variant="contained"
            fullWidth
            size="large"
            onClick={() => handleSelectJob(job.id)}
          >
            اختر هذه المهنة
          </Button>
        </CardActions>
      </Card>
    </Grid>
  ))}
</Grid>

      )}

      {/* 🟢 نافذة طلب إضافة مهنة جديدة */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Typography variant="h6">طلب إضافة مهنة جديدة</Typography>
            <IconButton onClick={() => setOpenDialog(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <TextField
            label="اسم المهنة"
            fullWidth
            value={newJobName}
            onChange={(e) => setNewJobName(e.target.value)}
            sx={{ my: 2 }}
          />

          <FormControlLabel
            control={
              <Checkbox
                checked={requiresCertificate}
                onChange={(e) => setRequiresCertificate(e.target.checked)}
              />
            }
            label="هل تحتاج هذه المهنة إلى شهادة؟"
          />

          {requiresCertificate && (
            <Box sx={{ mt: 2 }}>
              <input
                accept="image/*"
                style={{ display: 'none' }}
                id="certificate-upload"
                type="file"
                onChange={handleFileUpload}
              />
              <label htmlFor="certificate-upload">
                <Button
                  variant="outlined"
                  component="span"
                  startIcon={<UploadIcon />}
                  sx={{ mr: 2 }}
                >
                  رفع الشهادة
                </Button>
              </label>
              
              {certificateName && (
                <Box display="flex" alignItems="center" mt={1}>
                  <Typography variant="body2" sx={{ mr: 1 }}>
                    {certificateName}
                  </Typography>
                  <IconButton size="small" onClick={handleRemoveFile}>
                    <CloseIcon />
                  </IconButton>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>إلغاء</Button>
          <Button 
            variant="contained" 
            onClick={handleCreateJobRequest}
            disabled={!newJobName}
          >
            إرسال الطلب
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default JobRequestPage;