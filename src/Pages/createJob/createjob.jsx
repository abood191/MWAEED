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
  Alert,
} from "@mui/material";
import WorkHistoryOutlinedIcon from "@mui/icons-material/WorkHistoryOutlined";
import { useNavigate } from "react-router-dom";
import Signup from "./../signup/signup";
import { useTranslation } from "react-i18next";
import workHistoryImage from "../../assets/image.png";
function CreateJob() {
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

    localStorage.setItem(
      "pending_job_request",
      JSON.stringify({
        jobName,
        requiresCertificate: requiresCertificate,
        locale: i18n.language,
      })
    );

    navigate("/Signup");
  };

  return (
    <div>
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
              <img
                src={workHistoryImage}
                alt="Work History"
                style={{
                  width: "200px",
                  height: "200px",
                  objectFit: "contain",
                }}
              />
            </Typography>

            <Typography variant="h5" fontWeight="bold">
              {t("chooseJob.buttons.createnewjob")}
            </Typography>

            <TextField
              fullWidth
              label={t("chooseJob.buttons.name")}
              value={jobName}
              onChange={(e) => setJobName(e.target.value)}
            />

            {/* هل تحتاج شهادة */}
            <FormControl fullWidth>
              <InputLabel>{t("chooseJob.buttons.iswithce")}</InputLabel>
              <Select
                value={requiresCertificate}
                label="هل تحتاج إلى شهادة؟"
                onChange={(e) => setRequiresCertificate(e.target.value)}
              >
                <MenuItem value="yes">{t("chooseJob.buttons.yes")}</MenuItem>
                <MenuItem value="no">{t("chooseJob.buttons.no")}</MenuItem>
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
              {t("chooseJob.sendRequest")}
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

export default CreateJob;
