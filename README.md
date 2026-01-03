# Fruit Chamber App - MERN Stack Cold Store Management System

A full-stack MERN (MongoDB, Express, React, Node.js) application for managing cold store operations with automatic monthly bill generation and email notifications.

## Features

- **User Authentication**: Sign up and sign in with JWT-based authentication
- **Customer Management**: Add, edit, and delete customers with their contact details
- **Fruit Storage Tracking**: Track fruit storage with box counts, chambers, and rent rates
- **Automatic Bill Generation**: Automatically calculates and generates monthly rent bills via cron jobs
- **Email Notifications**: Sends email notifications when bills are generated
- **Payment Tracking**: Record and track payments for each fruit storage
- **Withdrawal Management**: Handle box withdrawals with rent calculations
- **Admin Dashboard**: View summary statistics, today's activities, and pending rent collections
- **Fruit-wise Analytics**: Visual chart showing total boxes stored per fruit type
- **Rent Bills**: Generate detailed rent bills with payment history and transaction records

## Tech Stack

### Frontend
- React 19
- React Router DOM
- Tailwind CSS
- Context API for state management
- Axios/Fetch for API calls

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- Nodemailer for email notifications
- Node-cron for scheduled tasks

## Installation

### Prerequisites
- Node.js (v20.19+ or v22.12+)
- MongoDB installed and running
- Gmail account (for email notifications)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/coldstore
JWT_SECRET=your_jwt_secret_key_here_change_this_in_production
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password_here
FRONTEND_URL=http://localhost:5174
```

4. For Gmail email setup:
   - Enable 2-factor authentication on your Gmail account
   - Generate an App Password: https://myaccount.google.com/apppasswords
   - Use the app password in `EMAIL_PASS`

5. Start the backend server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to project root:
```bash
cd ..
```

2. Install dependencies (if not already installed):
```bash
npm install
```

3. Create `.env` file in root directory:
```env
VITE_API_URL=http://localhost:5000/api
```

4. Start the frontend development server:
```bash
npm run dev
```

## Usage

1. **Start MongoDB**: Make sure MongoDB is running on your system
2. **Start Backend**: Run `npm run dev` in the backend directory
3. **Start Frontend**: Run `npm run dev` in the root directory
4. **Access Application**: Open `http://localhost:5174` in your browser
5. **Register/Login**: Create an account or sign in
6. **Manage Customers**: Add customers and their fruit storage details
7. **Automatic Bills**: Bills are automatically generated daily at midnight

## Project Structure

```
cold/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── models/
│   │   ├── User.js            # User model
│   │   ├── Customer.js        # Customer model
│   │   ├── Fruit.js           # Fruit storage model
│   │   └── Activity.js        # Activity log model
│   ├── routes/
│   │   ├── authRoutes.js      # Authentication routes
│   │   ├── customerRoutes.js  # Customer CRUD routes
│   │   ├── fruitRoutes.js     # Fruit CRUD routes
│   │   └── dashboardRoutes.js # Dashboard routes
│   ├── middleware/
│   │   └── authMiddleware.js  # JWT authentication middleware
│   ├── utils/
│   │   ├── generateToken.js   # JWT token generation
│   │   ├── emailService.js    # Email sending service
│   │   └── billGenerator.js   # Automatic bill generation
│   └── server.js              # Express server setup
├── src/
│   ├── components/
│   │   └── ProtectedRoute.jsx # Route protection component
│   ├── context/
│   │   ├── AuthContext.jsx    # Authentication context
│   │   └── StoreContext.jsx   # Store management context
│   ├── pages/
│   │   ├── Login.jsx          # Login page
│   │   ├── Register.jsx       # Registration page
│   │   ├── Home.jsx           # Home page
│   │   ├── Dashboard.jsx      # Admin dashboard
│   │   ├── CustomerList.jsx   # Customer list
│   │   ├── AddCustomer.jsx    # Add customer form
│   │   ├── CustomerDetail.jsx # Customer details
│   │   ├── AddFruit.jsx       # Add fruit form
│   │   ├── FruitDetail.jsx    # Fruit storage details
│   │   └── RentBill.jsx       # Rent bill page
│   └── services/
│       └── api.js              # API service functions
└── package.json
```

## API Documentation

See `backend/README.md` for detailed API documentation.

## Automatic Bill Generation

The system automatically generates bills daily at midnight (via cron job) for all active fruit storages. Bills are generated if:
- Fruit has current boxes > 0
- Last bill was generated more than 30 days ago (or never generated)

Email notifications are sent to customers when bills are generated (if email is configured).

## Environment Variables

### Backend (.env)
- `PORT`: Backend server port (default: 5000)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `EMAIL_HOST`: SMTP server host
- `EMAIL_PORT`: SMTP server port
- `EMAIL_USER`: Email address for sending notifications
- `EMAIL_PASS`: Email password/app password
- `FRONTEND_URL`: Frontend URL for CORS

### Frontend (.env)
- `VITE_API_URL`: Backend API URL

## Build for Production

### Backend
```bash
cd backend
npm start
```

### Frontend
```bash
npm run build
```

The production build will be in the `dist` folder.

## License

MIT
