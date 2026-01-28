import express from 'express';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import cors from 'cors';
import compression from 'compression';
import dotenv from 'dotenv';
import { connectDB } from './config/database.js';
import { typeDefs } from './graphql/typeDefs.js';
import { resolvers } from './graphql/resolvers.js';
import { Context, createLoaders } from './graphql/context.js';
import { verifyToken } from './utils/auth.js';
import { User } from './models/User.js';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 4000;
const NODE_ENV = process.env.NODE_ENV || 'development';

async function startServer() {
  // Connect to MongoDB
  await connectDB();

  const app = express();

  // Middleware
  app.use(compression());

  // Create Apollo Server
  const server = new ApolloServer<Context>({
    typeDefs,
    resolvers,
    formatError: (error) => {
      console.error('GraphQL Error:', error);
      return error;
    },
    introspection: true, // Enable GraphQL Playground in production
  });

  await server.start();

  // Apply Apollo middleware with context
  app.use(
    '/graphql',
    cors<cors.CorsRequest>({
      origin: NODE_ENV === 'production'
        ? process.env.FRONTEND_URL || '*'
        : '*',
      credentials: true,
    }),
    express.json(),
    expressMiddleware(server, {
      context: async ({ req }): Promise<Context> => {
        // Get token from Authorization header
        const token = req.headers.authorization?.replace('Bearer ', '') || '';

        let user = null;

        if (token) {
          const decoded = verifyToken(token);
          if (decoded) {
            user = await User.findById(decoded.userId);
          }
        }

        // Create DataLoader instances for this request
        const loaders = createLoaders();

        return {
          user,
          loaders,
        };
      },
    })
  );

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: NODE_ENV,
    });
  });

  // Root endpoint
  app.get('/', (req, res) => {
    res.json({
      message: 'TMS GraphQL API',
      graphql: '/graphql',
      health: '/health',
    });
  });

  app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════╗
║                                               ║
║  🚀 TMS GraphQL API Server Running            ║
║                                               ║
║  📍 Local:    http://localhost:${PORT}        ║
║  🔗 GraphQL:  http://localhost:${PORT}/graphql ║
║  ❤️  Health:   http://localhost:${PORT}/health  ║
║  🌍 Environment: ${NODE_ENV.padEnd(27)}   ║
║                                               ║
╚═══════════════════════════════════════════════╝
    `);
  });
}

// Start the server
startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
