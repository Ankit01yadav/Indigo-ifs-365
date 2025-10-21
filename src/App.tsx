import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { TooltipProvider } from "./components/ui/tooltip";
import { Toaster as SonnerToaster } from "sonner";

// Mock Data Import
import { mockFlightData } from "./data/mockData";

// MSAL Imports
//import { msalConfig } from "./auth/authConfig";

//const msalInstance = new PublicClientApplication(msalConfig);

// Pages
import Welcome from "./pages/welcome";


//ADMIN
import DocumentsAdminPage from "./features/documents_admin/DocumentsPage";
import AdminUrtiPage from "./features/URTI_leaves/urti_admin_page";
import Grooming from "./features/grooming-reports/grooming_reports_admin"
import FlightReports from "./features/flight-reports/admin_flightReports"
import Letters from "./features/letters/admin_letters"
import CrewInfo from "./features/Crew-Profile/admin_page_crew_profile"
import AISearch from "./features/AI-search/admin_ai_search"
import RbacComponent from "./features/RBAC/Rbac_component"
import CrewDocuments from "./features/documents_admin/admin_page_crew_documents"

//CREW
import Crew_Dashboard from "./features/dashboard/Crew_Dashboard"
import Crew_Profile from "./features/indivisual_profiles/Crew_Profile"
import {
  GroomingPage,
  GroomingCard,
  UnifiedCheck,
  UploadVideo,
  useGroomingAssessment,
  type GroomingReport,
  type GroomingAssessmentResult
} from "./features/grooming";
import Crew_FlightReports from "./features/flight-reports/Crew_FlightReports";
import VIPCustomers from "./features/vip-customers/VIPCustomers"
import UploadDocuments from "./features/upload_documents/upload_documents_crew"


//FLIHTOPS
import FlightopsUrtiPage from "./features/URTI_leaves/urti_flightops_page";
import FlightOperations from "./features/flight-operations/flight_operations";

// Protected Route Wrapper
import ProtectedRoute from "./components/ui/ProtectedRoute";
// import DocumentsPagem from "./pages/docxpage";
// import Top10cdp from "./pages/Top10cdp";
// import Leaves from "./pages/Admin_Leaves";
// import Leaves1 from "./pages/FlightOps_Leaves"
// import Flightreportassistant from "./pages/Flightreportassistant";
// import AISearch from "./components/AIsearch";

const queryClient = new QueryClient();

