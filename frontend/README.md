# Zero Hunger Frontend

Modern, responsive React frontend for the Food Waste to Hunger Relief Platform.

## Features

- ✅ Modern UI with Tailwind CSS
- ✅ Real-time updates via Socket.io
- ✅ Interactive maps with Leaflet
- ✅ Multi-language support (English, Hindi)
- ✅ Role-based dashboards (Donor, Receiver, Volunteer)
- ✅ Responsive design for mobile and desktop
- ✅ State management with Zustand
- ✅ API integration with React Query

## Tech Stack

- **Framework**: React 18 + Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Data Fetching**: TanStack React Query
- **Routing**: React Router v6
- **Maps**: Leaflet + React-Leaflet
- **Real-time**: Socket.io Client
- **i18n**: react-i18next
- **Forms**: React Hook Form + Zod
- **Icons**: Lucide React
- **Notifications**: Sonner

## Prerequisites

- Node.js >= 18.0.0
- npm or yarn

## Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Configure environment**:
```bash
cp .env.example .env
```

Edit `.env`:
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_SOCKET_URL=http://localhost:5000
```

3. **Start development server**:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Build for Production

```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Layout.jsx
│   │   ├── Navbar.jsx
│   │   └── ProtectedRoute.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── CreateDonation.jsx
│   │   ├── BrowseDonations.jsx
│   │   ├── DonationDetails.jsx
│   │   ├── Profile.jsx
│   │   └── VolunteerDashboard.jsx
│   ├── lib/
│   │   ├── api.js          # Axios API client
│   │   └── socket.js       # Socket.io client
│   ├── store/
│   │   └── authStore.js    # Zustand auth store
│   ├── i18n/
│   │   ├── index.js
│   │   └── locales/
│   │       ├── en.json
│   │       └── hi.json
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── vite.config.js
├── tailwind.config.js
└── package.json
```

## Key Features

### Authentication
- JWT-based authentication
- Login/Register with email or phone
- OTP verification support
- Role selection (Donor, Receiver, Volunteer)

### Donation Management
- Create donations with geolocation
- Browse nearby donations
- Real-time status updates
- Filter by food type, distance, status

### Real-time Updates
- Socket.io integration
- Live donation notifications
- Volunteer location tracking
- Status change alerts

### Multi-language
- English and Hindi support
- Easy to add more languages
- Persistent language preference

### Responsive Design
- Mobile-first approach
- Works on all screen sizes
- Touch-friendly interface

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://localhost:5000/api/v1` |
| `VITE_SOCKET_URL` | Socket.io server URL | `http://localhost:5000` |
| `VITE_MAP_TILE_URL` | Map tiles URL | OpenStreetMap |
| `VITE_APP_NAME` | Application name | `Zero Hunger` |
| `VITE_DEFAULT_LANGUAGE` | Default language | `en` |

## Deployment

### Vercel (Recommended)

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel
```

3. Set environment variables in Vercel dashboard

### Netlify

1. Build the project:
```bash
npm run build
```

2. Deploy the `dist` folder to Netlify

3. Configure environment variables

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License
