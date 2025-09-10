import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Choosjob from "./Pages/createJob/choosejob";

import CreateJob from "./Pages/createJob/createjob";
import Signup from "./Pages/signup/signup";
import EditJob from "./Pages/createJob/editjob";
import Hompage from "./Pages/homePaje/homepage";
import Editoldjob from "./Pages/createJob/editoldjob";
import { NotificationProvider } from "./Pages/notification/notification";
import EmailVerification from "./Pages/signup/emailVerification";
import Invoices from "./Pages/homePaje/invoices";
import MiniDrawer from "./Pages/homePaje/homepage";
import Login from "./Pages/logIn/login";
import "./i18n/i18n";
import AvailabilityScheduler from "./Pages/homePaje/availability";
import WorkingHoursForm from "./Pages/homePaje/availability";
import CalendarApp from "./Pages/homePaje/celendar";
import ServiceCreate from "./Pages/createserves/serviceCreate";
import { JobProvider } from "./Pages/jobcontext/jobContext";

import JobRequestPage from "./Pages/RequestNewJob/requestnew";
import ProviderAppointments from "./Pages/showcancellendappoints/providerAppointments ";
import Services from "./Pages/Myserveses/myserveses"
import ProviderRatings from "./Pages/rating/providerRatings";
import ProviderRequests from "./Pages/updaterequest/request";

function App() {
  return (
    <JobProvider>
      <NotificationProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Choosjob />} />
            <Route path="/Signup" element={<Signup />} />
            <Route path="/CreateJob" element={<CreateJob />} />
            <Route path="/EditoldJob" element={<EditJob />} />
            <Route path="/EditJob" element={<Editoldjob />} />
            <Route path="/LogIn" element={<Login />} />
            <Route path="/verify-email" element={<EmailVerification />} />
            <Route path="/HomePage" element={<MiniDrawer />}>
              <Route path="invoices" element={<Invoices />} />{" "}
              <Route path="Calendar" element={<CalendarApp />} />
              <Route path="Service" element={<ServiceCreate />} />
              <Route path="Worktime" element={<WorkingHoursForm />} />
               <Route path="ProviderAppointments" element={<ProviderAppointments />} />
               <Route path="Serveses" element={<Services />} />
                <Route path="ProviderRate" element={<ProviderRatings />} />
                   <Route path="ProviderRequests" element={<ProviderRequests />} />
               <Route path="Request" element={<JobRequestPage />} />
               
              
            </Route>
          </Routes>
        </Router>
      </NotificationProvider>
    </JobProvider>
  );
}

export default App;
