
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyOTP from './pages/VerifyOTP';
import Dashboard from './pages/Dashboard';
import LandingPage from './pages/LandingPage';
import CVUpload from './pages/CVUpload';
import Profile from './pages/Profile';
import ApplicationsList from './pages/Job/ApplicationsList';
import CreateJob from './pages/Job/CreateApplication';
import JobDetail from './pages/Job/JobDetail'
import PaymentPage from './pages/Job/PaymentPage'
import ManageCandidates from './pages/Job/ManageCandidates'
import JobSearch from './pages/JobSearch'
import PublicJobDetail from './pages/Job/PublicJobDetail'
import MyApplications from './pages/MyApplications'
import InterviewPractice from './pages/InterviewPractice';
import InterviewSession from './pages/InterviewSession';
import InterviewResult from './pages/InterviewResult';
import InterviewHistory from './pages/InterviewHistory';
import InterviewAnalytics from './pages/InterviewAnalytics';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-otp" element={<VerifyOTP />} />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="/cv-upload" element={
            <ProtectedRoute>
              <CVUpload />
            </ProtectedRoute>
          } />
          <Route path="/job-application" element={
            <ProtectedRoute>
              <ApplicationsList />
            </ProtectedRoute>
          } />
          <Route path="/create" element={
            <ProtectedRoute>
              <CreateJob />
            </ProtectedRoute>
          } />
          <Route path="/" element={<LandingPage />} />
          <Route path="/jobs" element={<JobSearch />} />
          <Route path="/jobs/:jobId" element={<PublicJobDetail />} />
          <Route path="/my-applications" element={
            <ProtectedRoute>
              <MyApplications />
            </ProtectedRoute>
          } />
          <Route path="/payment/:id" element={<PaymentPage />} />
          <Route
            path="/job-applications/:jobId"
            element={
              <ProtectedRoute>
                <JobDetail />
              </ProtectedRoute>
            }
          />
           <Route
            path="/candidate"
            element={
              <ProtectedRoute>
                <ManageCandidates />
              </ProtectedRoute>
            }
          />
          <Route path="/interview" element={<InterviewPractice />} />
          <Route
            path="/interview/:sessionId"
            element={
              <ProtectedRoute>
                <InterviewSession />
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview/:sessionId/result"
            element={
              <ProtectedRoute>
                <InterviewResult />
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview-history"
            element={
              <ProtectedRoute>
                <InterviewHistory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview-analytics"
            element={
              <ProtectedRoute>
                <InterviewAnalytics />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

