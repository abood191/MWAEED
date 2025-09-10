import { useCalendarApp, ScheduleXCalendar } from "@schedule-x/react";
import {
  createViewDay,
  createViewMonthAgenda,
  createViewMonthGrid,
  createViewWeek,
} from "@schedule-x/calendar";
import { createEventsServicePlugin } from "@schedule-x/events-service";
import "@schedule-x/theme-default/dist/index.css";
import { useEffect, useState, useCallback } from "react";
import axios from "axios";

function CalendarApp() {
  const [eventsService] = useState(() => createEventsServicePlugin());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [jobId, setJobId] = useState(localStorage.getItem("currentJobId"));

   useEffect(() => {
  const handleStorageChange = () => {
    setJobId(localStorage.getItem("currentJobId"));
  };

  window.addEventListener("storage", handleStorageChange);
  return () => {
    window.removeEventListener("storage", handleStorageChange);
  };
}, []);

  const userData = JSON.parse(localStorage.getItem("userData"));
  const userId = userData?.id;

  const today = new Date();
  const todayString = today.toISOString().split("T")[0];


  const calendar = useCalendarApp({
    views: [
      createViewDay(),
      createViewWeek(),
      createViewMonthGrid(),
      createViewMonthAgenda(),
    ],
    events: [],
    plugins: [eventsService],
    selectedDate: todayString,
  });

  // المرحلة 1: جلب الحجوزات
  const fetchAppointments = useCallback(async (jobId, userId) => {
  try {
    const res = await axios.post(
      "http://localhost:3000/api/appointments/by-provider-job",
      { jobId: Number(jobId), userId }
    );

    if (!res.data || !Array.isArray(res.data)) {
      throw new Error("بيانات غير صحيحة من الخادم");
    }

    console.log("المرحلة 1 - الحجوزات:", res.data);
    return res.data;
  } catch (err) {
    console.error("خطأ في جلب المواعيد:", err);
    throw err;
  }
}, []);

  // المرحلة 2: جلب أسماء الخدمات
  const fetchServiceNames = useCallback(async (appointments) => {
    try {
      // نجمع كل الـ serviceIds الفريدة
      const uniqueServiceIds = [
        ...new Set(appointments.map((app) => app.serviceId)),
      ];

      // نجهز وعود لجلب كل الخدمات
      const servicePromises = uniqueServiceIds.map(async (serviceId) => {
        try {
          const response = await axios.get(
            `http://localhost:3000/api/services/${serviceId}`
          );
          return { id: serviceId, name: response.data.name };
        } catch (error) {
          console.error(`خطأ في جلب الخدمة ${serviceId}:`, error);
          return { id: serviceId, name: `خدمة #${serviceId}` };
        }
      });

      // ننتظر كل الوعود
      const services = await Promise.all(servicePromises);

      // نحول المصفوفة إلى كائن for easier access
      const servicesMap = {};
      services.forEach((service) => {
        servicesMap[service.id] = service.name;
      });

      console.log("المرحلة 2 - أسماء الخدمات:", servicesMap);
      // نخزن أسماء الخدمات
      return servicesMap;
    } catch (err) {
      console.error("خطأ في جلب أسماء الخدمات:", err);
      throw err;
    }
  }, []);


// ✨ دالة لإصلاح الوقت القادم من السيرفر
const fixTime = (time) => {
  if (!time || typeof time !== "string") return "00:00";

  const [hh, mm] = time.split(":").map(Number);

  // لو الوقت مش رقم
  if (isNaN(hh) || isNaN(mm)) {
    console.warn("⏰ وقت غير صالح (مش رقم):", time, " → 00:00");
    return "00:00";
  }

  // لو الساعات أو الدقائق خارج الحدود
  if (hh > 23 || hh < 0 || mm > 59 || mm < 0) {
    console.warn("⏰ وقت غير صالح:", time, " → تم إصلاحه لأقرب وقت صحيح");
    // مثال: 14:60 → 15:00
    const totalMinutes = hh * 60 + mm;
    const fixedHours = Math.floor(totalMinutes / 60) % 24;
    const fixedMinutes = totalMinutes % 60;
    return `${String(fixedHours).padStart(2, "0")}:${String(fixedMinutes).padStart(2, "0")}`;
  }

  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
};

// ✨ تعديل createAndDisplayEvents
const createAndDisplayEvents = useCallback(
  (appointments, services) => {
    const statusMap = {
      CONFIRMED: "مؤكد",
      PENDING: "قيد الانتظار",
      COMPLETED: "مكتمل",
      CANCELLED: "ملغى",
    };

    const events = appointments.map((appointment) => {
      const datePart = appointment.appointmentDate.split("T")[0];
      const start = `${datePart} ${fixTime(appointment.startTime)}`;
      const end = `${datePart} ${fixTime(appointment.endTime)}`;

      const serviceName =
        services[appointment.serviceId] || `خدمة #${appointment.serviceId}`;

      const title = `حجز ${serviceName} - ${
        statusMap[appointment.status] || "غير معروف"
      }`;

      const descriptionParts = [
        `العميل: #${appointment.clientId}`,
        `مقدم الخدمة: #${appointment.providerId}`,
      ];

      if (appointment.notes) {
        descriptionParts.push(`ملاحظات: ${appointment.notes}`);
      }

      return {
        id: String(appointment.id),
        title,
        start,
        end,
        description: descriptionParts.join(" • "),
        ...(appointment.status === "CONFIRMED" && { backgroundColor: "green" }),
        ...(appointment.status === "PENDING" && { backgroundColor: "orange" }),
        ...(appointment.status === "COMPLETED" && { backgroundColor: "blue" }),
        ...(appointment.status === "CANCELLED" && { backgroundColor: "red" }),
      };
    });

    console.log("✅ Final events to render:", JSON.stringify(events, null, 2));
    eventsService.set(events);
  },  
  [eventsService]
);




useEffect(() => {
  

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const appointments = await fetchAppointments(jobId, userId);
      const services = await fetchServiceNames(appointments);
      createAndDisplayEvents(appointments, services);
      if (appointments.length > 0) {const sorted = [...appointments].sort(
    (a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate)
  );const firstAppointment = sorted[0];
  const datePart = firstAppointment.appointmentDate.split("T")[0];calendar.changeSelectedDate(datePart);
}
    } catch (err) {
      console.error("خطأ في تحميل البيانات:", err);
    } finally {
      setIsLoading(false);
    }
  };

  loadData();
}, [jobId, userId, fetchAppointments, fetchServiceNames, createAndDisplayEvents]);
  

  if (isLoading) {
    return <div style={{ padding: "20px" }}>جاري تحميل البيانات...</div>;
  }

  return (
    <div style={{ height: "800px", padding: "20px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <h2>تقويم المواعيد</h2>
       
      </div>

      {error && (
        <div
          style={{
            padding: "10px",
            marginBottom: "20px",
            backgroundColor: "#fff3cd",
            border: "1px solid #ffeaa7",
            borderRadius: "4px",
            color: "#856404",
          }}
        >
          {error}
        </div>
      )}

      <ScheduleXCalendar calendarApp={calendar} />
    </div>
  );
}

export default CalendarApp;
