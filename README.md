# 🍲 Zero Hunger - Food Waste to Hunger Relief Platform

**SDG 2: Zero Hunger**

A real-time national food donation & distribution platform that connects donors (restaurants, hotels, households), receivers (NGOs, shelters, needy individuals), and volunteers to fight hunger and reduce food waste.

---

## 🎯 Problem Statement

Every day, tons of food is wasted by restaurants, hostels, and weddings while millions go hungry. This platform bridges the gap between surplus food and those in need.

---

## 💡 Solution

A comprehensive platform with:
- **AI-powered matching** → Suggests nearest NGO/receiver for donated food
- **Live tracking** → Real-time food availability and delivery status
- **Impact dashboard** → Food saved, people fed, CO₂ reduced
- **Multi-language support** → Accessible to rural and urban areas

---

## 🚀 Features

### Core Features
- ✅ **Donation Management** - Create, browse, and claim food donations
- ✅ **Real-time Notifications** - Socket.io powered instant updates
- ✅ **Geospatial Matching** - Find nearest donations/receivers using MongoDB 2dsphere
- ✅ **Volunteer Tracking** - Live location updates like Swiggy/Zomato
- ✅ **Impact Metrics** - Track kg saved, people fed, CO₂ reduced
- ✅ **Multi-language** - English & Hindi (easily extensible)
- ✅ **Role-based Access** - Donor, Receiver, Volunteer, Admin roles
- ✅ **JWT Authentication** - Secure with OTP support

### Advanced Features
- 🤖 **AI Matching Algorithm** - Score-based donation-receiver matching
- 📊 **Gamification** - Badges and leaderboards for engagement
- 🗺️ **Interactive Maps** - Leaflet-based donation heatmaps
- 📱 **Responsive Design** - Mobile-first, works on all devices
- 🔒 **Security** - Rate limiting, helmet, CORS, input validation

---

## 🛠 Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose (geospatial indexes)
- **Real-time**: Socket.io
- **Authentication**: JWT + bcrypt
- **Validation**: Zod
- **Logging**: Winston
- **Security**: Helmet, CORS, Rate Limiting

### Frontend
- **Framework**: React 18 + Vite
- **Styling**: Tailwind CSS
- **State**: Zustand
- **Data Fetching**: TanStack React Query
- **Routing**: React Router v6
- **Maps**: Leaflet + React-Leaflet
- **i18n**: react-i18next
- **Icons**: Lucide React
- **Notifications**: Sonner

### Deployment
- **Frontend**: Vercel
- **Backend**: Render / AWS
- **Database**: MongoDB Atlas

---

## 📁 Project Structure

```
ZERO-Hunger Project/
├── backend/                 # Node.js + Express API
│   ├── src/
│   │   ├── config/         # Database connection
│   │   ├── controllers/    # Business logic
│   │   ├── middleware/     # Auth, validation, error handling
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # API endpoints
│   │   ├── socket/         # Socket.io handlers
│   │   ├── utils/          # Helpers (logger, JWT, geo)
│   │   ├── app.js          # Express app
│   │   └── server.js       # Entry point
│   ├── package.json
│   └── README.md
│
├── frontend/               # React + Vite app
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Route pages
│   │   ├── lib/           # API & Socket clients
│   │   ├── store/         # Zustand stores
│   │   ├── i18n/          # Translations
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── README.md
│
├── API_CONTRACTS.md        # Complete API documentation
└── README.md              # This file
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18.0.0
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone & Install

```bash
cd "ZERO-Hunger Project"

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

**Backend** (`backend/.env`):
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/zero-hunger
JWT_SECRET=your-super-secret-key-change-this
CORS_ORIGIN=http://localhost:5173
```

**Frontend** (`frontend/.env`):
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_SOCKET_URL=http://localhost:5000
```

### 3. Start MongoDB

```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

### 4. Run the Application

**Terminal 1 - Backend**:
```bash
cd backend
npm run dev
```
Backend runs on `http://localhost:5000`

**Terminal 2 - Frontend**:
```bash
cd frontend
npm run dev
```
Frontend runs on `http://localhost:5173`

### 5. Open in Browser

Navigate to `http://localhost:5173`

---

## 📖 API Documentation

See [API_CONTRACTS.md](./API_CONTRACTS.md) for complete API documentation including:
- All REST endpoints
- Socket.io events
- Request/response examples
- Error codes
- Rate limits

### Key Endpoints

```
POST   /api/v1/auth/register          # Register user
POST   /api/v1/auth/login             # Login
GET    /api/v1/auth/me                # Get current user

POST   /api/v1/donations              # Create donation
GET    /api/v1/donations              # List donations (with geo filter)
GET    /api/v1/donations/:id          # Get donation details

POST   /api/v1/donations/:id/claims   # Claim donation
PATCH  /api/v1/claims/:id             # Approve/reject claim

POST   /api/v1/deliveries             # Assign volunteer
PATCH  /api/v1/deliveries/:id/track   # Update location

GET    /api/v1/metrics/summary        # Impact metrics
```

