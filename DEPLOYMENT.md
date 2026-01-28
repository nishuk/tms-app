# TMS Deployment Guide

This guide will help you deploy the Transportation Management System to production.

## Prerequisites

- GitHub account
- MongoDB Atlas account (free tier available)
- Vercel account (for frontend)
- Railway or Render account (for backend)

## Step 1: Prepare MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user:
   - Database Access → Add New Database User
   - Choose password authentication
   - Save username and password
4. Whitelist IP addresses:
   - Network Access → Add IP Address
   - Add `0.0.0.0/0` to allow all (or specific IPs for better security)
5. Get connection string:
   - Database → Connect → Connect your application
   - Copy connection string
   - Replace `<password>` with your database password
   - Replace `<dbname>` with `tms`

## Step 2: Deploy Backend (Railway)

### Option A: Railway

1. Go to [Railway](https://railway.app/)
2. Click "New Project" → "Deploy from GitHub repo"
3. Connect your GitHub account and select the repository
4. Select the `backend` folder as the root directory
5. Add environment variables:
   ```
   MONGODB_URI=<your-mongodb-atlas-connection-string>
   JWT_SECRET=<generate-a-secure-random-string-here>
   NODE_ENV=production
   FRONTEND_URL=<will-be-added-after-frontend-deployment>
   PORT=4000
   ```
6. Deploy
7. Copy the generated URL (e.g., `https://your-app.railway.app`)

### Option B: Render

1. Go to [Render](https://render.com/)
2. Click "New" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - Name: `tms-backend`
   - Root Directory: `backend`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
5. Add environment variables (same as Railway)
6. Deploy
7. Copy the generated URL

## Step 3: Deploy Frontend (Vercel)

1. Go to [Vercel](https://vercel.com/)
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. Configure:
   - Framework Preset: Vite
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Add environment variable:
   ```
   VITE_GRAPHQL_URI=<your-backend-url>/graphql
   ```
   Example: `https://your-app.railway.app/graphql`
6. Deploy
7. Copy the generated URL (e.g., `https://your-app.vercel.app`)

## Step 4: Update Backend with Frontend URL

1. Go back to Railway/Render
2. Update environment variable:
   ```
   FRONTEND_URL=<your-vercel-url>
   ```
3. Redeploy backend

## Step 5: Seed Production Database

1. Connect to your backend via SSH or use a local connection
2. Update backend/.env with production MongoDB URI
3. Run: `npm run seed`
4. This will create:
   - Admin user: admin@tms.com / Admin123!
   - Employee user: employee@tms.com / Employee123!
   - 50 sample shipments

## Step 6: Test Deployment

1. Visit your Vercel URL
2. Try logging in with demo credentials
3. Test all features:
   - Grid view
   - Tile view
   - Detailed view
   - Filtering
   - Flag/unflag shipments
   - Delete shipments (admin only)

## Environment Variables Summary

### Backend
- `MONGODB_URI`: MongoDB Atlas connection string
- `JWT_SECRET`: Secure random string (use `openssl rand -base64 32`)
- `NODE_ENV`: `production`
- `FRONTEND_URL`: Vercel deployment URL
- `PORT`: `4000`

### Frontend
- `VITE_GRAPHQL_URI`: Backend GraphQL endpoint

## Security Considerations

1. **JWT Secret**: Use a strong, random secret key
2. **MongoDB**: Use strong password and IP whitelisting
3. **CORS**: Configure proper CORS settings in production
4. **Environment Variables**: Never commit .env files
5. **HTTPS**: Ensure both frontend and backend use HTTPS

## Troubleshooting

### Backend won't start
- Check MongoDB connection string
- Verify all environment variables are set
- Check logs for specific errors

### Frontend can't connect to backend
- Verify VITE_GRAPHQL_URI is correct
- Check CORS settings in backend
- Ensure backend is deployed and running

### Authentication issues
- Verify JWT_SECRET is the same across all backend instances
- Clear browser localStorage and try again

## Monitoring

### Railway
- View logs: Project → Deployments → View Logs
- Metrics: Project → Metrics

### Vercel
- View logs: Project → Deployments → View Function Logs
- Analytics: Project → Analytics

### MongoDB Atlas
- Monitor: Cluster → Metrics
- Database size and performance

## Scaling

### Backend
- Railway: Upgrade plan for more resources
- Add horizontal scaling with load balancer

### Frontend
- Vercel automatically scales
- Optimize bundle size with code splitting

### Database
- MongoDB Atlas: Upgrade cluster tier
- Add read replicas for better performance
- Implement caching layer (Redis)

## Cost Estimation

### Free Tier Limits
- **MongoDB Atlas**: 512MB storage
- **Railway**: $5 free credit monthly
- **Vercel**: Unlimited deployments
- **Total**: Can run completely free for testing/portfolio

### Paid Plans (if needed)
- **MongoDB Atlas**: Starts at $9/month
- **Railway**: Pay as you go ($0.000231/GB-hour)
- **Vercel**: Pro at $20/month

## Support

For issues or questions:
1. Check logs in respective platforms
2. Review error messages
3. Verify environment variables
4. Test locally first

## Next Steps

After deployment:
1. Share live URL with hiring manager
2. Update GitHub README with live links
3. Test all features in production
4. Monitor for any errors
5. Prepare to discuss architecture in interview
