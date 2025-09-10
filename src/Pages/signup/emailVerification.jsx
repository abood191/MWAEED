import React, { useState, useRef } from "react";
import {
  Box,
  Typography,
  Button,
  Paper,
  Alert,
  CircularProgress,
  Stack,
  Input,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const EmailVerification = () => {
  const navigate = useNavigate();
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const inputs = useRef([]);
  const email = localStorage.getItem("user_email_verification");

  const handleChange = (e, index) => {
    const value = e.target.value.replace(/\D/g, "");
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);


    if (value && index < 5) {
      inputs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    const newCode = [...code];

    pasteData.split("").forEach((char, i) => {
      if (i < 6) newCode[i] = char;
    });

    setCode(newCode);
    if (pasteData.length === 6) {
      inputs.current[5].focus();
    }
  };

  const handleVerify = async () => {
    const fullCode = code.join("");
    if (fullCode.length !== 6) {
      setStatus("error");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(
        "http://localhost:3000/api/email-verification/verify-email",
        {
          email,
          code: fullCode,
        }
      );

      if (res.status === 201) {
        console.log(res.data.success, "asdasdsad");
        setStatus("success");
        setTimeout(() => navigate("/HomePage"), 1000);
      } else {
        setStatus("error");
      }
    } catch (err) {
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };
  const handleResend = async () => {
    setLoading(true);
    setStatus("");
    try {
      await axios.post(
        "http://localhost:3000/api/email-verification/send-code",
        { email }
      );
      alert("✅ تم إرسال الرمز من جديد إلى بريدك.");
    } catch (err) {
      alert("❌ حدث خطأ أثناء إرسال الرمز.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      height="100vh"
      width="100vw"
      display="flex"
      alignItems="center"
      justifyContent="center"
      sx={{
        background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
        color: "#fff",
        p: 2,
      }}
    >
      <Paper
        elevation={6}
        sx={{
          padding: 4,
          width: "100%",
          maxWidth: 400,
          background: "rgba(26, 32, 44, 0.8)",
          backdropFilter: "blur(10px)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          borderRadius: 2,
        }}
      >
        <Typography
          variant="h5"
          gutterBottom
          sx={{
            fontWeight: "bold",
            color: "#fff",
            textAlign: "center",
            mb: 4,
          }}
        >
          <Box component="span" sx={{ color: "#00adee" }}>
            verification
          </Box>{" "}
          code
        </Typography>

        <Typography variant="body1" color="#a0aec0" textAlign="center" mb={3}>
          أدخل رمز التحقق المكون من 6 خانات
          <br />
          المرسل اليك: <strong style={{ color: "#fff" }}>{email}</strong>
        </Typography>

        <Stack
          direction="row"
          spacing={2}
          justifyContent="center"
          onPaste={handlePaste}
          sx={{ mb: 3 }}
        >
          {code.map((digit, index) => (
            <Input
              key={index}
              inputRef={(el) => (inputs.current[index] = el)}
              value={digit}
              onChange={(e) => handleChange(e, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              inputProps={{
                maxLength: 1,
                style: {
                  textAlign: "center",
                  fontSize: "24px",
                  color: "#fff",
                },
              }}
              sx={{
                width: 50,
                height: 50,
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                borderRadius: 1,
                "&:focus": {
                  borderColor: "#00adee",
                  boxShadow: "0 0 0 2px rgba(0, 173, 238, 0.3)",
                },
              }}
              disableUnderline
            />
          ))}
        </Stack>

        {status === "success" && (
          <Alert
            severity="success"
            sx={{ mb: 2, background: "rgba(46, 125, 50, 0.2)" }}
          >
            تم التحقق بنجاح!
          </Alert>
        )}

        {status === "error" && (
          <Alert
            severity="error"
            sx={{ mb: 2, background: "rgba(211, 47, 47, 0.2)" }}
          >
            رمز التحقق غير صحيح
          </Alert>
        )}

        <Button
          variant="contained"
          fullWidth
          onClick={handleVerify}
          disabled={loading || code.join("").length !== 6}
          sx={{
            mt: 2,
            py: 1.5,
            background: "linear-gradient(to right, #00adee, #00a2ff)",
            "&:hover": {
              background: "linear-gradient(to right, #0095d6, #0088cc)",
            },
            fontWeight: "bold",
          }}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : "تحقق"}
        </Button>

        <Typography variant="body2" color="#a0aec0" textAlign="center" mt={3}>
          لم تستلم الرمز؟{" "}
          <Box
            component="span"
            sx={{ color: "#00adee", cursor: "pointer" }}
            onClick={handleResend}
          >
            إعادة إرسال
          </Box>
        </Typography>
      </Paper>
    </Box>
  );
};

export default EmailVerification;
