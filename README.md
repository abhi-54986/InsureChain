# Blockchain-Based Insurance Claim System

A comprehensive, production-quality SaaS web application for managing insurance claims with blockchain technology integration.

## 🌟 Features

### Core Functionality
- **Multi-Role Authentication**: Secure JWT-based authentication for Policyholders, Agents, and Administrators
- **Claim Management**: Complete workflow from claim submission to approval/rejection
- **Blockchain Integration**: Cryptographic hashing and immutable transaction recording
- **Document Upload**: Secure file upload and storage for claim documentation
- **Role-Based Access Control**: Granular permissions for different user types
- **Real-Time Status Tracking**: Live updates on claim processing status
- **Analytics Dashboard**: Comprehensive metrics and visualizations for administrators

### User Roles

#### Policyholder
- Submit new insurance claims with supporting documents
- Track claim status in real-time
- View policy information
- Access blockchain transaction history

#### Agent
- Review and process pending claims
- Approve or reject claims with notes
- Request additional information from policyholders
- View blockchain verification trail

#### Administrator
- View system-wide analytics and metrics
- Manage all users and claims
- Access comprehensive blockchain ledger
- Monitor system performance and statistics

## 🏗️ Architecture

### Frontend
- **Framework**: React + Vite
- **Styling**: TailwindCSS + Shadcn UI
- **State Management**: React Query (TanStack Query)
- **Routing**: Wouter
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts

### Backend
- **Runtime**: Node.js + Express.js
- **Database**: In-memory storage (upgradeable to PostgreSQL)
- **Authentication**: JWT with bcrypt password hashing
- **File Upload**: Multer
- **Blockchain**: Simulated smart contract interaction with SHA-256 hashing

### Key Technologies
- TypeScript for type safety
- Drizzle ORM schemas
- Role-based authorization middleware
- Cryptographic hash generation for blockchain simulation

## 📁 Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── lib/           # Utilities and auth
│   │   └── App.tsx        # Main app component
├── server/                # Backend Express application
│   ├── routes.ts          # API endpoints
│   ├── storage.ts         # Data storage layer
│   ├── auth.ts            # Authentication utilities
│   └── blockchain.ts      # Blockchain simulation service
├── shared/                # Shared types and schemas
│   └── schema.ts          # Database schemas and types
└── uploads/               # File storage directory
```

## 🚀 Getting Started

### Demo Credentials

**Administrator**
- Email: admin@example.com
- Password: admin123

**Agent**
- Email: agent@example.com
- Password: agent123

**Policyholder**
- Email: user@example.com
- Password: user123

### Local Development

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Access the application at `http://localhost:5000`

## 🔐 Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- Role-based access control (RBAC)
- Secure file upload validation
- API endpoint authorization
- Audit logging for all actions

## 🔗 Blockchain Integration

The system uses a simulated blockchain layer that:
- Generates cryptographic SHA-256 hashes for claim data
- Records all claim actions as immutable transactions
- Provides transaction hash verification
- Simulates block numbers and smart contract execution

**Future Enhancement**: Can be upgraded to connect with actual blockchain networks (Ethereum, Polygon, Hyperledger)

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Claims
- `GET /api/claims/my-claims` - Get user's claims
- `GET /api/claims/pending` - Get pending claims (Agent/Admin)
- `GET /api/claims/all` - Get all claims (Admin)
- `GET /api/claims/:id` - Get claim details
- `POST /api/claims` - Create new claim
- `PATCH /api/claims/:id/status` - Update claim status (Agent/Admin)

### Policies
- `GET /api/policies/my-policies` - Get user's policies

### Users
- `GET /api/users` - Get all users (Admin)

### Blockchain
- `GET /api/transactions` - Get blockchain transactions

## 🎨 Design System

The application follows a professional Material Design system with:
- Consistent color palette (Professional blue primary, status-based colors)
- Inter font family for clean typography
- Responsive layouts for all screen sizes
- Dark mode support
- Accessible UI components
- Subtle animations and interactions

## 📈 Analytics & Reporting

Administrators have access to:
- Total claims and user statistics
- Approval/rejection ratios
- Claims by type and status distribution
- Processing time metrics
- Visual charts and graphs

## 🔄 Data Flow

1. **Claim Submission**: User submits claim → Stored in database → Blockchain hash generated → Transaction recorded
2. **Claim Review**: Agent reviews → Updates status → Blockchain transaction created → User notified
3. **Verification**: All actions logged in blockchain ledger for transparency

## 🚢 Deployment

The application is ready for deployment with:
- Frontend optimized build
- Backend API server
- File upload handling
- Environment variable configuration
- Production-ready error handling

## 📝 License

This project is built as a demonstration of a blockchain-based insurance claim management system.

## 🤝 Contributing

This is a complete MVP implementation. Future enhancements can include:
- Real blockchain network integration (Ethereum/Polygon)
- Email notifications for claim updates
- Two-factor authentication (2FA)
- Advanced analytics and reporting
- Mobile application
- Integration with external insurance systems
