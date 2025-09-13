# Overview

FarmGuard Pro is a secure, role-based full-stack livestock management portal designed for farm managers, staff, and veterinarians. The application enables users to log antimicrobial treatments, track withdrawal periods, monitor compliance with Maximum Residue Limits (MRL), and receive AI-powered drug recommendations. The system focuses on regulatory compliance and food safety in livestock management.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React + TypeScript**: Modern component-based UI with type safety
- **Wouter**: Lightweight client-side routing for single-page application navigation
- **Tailwind CSS + shadcn/ui**: Utility-first styling with pre-built component primitives using "new-york" theme
- **TanStack Query**: Server state management for data fetching, caching, and synchronization
- **React Hook Form + Zod**: Form handling with schema validation
- **Vite**: Fast development server and build tool with hot module replacement

## Backend Architecture
- **Express.js**: RESTful API server with middleware-based request processing
- **JWT Authentication**: Stateless authentication with bcrypt password hashing
- **Role-based Access Control**: Three user roles (MANAGER, STAFF, VETERINARIAN) with permission-based route protection
- **Database Layer**: Abstracted storage interface allowing for flexible database implementations
- **Error Handling**: Centralized error processing with appropriate HTTP status codes

## Data Storage
- **Drizzle ORM**: Type-safe database queries and migrations with PostgreSQL dialect
- **Neon Database**: Serverless PostgreSQL with connection pooling
- **Schema Design**: Core entities include users, animals, drugs, and treatments with proper foreign key relationships
- **Withdrawal Period Calculation**: Automated computation of withdrawal end dates based on drug properties and treatment dates

## Authentication & Authorization
- **JWT Token System**: 7-day expiration with Bearer token authentication
- **Password Security**: bcrypt with salt rounds for secure password storage
- **Role-based Routes**: Protected endpoints based on user roles and permissions
- **Session Management**: Client-side token storage with automatic authentication state management

## AI Integration
- **Rule-based Recommendations**: Built-in drug recommendation engine based on diagnosis and animal species
- **Extensible Design**: Architecture supports future integration with external AI services (OpenAI, etc.)
- **Confidence Scoring**: Recommendations include confidence levels and reasoning for transparency

## Compliance & Monitoring
- **Withdrawal Period Tracking**: Automated monitoring of active treatments and withdrawal status
- **MRL Compliance**: Built-in support for Maximum Residue Limit tracking and alerts
- **Audit Trail**: Comprehensive logging of all treatment activities and user actions
- **Dashboard Analytics**: Real-time statistics and compliance metrics

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL database with WebSocket support
- **Drizzle Kit**: Database migration and schema management tools

## UI Component Libraries
- **Radix UI**: Headless, accessible component primitives for complex UI elements
- **Lucide React**: Icon library for consistent iconography
- **class-variance-authority**: Type-safe component variant management

## Development Tools
- **Replit Integration**: Development environment with Cartographer and dev banner plugins
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind compilation

## Authentication Libraries
- **jsonwebtoken**: JWT token creation and verification
- **bcrypt**: Password hashing and comparison utilities

## Form & Validation
- **React Hook Form**: Performant form library with minimal re-renders
- **Zod**: TypeScript-first schema validation for forms and API data

## Date & Time
- **date-fns**: Modern date utility library for withdrawal period calculations and formatting