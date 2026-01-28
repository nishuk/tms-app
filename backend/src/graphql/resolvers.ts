import { User } from '../models/User.js';
import { Shipment } from '../models/Shipment.js';
import { generateToken, requireAuth, requireAdmin } from '../utils/auth.js';
import { Context } from './context.js';
import { GraphQLError } from 'graphql';

export const resolvers = {
  Query: {
    // Get current authenticated user
    me: async (_: any, __: any, context: Context) => {
      requireAuth(context.user);
      return context.user;
    },

    // List shipments with filters, pagination, and sorting
    shipments: async (
      _: any,
      args: {
        filters?: {
          status?: string;
          carrierName?: string;
          shipperName?: string;
          flagged?: boolean;
        };
        limit?: number;
        offset?: number;
        sortBy?: string;
        sortOrder?: string;
      },
      context: Context
    ) => {
      requireAuth(context.user);

      const { filters = {}, limit = 20, offset = 0, sortBy = 'createdAt', sortOrder = 'DESC' } = args;

      // Build query based on filters
      const query: any = {};
      if (filters.status) query.status = filters.status.toLowerCase();
      if (filters.carrierName) query.carrierName = { $regex: filters.carrierName, $options: 'i' };
      if (filters.shipperName) query.shipperName = { $regex: filters.shipperName, $options: 'i' };
      if (filters.flagged !== undefined) query.flagged = filters.flagged;

      // Get total count
      const totalCount = await Shipment.countDocuments(query);

      // Build sort object
      const sort: any = {};
      sort[sortBy] = sortOrder === 'ASC' ? 1 : -1;

      // Get shipments with pagination
      const shipments = await Shipment.find(query)
        .sort(sort)
        .limit(limit)
        .skip(offset)
        .lean();

      return {
        shipments,
        totalCount,
        hasNextPage: offset + limit < totalCount,
        hasPreviousPage: offset > 0,
      };
    },

    // Get single shipment by ID
    shipment: async (_: any, { id }: { id: string }, context: Context) => {
      requireAuth(context.user);

      const shipment = await Shipment.findById(id);
      if (!shipment) {
        throw new GraphQLError('Shipment not found', {
          extensions: { code: 'NOT_FOUND' },
        });
      }

      return shipment;
    },

    // Search shipments by tracking number or shipment ID
    searchShipments: async (_: any, { query }: { query: string }, context: Context) => {
      requireAuth(context.user);

      const shipments = await Shipment.find({
        $or: [
          { trackingNumber: { $regex: query, $options: 'i' } },
          { shipmentId: { $regex: query, $options: 'i' } },
        ],
      }).limit(20);

      return shipments;
    },
  },

  Mutation: {
    // Register a new user
    register: async (
      _: any,
      { email, password, name }: { email: string; password: string; name: string }
    ) => {
      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        throw new GraphQLError('User with this email already exists', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }

      // Create new user (password will be hashed automatically)
      const user = new User({
        email,
        password,
        name,
        role: 'employee', // Default role
      });

      await user.save();

      const token = generateToken(user);

      return {
        token,
        user,
      };
    },

    // Login user
    login: async (_: any, { email, password }: { email: string; password: string }) => {
      const user = await User.findOne({ email });
      if (!user) {
        throw new GraphQLError('Invalid email or password', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }

      const isValidPassword = await user.comparePassword(password);
      if (!isValidPassword) {
        throw new GraphQLError('Invalid email or password', {
          extensions: { code: 'UNAUTHENTICATED' },
        });
      }

      const token = generateToken(user);

      return {
        token,
        user,
      };
    },

    // Create new shipment (requires authentication)
    createShipment: async (_: any, { input }: { input: any }, context: Context) => {
      requireAuth(context.user);

      const shipment = new Shipment({
        ...input,
        status: 'pending',
        flagged: false,
        createdBy: context.user!._id,
      });

      await shipment.save();

      return shipment;
    },

    // Update shipment (requires authentication)
    updateShipment: async (_: any, { id, input }: { id: string; input: any }, context: Context) => {
      requireAuth(context.user);

      const shipment = await Shipment.findById(id);
      if (!shipment) {
        throw new GraphQLError('Shipment not found', {
          extensions: { code: 'NOT_FOUND' },
        });
      }

      // Only admin or the creator can update
      if (context.user!.role !== 'admin' && shipment.createdBy.toString() !== context.user!._id.toString()) {
        throw new GraphQLError('Not authorized to update this shipment', {
          extensions: { code: 'FORBIDDEN' },
        });
      }

      Object.assign(shipment, input);
      await shipment.save();

      return shipment;
    },

    // Delete shipment (admin only)
    deleteShipment: async (_: any, { id }: { id: string }, context: Context) => {
      requireAdmin(context.user);

      const shipment = await Shipment.findByIdAndDelete(id);
      if (!shipment) {
        throw new GraphQLError('Shipment not found', {
          extensions: { code: 'NOT_FOUND' },
        });
      }

      return true;
    },

    // Toggle flag on shipment
    toggleFlagShipment: async (_: any, { id }: { id: string }, context: Context) => {
      requireAuth(context.user);

      const shipment = await Shipment.findById(id);
      if (!shipment) {
        throw new GraphQLError('Shipment not found', {
          extensions: { code: 'NOT_FOUND' },
        });
      }

      shipment.flagged = !shipment.flagged;
      await shipment.save();

      return shipment;
    },
  },

  // Field resolvers
  User: {
    role: (parent: any) => {
      // Transform lowercase role to uppercase for GraphQL enum
      return parent.role.toUpperCase();
    },
  },

  Shipment: {
    id: (parent: any) => {
      // Map MongoDB _id to GraphQL id
      return parent._id.toString();
    },
    status: (parent: any) => {
      // Transform lowercase status to uppercase for GraphQL enum
      return parent.status.toUpperCase().replace('-', '_');
    },
    createdBy: async (parent: any, _: any, context: Context) => {
      // Use DataLoader for efficient batching
      return context.loaders.userLoader.load(parent.createdBy);
    },
  },
};
