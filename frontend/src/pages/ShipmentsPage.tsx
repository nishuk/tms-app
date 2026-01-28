import { useState } from 'react';
import { useQuery } from '@apollo/client';
import {
  Box,
  Paper,
  Typography,
  Button,
  ToggleButtonGroup,
  ToggleButton,
  CircularProgress,
  Alert,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
} from '@mui/material';
import {
  GridView as GridViewIcon,
  ViewModule as TileViewIcon,
  Search,
  Add,
  FilterList,
} from '@mui/icons-material';
import { SHIPMENTS_QUERY } from '../graphql/queries';
import { ViewMode, ShipmentFilters } from '../types';
import ShipmentGrid from '../components/Shipments/ShipmentGrid';
import ShipmentTiles from '../components/Shipments/ShipmentTiles';
import ShipmentDetail from '../components/Shipments/ShipmentDetail';
import { useAuth } from '../context/AuthContext';

const ShipmentsPage = () => {
  const { isAdmin } = useAuth();
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<ShipmentFilters>({});
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const { data, loading, error, refetch } = useQuery(SHIPMENTS_QUERY, {
    variables: {
      filters,
      limit: rowsPerPage,
      offset: page * rowsPerPage,
      sortBy: 'createdAt',
      sortOrder: 'DESC',
    },
  });

  const handleViewModeChange = (_: React.MouseEvent<HTMLElement>, newMode: ViewMode | null) => {
    if (newMode !== null) {
      setViewMode(newMode);
    }
  };

  const handleShipmentClick = (id: string) => {
    setSelectedShipmentId(id);
  };

  const handleCloseDetail = () => {
    setSelectedShipmentId(null);
    refetch();
  };

  const handleFilterChange = (filterName: keyof ShipmentFilters, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [filterName]: value || undefined,
    }));
    setPage(0);
  };

  const clearFilters = () => {
    setFilters({});
    setSearchQuery('');
  };

  const activeFiltersCount = Object.values(filters).filter((v) => v !== undefined).length;

  if (selectedShipmentId) {
    return (
      <ShipmentDetail
        shipmentId={selectedShipmentId}
        onClose={handleCloseDetail}
      />
    );
  }

  return (
    <Box sx={{ p: 2, bgcolor: '#f5f5f5', height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" fontWeight="bold">
          Shipments
        </Typography>
        {isAdmin && (
          <Button variant="contained" startIcon={<Add />}>
            New Shipment
          </Button>
        )}
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            placeholder="Search by tracking number or shipment ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ flexGrow: 1, minWidth: 250 }}
            size="small"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
          />

          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={filters.status || ''}
              label="Status"
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="PENDING">Pending</MenuItem>
              <MenuItem value="IN_TRANSIT">In Transit</MenuItem>
              <MenuItem value="DELIVERED">Delivered</MenuItem>
              <MenuItem value="CANCELLED">Cancelled</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Flagged</InputLabel>
            <Select
              value={filters.flagged !== undefined ? String(filters.flagged) : ''}
              label="Flagged"
              onChange={(e) =>
                handleFilterChange('flagged', e.target.value === '' ? undefined : e.target.value === 'true')
              }
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="true">Flagged</MenuItem>
              <MenuItem value="false">Not Flagged</MenuItem>
            </Select>
          </FormControl>

          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={handleViewModeChange}
            size="small"
          >
            <ToggleButton value="grid">
              <GridViewIcon />
            </ToggleButton>
            <ToggleButton value="tile">
              <TileViewIcon />
            </ToggleButton>
          </ToggleButtonGroup>

          {activeFiltersCount > 0 && (
            <Chip
              icon={<FilterList />}
              label={`${activeFiltersCount} filter${activeFiltersCount > 1 ? 's' : ''}`}
              onDelete={clearFilters}
              color="primary"
              size="small"
            />
          )}
        </Box>
      </Paper>

      {/* Content */}
      <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            Error loading shipments: {error.message}
          </Alert>
        )}

        {!loading && !error && data?.shipments && (
          viewMode === 'grid' ? (
            <ShipmentGrid
              shipments={data.shipments.shipments}
              totalCount={data.shipments.totalCount}
              page={page}
              rowsPerPage={rowsPerPage}
              onPageChange={(newPage) => setPage(newPage)}
              onRowsPerPageChange={(newRowsPerPage) => {
                setRowsPerPage(newRowsPerPage);
                setPage(0);
              }}
              onShipmentClick={handleShipmentClick}
            />
          ) : (
            <ShipmentTiles
              shipments={data.shipments.shipments}
              totalCount={data.shipments.totalCount}
              page={page}
              rowsPerPage={rowsPerPage}
              onPageChange={(newPage) => setPage(newPage)}
              onShipmentClick={handleShipmentClick}
              onRefetch={refetch}
            />
          )
        )}
      </Box>
    </Box>
  );
};

export default ShipmentsPage;
