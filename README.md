# Transportation Management System (TMS)

A full-stack Transportation Management System built with React, GraphQL, Node.js, and MongoDB.

## Features

- 🚚 Comprehensive shipment management
- 📊 Grid and Tile views for data visualization
- 🔐 Role-based authentication (Admin/Employee)
- 📱 Responsive design with Material-UI
- ⚡ GraphQL API with performance optimizations
- 🎨 Beautiful and intuitive user interface

## Tech Stack

### Frontend
- React 18 with TypeScript
- Material-UI (MUI) v5
- Apollo Client for GraphQL
- React Router v6
- Vite for build tooling
- Framer Motion for animations

### Backend
- Node.js with Express
- Apollo Server for GraphQL
- MongoDB with Mongoose
- JWT Authentication
- DataLoader for performance optimization

## Getting Started

### Prerequisites
- Node.js 18+ installed
- MongoDB instance (local or cloud)
- Git

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd tms-app
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:

**Backend** (`backend/.env`):
```env
MONGODB_URI=mongodb://localhost:27017/tms
JWT_SECRET=your-secret-key-here
PORT=4000
NODE_ENV=development
```

**Frontend** (`frontend/.env`):
```env
VITE_GRAPHQL_URI=http://localhost:4000/graphql
```

4. Seed the database:
```bash
cd backend
npm run seed
```

5. Start the development servers:
```bash
# From root directory
npm run dev
```

Frontend will run on http://localhost:5173
Backend will run on http://localhost:4000

## Default Credentials

**Admin Account:**
- Email: admin@tms.com
- Password: Admin123!

**Employee Account:**
- Email: employee@tms.com
- Password: Employee123!

## Project Structure

```
tms-app/
├── frontend/          # React frontend application
├── backend/           # Node.js GraphQL backend
├── package.json       # Root package.json with workspaces
└── README.md          # This file
```

## Features Implemented

### Frontend
- ✅ Beautiful login/register page with animations
- ✅ Responsive hamburger menu with sub-menus (Dashboard, Shipments, Reports, Users, Settings)
- ✅ Horizontal navigation menu with quick access items
- ✅ Grid view with 11 columns displaying all shipment details
- ✅ Tile view with beautiful cards showing essential information
- ✅ Bun button (3-dot menu) on each tile with Edit, Flag, and Delete actions
- ✅ Detailed view with expandable information when clicking a shipment
- ✅ Navigation back to tile/grid view from detailed view
- ✅ Filters for status and flagged shipments
- ✅ Search functionality
- ✅ Pagination for both views
- ✅ Role-based access control (Admin can delete, Employee cannot)

### Backend
- ✅ GraphQL API with Apollo Server
- ✅ MongoDB database with Mongoose ODM
- ✅ User authentication with JWT
- ✅ Role-based authorization (Admin/Employee)
- ✅ Shipment data model with comprehensive fields
- ✅ Queries: List shipments with filters, Get single shipment, Search shipments
- ✅ Mutations: Create, Update, Delete, Toggle Flag
- ✅ Pagination and sorting support
- ✅ DataLoader for performance optimization (N+1 query prevention)
- ✅ Proper error handling and validation
- ✅ Database indexing for performance

## Deployment

### Frontend (Vercel)
1. Push code to GitHub
2. Import repository to Vercel
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Add environment variable: `VITE_GRAPHQL_URI=<your-backend-url>/graphql`

### Backend (Railway/Render)
1. Push code to GitHub
2. Create new project on Railway or Render
3. Connect your GitHub repository
4. Set environment variables:
   - `MONGODB_URI`: Your MongoDB connection string
   - `JWT_SECRET`: A secure random string
   - `FRONTEND_URL`: Your Vercel frontend URL
   - `NODE_ENV`: production
5. Deploy

### MongoDB (MongoDB Atlas)
1. Create a free cluster on MongoDB Atlas
2. Add your IP to whitelist (or allow all: 0.0.0.0/0)
3. Create a database user
4. Get connection string and add to backend environment

## Live Demo

- **Application URL**: http://localhost:5173 (local)
- **GraphQL API**: http://localhost:4000/graphql (local)
- **GraphQL Playground**: Access via browser at http://localhost:4000/graphql

## Screenshots

The application includes:
- Modern login page with gradient background
- Responsive sidebar navigation with collapsible sub-menus
- Horizontal top navigation bar with user profile and notifications
- Grid view with comprehensive data display
- Tile view with beautiful card layouts
- Detailed shipment view with all information
- Action menus on each shipment

## Performance Optimizations

1. **DataLoader**: Implements batching and caching for database queries
2. **Database Indexing**: Optimized indexes on frequently queried fields
3. **GraphQL**: Efficient data fetching with no over-fetching
4. **Pagination**: Limits data transfer and improves load times
5. **Code Splitting**: React lazy loading for optimal bundle size
6. **Caching**: Apollo Client cache for reduced network requests

## License

MIT
