# Blockchain-Based Insurance Claim System

## Project Overview
A comprehensive SaaS web application for managing insurance claims with blockchain technology integration. The system provides secure, transparent, and efficient claim verification and approval processes for insurance companies and policyholders.

## Architecture

### Tech Stack
- **Frontend**: React + Vite + TailwindCSS + Shadcn UI
- **Backend**: Node.js + Express.js
- **Database**: In-memory storage (MemStorage) - upgradeable to PostgreSQL
- **Authentication**: JWT with bcrypt
- **Blockchain**: Simulated smart contracts with SHA-256 cryptographic hashing
- **State Management**: React Query (TanStack Query)
- **Routing**: Wouter
- **Forms**: React Hook Form + Zod validation

### Key Features
1. **Multi-Role Authentication System**
   - Policyholder, Agent, and Admin roles
   - JWT token-based authentication
   - Role-based access control (RBAC)

2. **Claim Management**
   - Complete claim submission workflow with file uploads
   - Agent review and approval/rejection process
   - Real-time status tracking with color-coded badges

3. **Blockchain Integration**
   - Cryptographic SHA-256 hashing for claim data
   - Immutable transaction recording
   - Blockchain ledger viewer with transaction verification

4. **Analytics Dashboard**
   - Admin metrics and visualizations
   - Claim statistics and approval rates
   - User management interface

## Project Structure

```
├── client/                     # Frontend React application
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── app-sidebar.tsx
│   │   │   ├── status-badge.tsx
│   │   │   ├── theme-provider.tsx
│   │   │   └── theme-toggle.tsx
│   │   ├── pages/             # Page components
│   │   │   ├── login.tsx
│   │   │   ├── register.tsx
│   │   │   ├── policyholder-dashboard.tsx
│   │   │   ├── agent-dashboard.tsx
│   │   │   ├── admin-dashboard.tsx
│   │   │   ├── new-claim.tsx
│   │   │   ├── claims-list.tsx
│   │   │   ├── claim-detail.tsx
│   │   │   ├── policies.tsx
│   │   │   ├── blockchain-ledger.tsx
│   │   │   └── users-management.tsx
│   │   ├── lib/
│   │   │   ├── auth.tsx          # Auth context and hooks
│   │   │   └── queryClient.ts    # React Query setup
│   │   └── App.tsx               # Main app with routing
│   └── index.html
├── server/                     # Backend Express application
│   ├── routes.ts              # All API endpoints
│   ├── storage.ts             # Data storage layer (MemStorage)
│   ├── auth.ts                # JWT auth utilities
│   └── blockchain.ts          # Blockchain simulation service
├── shared/
│   └── schema.ts              # Shared TypeScript types and Drizzle schemas
├── uploads/                   # File upload storage
├── design_guidelines.md       # Design system documentation
└── README.md                  # Project documentation
```

## Database Schema

### Tables
1. **users** - User accounts (policyholder, agent, admin)
2. **policies** - Insurance policies linked to users
3. **claims** - Insurance claims with status tracking
4. **documents** - Uploaded files for claims
5. **transactions** - Blockchain transaction records
6. **audit_logs** - System audit trail

### Relationships
- One user → many claims
- One policy → many claims
- One claim → many documents
- One claim → many blockchain transactions

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and receive JWT

### Claims
- `GET /api/claims/my-claims` - Get current user's claims
- `GET /api/claims/pending` - Get pending claims (Agent/Admin only)
- `GET /api/claims/all` - Get all claims (Admin only)
- `GET /api/claims/:id` - Get claim details
- `POST /api/claims` - Create new claim with file uploads
- `PATCH /api/claims/:id/status` - Update claim status (Agent/Admin only)

### Policies
- `GET /api/policies/my-policies` - Get user's policies

### Users
- `GET /api/users` - Get all users (Admin only)

### Blockchain
- `GET /api/transactions` - Get blockchain transaction ledger

## Authentication Flow
1. User registers/logs in
2. Server generates JWT token
3. Token stored in localStorage
4. Token included in all API requests (Authorization header)
5. Server validates token and checks role permissions

## Blockchain Flow
1. Claim created → Generate SHA-256 hash
2. Record transaction on blockchain (simulated)
3. Store transaction hash, block number
4. All status changes recorded as new transactions
5. Immutable audit trail for transparency

## Demo Credentials

**Administrator**
- Email: admin@example.com
- Password: admin123

**Agent**
- Email: agent@example.com  
- Password: agent123

**Policyholder**
- Email: user@example.com
- Password: user123

## Recent Changes
- Implemented complete schema with all required tables
- Built all frontend components with Shadcn UI and TailwindCSS
- Implemented JWT authentication with role-based access control
- Created blockchain simulation service with cryptographic hashing
- Built complete API layer with all CRUD operations
- Added file upload functionality with Multer
- Implemented React Query for data fetching and caching
- Created role-specific dashboards for all user types
- Added blockchain ledger viewer with transaction details
- Implemented claim review workflow for agents

## User Preferences
- Design follows Material Design Enterprise variant
- Professional blue color scheme (#3B82F6)
- Status colors: Yellow (pending), Green (approved), Red (rejected)
- Dark mode support implemented
- Responsive design for all screen sizes

## Next Steps for Production
1. Replace MemStorage with PostgreSQL database
2. Deploy smart contracts to Ethereum/Polygon testnet
3. Integrate Metamask for wallet connection
4. Add AWS S3 for document storage
5. Implement email notifications (Nodemailer)
6. Add two-factor authentication (2FA)
7. Create comprehensive API documentation (Swagger)
8. Add unit and integration tests
9. Set up CI/CD pipeline
10. Deploy to production (Frontend: Vercel, Backend: AWS/Render)
