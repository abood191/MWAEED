import { createContext, useContext, useState, useEffect } from "react";

const RequestContext = createContext();

export const RequestProvider = ({ children }) => {
  const [selectedRequest, setSelectedRequest] = useState(null);

  // 🛠 احفظ بالـ localStorage كمان مشان يضل بعد refresh
  useEffect(() => {
    if (selectedRequest) {
      localStorage.setItem("selectedRequest", JSON.stringify(selectedRequest));
    }
  }, [selectedRequest]);

  useEffect(() => {
    const saved = localStorage.getItem("selectedRequest");
    if (saved) setSelectedRequest(JSON.parse(saved));
  }, []);

  return (
    <RequestContext.Provider value={{ selectedRequest, setSelectedRequest }}>
      {children}
    </RequestContext.Provider>
  );
};

export const useRequest = () => useContext(RequestContext);
