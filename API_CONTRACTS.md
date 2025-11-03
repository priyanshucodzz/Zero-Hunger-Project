# API & Socket.io Contracts

## Base URL
- **Development**: `http://localhost:5000/api/v1`
- **Production**: `https://your-backend.render.com/api/v1`

## Authentication
All protected routes require:
```
Authorization: Bearer <JWT_TOKEN>
```

---

## 1. Authentication Endpoints

### POST `/auth/register`
**Description**: Register a new user  
**Body**:
```json
{
  "name": "John Doe",
  "phone": "+919876543210",
  "email": "john@example.com",
  "password": "securePassword123",
  "role": "donor",
  "language": "en",
  "orgId": "optional-ngo-id"
}
```
**Response** (201):
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user123",
      "name": "John Doe",
      "phone": "+919876543210",
      "email": "john@example.com",
      "roles": ["donor"],
      "language": "en"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### POST `/auth/login`
**Description**: Login with email/phone + password  
**Body**:
```json
{
  "emailOrPhone": "john@example.com",
  "password": "securePassword123"
}
```
**Response** (200):
```json
{
  "success": true,
  "data": {
    "user": { "id": "user123", "name": "John Doe", "roles": ["donor"] },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### POST `/auth/otp/request`
**Description**: Request OTP for phone verification  
**Body**:
```json
{
  "phone": "+919876543210"
}
```
**Response** (200):
```json
{
  "success": true,
  "message": "OTP sent to +919876543210",
  "expiresIn": 300
}
```

### POST `/auth/otp/verify`
**Description**: Verify OTP and login  
**Body**:
```json
{
  "phone": "+919876543210",
  "otp": "123456"
}
```
**Response** (200):
```json
{
  "success": true,
  "data": {
    "user": { "id": "user123", "name": "John Doe", "roles": ["donor"] },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### GET `/auth/me`
**Description**: Get current user profile  
**Auth**: Required  
**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "user123",
    "name": "John Doe",
    "phone": "+919876543210",
    "email": "john@example.com",
    "roles": ["donor", "volunteer"],
    "language": "en",
    "createdAt": "2025-10-01T10:00:00Z"
  }
}
```

---

## 2. User & Organization Endpoints

### PATCH `/users/me`
**Description**: Update current user profile  
**Auth**: Required  
**Body**:
```json
{
  "name": "John Updated",
  "language": "hi",
  "lastKnownLocation": {
    "lat": 28.6139,
    "lng": 77.2090
  }
}
```
**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "user123",
    "name": "John Updated",
    "language": "hi"
  }
}
```

### POST `/orgs`
**Description**: Register a new NGO/organization  
**Auth**: Required (admin or receiver)  
**Body**:
```json
{
  "name": "Hope Foundation",
  "address": "123 Main St, Delhi",
  "geo": { "lat": 28.6139, "lng": 77.2090 },
  "serviceAreaKm": 10,
  "capacityPerDay": 500,
  "foodTypes": ["veg", "non-veg"],
  "contactPhone": "+919876543210",
  "verified": false
}
```
**Response** (201):
```json
{
  "success": true,
  "data": {
    "id": "org123",
    "name": "Hope Foundation",
    "geo": { "lat": 28.6139, "lng": 77.2090 },
    "verified": false
  }
}
```

### GET `/orgs?lat=28.6139&lng=77.2090&radius=20`
**Description**: Get NGOs near a location  
**Query Params**:
- `lat`, `lng`: coordinates
- `radius`: search radius in km (default: 10)
- `verified`: filter by verification status (optional)

**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "org123",
      "name": "Hope Foundation",
      "address": "123 Main St, Delhi",
      "geo": { "lat": 28.6139, "lng": 77.2090 },
      "distanceKm": 2.5,
      "capacityPerDay": 500,
      "verified": true
    }
  ]
}
```

### GET `/orgs/:id`
**Description**: Get organization details  
**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "org123",
    "name": "Hope Foundation",
    "address": "123 Main St, Delhi",
    "geo": { "lat": 28.6139, "lng": 77.2090 },
    "serviceAreaKm": 10,
    "capacityPerDay": 500,
    "foodTypes": ["veg", "non-veg"],
    "verified": true,
    "stats": {
      "donationsReceived": 150,
      "peopleFed": 3000
    }
  }
}
```

---

## 3. Donation Endpoints

