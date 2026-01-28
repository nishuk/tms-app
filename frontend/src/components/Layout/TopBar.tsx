import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  Button,
  Menu,
  MenuItem,
  Avatar,
  Chip,
  Divider,
  Tooltip,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Notifications,
  AccountCircle,
  Logout,
  Person,
  LocalShipping,
  TrendingUp,
  BarChart,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';

interface TopBarProps {
  onMenuClick: () => void;
  sidebarOpen: boolean;
}

const TopBar = ({ onMenuClick, sidebarOpen }: TopBarProps) => {
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notifAnchor, setNotifAnchor] = useState<null | HTMLElement>(null);

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleNotifMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setNotifAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setNotifAnchor(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
  };

  const horizontalMenuItems = [
    { text: 'Shipments', icon: <LocalShipping />, path: '/shipments' },
    { text: 'Analytics', icon: <BarChart />, path: '/reports/analytics' },
    { text: 'Trends', icon: <TrendingUp />, path: '/reports/trends' },
  ];

  return (
    <AppBar
      position="fixed"
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 1,
        background: 'white',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        transition: 'margin-left 0.3s',
        marginLeft: { xs: 0, md: sidebarOpen ? '280px' : 0 },
        width: { xs: '100%', md: sidebarOpen ? 'calc(100% - 280px)' : '100%' },
      }}
    >
      <Toolbar>
        <IconButton
          edge="start"
          color="primary"
          onClick={onMenuClick}
          sx={{ mr: 2 }}
        >
          <MenuIcon />
        </IconButton>

        <Typography variant="h6" color="primary" sx={{ flexGrow: 0, mr: 4 }}>
          Transportation Management
        </Typography>

        <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1, flexGrow: 1 }}>
          {horizontalMenuItems.map((item, index) => (
            <Button
              key={index}
              startIcon={item.icon}
              onClick={() => navigate(item.path)}
              sx={{
                color: 'text.primary',
                '&:hover': {
                  backgroundColor: 'primary.light',
                  color: 'primary.main',
                },
              }}
            >
              {item.text}
            </Button>
          ))}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Tooltip title="Notifications">
            <IconButton color="primary" onClick={handleNotifMenuOpen}>
              <Notifications />
            </IconButton>
          </Tooltip>

          {user && (
            <Chip
              label={isAdmin ? 'Admin' : 'Employee'}
              color={isAdmin ? 'error' : 'primary'}
              size="small"
              sx={{ fontWeight: 600 }}
            />
          )}

          <Tooltip title="Account">
            <IconButton onClick={handleProfileMenuOpen} sx={{ p: 0 }}>
              <Avatar
                sx={{
                  bgcolor: 'primary.main',
                  width: 36,
                  height: 36,
                }}
              >
                {user?.name?.charAt(0).toUpperCase()}
              </Avatar>
            </IconButton>
          </Tooltip>
        </Box>

        <Menu
          anchorEl={notifAnchor}
          open={Boolean(notifAnchor)}
          onClose={handleMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <Box sx={{ p: 2, minWidth: 280 }}>
            <Typography variant="subtitle2" gutterBottom>
              Notifications
            </Typography>
            <Divider sx={{ my: 1 }} />
            <Typography variant="body2" color="text.secondary">
              No new notifications
            </Typography>
          </Box>
        </Menu>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <Box sx={{ px: 2, py: 1 }}>
            <Typography variant="subtitle2">{user?.name}</Typography>
            <Typography variant="caption" color="text.secondary">
              {user?.email}
            </Typography>
          </Box>
          <Divider />
          <MenuItem onClick={handleMenuClose}>
            <Person sx={{ mr: 1 }} fontSize="small" />
            Profile
          </MenuItem>
          <MenuItem onClick={handleMenuClose}>
            <AccountCircle sx={{ mr: 1 }} fontSize="small" />
            My Account
          </MenuItem>
          <Divider />
          <MenuItem onClick={handleLogout}>
            <Logout sx={{ mr: 1 }} fontSize="small" />
            Logout
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default TopBar;
