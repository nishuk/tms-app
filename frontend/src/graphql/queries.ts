import { gql } from '@apollo/client';

export const ME_QUERY = gql`
  query Me {
    me {
      id
      email
      name
      role
    }
  }
`;

export const SHIPMENTS_QUERY = gql`
  query Shipments(
    $filters: ShipmentFilters
    $limit: Int
    $offset: Int
    $sortBy: String
    $sortOrder: String
  ) {
    shipments(
      filters: $filters
      limit: $limit
      offset: $offset
      sortBy: $sortBy
      sortOrder: $sortOrder
    ) {
      shipments {
        id
        shipmentId
        shipperName
        carrierName
        pickupLocation {
          address
          city
          state
          zipCode
          country
        }
        deliveryLocation {
          address
          city
          state
          zipCode
          country
        }
        trackingNumber
        status
        rate
        weight
        dimensions {
          length
          width
          height
        }
        pickupDate
        deliveryDate
        estimatedDeliveryDate
        notes
        flagged
        createdBy {
          id
          name
          email
        }
        createdAt
        updatedAt
      }
      totalCount
      hasNextPage
      hasPreviousPage
    }
  }
`;

export const SHIPMENT_QUERY = gql`
  query Shipment($id: ID!) {
    shipment(id: $id) {
      id
      shipmentId
      shipperName
      carrierName
      pickupLocation {
        address
        city
        state
        zipCode
        country
      }
      deliveryLocation {
        address
        city
        state
        zipCode
        country
      }
      trackingNumber
      status
      rate
      weight
      dimensions {
        length
        width
        height
      }
      pickupDate
      deliveryDate
      estimatedDeliveryDate
      notes
      flagged
      createdBy {
        id
        name
        email
      }
      createdAt
      updatedAt
    }
  }
`;

export const SEARCH_SHIPMENTS_QUERY = gql`
  query SearchShipments($query: String!) {
    searchShipments(query: $query) {
      id
      shipmentId
      trackingNumber
      shipperName
      carrierName
      status
    }
  }
`;
