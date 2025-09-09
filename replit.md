# Overview

FriendlyFire is a social competition app that allows users to create and participate in challenges with friends. The platform supports multiple challenge types including numeric tracking (steps, pages read, minutes exercised), boolean completion, and photo-based challenges. Users can join public challenges, compete with friends, track their progress in real-time, and view live leaderboards.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built with React and TypeScript using a modern component-based architecture. The application uses shadcn/ui components for a consistent design system with Tailwind CSS for styling. The UI features glassmorphism effects and a warm color palette with fonts from Google Fonts (Lora, Space Grotesk, Geist).

State management is handled through React Query (@tanstack/react-query) for server state and custom React hooks for local state. Client-side routing is implemented with Wouter, a lightweight alternative to React Router. The authentication system uses a context provider pattern with protected routes.

The component architecture follows atomic design principles with reusable UI components, feature-specific components (ChallengeCard, Leaderboard, FriendsPanel), and page-level components. Real-time updates are handled through a custom WebSocket hook that connects to the backend for live notifications and progress updates.

## Backend Architecture

The backend uses Express.js with TypeScript, following a RESTful API design pattern. The server implements session-based authentication using Passport.js with local strategy, storing sessions in PostgreSQL via connect-pg-simple.

The API structure includes:
- Authentication routes (/api/login, /api/register, /api/logout)
- Challenge management (/api/challenges)
- Progress tracking (/api/progress)
- Friend system (/api/friends)
- User search and notifications (/api/users, /api/notifications)

File uploads are handled with Multer, supporting image uploads up to 5MB with validation for JPEG, PNG, and WebP formats. The backend includes WebSocket support for real-time features like live leaderboards and instant notifications.

## Database Design

The application uses PostgreSQL with Drizzle ORM for type-safe database operations. The schema includes:

- Users table with authentication, profile, and points tracking
- Challenges table supporting multiple challenge types with configurable targets
- Challenge participants for tracking user enrollment and progress
- Progress entries for detailed activity logging with optional photo uploads
- Friendships table for managing friend relationships and requests
- Notifications system for real-time user alerts

The database design supports flexible challenge types through a type field and optional target values, allowing for numeric, boolean, and photo-based challenges.

## Authentication & Security

Authentication uses Passport.js with local strategy and bcrypt for password hashing. Sessions are stored in PostgreSQL and configured for production security with secure cookies. The application implements input validation using Zod schemas and includes CORS configuration for API access.

File upload security includes type validation, size limits, and secure storage paths. The API uses Express rate limiting and proper error handling throughout.

# External Dependencies

## Database
- **PostgreSQL**: Primary database using Neon serverless PostgreSQL
- **Drizzle ORM**: Type-safe database operations and migrations
- **connect-pg-simple**: PostgreSQL session store for Express sessions

## Authentication & Security
- **Passport.js**: Authentication middleware with local strategy
- **bcrypt**: Password hashing (via crypto.scrypt)
- **express-session**: Session management
- **Zod**: Runtime type validation and schema validation

## File Handling & Media
- **Multer**: File upload middleware for image handling
- **Sharp**: Image processing (implied by file type validation)

## Real-time Communication
- **WebSocket (ws)**: Real-time bidirectional communication
- **Socket.io**: Enhanced WebSocket implementation with fallbacks

## Frontend State & UI
- **React Query**: Server state management and caching
- **Radix UI**: Accessible component primitives
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Pre-built component library
- **Wouter**: Lightweight client-side routing

## Development Tools
- **Vite**: Build tool and development server
- **TypeScript**: Type safety across the stack
- **ESBuild**: Fast bundling for production builds