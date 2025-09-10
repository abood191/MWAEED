import {
  Box,
  Typography,
  TextField,
  Button,
  Divider,
  CssBaseline,
  InputAdornment,
} from "@mui/material";

import WorkHistoryOutlinedIcon from "@mui/icons-material/WorkHistoryOutlined";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import LocalPhoneOutlinedIcon from "@mui/icons-material/LocalPhoneOutlined";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import CreateJob from "./createjob";
import { useTranslation } from "react-i18next";

function EditJob() {
  const handleNext = () => {
    if (password && email) {
      navigate("/CreateJob");
    } else {
      alert("Please whrite your email and password first ");
    }
  };
  const { t, i18n } = useTranslation();
  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    localStorage.setItem("language", lng);
  };
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    document.body.dir = i18n.language === "ar" ? "rtl" : "ltr";
  }, [i18n.language]);
  return (
    <>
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
            width: "100%",
            maxWidth: 400,
            padding: 3,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          <Typography>
            <WorkHistoryOutlinedIcon
              sx={{ fontSize: "100px", color: "#1C2A3A" }}
            />
          </Typography>

          <Typography variant="h4">
            <span style={{ color: "#6B7280", marginRight: "4px" }}>moa</span>
            <span style={{ color: "#000000" }}>eid</span>
          </Typography>

          <Typography
            variant="h5"
            color="text.secondary"
            gutterBottom
            sx={{ mb: 4 }}
          >
            <Typography variant="h5" color="black" fontWeight="bold">
              {t("chooseJob.editjobrequest")}{" "}
            </Typography>
            {t("chooseJob.writee&p")}
          </Typography>

          <TextField
            fullWidth
            margin="normal"
            placeholder={t("chooseJob.email")}
            type="email"
            onChange={(e) => setEmail(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <EmailOutlinedIcon sx={{ color: "text.secondary" }} />
                </InputAdornment>
              ),
              sx: { backgroundColor: "background.paper" },
            }}
          />
          <TextField
            fullWidth
            margin="normal"
            placeholder={t("chooseJob.password")}
            type="password"
            onChange={(e) => setPassword(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockOutlinedIcon sx={{ color: "text.secondary" }} />
                </InputAdornment>
              ),
              sx: { backgroundColor: "background.paper" },
            }}
          />

          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleNext}
            sx={{
              mt: 3,
              mb: 2,
              backgroundColor: "#1C2A3A",
              height: "60px",
              borderRadius: "100px",
              "&:hover": {
                backgroundColor: "#15202B",
              },
            }}
          >
            {t("chooseJob.buttons.next")}
          </Button>
        </Box>
      </Box>
    </>
  );
}
export default EditJob;
