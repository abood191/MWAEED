import {
  Box,
  Typography,
  TextField,
  Button,
  CssBaseline,
  InputAdornment,
} from "@mui/material";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import workHistoryImage from "../../assets/image.png";
import { useJobContext } from "../jobcontext/jobContext"; // ✅ استدعاء الكونتكست

function Login() {
  const navigate = useNavigate();
  const { setJobs, setCurrentJobId } = useJobContext(); // ✅ رح نخزن الوظائف

  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");

  const handlelog = async () => {
    if (!email || !password) {
      alert("Please enter your email and password.");
      return;
    }

    try {
      const fcmToken = localStorage.getItem("user_fcm_token"); // ✅ جلب fcm token
      const response = await axios.post(
        "http://localhost:3000/api/auth/login",
        {
          email,
          password,
          fcmToken,
        }
      );

      const { accessToken, user, jobs } = response.data;
      console.log(response.data, "responselogin");

      // ✅ تخزين التوكن واليوزر والوظائف
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("userData", JSON.stringify(user));
      localStorage.setItem("jobs", JSON.stringify(jobs || []));

      console.log("typeof jobs:", typeof jobs, "asdsadsssstype");
      console.log("isArray?", Array.isArray(jobs), "asdsadsssstype");
      console.log("jobs value:", JSON.stringify(jobs, null, 2));

      
      // ✅ تحديث الكونتكست بالوظائف
      
      if (jobs && jobs.length > 0) {
        console.log(
          jobs,
          "adasdsd1111111111111",

          typeof jobs
        );
        console.log("🚀 jobs from API before context:", jobs);
        await new Promise((resolve) => {
          setJobs(jobs);
          setCurrentJobId(jobs[0].id);
          resolve();
        });
        navigate("/HomePage");
        console.log("📂 Jobs in localStorage:", JSON.parse(localStorage.getItem("jobs")));
      }

      console.log("Login success:", response.data);


      navigate("/HomePage");
    } catch (error) {
      console.error("Login failed:", error);
      alert("❌ Email or password is incorrect.");
    }
  };

  return (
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
        <img
          src={workHistoryImage}
          alt="Work History"
          style={{
            width: "200px",
            height: "200px",
            objectFit: "contain",
          }}
        />

        <Typography variant="h4">
          <span style={{ color: "#6B7280", marginRight: "4px" }}>moa</span>
          <span style={{ color: "#000000" }}>eid</span>
        </Typography>

        <Typography variant="h5" fontWeight="bold" sx={{ mt: 2 }}>
          Login
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Write your email and password
        </Typography>

        <TextField
          fullWidth
          margin="normal"
          placeholder="Your email"
          type="email"
          value={email}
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
          placeholder="Your password"
          type="password"
          value={password}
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
          onClick={handlelog}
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
          LOGIN
        </Button>
      </Box>
    </Box>
  );
}

export default Login;
