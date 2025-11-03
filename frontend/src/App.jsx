import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import useAuthStore from '@/store/authStore';

// Pages
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Dashboard from '@/pages/Dashboard';
import CreateDonation from '@/pages/CreateDonation';
import BrowseDonations from '@/pages/BrowseDonations';
import DonationDetails from '@/pages/DonationDetails';
import Profile from '@/pages/Profile';
import VolunteerDashboard from '@/pages/VolunteerDashboard';

// Layout
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';

function App() {
  const { isAuthenticated, fetchUser, token } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated && token) {
      fetchUser();
    }
  }, [isAuthenticated, token]);

  return (
    <>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="browse" element={<BrowseDonations />} />
          <Route path="donations/:id" element={<DonationDetails />} />
          
          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="donate" element={<CreateDonation />} />
            <Route path="profile" element={<Profile />} />
            <Route path="volunteer" element={<VolunteerDashboard />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      
      <Toaster position="top-right" richColors />
    </>
  );
}

export default App;
