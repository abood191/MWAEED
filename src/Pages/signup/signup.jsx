import {
  Box,
  Typography,
  TextField,
  Button,
  Divider,
  CssBaseline,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from "@mui/material";

import WorkHistoryOutlinedIcon from "@mui/icons-material/WorkHistoryOutlined";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import LocalPhoneOutlinedIcon from "@mui/icons-material/LocalPhoneOutlined";
import { useTranslation } from "react-i18next";
import { Google, Facebook } from "@mui/icons-material";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import axios from "axios";

function Signup() {
  const { t, i18n } = useTranslation();
  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    localStorage.setItem("language", lng);
  };
  const cities = ["HAMA", "HOMS", "DAMASCUS", "LATAKIA", "ALEPPO"];
  const navigate = useNavigate();

   let jobId = localStorage.getItem("selectedJob");
   if(jobId==null){
     jobId = localStorage.getItem("currentJobId");
     console.log(jobId , "job from current ");
   }
console.log(jobId , "job from selected job ");
  const [formValues, setFormValues] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    city: "",
  });

  const [files, setFiles] = useState({
    idImage: null,
    certificate: null,
  });

  const [errors, setErrors] = useState({});

  const handleFileChange = (field) => (event) => {
    setFiles({ ...files, [field]: event.target.files[0] });
  };

  const handleChange = (field) => (event) => {
    setFormValues({ ...formValues, [field]: event.target.value });
    setErrors({ ...errors, [field]: "" });
  };
  const jobRequest = JSON.parse(localStorage.getItem("pending_job_request"));
  const jobRequestt = JSON.parse(localStorage.getItem("pending_job_requestt"));

  const handleSubmit = async () => {
    const newErrors = {};

    if (!formValues.name.trim()) newErrors.name = "الاسم مطلوب";
    if (!formValues.email.trim()) newErrors.email = "البريد الإلكتروني مطلوب";
    if (!formValues.password.trim()) newErrors.password = "كلمة المرور مطلوبة";
    if (!formValues.phone.trim()) newErrors.phone = "رقم الهاتف مطلوب";
    if (!formValues.city.trim()) newErrors.city = "  المدينة مطلوبة";
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const formData = new FormData();
    formData.append("name", formValues.name);
    formData.append("email", formValues.email);
    formData.append("password", formValues.password);
    formData.append("phoneNumber", formValues.phone);
    formData.append("city", formValues.city);

    formData.append("jobId", !jobRequest ? jobId : Number(null));
    formData.append("roleId", 3);

    if (files.idImage) formData.append("identityImage", files.idImage);
    if (
      files.certificate &&
      (jobRequest?.requiresCertificate || jobRequestt?.requiresCertificate)
    )
      formData.append("certificateImage", files.certificate);
    console.log(" Full heder", formData.get("jobId"));

    try {
      const response = await axios.post(
        "http://localhost:3000/api/user",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log(" Full heder", formData.get("jobId"));
      console.log(" Full heder", formData.getAll);
      console.log(" Full Response from /api/user:", response.data);
      console.log(" jobRequest from localStorage:", jobRequest);
      console.log(" jobRequestt from localStorage:", jobRequestt);

      const userId = response.data?.user?.id || response.data?.id;

      if (!userId) {
        console.error(" لم يتم العثور على userId في الاستجابة.");
        alert("حدث خطأ أثناء التسجيل. لم يتم التعرف على المستخدم.");
        return;
      }
      if (jobRequest) {
        await axios.post("http://localhost:3000/api/user-request", {
          type: "CREATE_JOB",
          userId: userId,
          jobName: jobRequest?.jobName,
          locale: jobRequest?.locale,
          requiresCertificate: jobRequest?.requiresCertificate,
        });

        console.log("🧪 jobRequest from localStorage:", jobRequest);
        console.log("✅ طلب الوظيفة تم إرساله بنجاح");
      }

      localStorage.setItem("user_email_verification", formValues.email);
      navigate("/verify-email");
    } catch (error) {
      console.error(
        " Registration Error:",
        error.response?.data || error.message
      );
      alert("حدث خطأ أثناء التسجيل. الرجاء التحقق من البيانات.");
    }
  };

  useEffect(() => {
    document.body.dir = i18n.language === "ar" ? "rtl" : "ltr";
  }, [i18n.language]);
  useEffect(() => {}, []);

  return (
    <div className="signup">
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
            maxWidth: 600,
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

          <Box sx={{ mb: 4 }}>
            <Typography variant="h5" color="black" fontWeight="bold">
              {t("chooseJob.createa")}
            </Typography>
          </Box>

          {/* الاسم + البريد */}
          <Box sx={{ display: "flex", gap: 2, width: "100%", mb: 2 }}>
            <TextField
              fullWidth
              placeholder="Your Name"
              value={formValues.name}
              onChange={handleChange("name")}
              error={!!errors.name}
              helperText={errors.name}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonRoundedIcon sx={{ color: "text.secondary" }} />
                  </InputAdornment>
                ),
                sx: { backgroundColor: "background.paper" },
              }}
            />

            <TextField
              fullWidth
              type="email"
              placeholder={t("chooseJob.email")}
              value={formValues.email}
              onChange={handleChange("email")}
              error={!!errors.email}
              helperText={errors.email}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailOutlinedIcon sx={{ color: "text.secondary" }} />
                  </InputAdornment>
                ),
                sx: { backgroundColor: "background.paper" },
              }}
            />
          </Box>

          {/* كلمة المرور + الهاتف */}
          <Box sx={{ display: "flex", gap: 2, width: "100%", mb: 2 }}>
            <TextField
              fullWidth
              type="password"
              placeholder={t("chooseJob.password")}
              value={formValues.password}
              onChange={handleChange("password")}
              error={!!errors.password}
              helperText={errors.password}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon sx={{ color: "text.secondary" }} />
                  </InputAdornment>
                ),
                sx: { backgroundColor: "background.paper" },
              }}
            />

            <TextField
              fullWidth
              type="number"
              placeholder={t("chooseJob.phone")}
              value={formValues.phone}
              onChange={handleChange("phone")}
              error={!!errors.phone}
              helperText={errors.phone}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LocalPhoneOutlinedIcon sx={{ color: "text.secondary" }} />
                  </InputAdornment>
                ),
                sx: { backgroundColor: "background.paper" },
              }}
            />
          </Box>

          {/* صورة الهوية + الشهادة */}
          <Box sx={{ display: "flex", gap: 2, width: "100%", mb: 2 }}>
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="body1"
                fontWeight="bold"
                sx={{ mb: 1, textAlign: "left" }}
              >
                {t("chooseJob.idphoto")}
              </Typography>
              <TextField
                type="file"
                fullWidth
                inputProps={{ accept: "image/*" }}
                onChange={handleFileChange("idImage")}
              />
            </Box>

            {(jobRequest?.requiresCertificate ||
              jobRequestt?.requiresCertificate) && (
              <Box sx={{ flex: 1 }}>
                <Typography
                  variant="body1"
                  fontWeight="bold"
                  sx={{ mb: 1, textAlign: "left" }}
                >
                  {t("chooseJob.certphoto")}
                </Typography>
                <TextField
                  type="file"
                  fullWidth
                  inputProps={{ accept: ".pdf,image/*" }}
                  onChange={handleFileChange("certificate")}
                />
              </Box>
            )}
          </Box>
          <FormControl fullWidth error={!!errors.city}>
            <InputLabel>city</InputLabel>
            <Select
              value={formValues.city}
              label={"city"}
              onChange={handleChange("city")}
              startAdornment={
                <InputAdornment position="start"></InputAdornment>
              }
              sx={{
                backgroundColor: "background.paper",
                textAlign: "right",
                "& .MuiSelect-icon": {
                  left: 7,
                  right: "auto",
                },
              }}
            >
              {cities.map((city) => (
                <MenuItem key={city} value={city}>
                  {city}
                </MenuItem>
              ))}
            </Select>
            {errors.city && (
              <Typography
                variant="caption"
                color="error"
                sx={{ display: "block", mt: 1 }}
              >
                {errors.city}
              </Typography>
            )}
          </FormControl>
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleSubmit}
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
            {t("chooseJob.createa")}
          </Button>

          <Divider sx={{ width: "100%", my: 2 }}>or</Divider>

          <Box sx={{ width: "100%", display: "flex", gap: 2 }}>
            <Button fullWidth variant="outlined" startIcon={<Google />}>
              GOOGLE
            </Button>
            <Button fullWidth variant="outlined" startIcon={<Facebook />}>
              FACEBOOK
            </Button>
          </Box>

          <Typography variant="body2" sx={{ mt: 3 }}>
            Do you have an account?{" "}
            <Button variant="text" size="small">
              {t("chooseJob.lognIn")}
            </Button>
          </Typography>
        </Box>
      </Box>
    </div>
  );
}

export default Signup;
