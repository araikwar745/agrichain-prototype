# 🚀 AgriChain Backend Server

Express.js backend server for AgriChain blockchain agriculture supply chain application.

## 📁 Location

The backend is located in: `agrichain-prototype/server/`

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Start the Server

```bash
npm run server
```

Or with auto-reload:
```bash
npm run dev:server
```

### 3. Start Both Frontend and Backend

```bash
npm run dev:all
```

## 📡 API Endpoints

### Health Check
```
GET /api/health
```
Returns server status and blockchain connection info.

### Products

#### Get Product from Blockchain
```
GET /api/products/:productId
```
Fetches product data from blockchain contract and database.

**Example:**
```bash
curl http://localhost:5000/api/products/123
```

#### Get All Products (from database)
```
GET /api/products
```
Returns all products stored in the database.

#### Save Product Metadata
```
POST /api/products
Content-Type: application/json

{
  "productId": 123,
  "name": "Organic Tomatoes",
  "origin": "Green Valley Farm",
  "manufacturerAddress": "0x...",
  "createdAt": 1234567890,
  "metadata": { "quality": "A+", "certifications": ["Organic"] }
}
```

### Users

#### Get User by Wallet Address
```
GET /api/users/:walletAddress
```

#### Create/Update User
```
POST /api/users
Content-Type: application/json

{
  "walletAddress": "0x...",
  "role": "farmer",
  "name": "John Doe",
  "email": "john@example.com"
}
```

### Analytics

#### Get Analytics for Product
```
GET /api/analytics/:productId
```

#### Save Analytics Data
```
POST /api/analytics
Content-Type: application/json

{
  "productId": 123,
  "metricName": "temperature",
  "metricValue": 25.5
}
```

### Transactions

#### Get Transactions for Product
```
GET /api/transactions/:productId
```

#### Save Transaction
```
POST /api/transactions
Content-Type: application/json

{
  "productId": 123,
  "txHash": "0x...",
  "action": "STAGE_UPDATE",
  "stage": "Distributor",
  "actorAddress": "0x..."
}
```

## 🗄️ Database

The server uses SQLite database located at: `server/data/agrichain.db`

### Tables

- **products** - Product metadata (off-chain data)
- **users** - User information by wallet address
- **analytics** - Analytics metrics per product
- **transactions** - Transaction records

## ⚙️ Configuration

Create a `.env` file in the `server/` directory:

```env
PORT=5000
CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
RPC_URL=http://127.0.0.1:8545
```

## 🔗 Blockchain Integration

The backend automatically connects to the blockchain contract and can:
- Fetch product data from the contract
- Get transaction history
- Get supply chain stages
- Verify product existence

## 📝 Notes

- The database is automatically created on first run
- All tables are auto-created if they don't exist
- The server connects to the blockchain on startup
- CORS is enabled for frontend integration

