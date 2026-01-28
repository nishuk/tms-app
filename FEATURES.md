# TMS Application Features

## Overview
This document provides a detailed overview of all features implemented in the Transportation Management System.

## Authentication & Authorization

### Login/Register
- Beautiful gradient login page with animations
- Toggle between login and register modes
- Form validation
- Password visibility toggle
- JWT-based authentication
- Demo credentials displayed for easy testing
- Automatic redirection after login

### Role-Based Access Control
- **Admin Role**:
  - Can view all shipments
  - Can create, edit, and delete shipments
  - Can flag/unflag shipments
  - Full access to all features

- **Employee Role**:
  - Can view all shipments
  - Can flag/unflag shipments
  - Can edit shipments they created
  - Cannot delete shipments

## Navigation

### Sidebar (Hamburger Menu)
- Collapsible sidebar with toggle button
- One-level deep sub-menus
- Menu items:
  - **Dashboard**: Main overview
  - **Shipments**:
    - All Shipments
    - Active Shipments
  - **Reports**:
    - Analytics
    - Performance
  - **Users**: User management
  - **Settings**: Application settings
- Active menu highlighting
- Smooth animations
- Responsive design (drawer on mobile, persistent on desktop)
- Gradient header with logo

### Top Bar (Horizontal Menu)
- Fixed top navigation
- Quick access menu items:
  - Shipments
  - Analytics
  - Trends
- User profile menu with:
  - Profile
  - My Account
  - Logout
- Notifications icon (placeholder)
- Role badge (Admin/Employee)
- User avatar with initials
- Hamburger menu toggle button

## Shipments Management

### Grid View
- **11 Columns**:
  1. Shipment ID (with flag indicator)
  2. Tracking Number
  3. Shipper Name
  4. Carrier Name
  5. From (Pickup City, State)
  6. To (Delivery City, State)
  7. Status (color-coded chip)
  8. Rate (formatted as currency)
  9. Weight (in lbs)
  10. Pickup Date (formatted)
  11. Actions (view details button)

- **Features**:
  - Sticky header
  - Row hover effects
  - Sortable columns
  - Pagination with configurable rows per page (10, 20, 50, 100)
  - Total count display
  - Flag indicators
  - Status color coding:
    - Delivered: Green
    - In Transit: Blue
    - Pending: Orange
    - Cancelled: Red

### Tile View
- Beautiful card-based layout
- Responsive grid (1-4 columns based on screen size)
- Each tile shows:
  - Shipment ID
  - Status badge
  - Shipper name
  - Carrier name
  - Route (pickup → delivery)
  - Pickup date
  - Rate and weight
  - Flag indicator
- **Bun Button (3-dot menu)** with actions:
  - Edit
  - Flag/Unflag
  - Delete (admin only)
- Hover animations
- Click to view details
- Smooth transitions between views

### Detailed View
- Full shipment information displayed:
  - **Header**:
    - Shipment ID with icon
    - Tracking number
    - Status badge
    - Action buttons (flag, edit, delete)
  - **Locations**:
    - Pickup location card
    - Delivery location card
    - Full address details
  - **Details**:
    - Shipper and carrier information
    - Rate and weight
    - Dimensions (L × W × H)
    - Pickup date
    - Estimated delivery date
    - Actual delivery date (if delivered)
  - **Notes**: Shipment notes in styled box
  - **Metadata**: Created by user with timestamp
- Back button to return to list view
- Smooth animations
- Responsive layout

### Filtering & Search
- **Status Filter**:
  - All
  - Pending
  - In Transit
  - Delivered
  - Cancelled
- **Flag Filter**:
  - All
  - Flagged
  - Not Flagged
- **Search**: By tracking number or shipment ID
- Active filter count badge
- Clear all filters button
- Real-time filtering

### Actions
- **View**: Click any shipment to see full details
- **Flag/Unflag**: Mark shipments for attention
- **Edit**: Modify shipment details (admin or creator)
- **Delete**: Remove shipments (admin only)
- **Create**: Add new shipments (admin)

## Technical Features

### Frontend Architecture
- **React 18** with TypeScript
- **Material-UI v5** for components
- **Apollo Client** for GraphQL
- **React Router v6** for navigation
- **Framer Motion** for animations
- **Vite** for fast development

