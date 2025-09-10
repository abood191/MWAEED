import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Switch,
  Button,
  IconButton,
  Alert,
  Snackbar,
  CircularProgress
} from "@mui/material";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import DeleteIcon from "@mui/icons-material/Delete";
import dayjs from "dayjs";
import axios from "axios";

const daysOfWeek = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

export default function WorkingHoursForm() {
  const [availability, setAvailability] = useState(
    daysOfWeek.map((day) => ({
      dayOfWeek: day,
      enabled: false,
      timeSlots: [],
    }))
  );
  const [isCreated, setIsCreated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [currentJobId, setCurrentJobId] = useState(localStorage.getItem("currentJobId"));

  // مراقبة تغييرات currentJobId
  useEffect(() => {
    const handleStorageChange = () => {
      const newJobId = localStorage.getItem("currentJobId");
      if (newJobId !== currentJobId) {
        setCurrentJobId(newJobId);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    const interval = setInterval(handleStorageChange, 1000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [currentJobId]);

  // جلب بيانات الجدول عند تغيير jobId أو عند التحميل
  useEffect(() => {
    if (currentJobId) {
      fetchAvailability();
    }
  }, [currentJobId]);

  const fetchAvailability = async () => {
    setLoading(true);
    try {
      const userData = JSON.parse(localStorage.getItem("userData") || "{}");
      const userId = userData.id;
      const accessToken = localStorage.getItem("accessToken");

      if (!accessToken) throw new Error("Access Token غير موجود");
      if (!userId) throw new Error("User ID غير موجود");
      if (!currentJobId) throw new Error("Job ID غير موجود");

      // إضافة timestamp لمنع التخزين المؤقت
      const timestamp = new Date().getTime();
      
      // استخدام الشكل الصحيح للـ API مع منع التخزين المؤقت
      const response = await axios.get(
        `http://localhost:3000/api/availability/id?userId=${userId}&jobId=${currentJobId}&t=${timestamp}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache',
          },
        }
      );

      console.log("البيانات المستلمة من الخادم:", response.data);

      // إذا وجدنا بيانات، نملأ الجدول
      if (response.data && Array.isArray(response.data) && response.data.length > 0) {
        const formattedAvailability = daysOfWeek.map(day => {
          const dayData = response.data.find(d => d.dayOfWeek === day);
          
          // تحقق من وجود timeSlots
          const hasTimeSlots = dayData && dayData.timeSlots && Array.isArray(dayData.timeSlots) && dayData.timeSlots.length > 0;
          
          return {
            dayOfWeek: day,
            enabled: !!hasTimeSlots, // تفعيل اليوم فقط إذا كان لديه timeSlots
           timeSlots: hasTimeSlots
  ? dayData.timeSlots.map(slot => ({
      startTime: dayjs(`2025-01-01T${slot.startTime}`), // أي تاريخ ثابت
      endTime: dayjs(`2025-01-01T${slot.endTime}`),
    }))
  : []

          };
        });

        setAvailability(formattedAvailability);
        setIsCreated(true);
        setSuccess("تم تحميل جدول الأوقات بنجاح");
      } else {
        // إذا لم توجد بيانات، نعرض جدولًا فارغًا
        resetAvailability();
        setIsCreated(false);
      }
    } catch (error) {
      console.error("Error fetching availability:", error);
      if (error.response?.status === 404 || error.response?.status === 304) {
        // خطأ 404 أو 304 يعني لا توجد بيانات محفوظة أو بيانات غير معدلة
        resetAvailability();
        setIsCreated(false);
        setSuccess(""); // مسح رسالة النجاح السابقة
      } else {
        setError(error.response?.data?.message || "فشل في تحميل جدول الأوقات");
      }
    } finally {
      setLoading(false);
    }
  };

  const resetAvailability = () => {
    setAvailability(daysOfWeek.map((day) => ({
      dayOfWeek: day,
      enabled: false,
      timeSlots: [],
    })));
  };

  const toggleDay = (index) => {
    const updated = [...availability];
    updated[index].enabled = !updated[index].enabled;
    if (!updated[index].enabled) updated[index].timeSlots = [];
    setAvailability(updated);
  };

  const addTimeSlot = (index) => {
    const updated = [...availability];
    updated[index].timeSlots.push({
      startTime: dayjs().set('hour', 9).set('minute', 0), // 09:00
      endTime: dayjs().set('hour', 17).set('minute', 0),  // 17:00
    });
    setAvailability(updated);
  };

  const updateTimeSlot = (dayIndex, slotIndex, field, value) => {
    const updated = [...availability];
    if (updated[dayIndex].timeSlots[slotIndex]) {
      updated[dayIndex].timeSlots[slotIndex][field] = value;
      setAvailability(updated);
    }
  };

  const removeTimeSlot = (dayIndex, slotIndex) => {
    const updated = [...availability];
    if (updated[dayIndex].timeSlots[slotIndex]) {
      updated[dayIndex].timeSlots.splice(slotIndex, 1);
      setAvailability(updated);
    }
  };

  const preparePayload = () => {
    const userData = JSON.parse(localStorage.getItem("userData") || "{}");
    const userId = userData.id;

    return {
      days: availability
        .filter((d) => d.enabled && d.timeSlots.length > 0)
        .map((d) => ({
          dayOfWeek: d.dayOfWeek,
          jobId: parseInt(currentJobId, 10),
          userId: parseInt(userId, 10),
          timeSlots: d.timeSlots.map((slot) => ({
            startTime: slot.startTime.format("HH:mm"),
            endTime: slot.endTime.format("HH:mm"),
          })),
        })),
    };
  };

  const createAvailability = async () => {
    try {
      setLoading(true);
      setError("");
      
      const accessToken = localStorage.getItem("accessToken");
      if (!accessToken) throw new Error("Access Token غير موجود");

      const payload = preparePayload();
      console.log("بيانات الإرسال (CREATE):", payload);

      const response = await axios.post(
        "http://localhost:3000/api/availability",
        payload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
            'Cache-Control': 'no-cache'
          },
        }
      );

      setSuccess("تم إنشاء أوقات العمل بنجاح ✅");
      setIsCreated(true);
      
      // إعادة تحميل البيانات بعد الإنشاء
      setTimeout(() => fetchAvailability(), 500);
    } catch (error) {
      console.error("Error creating availability:", error);
      setError(error.response?.data?.message || "فشل في إنشاء أوقات العمل");
    } finally {
      setLoading(false);
    }
  };

  const editAvailability = async () => {
    try {
      setLoading(true);
      setError("");
      
      const accessToken = localStorage.getItem("accessToken");
      if (!accessToken) throw new Error("Access Token غير موجود");

      const payload = preparePayload();
      console.log("بيانات الإرسال (UPDATE):", payload);

      const response = await axios.put(
        "http://localhost:3000/api/availability",
        payload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
            'Cache-Control': 'no-cache'
          },
        }
      );

      setSuccess("تم تعديل أوقات العمل بنجاح ✏️");
      
      // إعادة تحميل البيانات بعد التعديل
      setTimeout(() => fetchAvailability(), 500);
    } catch (error) {
      console.error("Error updating availability:", error);
      setError(error.response?.data?.message || "فشل في تعديل أوقات العمل");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setError("");
    setSuccess("");
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          إدارة أوقات العمل
        </Typography>

        {loading && (
          <Box sx={{ display: "flex", justifyContent: "center", my: 2 }}>
            <CircularProgress />
          </Box>
        )}

      

        {availability.map((day, dayIndex) => (
          <Box
            key={day.dayOfWeek}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              mb: 2,
              borderBottom: "1px solid #ddd",
              pb: 1,
            }}
          >
            <Switch
              checked={day.enabled}
              onChange={() => toggleDay(dayIndex)}
            />
            <Typography sx={{ width: 100 }}>
              {day.dayOfWeek === "SUNDAY" && "الأحد"}
              {day.dayOfWeek === "MONDAY" && "الاثنين"}
              {day.dayOfWeek === "TUESDAY" && "الثلاثاء"}
              {day.dayOfWeek === "WEDNESDAY" && "الأربعاء"}
              {day.dayOfWeek === "THURSDAY" && "الخميس"}
              {day.dayOfWeek === "FRIDAY" && "الجمعة"}
              {day.dayOfWeek === "SATURDAY" && "السبت"}
            </Typography>

            {day.enabled && (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {day.timeSlots.map((slot, slotIndex) => (
                  <Box
                    key={slotIndex}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    <TimePicker
                      ampm={false}
                      label="من"
                      value={slot.startTime}
                      onChange={(newValue) =>
                        updateTimeSlot(
                          dayIndex,
                          slotIndex,
                          "startTime",
                          newValue
                        )
                      }
                    />
                    <TimePicker
                      ampm={false}
                      label="إلى"
                      value={slot.endTime}
                      onChange={(newValue) =>
                        updateTimeSlot(dayIndex, slotIndex, "endTime", newValue)
                      }
                    />
                    <IconButton
                      color="error"
                      onClick={() => removeTimeSlot(dayIndex, slotIndex)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                ))}
                <Button
                  variant="outlined"
                  onClick={() => addTimeSlot(dayIndex)}
                >
                  + إضافة وقت عمل
                </Button>
              </Box>
            )}
          </Box>
        ))}

        <Box sx={{ mt: 3 }}>
          {!isCreated ? (
            <Button 
              variant="contained" 
              onClick={createAvailability}
              disabled={loading}
            >
              حفظ الأوقات
            </Button>
          ) : (
            <Button
              variant="contained"
              color="secondary"
              onClick={editAvailability}
              disabled={loading}
            >
              تعديل الأوقات
            </Button>
          )}
        </Box>

        <Snackbar
          open={!!error}
          autoHideDuration={6000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        >
          <Alert severity="error" onClose={handleCloseSnackbar}>
            {error}
          </Alert>
        </Snackbar>

        <Snackbar
          open={!!success}
          autoHideDuration={6000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        >
          <Alert severity="success" onClose={handleCloseSnackbar}>
            {success}
          </Alert>
        </Snackbar>
      </Box>
    </LocalizationProvider>
  );
}