### POST `/donations`
**Description**: Create a new food donation  
**Auth**: Required (donor role)  
**Body** (multipart/form-data):
```json
{
  "foodType": "Rice & Curry",
  "veg": true,
  "quantityKg": 10,
  "servings": 50,
  "readyAt": "2025-10-07T19:00:00Z",
  "expiresAt": "2025-10-07T22:00:00Z",
  "pickupAddress": "456 Restaurant St, Mumbai",
  "geo": { "lat": 19.0760, "lng": 72.8777 },
  "packaged": true,
  "notes": "Hot food, needs immediate pickup",
  "photos": ["file1.jpg", "file2.jpg"]
}
```
**Response** (201):
```json
{
  "success": true,
  "data": {
    "id": "donation123",
    "donorId": "user123",
    "foodType": "Rice & Curry",
    "veg": true,
    "quantityKg": 10,
    "servings": 50,
    "status": "open",
    "geo": { "lat": 19.0760, "lng": 72.8777 },
    "expiresAt": "2025-10-07T22:00:00Z",
    "createdAt": "2025-10-07T18:35:00Z"
  }
}
```

### GET `/donations?status=open&lat=19.0760&lng=72.8777&radius=15&veg=true`
**Description**: Search donations  
**Query Params**:
- `status`: open | claimed | assigned | delivered | cancelled
- `lat`, `lng`, `radius`: geo filter
- `veg`: boolean filter
- `donorId`: filter by donor
- `limit`, `offset`: pagination

**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "donation123",
      "donorId": "user123",
      "donorName": "John Doe",
      "foodType": "Rice & Curry",
      "veg": true,
      "quantityKg": 10,
      "servings": 50,
      "status": "open",
      "distanceKm": 3.2,
      "expiresAt": "2025-10-07T22:00:00Z",
      "photos": ["https://cdn.example.com/photo1.jpg"]
    }
  ],
  "pagination": {
    "total": 25,
    "limit": 10,
    "offset": 0
  }
}
```

### GET `/donations/:id`
**Description**: Get donation details  
**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "donation123",
    "donor": {
      "id": "user123",
      "name": "John Doe",
      "phone": "+919876543210"
    },
    "foodType": "Rice & Curry",
    "veg": true,
    "quantityKg": 10,
    "servings": 50,
    "status": "assigned",
    "pickupAddress": "456 Restaurant St, Mumbai",
    "geo": { "lat": 19.0760, "lng": 72.8777 },
    "packaged": true,
    "notes": "Hot food, needs immediate pickup",
    "photos": ["https://cdn.example.com/photo1.jpg"],
    "readyAt": "2025-10-07T19:00:00Z",
    "expiresAt": "2025-10-07T22:00:00Z",
    "claims": [
      {
        "id": "claim123",
        "receiver": { "id": "org123", "name": "Hope Foundation" },
        "status": "approved"
      }
    ],
    "delivery": {
      "id": "delivery123",
      "volunteer": { "id": "vol123", "name": "Jane Volunteer" },
      "status": "en_route"
    }
  }
}
```

### PATCH `/donations/:id/status`
**Description**: Update donation status (cancel, etc.)  
**Auth**: Required (donor or admin)  
**Body**:
```json
{
  "status": "cancelled",
  "reason": "Food already consumed"
}
```
**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "donation123",
    "status": "cancelled"
  }
}
```

---

## 4. Claim Endpoints

### POST `/donations/:id/claims`
**Description**: Claim a donation (NGO/receiver)  
**Auth**: Required (receiver role)  
**Body**:
```json
{
  "orgId": "org123",
  "notes": "We can pick up within 30 minutes"
}
```
**Response** (201):
```json
{
  "success": true,
  "data": {
    "id": "claim123",
    "donationId": "donation123",
    "receiverId": "user456",
    "orgId": "org123",
    "status": "pending",
    "createdAt": "2025-10-07T18:40:00Z"
  }
}
```

### GET `/donations/:id/claims`
**Description**: Get all claims for a donation  
**Auth**: Required (donor, admin)  
**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "claim123",
      "receiver": {
        "id": "user456",
        "name": "Receiver Name",
        "org": { "id": "org123", "name": "Hope Foundation" }
      },
      "status": "pending",
      "notes": "We can pick up within 30 minutes",
      "createdAt": "2025-10-07T18:40:00Z"
    }
  ]
}
```

