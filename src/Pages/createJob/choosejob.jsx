import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  Divider,
  CssBaseline,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  TextField,
} from "@mui/material";
import WorkHistoryOutlinedIcon from "@mui/icons-material/WorkHistoryOutlined";
import { Google, Facebook } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import workHistoryImage from "../../assets/image.png";
import { useTranslation } from "react-i18next";

function Choosjob() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [selectedJob, setSelectedJob] = useState("");
  const [selectedjob2, setSelectedJob2] = useState("");
  const [allJobs, setAllJobs] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    localStorage.setItem("language", lng);
  };

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await axios.get("http://localhost:3000/api/jobs", {
          params: {
            skip: 0,
            limit: 100,
            locale: i18n.language,
            search: searchQuery || undefined,
          },
        });
        console.log(response, "response a");

        const filteredJobs = (response.data.data || []).filter((job) =>
          job.localizations.some((loc) => loc.locale === i18n.language)
        );

        setAllJobs(filteredJobs);
      } catch (err) {
        console.error("❌ Error fetching jobs:", err);
      }
    };

    fetchJobs();
  }, [searchQuery, i18n.language]);

  const jobsWithCert = allJobs.filter((job) => job.requiresCertificate);
  const jobsWithoutCert = allJobs.filter((job) => !job.requiresCertificate);
  console.log(jobsWithCert, "asdaaasdaasdadadadasdsdas");
  console.log(jobsWithoutCert, "asdaasdas");
  const handleNext = () => {
    const selectedId = selectedJob || selectedjob2;
    const selectedJobObj = allJobs.find((job) => job.id === selectedId);

    if (selectedJobObj) {
      const jobToSave = {
        jobName: selectedJobObj.localizations[0]?.name || "Unnamed",
        locale: selectedJobObj.locale,
        requiresCertificate: selectedJobObj.requiresCertificate,
      };

      localStorage.setItem("pending_job_requestt", JSON.stringify(jobToSave));
      localStorage.setItem("selectedJob", selectedId);
      navigate("/signup");
    } else {
      alert("Please select a job first.");
    }
  };
 
  const handleCreateJob = () => navigate("/CreateJob");
  const handleLogin = () => navigate("/LogIn");
  const handleEditJob = () => navigate("/EditoldJob");
  useEffect(() => {
    document.body.dir = i18n.language === "ar" ? "rtl" : "ltr";
  }, [i18n.language]);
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
            maxWidth: 500,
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

          <Typography
            variant="h5"
            fontWeight="bold"
            color="black"
            sx={{ mt: 2 }}
          >
            {t("chooseJob.title")}
          </Typography>

          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            {t("chooseJob.description")}
          </Typography>

          {/* 🔍 البحث */}
          <TextField
            fullWidth
            variant="outlined"
            placeholder={t("chooseJob.searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ mb: 3 }}
          />

          {/* اختيار المهنة */}
          <Box sx={{ display: "flex", gap: 2, width: "100%", mb: 3 }}>
            <FormControl fullWidth>
              <InputLabel>{t("chooseJob.withoutCert")}</InputLabel>
              <Select
                value={selectedJob}
                label={"Jobs without certificate"}
                onChange={(e) => {
                  setSelectedJob(e.target.value);
                  setSelectedJob2("");
                }}
              >
                {jobsWithoutCert.map((job) => (
                  <MenuItem key={job.id} value={job.id}>
                    {job.localizations.find(
                      (loc) => loc.locale === i18n.language
                    )?.name || "No name"}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>{t("chooseJob.withCert")}</InputLabel>
              <Select
                value={selectedjob2}
                label="Jobs with certificate"
                onChange={(e) => {
                  setSelectedJob2(e.target.value);
                  setSelectedJob("");
                }}
              >
                {jobsWithCert.map((job) => (
                  <MenuItem key={job.id} value={job.id}>
                    {job.localizations[0]?.name || "No name"}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* أزرار */}
          <Box sx={{ display: "flex", gap: 2, width: "100%", mb: 2 }}>
            <Button
              fullWidth
              variant="contained"
              onClick={handleNext}
              sx={{ backgroundColor: "#1C2A3A" }}
            >
              {t("chooseJob.buttons.next")}
            </Button>
            <Button
              fullWidth
              variant="contained"
              onClick={handleCreateJob}
              sx={{ backgroundColor: "#1C2A3A" }}
            >
              {t("chooseJob.buttons.create")}
            </Button>
            <Button
              fullWidth
              variant="contained"
              onClick={handleEditJob}
              sx={{ backgroundColor: "#1C2A3A" }}
            >
              {t("chooseJob.buttons.edit")}
            </Button>
          </Box>

          <Divider sx={{ width: "100%", my: 2 }}>
            {t("chooseJob.orDivider")}
          </Divider>

          <Box sx={{ width: "100%", display: "flex", gap: 2 }}>
            <Button fullWidth variant="outlined" startIcon={<Google />}>
              Google
            </Button>
            <Button fullWidth variant="outlined" startIcon={<Facebook />}>
              Facebook
            </Button>
          </Box>

          <Typography variant="body2" sx={{ mt: 3 }}>
            {t("chooseJob.accountQuestion")}{" "}
            <Button variant="text" size="small" onClick={handleLogin}>
              {t("chooseJob.lognIn")}
            </Button>
          </Typography>
        </Box>
      </Box>
    </div>
  );
}

export default Choosjob;
