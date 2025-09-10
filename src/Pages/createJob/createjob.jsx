import { useEffect, useState } from "react";
import {
  Box,
  TextField,
  Checkbox,
  FormControlLabel,
  Button,
  Typography,
  CircularProgress,
  Alert,
  IconButton,
} from "@mui/material";
import { AddCircle, Delete } from "@mui/icons-material";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useRequest } from "../showrequest/RequestContext";

const JobCreate = () => {
  const { selectedRequest } = useRequest();
  const [requiresCertificate, setRequiresCertificate] = useState(false);
  const [localizations, setLocalizations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // ✅ لما يوصل selectedRequest من الكونتكست أو localStorage
  useEffect(() => {
    if (selectedRequest) {
      console.log("📦 Loaded selectedRequest: in create job", selectedRequest);
      setRequiresCertificate(selectedRequest.requiresCertificate ?? false);
      setLocalizations(
        selectedRequest.localizations?.length
          ? selectedRequest.localizations
          : [
              { locale: "ar", name: selectedRequest.jobName || "" },
              { locale: "en", name: selectedRequest.jobName || "" },
            ]
      );
    }
  }, [selectedRequest]);

  const handleLocalizationChange = (index, field, value) => {
    const updated = [...localizations];
    updated[index][field] = value;
    setLocalizations(updated);
  };

  const addLocalization = () => {
    setLocalizations([...localizations, { locale: "", name: "" }]);
  };

  const removeLocalization = (index) => {
    setLocalizations(localizations.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(null);
    setError(null);

    try {
      const payload = {
        requiresCertificate,
        localizations,
      };

      // 1- أنشئ الوظيفة
      await axios.post("http://localhost:3000/api/jobs/create", payload);

      // 2- بعد الإنشاء، حدّث حالة الطلب
      if (selectedRequest?.id) {
        console.log("Updating requestId:", selectedRequest.id);
        await axios.patch(
          `http://localhost:3000/api/user-request/${selectedRequest.id}/status`,
          { status: "APPROVED" }
        );
      } else {
        console.warn("⚠️ requestId غير موجود!");
      }

      setSuccess("✅ تم إنشاء الوظيفة وقبول الطلب بنجاح");

      // 3- رجّع المستخدم لواجهة الطلبات
      setTimeout(() => navigate("/Homepage/Request"), 1000);
    } catch (err) {
      setError("❌ حدث خطأ أثناء إنشاء الوظيفة أو تحديث الطلب");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minWidth: 600,
        minHeight: 600,
        mx: "auto",
        mt: 5,
        p: 4,
        border: "1px solid #ddd",
        borderRadius: 2,
        boxShadow: 2,
      }}
    >
      <Typography variant="h5" mb={2}>
        إنشاء وظيفة جديدة
      </Typography>

      {success && <Alert severity="success">{success}</Alert>}
      {error && <Alert severity="error">{error}</Alert>}

      <form onSubmit={handleSubmit}>
        <FormControlLabel
          control={
            <Checkbox
              checked={requiresCertificate}
              onChange={(e) => setRequiresCertificate(e.target.checked)}
            />
          }
          label="تحتاج شهادة؟"
        />

        <Typography variant="h6" mt={2} mb={1}>
          اللغات
        </Typography>

        {localizations.map((loc, index) => (
          <Box
            key={index}
            sx={{
              display: "flex",
              gap: 2,
              alignItems: "center",
              mb: 2,
            }}
          >
            <TextField
              label="اسم اللغة"
              value={loc.locale}
              onChange={(e) =>
                handleLocalizationChange(index, "locale", e.target.value)
              }
              fullWidth
              required
            />

            <TextField
              label="اسم الوظيفة"
              value={loc.name}
              onChange={(e) =>
                handleLocalizationChange(index, "name", e.target.value)
              }
              fullWidth
              required
            />

            {localizations.length > 1 && (
              <IconButton
                color="error"
                onClick={() => removeLocalization(index)}
              >
                <Delete />
              </IconButton>
            )}
          </Box>
        ))}

        <Button
          startIcon={<AddCircle />}
          onClick={addLocalization}
          variant="outlined"
          sx={{ mb: 2 }}
        >
          إضافة لغة أخرى
        </Button>

        <Box mt={2}>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : "إنشاء الوظيفة"}
          </Button>
        </Box>
      </form>
    </Box>
  );
};

export default JobCreate;
