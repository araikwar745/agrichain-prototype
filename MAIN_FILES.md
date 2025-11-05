# 📁 Main Files - AgriChain Blockchain Implementation

## 🚀 Entry Points (START HERE)

### Frontend Entry
- **`index.html`** - HTML entry point
- **`src/main.jsx`** - React entry point, renders App component
- **`src/App.jsx`** - Main app component, handles routing and views

---

## 🎨 Frontend Components (UI)

### Blockchain Components (Main)
- **`src/components/BlockchainLedger.jsx`** ⭐ - **MAIN BLOCKCHAIN UI**
  - Product registration
  - Product fetching
  - Stage updates
  - Transaction history
  - Real-time event listeners

- **`src/components/Dashboard.jsx`** ⭐ - Dashboard with blockchain products
  - Shows all products from blockchain
  - Statistics
  - Clickable product cards

- **`src/components/ProductTracking.jsx`** ⭐ - Product tracking
  - Search products by ID
  - View product journey
  - Supply chain stages

- **`src/components/Analytics.jsx`** ⭐ - Analytics dashboard
  - Blockchain statistics
  - Real-time metrics
  - Top products

### Other Components
- `src/components/Auth.jsx` - Authentication
- `src/components/Header.jsx` - Navigation header
- `src/components/IoTMonitoring.jsx` - IoT monitoring
- `src/components/SmartContracts.jsx` - Smart contracts UI

---

## 🔧 Blockchain Services (Backend Logic)

### JavaScript Services
- **`src/services/BlockchainService.js`** ⭐ - **MAIN BLOCKCHAIN SERVICE**
  - Connects to blockchain
  - Reads/writes to smart contract
  - Product operations
  - Transaction handling

- **`src/services/BlockchainEventService.js`** ⭐ - Real-time event listeners
  - Listens for ProductRegistered events
  - Listens for StageUpdated events
  - Listens for TransactionRecorded events

- **`src/services/ProductService.js`** ⭐ - Product data aggregation
  - Gets all products
  - Gets statistics
  - Top products

- **`src/services/PythonBlockchainService.js`** - Python service connector
  - WebSocket connection
  - Python API calls

- **`src/services/EtherscanService.js`** - Etherscan API integration
- **`src/services/ApiService.js`** - Backend API calls

---

## 🐍 Python Blockchain Service (Real-time)

- **`blockchain_service.py`** ⭐ - **PYTHON BLOCKCHAIN SERVICE**
  - Connects to blockchain using Web3.py
  - Fetches products, history, stages
  - Real-time event listening

- **`websocket_server.py`** ⭐ - **WEBSOCKET SERVER**
  - REST API on port 5001
  - WebSocket on port 8765
  - Real-time event broadcasting

- **`requirements.txt`** - Python dependencies

---

## 📜 Smart Contract (Solidity)

- **`contracts/ProductChain.sol`** ⭐ - **SMART CONTRACT**
  - Product registration
  - Stage updates
  - Transaction recording
  - Events: ProductRegistered, StageUpdated, TransactionRecorded

---

## 🚀 Deployment & Scripts

- **`scripts/deploy.cjs`** ⭐ - Deploy contract to blockchain
- **`scripts/seed-test-products.js`** ⭐ - Seed test products
- **`deployments/latest.json`** - Latest deployment info (contract address)

---

## ⚙️ Configuration

- **`package.json`** ⭐ - Node.js dependencies and scripts
- **`vite.config.js`** - Vite configuration
- **`hardhat.config.js`** - Hardhat configuration
- **`tailwind.config.js`** - Tailwind CSS configuration

---

## 📦 Backend (Node.js)

- **`server/index.js`** - Express.js backend server
  - REST API endpoints
  - SQLite database
  - Blockchain integration

---

## 🎯 KEY FILES TO MODIFY

### For Blockchain Features:
1. **`src/components/BlockchainLedger.jsx`** - Main UI
2. **`src/services/BlockchainService.js`** - Blockchain logic
3. **`contracts/ProductChain.sol`** - Smart contract
4. **`blockchain_service.py`** - Python service
5. **`websocket_server.py`** - WebSocket server

### For UI Updates:
1. **`src/components/Dashboard.jsx`** - Dashboard
2. **`src/components/ProductTracking.jsx`** - Tracking
3. **`src/components/Analytics.jsx`** - Analytics

---

## 🚦 How to Run

1. **Start Hardhat Node:** `npm run node`
2. **Deploy Contract:** `npm run deploy:local`
3. **Seed Products:** `npm run seed`
4. **Start Python Service:** `python websocket_server.py`
5. **Start Frontend:** `npm run dev`

---

## 📍 Contract Address
**0x5FbDB2315678afecb367f032d93F642f64180aa3**

## 📋 Test Product IDs
**1, 2, 3, 100, 200, 300**