### PATCH `/claims/:id`
**Description**: Approve/reject a claim  
**Auth**: Required (donor or admin)  
**Body**:
```json
{
  "status": "approved"
}
```
**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "claim123",
    "status": "approved",
    "donationId": "donation123"
  }
}
```

---

## 5. Delivery Endpoints

### POST `/deliveries`
**Description**: Assign volunteer to approved claim  
**Auth**: Required (admin or auto-assign system)  
**Body**:
```json
{
  "donationId": "donation123",
  "claimId": "claim123",
  "volunteerId": "vol123"
}
```
**Response** (201):
```json
{
  "success": true,
  "data": {
    "id": "delivery123",
    "donationId": "donation123",
    "volunteerId": "vol123",
    "status": "assigned",
    "createdAt": "2025-10-07T18:45:00Z"
  }
}
```

### GET `/deliveries/:id`
**Description**: Get delivery details with live tracking  
**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "delivery123",
    "donation": {
      "id": "donation123",
      "foodType": "Rice & Curry",
      "pickupAddress": "456 Restaurant St, Mumbai",
      "pickupGeo": { "lat": 19.0760, "lng": 72.8777 }
    },
    "volunteer": {
      "id": "vol123",
      "name": "Jane Volunteer",
      "phone": "+919876543211"
    },
    "receiver": {
      "id": "org123",
      "name": "Hope Foundation",
      "address": "123 Main St, Mumbai",
      "geo": { "lat": 19.0800, "lng": 72.8800 }
    },
    "status": "en_route",
    "route": [
      { "lat": 19.0760, "lng": 72.8777, "timestamp": "2025-10-07T18:50:00Z" },
      { "lat": 19.0770, "lng": 72.8780, "timestamp": "2025-10-07T18:55:00Z" }
    ],
    "eta": "2025-10-07T19:10:00Z",
    "proofPhotos": []
  }
}
```

### PATCH `/deliveries/:id/status`
**Description**: Update delivery status  
**Auth**: Required (volunteer or admin)  
**Body**:
```json
{
  "status": "picked_up",
  "proofPhotos": ["https://cdn.example.com/pickup-proof.jpg"]
}
```
**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "delivery123",
    "status": "picked_up",
    "updatedAt": "2025-10-07T19:00:00Z"
  }
}
```

### PATCH `/deliveries/:id/track`
**Description**: Update volunteer location  
**Auth**: Required (volunteer)  
**Body**:
```json
{
  "lat": 19.0780,
  "lng": 72.8785
}
```
**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "delivery123",
    "lastLocation": { "lat": 19.0780, "lng": 72.8785 },
    "updatedAt": "2025-10-07T19:05:00Z"
  }
}
```

---

## 6. Metrics & Dashboard

### GET `/metrics/summary?startDate=2025-10-01&endDate=2025-10-07`
**Description**: Get impact metrics  
**Query Params**:
- `startDate`, `endDate`: date range (ISO 8601)
- `userId`: filter by user (optional)
- `orgId`: filter by org (optional)

**Response** (200):
```json
{
  "success": true,
  "data": {
    "totalDonations": 150,
    "kgSaved": 1500,
    "peopleFed": 3000,
    "co2ReducedKg": 6450,
    "deliverySuccessRate": 0.95,
    "topDonors": [
      { "id": "user123", "name": "John Doe", "donationsCount": 25 }
    ],
    "topVolunteers": [
      { "id": "vol123", "name": "Jane Volunteer", "deliveriesCount": 40 }
    ],
    "badges": [
      { "name": "100 Meals Hero", "earnedAt": "2025-10-05T10:00:00Z" }
    ]
  }
}
```

### GET `/metrics/heatmap?lat=19.0760&lng=72.8777&radius=50`
**Description**: Get donation heatmap data  
**Response** (200):
```json
{
  "success": true,
  "data": [
    { "lat": 19.0760, "lng": 72.8777, "count": 15, "kgSaved": 150 },
    { "lat": 19.0800, "lng": 72.8800, "count": 10, "kgSaved": 100 }
  ]
}
```

---

## 7. Feedback & Reports

### POST `/feedback`
**Description**: Submit feedback  
**Auth**: Required  
**Body**:
```json
{
  "type": "delivery",
  "linkedId": "delivery123",
  "rating": 5,
  "comments": "Excellent service, food delivered on time!"
}
```
**Response** (201):
```json
{
  "success": true,
  "data": {
    "id": "feedback123",
    "type": "delivery",
    "rating": 5,
    "createdAt": "2025-10-07T19:30:00Z"
  }
}
```

