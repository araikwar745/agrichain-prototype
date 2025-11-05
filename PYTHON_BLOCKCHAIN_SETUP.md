# Python Blockchain Implementation - Real-time Setup

## Installation

1. **Install Python dependencies:**
```bash
pip install web3 flask flask-cors websockets
```

Or using requirements.txt:
```bash
pip install -r requirements.txt
```

## Running the Complete Blockchain System

### Step 1: Start Hardhat Node
```bash
npm run node
```

### Step 2: Deploy Contract
```bash
npm run deploy:local
```

### Step 3: Seed Products
```bash
npm run seed
```

### Step 4: Start Python Blockchain Service
```bash
python websocket_server.py
```

Or:
```bash
npm run python
```

### Step 5: Start Frontend
```bash
npm run dev
```

## Services

- **Hardhat Node**: http://localhost:8545
- **Python REST API**: http://localhost:5001
- **Python WebSocket**: ws://localhost:8765
- **Frontend**: http://localhost:5173

## Features

- ✅ Real-time blockchain event listening
- ✅ WebSocket for live updates
- ✅ REST API for blockchain data
- ✅ All clicks show instant results
- ✅ Live updates when blockchain changes

