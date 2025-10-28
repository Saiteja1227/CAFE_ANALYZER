# Cafe Analyzer

A modern web application for discovering and analyzing cafes in your area. Built with React, TypeScript, and MongoDB.

## Getting Started

To run this project locally, you'll need Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository
git clone https://github.com/NeerajKumarRay1/Cafe-Analyzer.git

# Step 2: Navigate to the project directory
cd Cafe-Analyzer

# Step 3: Install the necessary dependencies
npm install

# Step 4: Install backend dependencies
cd server
npm install
cd ..

# Step 5: Start the development servers
npm run dev
```

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- Supabase (Backend & Database)
- LocationIQ API (Maps & Geocoding)

## Environment Setup

To run this project locally, you'll need to set up the following environment variables in your `.env` file:

```env
# Supabase Configuration
VITE_SUPABASE_PROJECT_ID="your_project_id"
VITE_SUPABASE_PUBLISHABLE_KEY="your_publishable_key"
VITE_SUPABASE_URL="your_supabase_url"

# LocationIQ API Key for maps and location services
VITE_LOCATIONIQ_API_KEY="your_locationiq_api_key"
```

### Getting LocationIQ API Key

1. Visit [LocationIQ](https://locationiq.com/)
2. Sign up for a free account
3. Get your API key from the dashboard
4. Add it to your `.env` file as `VITE_LOCATIONIQ_API_KEY`

## Features

- **Real-time Location Services**: Uses LocationIQ API for accurate geocoding and reverse geocoding
- **Nearby Cafe Discovery**: Find cafes near your current location using OpenStreetMap data
- **Smart Filtering**: Filter cafes by mood, budget, atmosphere, and amenities
- **User Authentication**: Secure login and user management with Supabase
- **Favorites System**: Save and manage your favorite cafes
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## 🚀 Quick Start

### Option 1: Automatic Startup (Recommended)

**Windows:**
```bash
# Double-click this file or run in terminal
start-servers.bat
```

**Mac/Linux:**
```bash
# Make executable and run
chmod +x start-servers.sh
./start-servers.sh
```

### Option 2: Manual Startup

**Terminal 1 - Backend:**
```bash
cd server
npm install
npm run seed    # First time only
npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

### 🧪 Test Your Setup

1. **Backend Health**: Visit `http://localhost:5000/api/health`
2. **Frontend**: Visit `http://localhost:5173`
3. **MongoDB Test**: Open `test-mongodb-connection.html`

## 📊 Server Status

The app now includes a real-time server status indicator that will:
- ✅ Show green when backend is connected
- ❌ Show red with instructions when backend is offline
- 🔄 Auto-refresh every 30 seconds when offline

## Deployment

This project can be deployed to various platforms:

- **Frontend**: Vercel, Netlify, or any static hosting service
- **Backend**: Heroku, Railway, or any Node.js hosting service
- **Database**: MongoDB Atlas for cloud database hosting

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request
# Cafe_Analyzer
