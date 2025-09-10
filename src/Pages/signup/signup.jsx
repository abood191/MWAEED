import React, { useState } from "react";//هي create admin s
import {
  Box,
  Typography,
  TextField,
  Button,
  CssBaseline,
  InputAdornment,
  Snackbar,
  Alert,
} from "@mui/material";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import LocalPhoneOutlinedIcon from "@mui/icons-material/LocalPhoneOutlined";
import axios from "axios";
import Header from "../homePaje/Header";

function AdminSignup() {
  const [formValues, setFormValues] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });

  const [errors, setErrors] = useState({});
  const [openSnackbar, setOpenSnackbar] = useState(false);

  const handleChange = (field) => (event) => {
    setFormValues({ ...formValues, [field]: event.target.value });
    setErrors({ ...errors, [field]: "" });
  };

  const handleSubmit = async () => {
    const newErrors = {};

    if (!formValues.name.trim()) newErrors.name = "الاسم مطلوب";
    if (!formValues.email.trim()) newErrors.email = "البريد الإلكتروني مطلوب";
    if (!formValues.password.trim()) newErrors.password = "كلمة المرور مطلوبة";
    if (!formValues.phone.trim()) newErrors.phone = "رقم الهاتف مطلوب";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const formData = new FormData();
    formData.append("name", formValues.name);
    formData.append("email", formValues.email);
    formData.append("password", formValues.password);
    formData.append("phoneNumber", formValues.phone);
    formData.append("roleId", 4); // Role ID for admin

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

      console.log("✅ Admin created:", response.data);
      setOpenSnackbar(true);
    } catch (error) {
      console.error("❌ Error:", error.response?.data || error.message);
      alert("حدث خطأ أثناء إنشاء الحساب. الرجاء التحقق من البيانات.");
    }
  };

  return (
    <>
      <Box sx={{ height: 0, mx: "auto" }}>
        <Header title="Create new admin" />
      </Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          width: "100vw",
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
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Create Admin Account
          </Typography>

          <TextField
            fullWidth
            label="Name"
            value={formValues.name}
            onChange={handleChange("name")}
            error={!!errors.name}
            helperText={errors.name}
            margin="normal"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PersonRoundedIcon sx={{ color: "text.secondary" }} />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            fullWidth
            type="email"
            label="Email"
            value={formValues.email}
            onChange={handleChange("email")}
            error={!!errors.email}
            helperText={errors.email}
            margin="normal"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <EmailOutlinedIcon sx={{ color: "text.secondary" }} />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            fullWidth
            type="password"
            label="Password"
            value={formValues.password}
            onChange={handleChange("password")}
            error={!!errors.password}
            helperText={errors.password}
            margin="normal"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockOutlinedIcon sx={{ color: "text.secondary" }} />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            fullWidth
            type="tel"
            label="Phone Number"
            value={formValues.phone}
            onChange={handleChange("phone")}
            error={!!errors.phone}
            helperText={errors.phone}
            margin="normal"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LocalPhoneOutlinedIcon sx={{ color: "text.secondary" }} />
                </InputAdornment>
              ),
            }}
          />

          <Button
            fullWidth
            variant="contained"
            sx={{ mt: 3, backgroundColor: "#1C2A3A", borderRadius: "100px" }}
            onClick={handleSubmit}
          >
            CREATE ADMIN ACCOUNT
          </Button>

          <Snackbar
            open={openSnackbar}
            autoHideDuration={3000}
            onClose={() => setOpenSnackbar(false)}
            anchorOrigin={{ vertical: "top", horizontal: "right" }}
          >
            <Alert severity="success" sx={{ width: "100%" }}>
              Admin account created successfully!
            </Alert>
          </Snackbar>
        </Box>
      </Box>
    </>
  );
}

export default AdminSignup;
