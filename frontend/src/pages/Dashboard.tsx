import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Box } from '@mui/material';
import Sidebar from '../components/Layout/Sidebar';
import TopBar from '../components/Layout/TopBar';
import ShipmentsPage from './ShipmentsPage';
import PlaceholderPage from './PlaceholderPage';

const DRAWER_WIDTH = 280;

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${sidebarOpen ? DRAWER_WIDTH : 0}px)` },
          ml: { md: sidebarOpen ? `${DRAWER_WIDTH}px` : 0 },
          transition: 'margin-left 0.3s, width 0.3s',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <TopBar onMenuClick={toggleSidebar} sidebarOpen={sidebarOpen} />

        <Box sx={{ mt: '64px', flex: 1, overflow: 'hidden' }}>
          <Routes>
            <Route path="/" element={<ShipmentsPage />} />
            <Route path="/shipments" element={<ShipmentsPage />} />
            <Route
              path="/reports/analytics"
              element={
                <PlaceholderPage
                  title="Analytics"
                  description="Analytics dashboard coming soon."
                />
              }
            />
            <Route
              path="/reports/performance"
              element={
                <PlaceholderPage
                  title="Performance"
                  description="Performance metrics coming soon."
                />
              }
            />
            <Route
              path="/users"
              element={
                <PlaceholderPage
                  title="User Management"
                  description="User management features coming soon."
                />
              }
            />
            <Route
              path="/settings"
              element={
                <PlaceholderPage
                  title="Settings"
                  description="Application settings coming soon."
                />
              }
            />
          </Routes>
        </Box>
      </Box>
    </Box>
  );
};

export default Dashboard;
