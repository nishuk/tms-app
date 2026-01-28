export interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'EMPLOYEE';
}

export interface Location {
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface Dimensions {
  length: number;
  width: number;
  height: number;
}

export type ShipmentStatus = 'PENDING' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED';

export interface Shipment {
  id: string;
  shipmentId: string;
  shipperName: string;
  carrierName: string;
  pickupLocation: Location;
  deliveryLocation: Location;
  trackingNumber: string;
  status: ShipmentStatus;
  rate: number;
  weight: number;
  dimensions: Dimensions;
  pickupDate: string;
  deliveryDate?: string;
  estimatedDeliveryDate: string;
  notes?: string;
  flagged: boolean;
  createdBy: User;
  createdAt: string;
  updatedAt: string;
}

export interface ShipmentFilters {
  status?: ShipmentStatus;
  carrierName?: string;
  shipperName?: string;
  flagged?: boolean;
}

export type ViewMode = 'grid' | 'tile';
