import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { SessionProvider } from './context/SessionContext';
import About from './pages/About';
import FaceRecognition from './pages/FaceRecognition';
import FingerprintRecognition from './pages/FingerprintRecognition';
import History from './pages/History';
import Home from './pages/Home';
import HospitalDashboard from './pages/HospitalDashboard';
import Identify from './pages/Identify';
import NationalIdSearch from './pages/NationalIdSearch';
import NotificationCenter from './pages/NotificationCenter';
import PatientDashboard from './pages/PatientDashboard';
import PatientLogin from './pages/PatientLogin';
import PatientLookup from './pages/PatientLookup';
import PatientRegister from './pages/PatientRegister';
import Privacy from './pages/Privacy';
import StaffLogin from './pages/StaffLogin';
import Testing from './pages/Testing';

export default function App() {
  return (
    <SessionProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/register" element={<PatientRegister />} />
            <Route path="/login/patient" element={<PatientLogin />} />
            <Route path="/login/staff" element={<StaffLogin />} />
            <Route path="/patient/dashboard" element={<PatientDashboard />} />
            <Route path="/hospital" element={<HospitalDashboard />} />
            <Route path="/hospital/identify" element={<Identify />} />
            <Route path="/identify/national-id" element={<NationalIdSearch />} />
            <Route path="/identify/face" element={<FaceRecognition />} />
            <Route path="/identify/fingerprint" element={<FingerprintRecognition />} />
            <Route path="/hospital/records" element={<PatientLookup />} />
            <Route path="/hospital/notifications" element={<NotificationCenter />} />
            <Route path="/hospital/history" element={<History />} />
            <Route path="/about" element={<About />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/testing" element={<Testing />} />
            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SessionProvider>
  );
}
