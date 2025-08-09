# BetFree - Gambling Recovery Companion

## Overview

BetFree is a personal companion web application designed to help individuals overcome gambling addiction through progress tracking, urge management, and community support. The application provides a comprehensive suite of tools including streak counters, urge logging with analytics, motivational content, and accountability partner features. Built as a full-stack web application with mobile-responsive design, it serves as a digital support system for gambling recovery.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and component-based architecture
- **Build Tool**: Vite for fast development and optimized production builds
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent, accessible design
- **Styling**: Tailwind CSS with custom CSS variables for theming and responsive design
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod for validation
- **Charts**: Chart.js for urge tracking visualizations

### Backend Architecture
- **Runtime**: Node.js with Express.js server framework
- **Language**: TypeScript for type safety across the entire stack
- **Session Management**: Express sessions with memory store for user authentication
- **Email Service**: Nodemailer for accountability partner notifications
- **Password Security**: bcrypt for password hashing
- **API Design**: RESTful API endpoints with consistent error handling

### Database Layer
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL (currently configured for Neon/serverless PostgreSQL)
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Tables**: Users, urges, favorites, and accountability_partners with proper foreign key relationships

### Authentication & Security
- **Authentication**: Custom session-based authentication (not using Supabase auth despite initial configuration)
- **Password Security**: bcrypt hashing with salt rounds
- **Session Storage**: Memory-based session store with configurable expiration
- **CORS**: Configured for development with credential support

### Data Models
- **Users**: Core user data with start_date for streak calculation, motivation messages, and relapse tracking
- **Urges**: Timestamped entries with intensity ratings (1-10), trigger categorization, and optional notes
- **Favorites**: User-specific content preferences for motivational materials
- **Accountability Partners**: Contact information for support network with invitation status tracking

### External Dependencies
- **Email Service**: SMTP-based email delivery for accountability notifications
- **Static Content**: JSON-based motivational content (quotes, facts, success stories) stored locally
- **Development Tools**: Replit integration for cloud development environment

### Application Features
- **Progress Tracking**: Automatic calculation of gambling-free days from user start date
- **Urge Management**: Comprehensive logging system with intensity tracking and trigger identification
- **Analytics**: 30-day urge pattern visualization using Chart.js
- **Motivation System**: Curated daily tips and searchable motivation library
- **Accountability Network**: Email-based partner notification system
- **Relapse Handling**: Streak reset functionality with historical tracking
- **Mobile Responsive**: Dual navigation system (sidebar for desktop, bottom nav for mobile)

## External Dependencies

### Core Runtime Dependencies
- **@tanstack/react-query**: Server state management and caching
- **react**: Frontend framework
- **express**: Backend web framework
- **drizzle-orm**: Type-safe database ORM
- **@neondatabase/serverless**: PostgreSQL serverless driver
- **bcrypt**: Password hashing
- **nodemailer**: Email delivery service
- **chart.js**: Data visualization for urge tracking

### UI Component Libraries
- **@radix-ui/***: Accessible UI primitives for form controls, dialogs, and interactive elements
- **wouter**: Lightweight routing library
- **react-hook-form**: Form state management
- **@hookform/resolvers**: Form validation integration
- **zod**: Schema validation
- **tailwindcss**: Utility-first CSS framework

### Development Dependencies
- **vite**: Build tool and development server
- **typescript**: Type checking and compilation
- **tsx**: TypeScript execution for development
- **esbuild**: Fast JavaScript bundler for production builds

### Environment Configuration
- **DATABASE_URL**: PostgreSQL connection string
- **SESSION_SECRET**: Session encryption key
- **EMAIL_SMTP**: SMTP server configuration
- **EMAIL_USER**: Email service authentication
- **EMAIL_PASS**: Email service password
- **NODE_ENV**: Environment specification

### Third-Party Services
- **Neon Database**: Serverless PostgreSQL hosting
- **SMTP Email Provider**: For accountability partner notifications (Gmail or other SMTP service)
- **Replit**: Cloud development and hosting platform