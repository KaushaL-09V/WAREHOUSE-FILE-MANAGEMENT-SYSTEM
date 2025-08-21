# WarehouseTrack - File Management System

## Overview

WarehouseTrack is a comprehensive file management system designed for warehouse operations with barcode-based tracking. The application provides a hierarchical organization system using racks, shelves, and boxes to store files, with features for file registration, check-in/check-out operations, and barcode scanning capabilities. Built as a full-stack TypeScript application, it combines a React frontend with an Express.js backend and PostgreSQL database.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Framework**: Shadcn/ui components built on Radix UI primitives for consistent, accessible interface
- **Styling**: Tailwind CSS with custom CSS variables for theming and responsive design
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

### Backend Architecture
- **Framework**: Express.js with TypeScript for RESTful API development
- **Database ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **Authentication**: Replit Auth integration with OpenID Connect for secure user authentication
- **Session Management**: Express sessions with PostgreSQL session store for persistent user sessions
- **Database**: PostgreSQL via Neon Database with connection pooling

### Data Storage Architecture
The system implements a hierarchical storage model:
- **Users**: Authentication and profile management through Replit Auth
- **Racks**: Top-level storage containers with barcode identification
- **Shelves**: Mid-level containers within racks
- **Boxes**: Individual storage units within shelves
- **Files**: Documents/items stored in boxes with barcode tracking
- **File History**: Audit trail for all file operations (check-in/check-out/registration)

### Authentication & Authorization
- **Identity Provider**: Replit Auth with OpenID Connect protocol
- **Session Storage**: PostgreSQL-backed session store with configurable TTL
- **Route Protection**: Middleware-based authentication checks for all API endpoints
- **User Management**: Automatic user creation and profile synchronization

### API Structure
RESTful API design with the following endpoint categories:
- **Authentication**: `/api/auth/*` - User authentication and profile management
- **Racks**: `/api/racks` - CRUD operations for rack management
- **Shelves**: `/api/racks/:id/shelves` - Shelf management within racks
- **Boxes**: `/api/shelves/:id/boxes` - Box management within shelves
- **Files**: `/api/files` - File registration, search, and operations
- **Scanner**: `/api/files/barcode/:barcode` - Barcode-based file lookup
- **Statistics**: `/api/stats` - Dashboard analytics and reporting

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL database with automatic scaling
- **Database URL**: Environment-based configuration for connection management

### Authentication Services
- **Replit Auth**: OpenID Connect provider for user authentication
- **Session Management**: connect-pg-simple for PostgreSQL session storage

### Frontend UI Components
- **Radix UI**: Comprehensive set of accessible, unstyled UI primitives
- **Lucide React**: Feather-based icon library for consistent iconography
- **TanStack Query**: Server state management with caching and synchronization

### Development Tools
- **Drizzle Kit**: Database schema management and migration tools
- **TypeScript**: Type safety across the entire application stack
- **Vite**: Fast build tool with hot module replacement for development
- **ESBuild**: Production bundling for server-side code

### Runtime Environment
- **Node.js**: Server runtime with ES modules support
- **Replit Platform**: Deployment environment with integrated development features