### Backend Architecture
- **Node.js** with Express
- **Apollo Server 4** for GraphQL
- **MongoDB** with Mongoose
- **JWT** for authentication
- **DataLoader** for query optimization
- **TypeScript** for type safety

### Performance Optimizations
1. **DataLoader**: Batches and caches database queries
2. **Indexes**: MongoDB indexes on frequently queried fields
3. **Pagination**: Limits data transfer
4. **GraphQL**: Fetch only needed data
5. **Code Splitting**: Lazy loading components
6. **Memoization**: React optimization techniques
7. **Compression**: Gzip compression for responses

### Security Features
1. **JWT Authentication**: Secure token-based auth
2. **Password Hashing**: bcrypt for passwords
3. **Role-Based Access**: Granular permissions
4. **Input Validation**: Server-side validation
5. **CORS Configuration**: Proper origin handling
6. **SQL Injection Prevention**: Mongoose ORM
7. **XSS Protection**: React's built-in escaping

## Data Model

### User
- Email (unique, indexed)
- Password (hashed)
- Name
- Role (admin/employee)
- Timestamps

### Shipment
- Shipment ID (auto-generated, unique, indexed)
- Tracking Number
- Shipper Name (indexed)
- Carrier Name (indexed)
- Pickup Location (address, city, state, zip, country)
- Delivery Location (address, city, state, zip, country)
- Status (indexed)
- Rate
- Weight
- Dimensions (L, W, H)
- Pickup Date
- Delivery Date
- Estimated Delivery Date
- Notes
- Flagged (indexed)
- Created By (reference to User)
- Timestamps

### Indexes
- Compound index: status + createdAt
- Compound index: carrierName + status
- Single indexes: shipmentId, shipperName, carrierName, status, flagged

## GraphQL API

### Queries
```graphql
# Get current user
me: User

# List shipments with filters and pagination
shipments(
  filters: ShipmentFilters
  limit: Int
  offset: Int
  sortBy: String
  sortOrder: String
): ShipmentConnection

# Get single shipment
shipment(id: ID!): Shipment

# Search shipments
searchShipments(query: String!): [Shipment]
```

### Mutations
```graphql
# Authentication
register(email: String!, password: String!, name: String!): AuthPayload
login(email: String!, password: String!): AuthPayload

# Shipment management
createShipment(input: CreateShipmentInput!): Shipment
updateShipment(id: ID!, input: UpdateShipmentInput!): Shipment
deleteShipment(id: ID!): Boolean
toggleFlagShipment(id: ID!): Shipment
```

## User Experience

### Design Principles
1. **Beautiful First Impression**: Gradient backgrounds, smooth animations
2. **Intuitive Navigation**: Clear menu structure
3. **Responsive Design**: Works on all devices
4. **Fast Loading**: Optimized for performance
5. **Accessible**: Proper ARIA labels and keyboard navigation
6. **Consistent**: Unified design language
7. **Feedback**: Loading states, error messages, success notifications

### Animations
- Fade-in effects on page load
- Smooth transitions between views
- Hover effects on cards and buttons
- Stagger animations for lists
- Slide transitions for menus

### Color Scheme
- Primary: Blue (#1976d2)
- Secondary: Pink (#dc004e)
- Success: Green
- Warning: Orange
- Error: Red
- Background: Light gray (#f5f5f5)
- Gradients: Purple-blue gradient for branding

## Testing Credentials

### Admin Account
- Email: admin@tms.com
- Password: Admin123!

### Employee Account
- Email: employee@tms.com
- Password: Employee123!

## Sample Data
- 50 dummy shipments with realistic data
- 8 different carriers (FedEx, UPS, DHL, USPS, etc.)
- 8 different shippers (Walmart, Amazon, Target, etc.)
- 20 US cities for pickup/delivery
- Various statuses and dates
- Some flagged shipments for testing

## Future Enhancements (Not Implemented)
- Real-time tracking updates
- Email notifications
- Document attachments
- Route optimization
- Cost analytics dashboard
- Driver assignment
- Multi-language support
- Export to PDF/Excel
- Mobile app
- Advanced reporting
