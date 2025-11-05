# 📊 Frontend vs Backend Summary

## 🎨 FRONTEND (React + Vite)

### **What Frontend Does:**
- Displays UI to users
- Handles user interactions (clicks, inputs)
- Shows blockchain data in real-time
- Connects to blockchain via MetaMask
- Connects to Python WebSocket for live updates

---

### **Frontend Structure:**

#### **1. Entry Points**
- `index.html` - HTML template
- `src/main.jsx` - React entry point
- `src/App.jsx` - Main app component (routing, views)

#### **2. UI Components** (`src/components/`)

**Blockchain Components:**
- **`BlockchainLedger.jsx`** ⭐
  - Product registration form
  - Product search/fetch
  - Stage update form
  - Transaction history display
  - Supply chain journey visualization
  - Real-time event notifications

- **`Dashboard.jsx`** ⭐
  - Shows all products from blockchain
  - Statistics cards
  - Product table with clickable rows
  - Real-time product updates

- **`ProductTracking.jsx`** ⭐
  - Product search by ID
  - Product journey timeline
  - QR code display
  - Certifications and storage conditions

- **`Analytics.jsx`** ⭐
  - Blockchain statistics
  - Efficiency metrics
  - Transparency scores
  - Top products chart
  - Demand trends

**Other Components:**
- `Auth.jsx` - Login/authentication
- `Header.jsx` - Navigation menu
- `IoTMonitoring.jsx` - IoT sensor data
- `SmartContracts.jsx` - Smart contract management
- `Chatbot.jsx` - AI assistant

#### **3. Services** (`src/services/`)

**Blockchain Services:**
- **`BlockchainService.js`** ⭐
  - Connects to blockchain (Hardhat/MetaMask)
  - Reads from smart contract
  - Writes to smart contract (transactions)
  - Gets products, history, stages
  - Handles wallet connection

- **`BlockchainEventService.js`** ⭐
  - Listens for blockchain events
  - ProductRegistered events
  - StageUpdated events
  - TransactionRecorded events
  - Real-time notifications

- **`ProductService.js`** ⭐
  - Aggregates product data
  - Gets all products
  - Calculates statistics
  - Top products

- **`PythonBlockchainService.js`**
  - Connects to Python WebSocket
  - Receives real-time updates
  - Calls Python REST API

**Other Services:**
- `EtherscanService.js` - Etherscan API integration
- `ApiService.js` - Node.js backend API calls
- `NotificationService.js` - Notifications
- `AIService.js` - AI features

---

## 🔧 BACKEND

### **What Backend Does:**
- Provides REST API endpoints
- Stores off-chain data (SQLite)
- Aggregates blockchain data
- Python service handles real-time blockchain events

---

### **Backend Structure:**

#### **1. Node.js Backend** (`server/`)

**`server/index.js`** - Express.js Server
- REST API endpoints:
  - `/api/health` - Health check
  - `/api/products` - Get all products
  - `/api/products/:productId` - Get single product
  - `/api/blockchain/stats` - Blockchain statistics
  - `/api/blockchain/products/summary` - Products summary
  - `/api/users` - User management
  - `/api/analytics` - Analytics data
  - `/api/transactions` - Transaction history

- **SQLite Database** (`server/data/agrichain.db`)
  - Stores product metadata (off-chain)
  - User data
  - Transaction logs
  - Analytics data

**Purpose:**
- Fast data retrieval (cached blockchain data)
- Off-chain metadata storage
- Analytics aggregation
- User management

---

#### **2. Python Backend** (Real-time Blockchain)

**`blockchain_service.py`** ⭐
- Connects to blockchain using Web3.py
- Reads blockchain data:
  - Products
  - History
  - Stages
  - Statistics
- Listens for blockchain events in real-time
- Provides data to WebSocket server

**`websocket_server.py`** ⭐
- **REST API** (Port 5001):
  - `/api/health` - Health check
  - `/api/blockchain/product/<id>` - Get product
  - `/api/blockchain/products` - Get all products
  - `/api/blockchain/stats` - Statistics
  - `/api/blockchain/contract` - Set contract address

- **WebSocket Server** (Port 8765):
  - Real-time event broadcasting
  - ProductRegistered events
  - StageUpdated events
  - TransactionRecorded events
  - Live updates to all connected clients

**Purpose:**
- Real-time blockchain event listening
- WebSocket for live updates
- Direct blockchain interaction
- Fast data fetching

---

## 🔄 HOW THEY WORK TOGETHER

### **Data Flow:**

```
User clicks button
    ↓
Frontend (React Component)
    ↓
BlockchainService.js / PythonBlockchainService.js
    ↓
Smart Contract (on blockchain)
    ↓
Event emitted
    ↓
Python Event Listener catches it
    ↓
WebSocket broadcasts to all clients
    ↓
Frontend receives update
    ↓
UI updates in real-time
```

### **Example: Register Product**

1. **User fills form** → `BlockchainLedger.jsx`
2. **Clicks "Register"** → Calls `BlockchainService.registerProduct()`
3. **Transaction sent** → MetaMask pops up
4. **User confirms** → Transaction sent to blockchain
5. **Smart contract emits event** → `ProductRegistered` event
6. **Python service catches event** → `blockchain_service.py`
7. **WebSocket broadcasts** → All connected clients
8. **Frontend receives update** → `BlockchainEventService.js`
9. **UI updates** → Toast notification + refresh data

---

## 📍 **Where Things Are:**

### **Frontend:**
- All UI, user interactions
- Displays blockchain data
- Handles wallet connections
- Real-time updates via WebSocket

### **Backend (Node.js):**
- REST API for data
- SQLite database for metadata
- Cached blockchain data
- Analytics aggregation

### **Backend (Python):**
- Direct blockchain connection
- Real-time event listening
- WebSocket server
- Fast blockchain data fetching

---

## 🎯 **Key Differences:**

| Frontend | Backend (Node.js) | Backend (Python) |
|----------|------------------|------------------|
| React UI | Express API | WebSocket Server |
| User interactions | REST endpoints | Real-time events |
| MetaMask connection | SQLite database | Direct blockchain |
| Display data | Cache data | Listen to blockchain |
| React components | JSON responses | WebSocket messages |

---

## 🚀 **Technologies:**

### **Frontend:**
- React 18
- Vite
- Tailwind CSS
- Ethers.js (blockchain)
- React Hot Toast (notifications)
- WebSocket client

### **Backend (Node.js):**
- Express.js
- SQLite
- CORS
- BlockchainService integration

### **Backend (Python):**
- Web3.py (blockchain)
- Flask (REST API)
- WebSockets (real-time)
- Threading (event listeners)

---

## 📝 **Summary:**

**Frontend = What users see and interact with**
- React components
- UI/UX
- Wallet connection
- Real-time updates display

**Backend (Node.js) = Data API**
- REST endpoints
- Database storage
- Data caching

**Backend (Python) = Real-time Blockchain**
- Direct blockchain connection
- Event listening
- WebSocket broadcasting
- Live updates

