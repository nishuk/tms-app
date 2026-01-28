import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Divider,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  LocalShipping,
  Assessment,
  Settings,
  People,
  ExpandLess,
  ExpandMore,
  Inventory,
  TrendingUp,
  BarChart,
} from '@mui/icons-material';

interface MenuItem {
  text: string;
  icon: JSX.Element;
  path?: string;
  subItems?: { text: string; icon: JSX.Element; path: string }[];
}

const menuItems: MenuItem[] = [
  {
    text: 'Dashboard',
    icon: <DashboardIcon />,
    path: '/',
  },
  {
    text: 'Shipments',
    icon: <LocalShipping />,
    subItems: [
      { text: 'All Shipments', icon: <Inventory />, path: '/shipments' },
      { text: 'Active Shipments', icon: <TrendingUp />, path: '/shipments?status=active' },
    ],
  },
  {
    text: 'Reports',
    icon: <Assessment />,
    subItems: [
      { text: 'Analytics', icon: <BarChart />, path: '/reports/analytics' },
      { text: 'Performance', icon: <TrendingUp />, path: '/reports/performance' },
    ],
  },
  {
    text: 'Users',
    icon: <People />,
    path: '/users',
  },
  {
    text: 'Settings',
    icon: <Settings />,
    path: '/settings',
  },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const Sidebar = ({ open, onClose }: SidebarProps) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();
  const [expandedItem, setExpandedItem] = useState<string | null>(null);

  const handleItemClick = (item: MenuItem) => {
    if (item.subItems) {
      setExpandedItem(expandedItem === item.text ? null : item.text);
    } else if (item.path) {
      navigate(item.path);
      if (isMobile) {
        onClose();
      }
    }
  };

  const handleSubItemClick = (path: string) => {
    navigate(path);
    if (isMobile) {
      onClose();
    }
  };

  const isActive = (path?: string) => {
    if (!path) return false;
    return location.pathname === path;
  };

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          p: 3,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <LocalShipping sx={{ fontSize: 40 }} />
          <Box>
            <Typography variant="h6" fontWeight="bold">
              TMS Portal
            </Typography>
            <Typography variant="caption">Transportation Management</Typography>
          </Box>
        </Box>
      </Box>

      <List sx={{ flexGrow: 1, py: 2 }}>
        {menuItems.map((item, index) => (
          <Box key={index}>
            <ListItem disablePadding>
              <ListItemButton
                onClick={() => handleItemClick(item)}
                selected={isActive(item.path)}
                sx={{
                  mx: 1,
                  borderRadius: 2,
                  '&.Mui-selected': {
                    backgroundColor: 'primary.light',
                    color: 'primary.main',
                    '&:hover': {
                      backgroundColor: 'primary.light',
                    },
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: isActive(item.path) ? 'primary.main' : 'inherit',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.text} />
                {item.subItems &&
                  (expandedItem === item.text ? <ExpandLess /> : <ExpandMore />)}
              </ListItemButton>
            </ListItem>

            {item.subItems && (
              <Collapse in={expandedItem === item.text} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  {item.subItems.map((subItem, subIndex) => (
                    <ListItem key={subIndex} disablePadding>
                      <ListItemButton
                        onClick={() => handleSubItemClick(subItem.path)}
                        selected={isActive(subItem.path)}
                        sx={{
                          pl: 4,
                          mx: 1,
                          borderRadius: 2,
                          '&.Mui-selected': {
                            backgroundColor: 'primary.light',
                            color: 'primary.main',
                          },
                        }}
                      >
                        <ListItemIcon
                          sx={{
                            color: isActive(subItem.path) ? 'primary.main' : 'inherit',
                          }}
                        >
                          {subItem.icon}
                        </ListItemIcon>
                        <ListItemText primary={subItem.text} />
                      </ListItemButton>
                    </ListItem>
                  ))}
                </List>
              </Collapse>
            )}

            {index < menuItems.length - 1 && index === 2 && <Divider sx={{ my: 1 }} />}
          </Box>
        ))}
      </List>

      <Divider />

      <Box sx={{ p: 2 }}>
        <Typography variant="caption" color="text.secondary">
          Version 1.0.0
        </Typography>
      </Box>
    </Box>
  );

  return (
    <>
      {isMobile ? (
        <Drawer
          anchor="left"
          open={open}
          onClose={onClose}
          sx={{
            '& .MuiDrawer-paper': {
              width: 280,
              boxSizing: 'border-box',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      ) : (
        <Drawer
          variant="persistent"
          open={open}
          sx={{
            width: 280,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: 280,
              boxSizing: 'border-box',
              borderRight: 'none',
              boxShadow: '2px 0 8px rgba(0,0,0,0.1)',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      )}
    </>
  );
};

export default Sidebar;
