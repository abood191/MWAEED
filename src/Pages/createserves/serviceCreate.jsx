import { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  CircularProgress,
  Alert,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const ServiceCreate = () => {
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    depositAmount: 0,
    durationInMin: "",
  });

  const [withDeposit, setWithDeposit] = useState(false); // ✅ خيار العربون

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  // 🔹 تحديث الحقول
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 🔹 إرسال الخدمة
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(null);
    setError(null);

    try {
      const userData = JSON.parse(localStorage.getItem("userData"));
      const userId = userData?.id;
      const jobId = localStorage.getItem("currentJobId");

      if (!userId || !jobId) {
        setError("❌ لم يتم العثور على userId أو jobId في localStorage");
        setLoading(false);
        return;
      }

      const payload = {
        ...form,
        price: Number(form.price),
        depositAmount: withDeposit ? Number(form.depositAmount) : 0, // ✅ صفر إذا ما في عربون
        durationInMin: Number(form.durationInMin),
        userId,
        jobId: Number(jobId),
      };

      await axios.post("http://localhost:3000/api/services", payload);

      setSuccess("✅ تم إنشاء الخدمة بنجاح");
      setTimeout(() => navigate("/Homepage/Service"), 1000);
    } catch (err) {
      console.error(err);
      setError("❌ حدث خطأ أثناء إنشاء الخدمة");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minWidth: 600,
        mx: 15,
        mt: 5,
        p: 4,
        border: "1px solid #ddd",
        borderRadius: 2,
        boxShadow: 2,
      }}
    >
      <Typography variant="h5" mb={2}>
        إنشاء خدمة جديدة
      </Typography>

      {success && <Alert severity="success">{success}</Alert>}
      {error && <Alert severity="error">{error}</Alert>}

      <form onSubmit={handleSubmit}>
        <TextField
          label="اسم الخدمة"
          name="name"
          value={form.name}
          onChange={handleChange}
          fullWidth
          required
          sx={{ mb: 2 }}
        />

        <TextField
          label="الوصف"
          name="description"
          value={form.description}
          onChange={handleChange}
          fullWidth
          multiline
          rows={3}
          required
          sx={{ mb: 2 }}
        />

        <TextField
          label="السعر"
          name="price"
          type="number"
          value={form.price}
          onChange={handleChange}
          fullWidth
          required
          sx={{ mb: 2 }}
        />

        {/* ✅ Checkbox للعربون */}
        <FormControlLabel
          control={
            <Checkbox
              checked={withDeposit}
              onChange={(e) => {
                setWithDeposit(e.target.checked);
                if (!e.target.checked) {
                  setForm((prev) => ({ ...prev, depositAmount: 0 }));
                }
              }}
            />
          }
          label="هل تريد إضافة عربون؟"
          sx={{ mb: 2 }}
        />

        {/* ✅ حقل العربون يبين فقط إذا مع عربون */}
        {withDeposit && (
          <TextField
            label="مبلغ العربون"
            name="depositAmount"
            type="number"
            value={form.depositAmount}
            onChange={handleChange}
            fullWidth
            required
            sx={{ mb: 2 }}
          />
        )}

        <TextField
          label="المدة (بالدقائق)"
          name="durationInMin"
          type="number"
          value={form.durationInMin}
          onChange={handleChange}
          fullWidth
          required
          sx={{ mb: 4 }}
        />

        <Button
          type="submit"
          variant="contained"
          color="primary"
          fullWidth
          disabled={loading}
        >
          {loading ? <CircularProgress size={24} /> : "إنشاء الخدمة"}
        </Button>
      </form>
    </Box>
  );
};

export default ServiceCreate;
