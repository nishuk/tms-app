import { useMutation, useQuery } from '@apollo/client';
import {
  Box,
  Paper,
  Typography,
  Button,
  Chip,
  Grid,
  Divider,
  IconButton,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Snackbar,
} from '@mui/material';
import {
  ArrowBack,
  LocalShipping,
  LocationOn,
  CalendarToday,
  Scale,
  AttachMoney,
  Flag,
  Edit,
  Delete,
  Person,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { SHIPMENT_QUERY } from '../../graphql/queries';
import { TOGGLE_FLAG_SHIPMENT_MUTATION, DELETE_SHIPMENT_MUTATION } from '../../graphql/mutations';
import { useAuth } from '../../context/AuthContext';
import { useState } from 'react';

interface ShipmentDetailProps {
  shipmentId: string;
  onClose: () => void;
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
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${month} ${day}, ${year} at ${hours}:${minutes}`;
  } catch {
    return dateString;
  }
};

const ShipmentDetail = ({ shipmentId, onClose }: ShipmentDetailProps) => {
  const { isAdmin } = useAuth();
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const { data, loading, error } = useQuery(SHIPMENT_QUERY, {
    variables: { id: shipmentId },
  });

  const [toggleFlag] = useMutation(TOGGLE_FLAG_SHIPMENT_MUTATION, {
    refetchQueries: [{ query: SHIPMENT_QUERY, variables: { id: shipmentId } }],
  });

  const [deleteShipment] = useMutation(DELETE_SHIPMENT_MUTATION);

  const handleToggleFlag = async () => {
    try {
      await toggleFlag({ variables: { id: shipmentId } });
      setSnackbarMessage(
        data?.shipment?.flagged ? 'Shipment unflagged' : 'Shipment flagged'
      );
      setSnackbarOpen(true);
    } catch (error: any) {
      setSnackbarMessage('Error: ' + error.message);
      setSnackbarOpen(true);
    }
  };

  const handleDelete = async () => {
    if (!isAdmin) return;

    if (window.confirm('Are you sure you want to delete this shipment?')) {
      try {
        await deleteShipment({ variables: { id: shipmentId } });
        setSnackbarMessage('Shipment deleted successfully');
        setSnackbarOpen(true);
        setTimeout(() => {
          onClose();
        }, 1000);
      } catch (error: any) {
        setSnackbarMessage('Error: ' + error.message);
        setSnackbarOpen(true);
      }
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  if (error || !data?.shipment) {
    return (
      <Box>
        <Button startIcon={<ArrowBack />} onClick={onClose} sx={{ mb: 2 }}>
          Back to Shipments
        </Button>
        <Alert severity="error">
          Error loading shipment details: {error?.message || 'Shipment not found'}
        </Alert>
      </Box>
    );
  }

  const shipment = data.shipment;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Button startIcon={<ArrowBack />} onClick={onClose} size="large">
            Back to Shipments
          </Button>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton
              color={shipment.flagged ? 'error' : 'default'}
              onClick={handleToggleFlag}
              sx={{
                border: '1px solid',
                borderColor: shipment.flagged ? 'error.main' : 'divider',
              }}
            >
              <Flag />
            </IconButton>
            <IconButton
              color="primary"
              sx={{ border: '1px solid', borderColor: 'primary.main' }}
            >
              <Edit />
            </IconButton>
            {isAdmin && (
              <IconButton
                color="error"
                onClick={handleDelete}
                sx={{ border: '1px solid', borderColor: 'error.main' }}
              >
                <Delete />
              </IconButton>
            )}
          </Box>
        </Box>

        <Paper sx={{ p: 4, mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: 2,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <LocalShipping sx={{ fontSize: 32, color: 'white' }} />
            </Box>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h4" fontWeight="bold">
                {shipment.shipmentId}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tracking: {shipment.trackingNumber}
              </Typography>
            </Box>
            <Chip
              label={shipment.status.replace('_', ' ')}
              color={getStatusColor(shipment.status)}
              size="large"
              sx={{ fontSize: '1rem', py: 2.5, px: 1 }}
            />
          </Box>

          <Divider sx={{ my: 3 }} />

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <LocationOn color="primary" />
                    <Typography variant="h6" fontWeight="600">
                      Pickup Location
                    </Typography>
                  </Box>
                  <Typography variant="body1" gutterBottom>
                    {shipment.pickupLocation.address}
                  </Typography>
                  <Typography variant="body1">
                    {shipment.pickupLocation.city}, {shipment.pickupLocation.state}{' '}
                    {shipment.pickupLocation.zipCode}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {shipment.pickupLocation.country}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <LocationOn color="error" />
                    <Typography variant="h6" fontWeight="600">
                      Delivery Location
                    </Typography>
                  </Box>
                  <Typography variant="body1" gutterBottom>
                    {shipment.deliveryLocation.address}
                  </Typography>
                  <Typography variant="body1">
                    {shipment.deliveryLocation.city}, {shipment.deliveryLocation.state}{' '}
                    {shipment.deliveryLocation.zipCode}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {shipment.deliveryLocation.country}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Person color="action" fontSize="small" />
                  <Typography variant="caption" color="text.secondary">
                    SHIPPER
                  </Typography>
                </Box>
                <Typography variant="h6" fontWeight="600">
                  {shipment.shipperName}
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <LocalShipping color="action" fontSize="small" />
                  <Typography variant="caption" color="text.secondary">
                    CARRIER
                  </Typography>
                </Box>
                <Typography variant="h6" fontWeight="600">
                  {shipment.carrierName}
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <AttachMoney color="action" fontSize="small" />
                  <Typography variant="caption" color="text.secondary">
                    RATE
                  </Typography>
                </Box>
                <Typography variant="h6" fontWeight="600" color="primary.main">
                  ${shipment.rate.toFixed(2)}
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Scale color="action" fontSize="small" />
                  <Typography variant="caption" color="text.secondary">
                    WEIGHT
                  </Typography>
                </Box>
                <Typography variant="h6" fontWeight="600">
                  {shipment.weight.toFixed(1)} lbs
                </Typography>
              </Box>
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Box>
                <Typography variant="caption" color="text.secondary" gutterBottom>
                  DIMENSIONS (L × W × H)
                </Typography>
                <Typography variant="body1" fontWeight="600">
                  {shipment.dimensions.length.toFixed(1)}" ×{' '}
                  {shipment.dimensions.width.toFixed(1)}" ×{' '}
                  {shipment.dimensions.height.toFixed(1)}"
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} md={4}>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <CalendarToday color="action" fontSize="small" />
                  <Typography variant="caption" color="text.secondary">
                    PICKUP DATE
                  </Typography>
                </Box>
                <Typography variant="body1" fontWeight="600">
                  {formatDate(shipment.pickupDate)}
                </Typography>
              </Box>
            </Grid>

            <Grid item xs={12} md={4}>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <CalendarToday color="action" fontSize="small" />
                  <Typography variant="caption" color="text.secondary">
                    EST. DELIVERY DATE
                  </Typography>
                </Box>
                <Typography variant="body1" fontWeight="600">
                  {formatDate(shipment.estimatedDeliveryDate)}
                </Typography>
              </Box>
            </Grid>

            {shipment.deliveryDate && (
              <Grid item xs={12} md={4}>
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <CalendarToday color="action" fontSize="small" />
                    <Typography variant="caption" color="text.secondary">
                      ACTUAL DELIVERY DATE
                    </Typography>
                  </Box>
                  <Typography variant="body1" fontWeight="600" color="success.main">
                    {formatDate(shipment.deliveryDate)}
                  </Typography>
                </Box>
              </Grid>
            )}
          </Grid>

          {shipment.notes && (
            <>
              <Divider sx={{ my: 3 }} />
              <Box>
                <Typography variant="caption" color="text.secondary" gutterBottom>
                  NOTES
                </Typography>
                <Paper variant="outlined" sx={{ p: 2, mt: 1, bgcolor: 'grey.50' }}>
                  <Typography variant="body1">{shipment.notes}</Typography>
                </Paper>
              </Box>
            </>
          )}

          <Divider sx={{ my: 3 }} />

          <Box>
            <Typography variant="caption" color="text.secondary" gutterBottom>
              CREATED BY
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  bgcolor: 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: 'bold',
                }}
              >
                {shipment.createdBy.name.charAt(0).toUpperCase()}
              </Box>
              <Box>
                <Typography variant="body1" fontWeight="600">
                  {shipment.createdBy.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {shipment.createdBy.email} • {formatDate(shipment.createdAt)}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Paper>
      </Box>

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
    </motion.div>
  );
};

export default ShipmentDetail;
