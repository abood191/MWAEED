import { useEffect } from "react";
import { useJobContext } from "../jobcontext/JobContext";
import { Box, Select, MenuItem, Typography } from "@mui/material";

const JobSwitcher = () => {
  const { jobs, currentJobId, setCurrentJobId, fetchJobs } = useJobContext();

  // Fetch jobs whenever switcher mounts
  useEffect(() => {
    fetchJobs();
  }, []);

  if (!jobs || jobs.length === 0) {
    return <Typography variant="body2">لا يوجد وظائف بعد لعرضها</Typography>;
  }

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
      <Typography variant="body1">اختر المهنة:</Typography>
      <Select
        size="small"
        value={currentJobId || ""}
        onChange={(e) => setCurrentJobId(e.target.value)}
      >
        {jobs.map((job) => {
          const nameAr =
            job.localizations?.find((loc) => loc.locale === "ar")?.name ||
            "بدون اسم";
          return (
            <MenuItem key={job.id} value={job.id}>
              {nameAr}
            </MenuItem>
          );
        })}
      </Select>
    </Box>
  );
};

export default JobSwitcher;
