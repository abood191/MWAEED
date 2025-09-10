import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  CssBaseline,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Snackbar,
  Alert
} from "@mui/material";
import WorkHistoryOutlinedIcon from "@mui/icons-material/WorkHistoryOutlined";
import { useNavigate } from "react-router-dom";
import Signup from './../signup/signup';
import { useTranslation } from "react-i18next";

function Editoldjob() {
  const { t, i18n } = useTranslation();
    const changeLanguage = (lng) => {
      i18n.changeLanguage(lng);
      localStorage.setItem("language", lng);
    };

  useEffect(() => {
    document.body.dir = i18n.language === "ar" ? "rtl" : "ltr";
  }, [i18n.language]);

  const navigate = useNavigate();
  const [jobName, setJobName] = useState("");
  const [requiresCertificate, setRequiresCertificate] = useState("");
  const [openSnackbar, setOpenSnackbar] = useState(false);

  const handleSubmit = () => {
    if (!jobName || requiresCertificate === "") {
      alert("يرجى تعبئة جميع الحقول");
      return;
    }

  
    setOpenSnackbar(true);


    setTimeout(() => {
      navigate("/HomePage");
    }, 1500);
  };

  return (
    <div >

       <Box sx={{ position: "absolute", top: 16, right: 16 }}>
        <Button
          variant="outlined"
          onClick={() => changeLanguage(i18n.language === "ar" ? "en" : "ar")}
        >
          {i18n.language === "ar" ? "English" : "العربية"}
        </Button>
      </Box>
       <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          width: "100vw",
          backgroundColor: "white",
        }}
      >
      <CssBaseline />
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          backgroundColor: "white",
        }}
      >
        <Box
          sx={{
            width: "100%",
            maxWidth: 400,
            padding: 4,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 2,
          }}
        >
          <Typography>
            <WorkHistoryOutlinedIcon sx={{ fontSize: 70, color: "#1C2A3A" }} />
          </Typography>

          <Typography variant="h5" fontWeight="bold">
            تعديل طلب انشاء المهنة 
          </Typography>

          {/* اسم المهنة */}
          <TextField
            fullWidth
            label="اسم المهنة"
            value={jobName}
            onChange={(e) => setJobName(e.target.value)}
          />

          {/* هل تحتاج شهادة */}
          <FormControl fullWidth>
            <InputLabel>هل تحتاج إلى شهادة؟</InputLabel>
            <Select
              value={requiresCertificate}
              label="هل تحتاج إلى شهادة؟"
              onChange={(e) => setRequiresCertificate(e.target.value)}
            >
              <MenuItem value="yes">نعم</MenuItem>
              <MenuItem value="no">لا</MenuItem>
            </Select>
          </FormControl>

          {/* زر الإرسال */}
          <Button
            fullWidth
            variant="contained"
            onClick={handleSubmit}
            sx={{
              mt: 2,
              backgroundColor: "#1C2A3A",
              borderRadius: "100px",
              height: "50px",
              "&:hover": { backgroundColor: "#15202B" },
            }}
          >
            إرسال الطلب
          </Button>
        </Box>
      </Box>

      {/* إشعار */}
      <Snackbar
        open={openSnackbar}
        autoHideDuration={2000}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        onClose={() => setOpenSnackbar(false)}
      >
        <Alert severity="info" sx={{ width: "100%" }}>
          تم استلام طلبك! سيتم مراجعته قريبًا.
        </Alert>
      </Snackbar>
      </Box>
    </div>
  );
}

export default Editoldjob;
