# Backend API Documentation

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the backend directory:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/coldstore
JWT_SECRET=your_jwt_secret_key_here_change_this_in_production
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password_here
FRONTEND_URL=http://localhost:5174
```

3. Make sure MongoDB is running on your system

4. Start the server:
```bash
npm run dev
```

## Email Configuration

For Gmail:
1. Enable 2-factor authentication
2. Generate an App Password: https://myaccount.google.com/apppasswords
3. Use the app password in EMAIL_PASS

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Customers
- `GET /api/customers` - Get all customers (protected)
- `GET /api/customers/:id` - Get single customer (protected)
- `POST /api/customers` - Create customer (protected)
- `PUT /api/customers/:id` - Update customer (protected)
- `DELETE /api/customers/:id` - Delete customer (protected)

### Fruits
- `GET /api/fruits/customer/:customerId` - Get fruits for customer (protected)
- `GET /api/fruits/:id` - Get single fruit (protected)
- `POST /api/fruits` - Create fruit (protected)
- `PUT /api/fruits/:id` - Update fruit (protected)
- `DELETE /api/fruits/:id` - Delete fruit (protected)
- `POST /api/fruits/:id/withdraw` - Withdraw boxes (protected)
- `POST /api/fruits/:id/payment` - Add payment (protected)
- `GET /api/fruits/:id/bill` - Get bill details (protected)

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics (protected)
- `GET /api/dashboard/activities` - Get today's activities (protected)
- `GET /api/dashboard/pending-rent` - Get pending rent collections (protected)
- `GET /api/dashboard/fruit-wise-boxes` - Get fruit-wise box counts (protected)

## Automatic Bill Generation

The server runs a cron job daily at midnight to automatically generate bills for all active fruit storages. Bills are generated if:
- Fruit has current boxes > 0
- Last bill was generated more than 30 days ago (or never generated)

Email notifications are sent to customers when bills are generated (if email is configured).


