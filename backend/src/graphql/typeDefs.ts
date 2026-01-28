import { gql } from 'graphql-tag';

export const typeDefs = gql`
  type User {
    id: ID!
    email: String!
    name: String!
    role: Role!
    createdAt: String!
  }

  enum Role {
    ADMIN
    EMPLOYEE
  }

  enum ShipmentStatus {
    PENDING
    IN_TRANSIT
    DELIVERED
    CANCELLED
  }

  type Location {
    address: String!
    city: String!
    state: String!
    zipCode: String!
    country: String!
  }

  type Dimensions {
    length: Float!
    width: Float!
    height: Float!
  }

  type Shipment {
    id: ID!
    shipmentId: String!
    shipperName: String!
    carrierName: String!
    pickupLocation: Location!
    deliveryLocation: Location!
    trackingNumber: String!
    status: ShipmentStatus!
    rate: Float!
    weight: Float!
    dimensions: Dimensions!
    pickupDate: String!
    deliveryDate: String
    estimatedDeliveryDate: String!
    notes: String
    flagged: Boolean!
    createdBy: User!
    createdAt: String!
    updatedAt: String!
  }

  input LocationInput {
    address: String!
    city: String!
    state: String!
    zipCode: String!
    country: String!
  }

  input DimensionsInput {
    length: Float!
    width: Float!
    height: Float!
  }

  input CreateShipmentInput {
    shipperName: String!
    carrierName: String!
    pickupLocation: LocationInput!
    deliveryLocation: LocationInput!
    trackingNumber: String!
    rate: Float!
    weight: Float!
    dimensions: DimensionsInput!
    pickupDate: String!
    estimatedDeliveryDate: String!
    notes: String
  }

  input UpdateShipmentInput {
    shipperName: String
    carrierName: String
    pickupLocation: LocationInput
    deliveryLocation: LocationInput
    trackingNumber: String
    status: ShipmentStatus
    rate: Float
    weight: Float
    dimensions: DimensionsInput
    pickupDate: String
    deliveryDate: String
    estimatedDeliveryDate: String
    notes: String
  }

  input ShipmentFilters {
    status: ShipmentStatus
    carrierName: String
    shipperName: String
    flagged: Boolean
  }

  type ShipmentConnection {
    shipments: [Shipment!]!
    totalCount: Int!
    hasNextPage: Boolean!
    hasPreviousPage: Boolean!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Query {
    me: User

    # List all shipments with optional filters and pagination
    shipments(
      filters: ShipmentFilters
      limit: Int = 20
      offset: Int = 0
      sortBy: String = "createdAt"
      sortOrder: String = "DESC"
    ): ShipmentConnection!

    # Get a single shipment by ID
    shipment(id: ID!): Shipment

    # Search shipments by tracking number or shipment ID
    searchShipments(query: String!): [Shipment!]!
  }

  type Mutation {
    # Authentication
    register(email: String!, password: String!, name: String!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!

    # Shipment management
    createShipment(input: CreateShipmentInput!): Shipment!
    updateShipment(id: ID!, input: UpdateShipmentInput!): Shipment!
    deleteShipment(id: ID!): Boolean!
    toggleFlagShipment(id: ID!): Shipment!
  }
`;
