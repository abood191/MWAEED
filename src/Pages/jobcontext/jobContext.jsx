// src/contexts/JobContext.jsx
import { createContext, useContext, useState, useEffect } from "react";

const JobContext = createContext();

export const JobProvider = ({ children, initialJobs = [] }) => {
  const [jobs, setJobs] = useState(initialJobs); // الوظائف اللي بترجع من API تسجيل الدخول
  const [currentJobId, setCurrentJobId] = useState(null);

  // بشكل افتراضي أول وظيفة
  useEffect(() => {
    if (jobs.length > 0 && !currentJobId) {
      setCurrentJobId(jobs[0].id);
    }
  }, [jobs]);

  return (
    <JobContext.Provider value={{ jobs, setJobs, currentJobId, setCurrentJobId }}>
      {children}
    </JobContext.Provider>
  );
};

export const useJobContext = () => useContext(JobContext);
