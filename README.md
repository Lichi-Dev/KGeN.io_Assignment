# Digital Voucher E-Commerce Platform

A full-stack web application for selling digital vouchers (prepaid cards, coupons, gift codes) with user management, wallet system, order processing, and refund handling.

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js + Express + MongoDB
- **Database**: MongoDB

## Project Structure

```
KGen-Assignment/
├── backend/          # Express.js API server
│   ├── src/
│   │   ├── config/   # Database and environment config
│   │   ├── models/   # Mongoose models (User, Voucher, Order)
│   │   ├── controllers/ # Route handlers
│   │   ├── routes/   # API routes
│   │   ├── services/ # Business logic (order processing)
│   │   ├── middleware/ # Auth middleware
│   │   └── scripts/  # Seed scripts
│   └── package.json
├── frontend/         # React + Vite app
│   ├── src/
│   │   ├── pages/    # Page components
│   │   ├── lib/      # API utilities, currency formatting
│   │   └── App.jsx   # Main app with routing
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (running locally or connection string)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:

   ```bash
   cd backend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create `.env` file (or copy `.env.example`):

   ```env
   PORT=4000
   MONGO_URI=mongodb://127.0.0.1:27017/voucher_shop
   JWT_SECRET=change-me-to-secure-random-string
   ```

4. Start MongoDB (if running locally):

   ```bash
   # Windows (if installed as service, it should auto-start)
   # Or use MongoDB Atlas connection string in MONGO_URI
   ```

5. Start the backend server:

   ```bash
   npm run dev
   ```

   Server will run on `http://localhost:4000`

6. Seed sample vouchers (optional):

   ```bash
   npm run seed:voucher
   ```

   Or create a custom voucher:

   ```bash
   npm run seed:voucher -- --name="Gift Card $50" --price=50 --stock=20 --days=365
   ```

### Frontend Setup

1. Navigate to frontend directory:

   ```bash
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create `.env` file (optional, defaults are fine):

   ```env
   VITE_API_BASE=http://localhost:4000/api
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

   App will run on `http://localhost:5173`

## Features Overview

### 1. User Management

- **Register**: Create new account with username and password
- **Login**: Authenticate and receive JWT token
- **Profile**: View username, wallet balance, and account creation date
- **Protected Routes**: All pages except login require authentication

### 2. Wallet System

- **Balance**: Each user has a wallet with balance (starts at ₹0)
- **Top-up**: Add funds to wallet (no real payment, just database update)
- **Transaction History**: View all transactions (TOP_UP, PAYMENT, REFUND)
- **Real-time Updates**: Balance updates immediately after transactions

### 3. Voucher Management

- **Browse Vouchers**: View all available vouchers (even out of stock)
- **Stock Status**: See stock count and "Out of Stock" badge
- **Expiry Info**: View expiry dates for each voucher type
- **Add to Cart**: Use +/- buttons to add/remove items from cart

### 4. Order & Checkout

- **Cart Management**: Add/remove vouchers, adjust quantities
- **Checkout**: Place order with validation
- **Order Status**:
  - **SUCCESS**: All items fulfilled
  - **PARTIAL_SUCCESS**: Some items fulfilled, refunds issued
  - **FAILED**: No items fulfilled, full refund
- **Stock & Balance Validation**: System validates before processing

### 5. Refunds

- **Automatic Refunds**: Issued for failed or partially fulfilled orders
- **Transaction Logging**: All refunds appear in wallet history
- **Balance Consistency**: Wallet balance always accurate

### 6. Voucher Codes

- **My Codes**: View all purchased voucher codes
- **Details**: See voucher name, price, expiry date, and code
- **Expiry Tracking**: Visual indicator for expired vouchers

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/me` - Get current user profile (requires auth)

### Wallet

- `GET /api/wallet/balance` - Get wallet balance (requires auth)
- `POST /api/wallet/topup` - Top up wallet (requires auth)
- `GET /api/wallet/history` - Get transaction history (requires auth)

### Vouchers

- `GET /api/vouchers` - List all available vouchers (public)

### Orders

- `POST /api/orders` - Place order (requires auth)
- `GET /api/orders` - List user orders (requires auth)
- `GET /api/codes` - List user's voucher codes (requires auth)

## Example Usage Scenarios

### Scenario 1: New User Registration and First Purchase

1. **Register**: Go to `/login`, click "Sign up", enter username and password
2. **Top up Wallet**: Navigate to `/wallet`, enter amount (e.g., ₹1000), click "Top up"
3. **Browse Vouchers**: Go to `/vouchers`, see available vouchers
4. **Add to Cart**: Click "+" button on vouchers to add to cart
5. **Checkout**: Go to `/cart`, review items, click "Checkout"
6. **View Codes**: Go to `/codes` to see your voucher codes
7. **View Orders**: Go to `/orders` to see order history

### Scenario 2: Partial Order Success (Stock Issue)

1. User adds 10 vouchers to cart, but only 5 are in stock
2. User has sufficient wallet balance
3. On checkout:
   - System charges for 10 vouchers
   - Only 5 vouchers are fulfilled (stock constraint)
   - System automatically refunds for 5 vouchers
   - Order status: `PARTIAL_SUCCESS`
   - User sees 5 voucher codes in "My Codes"
   - Refund appears in wallet history

### Scenario 3: Insufficient Balance

1. User adds vouchers totaling ₹500 to cart
2. User wallet balance: ₹300
3. On checkout:
   - System validates balance
   - Order fails with clear error message
   - No wallet deduction
   - Order status: `FAILED`

### Scenario 4: Out of Stock Handling

1. Voucher shows "Out of Stock" badge
2. Add button is disabled (grayed out)
3. Voucher still visible but clearly marked as unavailable
