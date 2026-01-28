import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  IconButton,
  Tooltip,
  Box,
  Typography,
} from '@mui/material';
import { Visibility, Flag } from '@mui/icons-material';
import { Shipment } from '../../types';

interface ShipmentGridProps {
  shipments: Shipment[];
  totalCount: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rowsPerPage: number) => void;
  onShipmentClick: (id: string) => void;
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
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'N/A';
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[date.getMonth()];
    const day = date.getDate().toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${month} ${day}, ${year}`;
  } catch {
    return 'N/A';
  }
};

const ShipmentGrid = ({
  shipments,
  totalCount,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  onShipmentClick,
}: ShipmentGridProps) => {
  return (
    <Paper sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          '&::-webkit-scrollbar': {
            width: 10,
            height: 10,
          },
          '&::-webkit-scrollbar-track': {
            backgroundColor: '#f0f0f0',
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#888',
            borderRadius: 5,
            '&:hover': {
              backgroundColor: '#666',
            },
          },
        }}
      >
        <Table stickyHeader sx={{ minWidth: 1400 }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold', bgcolor: '#e3f2fd', whiteSpace: 'nowrap' }}>
                Shipment ID
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold', bgcolor: '#e3f2fd', whiteSpace: 'nowrap' }}>
                Tracking #
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold', bgcolor: '#e3f2fd', whiteSpace: 'nowrap' }}>
                Shipper
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold', bgcolor: '#e3f2fd', whiteSpace: 'nowrap' }}>
                Carrier
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold', bgcolor: '#e3f2fd', whiteSpace: 'nowrap' }}>
                From
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold', bgcolor: '#e3f2fd', whiteSpace: 'nowrap' }}>
                To
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold', bgcolor: '#e3f2fd', whiteSpace: 'nowrap' }}>
                Status
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold', bgcolor: '#e3f2fd', whiteSpace: 'nowrap' }}>
                Rate
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold', bgcolor: '#e3f2fd', whiteSpace: 'nowrap' }}>
                Weight
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold', bgcolor: '#e3f2fd', whiteSpace: 'nowrap' }}>
                Pickup Date
              </TableCell>
              <TableCell sx={{ fontWeight: 'bold', bgcolor: '#e3f2fd', whiteSpace: 'nowrap' }} align="center">
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {shipments.map((shipment) => (
              <TableRow
                key={shipment.id}
                hover
                sx={{ cursor: 'pointer' }}
                onClick={() => onShipmentClick(shipment.id)}
              >
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {shipment.flagged && (
                      <Flag fontSize="small" sx={{ color: 'error.main' }} />
                    )}
                    <Typography variant="body2" fontWeight="600">
                      {shipment.shipmentId}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{shipment.trackingNumber}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{shipment.shipperName}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{shipment.carrierName}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>
                    {shipment.pickupLocation.city}, {shipment.pickupLocation.state}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>
                    {shipment.deliveryLocation.city}, {shipment.deliveryLocation.state}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={shipment.status.replace('_', ' ')}
                    color={getStatusColor(shipment.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">${shipment.rate.toFixed(2)}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{shipment.weight.toFixed(1)} lbs</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>
                    {formatDate(shipment.pickupDate)}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Tooltip title="View Details">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={(e) => {
                        e.stopPropagation();
                        onShipmentClick(shipment.id);
                      }}
                    >
                      <Visibility />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>

      <TablePagination
        rowsPerPageOptions={[10, 20, 50, 100]}
        component="div"
        count={totalCount}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={(_, newPage) => onPageChange(newPage)}
        onRowsPerPageChange={(e) => onRowsPerPageChange(parseInt(e.target.value, 10))}
      />
    </Paper>
  );
};

export default ShipmentGrid;
