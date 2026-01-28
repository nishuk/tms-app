import mongoose, { Document, Schema, Types } from 'mongoose';

interface ILocation {
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

interface IDimensions {
  length: number;
  width: number;
  height: number;
}

export interface IShipment extends Document {
  shipmentId: string;
  shipperName: string;
  carrierName: string;
  pickupLocation: ILocation;
  deliveryLocation: ILocation;
  trackingNumber: string;
  status: 'pending' | 'in-transit' | 'delivered' | 'cancelled';
  rate: number;
  weight: number;
  dimensions: IDimensions;
  pickupDate: Date;
  deliveryDate?: Date;
  estimatedDeliveryDate: Date;
  notes?: string;
  flagged: boolean;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const locationSchema = new Schema<ILocation>(
  {
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    country: { type: String, required: true },
  },
  { _id: false }
);

const dimensionsSchema = new Schema<IDimensions>(
  {
    length: { type: Number, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
  },
  { _id: false }
);

const shipmentSchema = new Schema<IShipment>(
  {
    shipmentId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    shipperName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    carrierName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    pickupLocation: {
      type: locationSchema,
      required: true,
    },
    deliveryLocation: {
      type: locationSchema,
      required: true,
    },
    trackingNumber: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'in-transit', 'delivered', 'cancelled'],
      default: 'pending',
      required: true,
      index: true,
    },
    rate: {
      type: Number,
      required: true,
      min: 0,
    },
    weight: {
      type: Number,
      required: true,
      min: 0,
    },
    dimensions: {
      type: dimensionsSchema,
      required: true,
    },
    pickupDate: {
      type: Date,
      required: true,
    },
    deliveryDate: {
      type: Date,
    },
    estimatedDeliveryDate: {
      type: Date,
      required: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    flagged: {
      type: Boolean,
      default: false,
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate shipmentId before saving
shipmentSchema.pre('save', async function (next) {
  if (!this.isNew) return next();

  try {
    // Generate shipment ID: TMS + timestamp + random
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this.shipmentId = `TMS${timestamp}${random}`;
    next();
  } catch (error: any) {
    next(error);
  }
});

// Compound index for efficient querying
shipmentSchema.index({ status: 1, createdAt: -1 });
shipmentSchema.index({ carrierName: 1, status: 1 });

export const Shipment = mongoose.model<IShipment>('Shipment', shipmentSchema);
