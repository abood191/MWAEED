import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import CreateJob from "./Pages/createJob/createjob"; // تنشئه لاحقاً
import Signup from "./Pages/signup/signup";

import { NotificationProvider } from "./Pages/notification/notification";
import EmailVerification from "./Pages/signup/emailVerification";
import Invoices from "./Pages/homePaje/invoices";
import MiniDrawer from "./Pages/homePaje/homepage";
import Login from "./Pages/logIn/login";
import Users from "./Pages/homePaje/showuser/user";
import Request from "./Pages/showrequest/requests";
import { RequestProvider } from "./Pages/showrequest/RequestContext";
import { JobProvider } from "./Pages/jobcontext/jobContext";
function App() {
  return (
    <JobProvider>
    <RequestProvider>
      <NotificationProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Login />} />

            <Route path="/LogIn" element={<Login />} />
            <Route path="/verify-email" element={<EmailVerification />} />
            <Route path="/HomePage" element={<MiniDrawer />}>
              <Route path="Signup" element={<Signup />} />
              <Route path="invoices" element={<Invoices />} />{" "}
              <Route path="User" element={<Users />} />{" "}
              <Route path="request" element={<Request />} />
              <Route path="CreateJob" element={<CreateJob />} />
            </Route>
          </Routes>
        </Router>
      </NotificationProvider>
    </RequestProvider>
    </JobProvider>
  );
}

export default App;
