import { useState } from 'react';
import { useMutation } from '@apollo/client';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Pagination,
  Grid,
  Divider,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  MoreVert,
  Edit,
  Flag,
  Delete,
  LocalShipping,
  LocationOn,
  CalendarToday,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { Shipment } from '../../types';
import { TOGGLE_FLAG_SHIPMENT_MUTATION, DELETE_SHIPMENT_MUTATION } from '../../graphql/mutations';
import { useAuth } from '../../context/AuthContext';

interface ShipmentTilesProps {
  shipments: Shipment[];
  totalCount: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (page: number) => void;
  onShipmentClick: (id: string) => void;
  onRefetch: () => void;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'DELIVERED':
      return 'success';
    case 'IN_TRANSIT':
      return 'info';
    case 'PENDING':
      return 'warning';
    case 'CANCELLED':
      return 'error';
    default:
      return 'default';
  }
};

const formatDate = (dateString: string) => {
  try {
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[date.getMonth()];
    const day = date.getDate().toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${month} ${day}, ${year}`;
  } catch {
    return dateString;
  }
};

const ShipmentTiles = ({
  shipments,
  totalCount,
  page,
  rowsPerPage,
  onPageChange,
  onShipmentClick,
  onRefetch,
}: ShipmentTilesProps) => {
  const { isAdmin } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const [toggleFlag] = useMutation(TOGGLE_FLAG_SHIPMENT_MUTATION);
  const [deleteShipment] = useMutation(DELETE_SHIPMENT_MUTATION);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, shipment: Shipment) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setSelectedShipment(shipment);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedShipment(null);
  };

  const handleToggleFlag = async () => {
    if (!selectedShipment) return;

    try {
      await toggleFlag({ variables: { id: selectedShipment.id } });
      setSnackbarMessage(
        selectedShipment.flagged ? 'Shipment unflagged' : 'Shipment flagged'
      );
      setSnackbarOpen(true);
      onRefetch();
    } catch (error: any) {
      setSnackbarMessage('Error: ' + error.message);
      setSnackbarOpen(true);
    }

    handleMenuClose();
  };

  const handleDelete = async () => {
    if (!selectedShipment || !isAdmin) return;

    if (window.confirm('Are you sure you want to delete this shipment?')) {
      try {
        await deleteShipment({ variables: { id: selectedShipment.id } });
        setSnackbarMessage('Shipment deleted successfully');
        setSnackbarOpen(true);
        onRefetch();
      } catch (error: any) {
        setSnackbarMessage('Error: ' + error.message);
        setSnackbarOpen(true);
      }
    }

    handleMenuClose();
  };

  const totalPages = Math.ceil(totalCount / rowsPerPage);

  return (
    <Box>
      <Grid container spacing={3}>
        {shipments.map((shipment, index) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={shipment.id}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
            >
              <Card
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  position: 'relative',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 6,
                  },
                }}
                onClick={() => onShipmentClick(shipment.id)}
              >
                {shipment.flagged && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 8,
                      left: 8,
                      zIndex: 1,
                    }}
                  >
                    <Flag sx={{ color: 'error.main' }} />
                  </Box>
                )}

                <IconButton
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    zIndex: 1,
                    bgcolor: 'background.paper',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                  onClick={(e) => handleMenuOpen(e, shipment)}
                >
                  <MoreVert />
                </IconButton>

                <CardContent sx={{ pt: 5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <LocalShipping color="primary" />
                    <Typography variant="h6" fontWeight="bold" noWrap>
                      {shipment.shipmentId}
                    </Typography>
                  </Box>

                  <Chip
                    label={shipment.status.replace('_', ' ')}
                    color={getStatusColor(shipment.status)}
                    size="small"
                    sx={{ mb: 2 }}
                  />

                  <Divider sx={{ my: 2 }} />

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Shipper
                      </Typography>
                      <Typography variant="body2" fontWeight="600" noWrap>
                        {shipment.shipperName}
                      </Typography>
                    </Box>

                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Carrier
                      </Typography>
                      <Typography variant="body2" fontWeight="600" noWrap>
                        {shipment.carrierName}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'start', gap: 1 }}>
                      <LocationOn fontSize="small" sx={{ color: 'text.secondary', mt: 0.3 }} />
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Route
                        </Typography>
                        <Typography variant="body2" fontSize="0.8rem" noWrap>
                          {shipment.pickupLocation.city}, {shipment.pickupLocation.state}
                        </Typography>
                        <Typography variant="body2" fontSize="0.8rem" noWrap>
                          → {shipment.deliveryLocation.city}, {shipment.deliveryLocation.state}
                        </Typography>
                      </Box>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CalendarToday fontSize="small" sx={{ color: 'text.secondary' }} />
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Pickup
                        </Typography>
                        <Typography variant="body2" fontSize="0.85rem">
                          {formatDate(shipment.pickupDate)}
                        </Typography>
                      </Box>
                    </Box>

                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        mt: 1,
                        pt: 1.5,
                        borderTop: '1px solid',
                        borderColor: 'divider',
                      }}
                    >
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Rate
                        </Typography>
                        <Typography variant="body1" fontWeight="bold" color="primary.main">
                          ${shipment.rate.toFixed(2)}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Weight
                        </Typography>
                        <Typography variant="body2" fontWeight="600">
                          {shipment.weight.toFixed(1)} lbs
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>

      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={totalPages}
            page={page + 1}
            onChange={(_, value) => onPageChange(value - 1)}
            color="primary"
            size="large"
          />
        </Box>
      )}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon>
            <Edit fontSize="small" />
          </ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleToggleFlag}>
          <ListItemIcon>
            <Flag fontSize="small" />
          </ListItemIcon>
          <ListItemText>
            {selectedShipment?.flagged ? 'Remove Flag' : 'Flag Shipment'}
          </ListItemText>
        </MenuItem>
        {isAdmin && (
          <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
            <ListItemIcon>
              <Delete fontSize="small" sx={{ color: 'error.main' }} />
            </ListItemIcon>
            <ListItemText>Delete</ListItemText>
          </MenuItem>
        )}
      </Menu>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarMessage.includes('Error') ? 'error' : 'success'}
          variant="filled"
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ShipmentTiles;
