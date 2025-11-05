# 🔗 Blockchain Setup Guide

Complete guide for setting up and using the blockchain features in AgriChain.

## 📋 Prerequisites

1. **Node.js** (v16 or higher)
2. **MetaMask Browser Extension**
3. **Code Editor** (VS Code recommended)

## 🚀 Step-by-Step Setup

### 1. Install Dependencies

```bash
npm install
```

This installs:
- Hardhat (Ethereum development environment)
- Ethers.js (Ethereum JavaScript library)
- React and UI dependencies

### 2. Start Local Blockchain

Open a terminal and run:

```bash
npm run node
```

This starts Hardhat's local blockchain network. You'll see:
- Network URL: `http://127.0.0.1:8545`
- 20 test accounts with private keys and ETH balances
- Chain ID: `31337`

**Keep this terminal running!**

### 3. Deploy Smart Contract

Open a **new terminal** and run:

```bash
npm run deploy:local
```

The script will:
- Deploy `ProductChain.sol` to the local network
- Save deployment info to `deployments/` directory
- Create/update `.env.local` with the contract address
- Display the contract address (copy this!)

Example output:
```
✅ ProductChain deployed successfully!
Contract Address: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### 4. Configure MetaMask for Local Network

1. Open MetaMask in your browser
2. Click the network dropdown (usually shows "Ethereum Mainnet")
3. Click "Add Network" → "Add a network manually"
4. Enter the following:
   - **Network Name**: `Hardhat Local`
   - **RPC URL**: `http://127.0.0.1:8545`
   - **Chain ID**: `31337`
   - **Currency Symbol**: `ETH`
   - **Block Explorer URL**: (leave empty)
5. Click "Save"

### 5. Import Test Account to MetaMask

From the terminal where you ran `npm run node`, copy one of the private keys:

1. In MetaMask, click the account icon (top right)
2. Click "Import Account"
3. Paste the private key from Hardhat output
4. Click "Import"

You should now have an account with 10,000 ETH for testing!

### 6. Verify Environment Configuration

Check that `.env.local` exists in the project root with:

```env
VITE_CONTRACT_ADDRESS=0x...  # Your deployed contract address
```

If not, create it and add your contract address.

### 7. Start the Application

```bash
npm run dev
```

The app will open at `http://localhost:5173`

### 8. Connect Wallet

1. Navigate to the "Blockchain Ledger" page
2. Click "Connect Wallet"
3. MetaMask will prompt you to connect - click "Connect"
4. You should see your wallet address and balance

## 🎯 Using Blockchain Features

### Register a Product

1. Go to Blockchain Ledger page
2. Click "Register New"
3. Fill in:
   - Product ID (e.g., "PROD-001")
   - Product Name (e.g., "Organic Tomatoes")
   - Origin (e.g., "California Farm")
   - Category (e.g., "Vegetables")
4. Click "Register on Blockchain"
5. Approve the transaction in MetaMask
6. Wait for confirmation

### View Product

1. Enter a product ID in the search box
2. Click "Fetch Product"
3. View:
   - Product details
   - Current supply chain stage
   - Complete journey through stages
   - All transaction history

### Update Supply Chain Stage

1. After fetching a product, click "Update Stage"
2. Fill in:
   - New Stage (e.g., "Distributor", "Retailer")
   - New Owner Address (use another test account)
   - Location
   - Certification (optional)
3. Click "Update Stage"
4. Approve transaction in MetaMask

### Record Transaction

1. Fetch a product first
2. Click "Add Transaction"
3. Approve in MetaMask
4. Transaction will be recorded with current stage

## 🛠️ Smart Contract Overview

### Main Contract: `ProductChain.sol`

**Key Structs:**
- `Product` - Stores product information
- `TxEntry` - Individual transaction record
- `SupplyChainStage` - Stage information with owner

**Main Functions:**
- `registerProduct()` - Register new product
- `updateStage()` - Move to next stage
- `recordTransaction()` - Log any transaction
- `getProduct()` - Get product details
- `getAllStages()` - Get complete journey
- `getAllHistory()` - Get all transactions

**Events:**
- `ProductRegistered` - Emitted when product is registered
- `StageUpdated` - Emitted when stage changes
- `TransactionRecorded` - Emitted for each transaction
- `OwnershipTransferred` - Emitted on ownership change

## 🔧 Troubleshooting

### "No Ethereum provider found"

- Make sure MetaMask is installed and enabled
- Refresh the page
- Check browser console for errors

### "Contract not initialized"

- Verify `.env.local` has `VITE_CONTRACT_ADDRESS`
- Restart dev server after setting address
- Or use the "Set Contract Address" input in the UI

### "Transaction failed"

- Check you have ETH in MetaMask (should have 10,000 from Hardhat)
- Verify you're connected to the local network
- Check the contract address is correct

### "Product does not exist"

- Register the product first
- Verify the product ID is correct
- Check contract address matches deployed contract

### Deployment fails

- Make sure Hardhat node is running (`npm run node`)
- Check terminal for errors
- Try running `npx hardhat clean` and redeploy

## 📚 Advanced Usage

### Deploy to Test Network

1. Get testnet RPC URL (e.g., from Alchemy, Infura)
2. Add network to `hardhat.config.cjs`
3. Fund deployer account with testnet ETH
4. Deploy: `npx hardhat run scripts/deploy.js --network <network-name>`

### Listen to Events

The `BlockchainService` includes event listeners:

```javascript
// In your component
useEffect(() => {
  BlockchainService.listenToProductRegistered((event) => {
    console.log('New product registered:', event);
  });

  return () => {
    BlockchainService.removeAllListeners();
  };
}, []);
```

### Custom Transactions

You can use `BlockchainService` directly in your components:

```javascript
import BlockchainService from './services/BlockchainService';

// Record custom transaction
await BlockchainService.recordTransaction(
  productId,
  'CUSTOM_ACTION',
  'Custom data here',
  'Current Stage'
);
```

## 🔐 Security Notes

⚠️ **Important:**
- Never commit `.env.local` with real private keys
- Local network private keys are for development only
- Test accounts should never be used with real ETH
- Always verify contract addresses before transactions

## 📞 Support

If you encounter issues:
1. Check Hardhat node is running
2. Verify MetaMask is connected to correct network
3. Check browser console for errors
4. Ensure contract is deployed and address is set

---

**Happy Blockchain Development! 🚀**

