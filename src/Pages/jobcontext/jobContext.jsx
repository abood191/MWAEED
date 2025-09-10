import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const JobContext = createContext();

export const JobProvider = ({ children }) => {
  const [jobs, setJobs] = useState([]);
  const [currentJobId, setCurrentJobId] = useState(localStorage.getItem("currentJobId") || null);

  const accessToken = localStorage.getItem("accessToken");

  // Fetch jobs from API
  const fetchJobs = async () => {
    try {
      if (!accessToken) return;
      const res = await axios.post("http://localhost:3000/api/jobs",
        {}, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (Array.isArray(res.data)) {
        setJobs(res.data);
      }
    } catch (err) {
      console.error("خطأ في جلب الوظائف:", err);
    }
  };

  // Fetch on load
  useEffect(() => {
    fetchJobs();
  }, [accessToken]);

  // Save to localStorage when jobs change
  useEffect(() => {
    localStorage.setItem("jobs", JSON.stringify(jobs));
   
    if (jobs.length > 0 && !currentJobId) {
      setCurrentJobId(jobs[0].id);
    }
  }, [jobs]);

  
  useEffect(() => {
    if (currentJobId) {
      localStorage.setItem("currentJobId", currentJobId);
    }
  }, [currentJobId]);

  return (
    <JobContext.Provider
      value={{ jobs, setJobs, currentJobId, setCurrentJobId, fetchJobs }}
    >
      {children}
    </JobContext.Provider>
  );
};

export const useJobContext = () => useContext(JobContext);