---

## 🗺️ User Flows

### Donor Flow
1. Register as Donor
2. Create donation (food type, quantity, location, expiry)
3. Receive claims from NGOs
4. Approve claim
5. Track volunteer delivery
6. View impact metrics

### Receiver (NGO) Flow
1. Register as Receiver
2. Browse nearby donations
3. Claim donation
4. Wait for approval
5. Receive food from volunteer
6. Provide feedback

### Volunteer Flow
1. Register as Volunteer
2. Get assigned to delivery
3. Pick up food from donor
4. Update live location
5. Deliver to receiver
6. Mark as delivered

---

## 📊 Database Schema

### Core Collections

**Users**
- Authentication & roles
- Location tracking
- Stats (donations, deliveries, impact)

**Organizations**
- NGO/shelter details
- Service area & capacity
- Verification status

**Donations**
- Food details (type, quantity, veg/non-veg)
- Location (2dsphere index)
- Status workflow
- Expiry tracking

**Claims**
- Donation-receiver mapping
- Approval workflow

**Deliveries**
- Volunteer assignment
- Route tracking
- Proof of delivery

---

## 🔒 Security Features

- ✅ JWT authentication with expiration
- ✅ Password hashing (bcrypt)
- ✅ Rate limiting (100 req/min)
- ✅ Helmet security headers
- ✅ CORS configuration
- ✅ Input validation (Zod)
- ✅ MongoDB injection prevention
- ✅ Role-based access control

---

## 🌍 Deployment

### Backend (Render)

1. Create Web Service on Render
2. Connect GitHub repo
3. Set build command: `npm install`
4. Set start command: `npm start`
5. Add environment variables

### Frontend (Vercel)

```bash
cd frontend
vercel
```

Set environment variables in Vercel dashboard.

### Database (MongoDB Atlas)

1. Create free cluster
2. Create database user
3. Whitelist IPs (0.0.0.0/0 for public access)
4. Get connection string
5. Update `MONGO_URI` in backend

---

## 📈 Impact Metrics

The platform tracks:
- **Food Saved** (kg)
- **People Fed** (servings)
- **CO₂ Reduced** (kg) - 1kg food waste = 4.3kg CO₂
- **Delivery Success Rate**
- **Active Users** (donors, volunteers, NGOs)

---

## 🎮 Gamification

- 🏆 Badges for milestones (100 meals, rapid responder, etc.)
- 📊 Leaderboards (top donors, volunteers)
- ⭐ Reliability scores
- 🎯 Monthly challenges

---

## 🌐 Multi-language Support

Currently supports:
- 🇬🇧 English
- 🇮🇳 Hindi

Easy to add more languages by editing `frontend/src/i18n/locales/`

---

## 🧪 Testing

### Manual Testing

**Test user registration**:
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "phone": "+919876543210",
    "password": "test123",
    "role": "donor"
  }'
```

**Test donation creation** (requires token):
```bash
curl -X POST http://localhost:5000/api/v1/donations \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "foodType": "Rice & Curry",
    "quantityKg": 10,
    "expiresAt": "2025-10-08T22:00:00Z",
    "pickupAddress": "123 Main St",
    "geo": {"lat": 28.6139, "lng": 77.2090}
  }'
```

---

## 🐛 Troubleshooting

### Backend won't start
- Check MongoDB is running
- Verify `MONGO_URI` in `.env`
- Ensure port 5000 is available

### Frontend can't connect to backend
- Check backend is running on port 5000
- Verify `VITE_API_URL` in frontend `.env`
- Check CORS settings

### Socket.io not connecting
- Verify `VITE_SOCKET_URL` matches backend URL
- Check JWT token is valid
- Ensure backend Socket.io is initialized

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📝 License

MIT License - feel free to use this project for good!

---

## 🙏 Acknowledgments

- **UN SDG 2**: Zero Hunger initiative
- **OpenStreetMap**: Free map tiles
- **MongoDB**: Geospatial capabilities
- **React & Node.js communities**

---

## 📞 Support

For issues or questions:
- Open a GitHub issue
- Check API_CONTRACTS.md for API details
- Review backend/README.md and frontend/README.md

---

## 🎯 Future Enhancements

- [ ] Mobile apps (React Native)
- [ ] Advanced ML for demand prediction
- [ ] SMS notifications (Twilio)
- [ ] Payment gateway for donations
- [ ] Admin panel for verification
- [ ] Analytics dashboard
- [ ] Food safety certifications
- [ ] Integration with food banks
- [ ] Blockchain for transparency

---

**Built with ❤️ to fight hunger and reduce food waste**

*Together, we can achieve Zero Hunger! 🌍*