const App = () => (
  // <MsalProvider instance={msalInstance}>
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <SonnerToaster />
      <BrowserRouter>
        <Routes>
          {/* Public Welcome Page */}
          <Route path="/" element={<Welcome />} />

          {/* Admin Protected Routes */}
          {/* <Route path="/crew-attendance" element={<ProtectedRoute allowedRoles={["Admin"]}><CrewAttendance /></ProtectedRoute>} /> */}
          {/* <Route path="/aep" element={<ProtectedRoute allowedRoles={["Admin"]}><AEP /></ProtectedRoute>} /> */}
          <Route path="/admin/documents" element={<ProtectedRoute allowedRoles={["Admin"]}><DocumentsAdminPage /></ProtectedRoute>} />
          <Route path="/admin/urti_page" element={<ProtectedRoute allowedRoles={["Admin"]}><AdminUrtiPage /></ProtectedRoute>} />
          <Route path="/admin/grooming-reports" element={<ProtectedRoute allowedRoles={["Admin"]}><Grooming /></ProtectedRoute>} />
          <Route path="/admin/flight-reports" element={<ProtectedRoute allowedRoles={["Admin"]}><FlightReports /></ProtectedRoute>} />
          <Route path="/admin/letters" element={<ProtectedRoute allowedRoles={["Admin"]}><Letters /></ProtectedRoute>} />
          <Route path="/admin/nps" element={<ProtectedRoute allowedRoles={["Admin"]}><Letters /></ProtectedRoute>} />
          <Route path="/admin/crew-profile" element={<ProtectedRoute allowedRoles={["Admin"]}><CrewInfo /></ProtectedRoute>} />
          <Route path="/admin/ai-search" element={<ProtectedRoute allowedRoles={["Admin"]}><AISearch /></ProtectedRoute>} />
          <Route path="/admin/RBAC" element={<ProtectedRoute allowedRoles={["Admin"]}><RbacComponent /></ProtectedRoute>} />
          <Route path="/admin/crew-documents" element={<ProtectedRoute allowedRoles={["Admin"]}><CrewDocuments /></ProtectedRoute>} />
          
          

          

          <Route path="/crew/dashboard" element={<ProtectedRoute allowedRoles={["Crew"]}><Crew_Dashboard /></ProtectedRoute>}/>
          <Route path="/crew/flightreports" element={<ProtectedRoute allowedRoles={["Crew"]}><Crew_FlightReports /></ProtectedRoute>}/>
          <Route path="/crew/profile" element={<ProtectedRoute allowedRoles={["Crew"]}><Crew_Profile /></ProtectedRoute>}/>
          <Route path="/grooming/assessment" element={<ProtectedRoute allowedRoles={["Crew"]}><GroomingPage /></ProtectedRoute>}/>
          <Route path="/crew/vip-passengers" element={ <ProtectedRoute allowedRoles={["Crew"]}><VIPCustomers/></ProtectedRoute>}/>
          <Route path="/crew/upload-documents" element={ <ProtectedRoute allowedRoles={["Crew"]}><UploadDocuments/></ProtectedRoute>}/>



          <Route path="/flightops/urti_page" element={<ProtectedRoute allowedRoles={["Flightops"]}><FlightopsUrtiPage /></ProtectedRoute>} />
          <Route path="/flightops/flight-operations" element={<ProtectedRoute allowedRoles={["Flightops"]}><FlightOperations /></ProtectedRoute>} />
          {/* <Route path="/grooming" element={<ProtectedRoute allowedRoles={["Admin"]}><Grooming /></ProtectedRoute>} />
            <Route path="/letters" element={<ProtectedRoute allowedRoles={["Admin"]}><Letters /></ProtectedRoute>} />
            <Route path="/competency-cards" element={<ProtectedRoute allowedRoles={["Admin"]}><CompetencyCards /></ProtectedRoute>} />
            <Route path="/flight-reports" element={<ProtectedRoute allowedRoles={["Admin"]}><FlightReports /></ProtectedRoute>} />
            <Route path="/documents" element={<ProtectedRoute allowedRoles={["Admin"]}><DocumentsPagem /></ProtectedRoute>} /> */}
          {/* <Route path="/sales-reporting" element={<ProtectedRoute allowedRoles={["Admin"]}><SalesReporting /></ProtectedRoute>} />
            <Route path="/circular-upload" element={<ProtectedRoute allowedRoles={["Admin"]}><CircularUpload /></ProtectedRoute>} />
            <Route path="/crew-profile" element={<ProtectedRoute allowedRoles={["Admin"]}><Crew /></ProtectedRoute>} />
            <Route path="/leaves/assesment" element={<ProtectedRoute allowedRoles={["Admin"]}><Leaves /></ProtectedRoute>} />
            <Route path="/AISearch" element={<ProtectedRoute allowedRoles={["Admin"]}><AISearch/></ProtectedRoute>}/>
            <Route path="/crew-documents" element={<ProtectedRoute allowedRoles={["Admin"]}><Crewdocs/></ProtectedRoute>}/> */}

          {/* FlightOps Protected Routes */}
          {/* <Route path="/flight-operations" element={<ProtectedRoute allowedRoles={["Flightops"]}><FlightOperations /></ProtectedRoute>} />
            <Route path="/leaves1/assistant" element={<ProtectedRoute allowedRoles={["Flightops"]}><Leaves1 /></ProtectedRoute>} /> */}

          {/* Crew Protected Routes */}
          {/* <Route path="/notifications" element={<ProtectedRoute allowedRoles={["Crew"]}><Notifications /></ProtectedRoute>} />
            <Route path="/flight-report/assistant" element={<ProtectedRoute allowedRoles={["Crew"]}><Flightreportassistant /></ProtectedRoute>} />
            <Route path="/grooming/assessment" element={<ProtectedRoute allowedRoles={["Crew"]}><Groomingasssessment /></ProtectedRoute>} />
            <Route path="/top-10-cdp/home" element={<ProtectedRoute allowedRoles={["Crew"]}><Top10cdp /></ProtectedRoute>} />
            */}
          {/* <Route path="/upload-documents" element={<ProtectedRoute allowedRoles={["Crew"]}><UploadDocuments/></ProtectedRoute>}/> */}

          {/* Fallback */}
          {/* <Route path="*" element={<NotFound />} /> */}

        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  // {/* </MsalProvider> */}
);

export default App;