### POST `/reports`
**Description**: Report abuse/issue  
**Auth**: Required  
**Body**:
```json
{
  "type": "donation",
  "linkedId": "donation123",
  "reason": "Fake donation",
  "details": "User posted fake food listing"
}
```
**Response** (201):
```json
{
  "success": true,
  "data": {
    "id": "report123",
    "status": "pending",
    "createdAt": "2025-10-07T19:35:00Z"
  }
}
```

---

## Socket.io Events

### Connection
```javascript
const socket = io('http://localhost:5000', {
  auth: { token: 'JWT_TOKEN' }
});
```

### Client → Server Events

#### `subscribe:geo`
Subscribe to donations/deliveries in a geographic area
```javascript
socket.emit('subscribe:geo', {
  lat: 19.0760,
  lng: 72.8777,
  radiusKm: 10,
  roles: ['donor', 'volunteer'] // filter by user roles
});
```

#### `delivery:location:update`
Volunteer updates their location
```javascript
socket.emit('delivery:location:update', {
  deliveryId: 'delivery123',
  lat: 19.0780,
  lng: 72.8785
});
```

#### `unsubscribe:geo`
Unsubscribe from geo updates
```javascript
socket.emit('unsubscribe:geo');
```

### Server → Client Events

#### `donation:new`
New donation posted in subscribed area
```javascript
socket.on('donation:new', (data) => {
  console.log('New donation:', data);
  /*
  {
    id: 'donation123',
    foodType: 'Rice & Curry',
    veg: true,
    quantityKg: 10,
    distanceKm: 3.2,
    expiresAt: '2025-10-07T22:00:00Z',
    geo: { lat: 19.0760, lng: 72.8777 }
  }
  */
});
```

#### `donation:status`
Donation status changed
```javascript
socket.on('donation:status', (data) => {
  console.log('Donation status update:', data);
  /*
  {
    donationId: 'donation123',
    status: 'claimed',
    updatedAt: '2025-10-07T18:40:00Z'
  }
  */
});
```

#### `claim:new`
New claim on your donation (for donors)
```javascript
socket.on('claim:new', (data) => {
  console.log('New claim:', data);
  /*
  {
    claimId: 'claim123',
    donationId: 'donation123',
    receiver: { id: 'org123', name: 'Hope Foundation' },
    createdAt: '2025-10-07T18:40:00Z'
  }
  */
});
```

#### `delivery:status`
Delivery status changed
```javascript
socket.on('delivery:status', (data) => {
  console.log('Delivery status update:', data);
  /*
  {
    deliveryId: 'delivery123',
    status: 'picked_up',
    updatedAt: '2025-10-07T19:00:00Z'
  }
  */
});
```

#### `delivery:location`
Volunteer location update (for donors/receivers tracking delivery)
```javascript
socket.on('delivery:location', (data) => {
  console.log('Volunteer location:', data);
  /*
  {
    deliveryId: 'delivery123',
    lat: 19.0780,
    lng: 72.8785,
    timestamp: '2025-10-07T19:05:00Z',
    eta: '2025-10-07T19:15:00Z'
  }
  */
});
```

#### `notification`
General notification
```javascript
socket.on('notification', (data) => {
  console.log('Notification:', data);
  /*
  {
    type: 'info' | 'success' | 'warning' | 'error',
    title: 'Delivery Completed',
    message: 'Your donation was successfully delivered!',
    link: '/donations/donation123'
  }
  */
});
```

---

## Error Response Format

All errors follow this structure:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {
        "field": "quantityKg",
        "message": "Must be a positive number"
      }
    ]
  }
}
```

### Common Error Codes
- `VALIDATION_ERROR` (400)
- `UNAUTHORIZED` (401)
- `FORBIDDEN` (403)
- `NOT_FOUND` (404)
- `CONFLICT` (409) - e.g., donation already claimed
- `RATE_LIMIT_EXCEEDED` (429)
- `INTERNAL_SERVER_ERROR` (500)

---

## Rate Limiting
- **Auth endpoints**: 5 requests/minute
- **Donation creation**: 10 requests/hour per user
- **General API**: 100 requests/minute per user
- **Socket.io location updates**: 1 request/5 seconds

---

## Pagination
All list endpoints support:
- `limit` (default: 10, max: 100)
- `offset` (default: 0)

Response includes:
```json
{
  "pagination": {
    "total": 250,
    "limit": 10,
    "offset": 20,
    "hasMore": true
  }
}
```
