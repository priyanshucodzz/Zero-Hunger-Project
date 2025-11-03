# Zero Hunger Backend API

Food Waste to Hunger Relief Platform - Backend REST API with Socket.io real-time updates.

## Features

- ✅ JWT Authentication with role-based access control
- ✅ Donation management with geospatial queries
- ✅ NGO/Organization registration and matching
- ✅ Claim and delivery workflow
- ✅ Real-time notifications via Socket.io
- ✅ Volunteer tracking with live location updates
- ✅ Impact metrics and dashboard data
- ✅ Multi-language support ready

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Real-time**: Socket.io
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: Zod
- **Logging**: Winston
- **Security**: Helmet, CORS, Rate Limiting

## Prerequisites

- Node.js >= 18.0.0
- MongoDB (local or MongoDB Atlas)
- npm or yarn

## Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Configure environment variables**:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/zero-hunger
JWT_SECRET=your-secret-key-change-this
CORS_ORIGIN=http://localhost:5173
```

3. **Start MongoDB** (if running locally):
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

4. **Run the server**:

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

## API Documentation

See [API_CONTRACTS.md](../API_CONTRACTS.md) for complete API documentation.

### Base URL
```
http://localhost:5000/api/v1
```

### Health Check
```bash
curl http://localhost:5000/healthz
```

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   ├── donationController.js
│   │   ├── claimController.js
│   │   ├── deliveryController.js
│   │   ├── organizationController.js
│   │   ├── userController.js
│   │   └── metricsController.js
│   ├── middleware/
│   │   ├── auth.js              # JWT verification
│   │   ├── errorHandler.js      # Global error handler
│   │   └── validate.js          # Zod validation
│   ├── models/
│   │   ├── User.js
│   │   ├── Organization.js
│   │   ├── Donation.js
│   │   ├── Claim.js
│   │   ├── Delivery.js
│   │   └── Feedback.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── donationRoutes.js
│   │   ├── claimRoutes.js
│   │   ├── deliveryRoutes.js
│   │   ├── organizationRoutes.js
│   │   ├── userRoutes.js
│   │   └── metricsRoutes.js
│   ├── socket/
│   │   └── socketHandler.js     # Socket.io events
│   ├── utils/
│   │   ├── logger.js            # Winston logger
│   │   ├── jwt.js               # JWT helpers
│   │   └── geoUtils.js          # Geospatial utilities
│   ├── app.js                   # Express app setup
│   └── server.js                # Server entry point
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Key Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/otp/request` - Request OTP
- `POST /api/v1/auth/otp/verify` - Verify OTP
- `GET /api/v1/auth/me` - Get current user

### Donations
- `POST /api/v1/donations` - Create donation
- `GET /api/v1/donations` - List donations (with geo filter)
- `GET /api/v1/donations/:id` - Get donation details
- `PATCH /api/v1/donations/:id/status` - Update status

### Claims
- `POST /api/v1/donations/:id/claims` - Claim donation
- `GET /api/v1/donations/:id/claims` - Get claims
- `PATCH /api/v1/claims/:id` - Approve/reject claim

### Deliveries
- `POST /api/v1/deliveries` - Assign volunteer
- `GET /api/v1/deliveries/:id` - Get delivery details
- `PATCH /api/v1/deliveries/:id/status` - Update status
- `PATCH /api/v1/deliveries/:id/track` - Update location

### Organizations
- `POST /api/v1/orgs` - Register NGO
- `GET /api/v1/orgs` - List NGOs (with geo filter)
- `GET /api/v1/orgs/:id` - Get NGO details

### Metrics
- `GET /api/v1/metrics/summary` - Impact dashboard data
- `GET /api/v1/metrics/heatmap` - Donation heatmap

## Socket.io Events

### Client → Server
- `subscribe:geo` - Subscribe to geo-based updates
- `delivery:location:update` - Volunteer location update

### Server → Client
- `donation:new` - New donation posted
- `donation:status` - Donation status changed
- `claim:new` - New claim received
- `delivery:status` - Delivery status changed
- `delivery:location` - Volunteer location update

## Testing

### Manual Testing with cURL

**Register a user**:
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "phone": "+919876543210",
    "email": "john@example.com",
    "password": "password123",
    "role": "donor"
  }'
```

**Create a donation** (requires JWT token):
```bash
curl -X POST http://localhost:5000/api/v1/donations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "foodType": "Rice & Curry",
    "veg": true,
    "quantityKg": 10,
    "servings": 50,
    "expiresAt": "2025-10-08T22:00:00Z",
    "pickupAddress": "123 Main St",
    "geo": { "lat": 28.6139, "lng": 77.2090 },
    "packaged": true
  }'
```

## Deployment

### Render (Recommended)

1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Configure:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment Variables**: Add all from `.env.example`

### MongoDB Atlas Setup

1. Create a free cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a database user
3. Whitelist IP addresses (or allow all: `0.0.0.0/0`)
4. Get connection string and update `MONGO_URI`

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/zero-hunger` |
| `JWT_SECRET` | Secret for JWT signing | **Required** |
| `JWT_EXPIRES_IN` | JWT expiration time | `7d` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:5173` |
| `LOG_LEVEL` | Winston log level | `info` |

## Security Best Practices

- ✅ JWT tokens with expiration
- ✅ Password hashing with bcrypt
- ✅ Rate limiting on all routes
- ✅ Helmet for security headers
- ✅ CORS configuration
- ✅ Input validation with Zod
- ✅ MongoDB injection prevention (Mongoose)

## Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution**: Ensure MongoDB is running or check `MONGO_URI` in `.env`

### JWT Authentication Error
```
Error: Invalid or expired token
```
**Solution**: Check `JWT_SECRET` is set and token is valid

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution**: Change `PORT` in `.env` or kill the process using port 5000

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License
