# Crypto Market - Full Stack Application

A comprehensive cryptocurrency market analysis tool with backend authentication and real-time data.

## 🚀 Quick Start

### Backend Setup

1. Navigate to the backend directory:

   ```bash
   cd crypto-market-backend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the backend server:

   ```bash
   npm run dev
   ```

   The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:

   ```bash
   cd crypto-market
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the frontend development server:

   ```bash
   npm run dev
   ```

   The frontend will run on `http://localhost:5173`

## 🔧 Features

### Backend Features

- **Authentication System**: JWT-based signup/login
- **User Management**: Profile management, favorites, portfolio tracking
- **Crypto Data Proxy**: Secure proxy to Binance API
- **MongoDB Integration**: User data persistence
- **Rate Limiting**: API protection and caching

### Frontend Features

- **Authentication UI**: Beautiful login/signup modals
- **Interactive Calendar**: Cryptocurrency market data visualization
- **Backend Integration**: Real-time status monitoring
- **API Testing**: Built-in API testing panel
- **Responsive Design**: Mobile-friendly interface

## 🔗 API Endpoints

### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - User logout

### Crypto Data

- `GET /api/crypto/market/:symbol` - Get market data
- `GET /api/crypto/ticker` - Get 24hr ticker data
- `POST /api/crypto/prices` - Get current prices
- `GET /api/crypto/symbols` - Get available symbols

### User Management

- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update profile
- `POST /api/user/favorites/:symbol` - Add favorite
- `DELETE /api/user/favorites/:symbol` - Remove favorite

## 🛠️ Testing the Integration

1. Open the frontend at `http://localhost:5173`
2. Check the backend status panel at the top
3. Use the "API Tests" tab to test individual endpoints
4. Try signing up for a new account
5. Test login with your credentials
6. Verify that crypto data loads through the backend

## 🔐 Environment Configuration

### Backend (.env)

```
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://surajsantra3_db_user:5ApEgEbgrTUHh16B@cluster0.mxj5xos.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)

```
VITE_BACKEND_URL=http://localhost:5000
VITE_API_BASE_URL=http://localhost:5000/api
```

## 📁 Project Structure

```
crypto-market/                 # Frontend (React + Vite)
├── src/
│   ├── components/            # UI Components
│   │   ├── Login.jsx         # Login modal
│   │   ├── Signup.jsx        # Signup modal
│   │   ├── Header.jsx        # Header with auth
│   │   └── BackendStatusPanel.jsx
│   ├── contexts/             # React contexts
│   │   └── AuthContext.jsx   # Authentication state
│   ├── services/             # API services
│   │   ├── backendAPI.js     # Backend communication
│   │   └── cryptoDataServiceBackend.js
│   └── hooks/                # Custom hooks
└── package.json

crypto-market-backend/         # Backend (Node.js + Express)
├── src/
│   ├── controllers/          # Route controllers
│   ├── models/              # MongoDB models
│   ├── routes/              # API routes
│   ├── middleware/          # Auth & error handling
│   ├── services/            # Business logic
│   └── utils/               # Utilities
├── server.js                # Main server file
└── package.json
```

## 🐛 Troubleshooting

### Backend Issues

- Ensure MongoDB connection string is correct
- Check if port 5000 is available
- Verify all dependencies are installed

### Frontend Issues

- Clear browser cache and reload
- Check browser console for errors
- Ensure backend is running before starting frontend

### CORS Issues

- Backend includes CORS configuration for localhost:5173
- Check that frontend URL matches CORS settings

## 🎯 Next Steps

1. **Remove Test Panel**: Once everything works, remove the BackendStatusPanel from App.jsx
2. **Production Setup**: Configure environment variables for production
3. **Security**: Change JWT secret and secure MongoDB connection
4. **Features**: Add more crypto analysis features using the backend data

## 📝 Notes

- The backend proxies all Binance API calls for security
- User authentication persists in localStorage
- MongoDB stores user profiles, favorites, and portfolio data
- Rate limiting prevents API abuse
