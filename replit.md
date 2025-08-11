# Overview

This is a bilingual (Arabic/English) car marketplace application for Sudan called "سوق السودان للسيارات" (Sudan Car Market). The platform allows users to buy and sell cars with a commission-based business model where sellers pay a 5% commission before their listings go live. The application supports multiple car types, brands, and pricing in both USD and Sudanese Pounds (SDG), with a complete user management system and image upload functionality.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with pages for home, create post, and user profile
- **UI Framework**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS with custom color scheme (deep red, charcoal, silver-gray, gold accent)
- **State Management**: TanStack React Query for server state management
- **Form Handling**: React Hook Form with Zod validation
- **Internationalization**: Custom i18n system supporting Arabic (RTL) and English (LTR) with dynamic font switching

## Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with routes for users and car posts
- **File Uploads**: Multer middleware for image handling with file size limits (5MB)
- **Data Storage**: Currently using in-memory storage with interface abstraction for future database integration
- **Development**: Hot module replacement with Vite integration in development mode

## Data Storage Solutions
- **ORM**: Drizzle ORM configured for PostgreSQL
- **Database**: Neon Database (serverless PostgreSQL) as indicated by the connection setup
- **Schema**: Well-defined schema with users and car_posts tables including proper foreign key relationships
- **Migrations**: Drizzle Kit for database migrations and schema management
- **Session Storage**: PostgreSQL session storage using connect-pg-simple

## Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL backing store
- **User System**: Simple user identification with generated user IDs (SD-XXXXX format)
- **Authorization**: Basic role-based access where users can only modify their own posts
- **Security**: Input validation using Zod schemas and file type restrictions for uploads

## External Dependencies
- **Database**: Neon Database (@neondatabase/serverless) for PostgreSQL hosting
- **UI Components**: Extensive use of Radix UI primitives for accessible components
- **Styling**: Google Fonts for Noto Sans Arabic and Inter font families
- **Development Tools**: Replit integration with development banner and cartographer plugins
- **Build Tools**: ESBuild for production bundling and TypeScript compilation
- **File Processing**: Multer for multipart form data handling and image uploads