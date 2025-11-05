# 🌾 AgriChain - Blockchain Agriculture Supply Chain Prototype

A comprehensive blockchain-based platform for transparent and trustworthy agricultural supply chain management.

## 🚀 Features

### 1. **Dashboard**
- Role-based views (Farmer, Distributor, Retailer, Consumer)
- Real-time statistics and metrics
- Recent products overview
- Blockchain transaction counts

### 2. **Product Tracking**
- QR code generation and scanning simulation
- Complete product journey from farm to consumer
- Verification status at each stage
- Quality certifications and storage conditions

### 3. **Blockchain Ledger** 🔗
- **Real Blockchain Integration** - Deployed Solidity smart contracts on Ethereum
- **Product Registration** - Register products on the blockchain with immutable records
- **Supply Chain Tracking** - Track products through multiple stages (Farm → Distributor → Retailer → Consumer)
- **Ownership Transfer** - Transfer ownership between supply chain participants
- **Transaction History** - Complete immutable transaction log with timestamps and actors
- **Stage Management** - Update supply chain stages with location and certification data
- **Wallet Integration** - Connect MetaMask or other Web3 wallets
- **Event Listeners** - Real-time updates from blockchain events

### 4. **Analytics & Insights**
- Supply chain efficiency metrics
- Demand trends visualization
- Top performing products
- Growth projections and pricing insights

### 5. **IoT Monitoring**
- Real-time sensor data (temperature, humidity, soil moisture, pH)
- Storage condition monitoring
- Alert system for optimal conditions
- 24-hour temperature graphs

### 6. **Smart Contracts**
- Automated purchase agreements
- Fair trade contracts
- Quality assurance contracts
- Auto-payment functionality
- Immutable contract storage on blockchain

## 🛠️ Technology Stack

- **React 19** - Modern UI framework
- **Vite** - Fast build tool
- **Tailwind CSS** - Utility-first styling
- **Solidity** - Smart contract language
- **Hardhat** - Development framework for Ethereum
- **Ethers.js v6** - Ethereum JavaScript library
- **MetaMask** - Web3 wallet integration

## 📦 Installation

```bash
npm install
```

## 🏃 Running the Application

### Prerequisites
1. Node.js (v16 or higher)
2. MetaMask or another Web3 wallet browser extension

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Start Local Blockchain Network

In a separate terminal, start Hardhat's local blockchain:

```bash
npm run node
```

This will start a local Ethereum network at `http://127.0.0.1:8545` with test accounts and ETH.

### Step 3: Deploy Smart Contract

In another terminal, deploy the ProductChain smart contract:

```bash
npm run deploy:local
```

This will:
- Deploy the contract to the local network
- Save deployment information to `deployments/` directory
- Add contract address to `.env.local` file
- Display the contract address (copy this!)

### Step 4: Configure Environment

Create a `.env.local` file in the root directory (or update the one created by deployment):

```env
VITE_CONTRACT_ADDRESS=0x...  # Paste the contract address from deployment
```

### Step 5: Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Step 6: Connect Wallet

1. Install MetaMask browser extension if you haven't already
2. Configure MetaMask to connect to the local network:
   - Network Name: `Hardhat Local`
   - RPC URL: `http://127.0.0.1:8545`
   - Chain ID: `31337`
   - Currency Symbol: `ETH`
3. Import a test account from Hardhat (check the console output when you ran `npm run node`)
4. In the application, click "Connect Wallet" and approve the connection

### Alternative: Using Ganache

You can also use Ganache instead of Hardhat node:

```bash
# Install Ganache CLI globally
npm install -g ganache

# Start Ganache
ganache

# Deploy to Ganache
npx hardhat run scripts/deploy.js --network ganache
```

## 📱 User Roles

- **👨‍🌾 Farmer** - View products, payments, and blockchain transactions
- **🚚 Distributor** - Manage transit, deliveries, and logistics
- **🏪 Retailer** - Track inventory and sales
- **🛒 Consumer** - Scan QR codes and verify product authenticity

## 🌟 Key Benefits

✅ **Transparency** - All transactions recorded on immutable blockchain  
✅ **Traceability** - Complete journey from farm to consumer  
✅ **Fair Pricing** - Smart contracts ensure timely payments  
✅ **Food Safety** - IoT monitoring ensures optimal storage conditions  
✅ **Fraud Reduction** - Tamper-proof records eliminate counterfeiting  
✅ **Data-Driven** - Analytics for optimized supply chain operations  

## 🔗 Blockchain Features

This project includes **real blockchain implementation** with:

### Smart Contract (`ProductChain.sol`)
- **Product Registration** - Register agricultural products on-chain
- **Supply Chain Stages** - Track products through Farm → Distributor → Retailer → Consumer
- **Ownership Management** - Transfer ownership between addresses
- **Transaction Recording** - Immutable transaction history
- **Event Emissions** - Real-time blockchain events for UI updates

### Key Functions
- `registerProduct()` - Register a new product
- `updateStage()` - Move product to next supply chain stage
- `recordTransaction()` - Record any transaction/action
- `getAllHistory()` - Retrieve complete transaction history
- `getAllStages()` - Get complete supply chain journey
- `getProduct()` - Get product details

### Blockchain Service
- Wallet connection (MetaMask integration)
- Contract interaction methods
- Event listeners for real-time updates
- Transaction receipt handling
- Network and balance information

## 🔍 Prototype Notes

Some features still use mock data:
- IoT sensor readings (simulated)
- QR code generation (representation only)
- Some analytics data (can be connected to blockchain events)

## 📄 Project Structure

```
agrichain-prototype/
├── contracts/
│   └── ProductChain.sol          # Main smart contract
├── scripts/
│   ├── deploy.js                 # Deployment script with address management
│   └── deploy_ganache.js         # Ganache deployment script
├── deployments/                  # Deployment records (auto-generated)
├── src/
│   ├── App.jsx                   # Main application component
│   ├── components/
│   │   ├── Header.jsx            # Navigation and role selector
│   │   ├── Dashboard.jsx         # Main dashboard view
│   │   ├── ProductTracking.jsx   # QR tracking and journey
│   │   ├── BlockchainLedger.jsx  # Full blockchain interface
│   │   ├── Analytics.jsx         # Insights and metrics
│   │   ├── IoTMonitoring.jsx    # Sensor data
│   │   └── SmartContracts.jsx   # Contract management
│   └── services/
│       └── BlockchainService.js  # Blockchain interaction service
├── hardhat.config.cjs            # Hardhat configuration
├── package.json                  # Dependencies
└── README.md                     # This file
```

## 🚀 Quick Start Guide

1. **Install dependencies**: `npm install`
2. **Start local node**: `npm run node` (in one terminal)
3. **Deploy contract**: `npm run deploy:local` (in another terminal)
4. **Set contract address**: Add to `.env.local` file
5. **Start app**: `npm run dev`
6. **Connect wallet**: Use MetaMask with local network
7. **Register product**: Use the Blockchain Ledger page to register and track products

---

**Built with ❤️ for transparent agricultural supply chains**