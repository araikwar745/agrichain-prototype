# 🔍 Etherscan API Integration

The application now uses Etherscan API to fetch accurate blockchain information.

## 📋 Setup

### 1. Get Etherscan API Key

1. Visit [Etherscan.io](https://etherscan.io/)
2. Create a free account
3. Go to API-KEYs section
4. Create a new API key
5. Copy your API key

### 2. Configure API Key

**Option 1: Environment Variable (Recommended)**

Create `.env` file in project root:
```env
VITE_ETHERSCAN_API_KEY=YourApiKeyToken
VITE_CHAIN_ID=1
```

**Option 2: UI Configuration**

Enter the API key directly in the Blockchain Ledger page:
- Navigate to Blockchain Ledger
- Enter your Etherscan API key in the "Etherscan API Key" field
- Select Chain ID (1 for Ethereum Mainnet)

## 🔗 Supported Chains

- **1** - Ethereum Mainnet
- **8453** - Base
- **137** - Polygon
- **56** - BSC (Binance Smart Chain)
- **42161** - Arbitrum
- **10** - Optimism
- **43114** - Avalanche

## 📡 API Features

### Account Balance
- Fetches real-time balance from Etherscan
- Supports multiple addresses
- Historical balance tracking

### Transaction History
- Get all transactions for an address
- Internal transactions
- ERC-20 token transfers

### Contract Information
- Get contract ABI
- Get contract source code
- Transaction receipt status

## 🔧 Usage

### In Components

```javascript
import EtherscanService from '../services/EtherscanService';

// Set API key
EtherscanService.setApiKey('YourApiKeyToken');
EtherscanService.setChainId('1'); // Ethereum Mainnet

// Get balance
const balance = await EtherscanService.getBalance('0x...');

// Get transactions
const transactions = await EtherscanService.getTransactions('0x...');
```

### Query Parameters

The service uses these Etherscan API parameters:

- **apikey** - Your Etherscan API key
- **chainid** - Chain ID (1 for Ethereum, 8453 for Base, etc.)
- **module** - API module (account, contract, transaction)
- **action** - Action type (balance, txlist, etc.)
- **address** - Ethereum address to query
- **tag** - Block tag (latest, or specific block number)

## 📝 Example API Calls

### Get Balance
```
GET https://api.etherscan.io/api
  ?apikey=YourApiKeyToken
  &chainid=1
  &module=account
  &action=balance
  &address=0xde0b295669a9fd93d5f28d9ec85e40f4cb697bae
  &tag=latest
```

### Get Transactions
```
GET https://api.etherscan.io/api
  ?apikey=YourApiKeyToken
  &chainid=1
  &module=account
  &action=txlist
  &address=0x...
  &startblock=0
  &endblock=99999999
  &sort=desc
```

## ⚠️ Rate Limits

Free Etherscan API keys have rate limits:
- 5 calls per second
- 100,000 calls per day

For higher limits, consider upgrading to a paid plan.

## 🔒 Security

- Never commit API keys to version control
- Use environment variables for production
- API keys are stored client-side when entered in UI

