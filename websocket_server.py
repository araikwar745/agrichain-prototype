"""
WebSocket Server for Real-time Blockchain Updates
Provides live blockchain data to frontend
"""

import asyncio
import json
import time
import websockets
from flask import Flask, jsonify, request
from flask_cors import CORS
from blockchain_service import BlockchainService
import threading

# Flask app for REST API
app = Flask(__name__)
CORS(app)

# Initialize blockchain service
blockchain_service = BlockchainService()

# Contract ABI (simplified - you'll need the full ABI)
CONTRACT_ABI = [
    {
        "inputs": [{"internalType": "uint256", "name": "productId", "type": "uint256"}],
        "name": "productExists",
        "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [{"internalType": "uint256", "name": "productId", "type": "uint256"}],
        "name": "getProduct",
        "outputs": [
            {"internalType": "string", "name": "name", "type": "string"},
            {"internalType": "string", "name": "origin", "type": "string"},
            {"internalType": "uint256", "name": "created", "type": "uint256"},
            {"internalType": "address", "name": "manufacturer", "type": "address"}
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [{"internalType": "uint256", "name": "productId", "type": "uint256"}],
        "name": "getAllHistory",
        "outputs": [
            {"internalType": "string[]", "name": "", "type": "string[]"},
            {"internalType": "string[]", "name": "", "type": "string[]"},
            {"internalType": "uint256[]", "name": "", "type": "uint256[]"},
            {"internalType": "address[]", "name": "", "type": "address[]"},
            {"internalType": "string[]", "name": "", "type": "string[]"}
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [{"internalType": "uint256", "name": "productId", "type": "uint256"}],
        "name": "getAllStages",
        "outputs": [
            {"internalType": "string[]", "name": "", "type": "string[]"},
            {"internalType": "address[]", "name": "", "type": "address[]"},
            {"internalType": "uint256[]", "name": "", "type": "uint256[]"},
            {"internalType": "string[]", "name": "", "type": "string[]"},
            {"internalType": "string[]", "name": "", "type": "string[]"}
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [{"internalType": "uint256", "name": "productId", "type": "uint256"}],
        "name": "getCurrentStage",
        "outputs": [
            {"internalType": "string", "name": "", "type": "string"},
            {"internalType": "address", "name": "", "type": "address"},
            {"internalType": "uint256", "name": "", "type": "uint256"},
            {"internalType": "string", "name": "", "type": "string"},
            {"internalType": "string", "name": "", "type": "string"}
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "anonymous": False,
        "inputs": [
            {"indexed": True, "internalType": "uint256", "name": "productId", "type": "uint256"},
            {"indexed": True, "internalType": "address", "name": "manufacturer", "type": "address"},
            {"indexed": False, "internalType": "string", "name": "name", "type": "string"},
            {"indexed": False, "internalType": "uint256", "name": "timestamp", "type": "uint256"}
        ],
        "name": "ProductRegistered",
        "type": "event"
    },
    {
        "anonymous": False,
        "inputs": [
            {"indexed": True, "internalType": "uint256", "name": "productId", "type": "uint256"},
            {"indexed": False, "internalType": "string", "name": "stageName", "type": "string"},
            {"indexed": True, "internalType": "address", "name": "owner", "type": "address"},
            {"indexed": False, "internalType": "string", "name": "location", "type": "string"},
            {"indexed": False, "internalType": "uint256", "name": "timestamp", "type": "uint256"}
        ],
        "name": "StageUpdated",
        "type": "event"
    },
    {
        "anonymous": False,
        "inputs": [
            {"indexed": True, "internalType": "uint256", "name": "productId", "type": "uint256"},
            {"indexed": False, "internalType": "string", "name": "action", "type": "string"},
            {"indexed": False, "internalType": "string", "name": "data", "type": "string"},
            {"indexed": False, "internalType": "uint256", "name": "timestamp", "type": "uint256"},
            {"indexed": True, "internalType": "address", "name": "actor", "type": "address"},
            {"indexed": False, "internalType": "string", "name": "stage", "type": "string"}
        ],
        "name": "TransactionRecorded",
        "type": "event"
    }
]

# WebSocket connections
connected_clients = set()

# Event callback
def on_blockchain_event(event_data):
    """Callback for blockchain events - broadcast to all connected clients"""
    message = json.dumps(event_data)
    asyncio.run(broadcast_message(message))

async def broadcast_message(message):
    """Broadcast message to all connected WebSocket clients"""
    if connected_clients:
        await asyncio.gather(
            *[client.send(message) for client in connected_clients],
            return_exceptions=True
        )

async def websocket_handler(websocket, path):
    """Handle WebSocket connections"""
    connected_clients.add(websocket)
    print(f"✅ Client connected. Total clients: {len(connected_clients)}")
    
    try:
        # Send initial connection confirmation
        await websocket.send(json.dumps({"type": "connected", "message": "Connected to blockchain service"}))
        
        # Keep connection alive
        async for message in websocket:
            try:
                data = json.loads(message)
                if data.get("type") == "ping":
                    await websocket.send(json.dumps({"type": "pong"}))
                elif data.get("type") == "get_product":
                    product_id = int(data.get("productId"))
                    product = blockchain_service.get_product(product_id)
                    await websocket.send(json.dumps({
                        "type": "product",
                        "productId": product_id,
                        "data": product
                    }))
            except Exception as e:
                print(f"❌ Error processing message: {e}")
    except websockets.exceptions.ConnectionClosed:
        pass
    finally:
        connected_clients.remove(websocket)
        print(f"❌ Client disconnected. Total clients: {len(connected_clients)}")

# Flask REST API endpoints
@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        "status": "ok",
        "blockchain": {
            "connected": blockchain_service.w3.is_connected() if blockchain_service.w3 else False,
            "contract": blockchain_service.contract_address
        }
    })

@app.route('/api/blockchain/product/<int:product_id>', methods=['GET'])
def get_product(product_id):
    """Get product from blockchain"""
    product = blockchain_service.get_product(product_id)
    if product:
        product["history"] = blockchain_service.get_history(product_id)
        product["stages"] = blockchain_service.get_stages(product_id)
        current_stage = blockchain_service.contract.functions.getCurrentStage(product_id).call()
        product["currentStage"] = blockchain_service._format_current_stage(current_stage) if current_stage else None
    return jsonify(product)

@app.route('/api/blockchain/products', methods=['GET'])
def get_products():
    """Get all products"""
    product_ids = [1, 2, 3, 100, 200, 300]
    products = blockchain_service.get_all_products(product_ids)
    return jsonify(products)

@app.route('/api/blockchain/stats', methods=['GET'])
def get_stats():
    """Get blockchain statistics"""
    product_ids = [1, 2, 3, 100, 200, 300]
    stats = blockchain_service.get_statistics(product_ids)
    return jsonify(stats)

@app.route('/api/blockchain/contract', methods=['POST'])
def set_contract():
    """Set contract address"""
    data = request.get_json()
    address = data.get("address")
    
    if address:
        success = blockchain_service.set_contract(address, CONTRACT_ABI)
        if success:
            # Start event listener
            blockchain_service.start_event_listener(on_blockchain_event)
            return jsonify({"status": "ok", "address": address})
    
    return jsonify({"status": "error", "message": "Invalid address"}), 400

def run_flask():
    """Run Flask app"""
    try:
        app.run(host='0.0.0.0', port=5001, debug=False, use_reloader=False)
    except Exception as e:
        print(f"❌ Flask error: {e}")

async def run_websocket_server():
    """Run WebSocket server"""
    async with websockets.serve(websocket_handler, "localhost", 8765):
        print("✅ WebSocket server started on ws://localhost:8765")
        await asyncio.Future()  # Run forever

def run_websocket():
    """Run WebSocket server in event loop"""
    try:
        asyncio.run(run_websocket_server())
    except Exception as e:
        print(f"❌ WebSocket error: {e}")

if __name__ == "__main__":
    print("🚀 Starting Python Blockchain Service...")
    print("=" * 60)
    
    # Check if contract address is set
    contract_address = None
    try:
        import json
        with open("deployments/latest.json", "r") as f:
            deployment = json.load(f)
            contract_address = deployment.get("contractAddress")
            print(f"✅ Contract address loaded: {contract_address}")
    except Exception as e:
        print(f"⚠️ Could not load contract address: {e}")
        print("💡 Please deploy contract first: npm run deploy:local")
    
    # Set contract if address is available
    if contract_address:
        success = blockchain_service.set_contract(contract_address, CONTRACT_ABI)
        if success:
            # Start event listener
            blockchain_service.start_event_listener(on_blockchain_event)
            print("✅ Event listener started")
    
    # Run Flask and WebSocket in separate threads
    flask_thread = threading.Thread(target=run_flask, daemon=True)
    websocket_thread = threading.Thread(target=run_websocket, daemon=True)
    
    flask_thread.start()
    websocket_thread.start()
    
    print("=" * 60)
    print("✅ Python Blockchain Service Started!")
    print("📡 REST API: http://localhost:5001")
    print("🔴 WebSocket: ws://localhost:8765")
    print("=" * 60)
    print("Press Ctrl+C to stop")
    
    # Keep main thread alive
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n⏹️ Shutting down...")
        blockchain_service.stop_event_listener()

