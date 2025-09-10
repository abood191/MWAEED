// src/components/JobSwitcher.jsx
import { useJobContext } from "../jobcontext/jobContext";
import { Box, Select, MenuItem, Typography } from "@mui/material";

const JobSwitcher = () => {
  const { jobs, currentJobId, setCurrentJobId } = useJobContext();

  if (!jobs || jobs.length === 0) return null; // ما عنده وظائف

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
      <Typography variant="body1">اختر المهنة:</Typography>
      <Select
        size="small"
        value={currentJobId || ""}
        onChange={(e) => setCurrentJobId(e.target.value)}
      >
        {jobs.map((job) => (
          <MenuItem key={job.id} value={job.id}>
            {job.name} {/* لازم الـ API يرجع اسم المهنة */}
          </MenuItem>
        ))}
      </Select>
    </Box>
  );
};

export default JobSwitcher;
