"""
Complete Blockchain Setup - Run everything
1. Check dependencies
2. Start Hardhat node (if not running)
3. Deploy contract
4. Seed products
5. Start Python blockchain service
"""

import subprocess
import sys
import time
import requests
import json
import os

def check_dependencies():
    """Check if all Python dependencies are installed"""
    print("🔍 Checking Python dependencies...")
    try:
        import web3
        import flask
        import websockets
        print("✅ All Python dependencies are installed")
        return True
    except ImportError as e:
        print(f"❌ Missing dependency: {e}")
        print("📦 Installing dependencies...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
        print("✅ Dependencies installed")
        return True

def check_hardhat():
    """Check if Hardhat node is running"""
    print("🔍 Checking Hardhat node...")
    try:
        response = requests.post("http://127.0.0.1:8545", json={
            "jsonrpc": "2.0",
            "method": "eth_blockNumber",
            "params": [],
            "id": 1
        }, timeout=2)
        if response.status_code == 200:
            print("✅ Hardhat node is running")
            return True
    except:
        pass
    
    print("⚠️ Hardhat node is not running")
    print("💡 Please start it with: npm run node")
    return False

def load_contract_address():
    """Load contract address from deployment file"""
    try:
        with open("deployments/latest.json", "r") as f:
            data = json.load(f)
            return data.get("contractAddress")
    except:
        return None

def main():
    print("=" * 60)
    print("🚀 Starting Complete Blockchain Implementation")
    print("=" * 60)
    
    # Check dependencies
    if not check_dependencies():
        print("❌ Failed to install dependencies")
        return
    
    # Check Hardhat
    if not check_hardhat():
        print("⚠️ Please start Hardhat node first")
        return
    
    # Load contract address
    contract_address = load_contract_address()
    if not contract_address:
        print("⚠️ Contract not deployed. Please run: npm run deploy:local")
        return
    
    print(f"✅ Contract address: {contract_address}")
    
    # Start Python service
    print("\n🚀 Starting Python Blockchain Service...")
    try:
        from websocket_server import app, run_websocket, run_flask
        from blockchain_service import BlockchainService
        import threading
        
        # Initialize blockchain service
        blockchain = BlockchainService()
        
        # Load ABI (simplified - you'll need full ABI)
        with open("artifacts/contracts/ProductChain.sol/ProductChain.json", "r") as f:
            contract_artifact = json.load(f)
            abi = contract_artifact["abi"]
        
        # Set contract
        blockchain.set_contract(contract_address, abi)
        
        # Start event listener
        def on_event(event):
            print(f"📡 Event: {event.get('type')} - Product {event.get('productId')}")
        
        blockchain.start_event_listener(on_event)
        
        # Run Flask and WebSocket
        flask_thread = threading.Thread(target=run_flask, daemon=True)
        websocket_thread = threading.Thread(target=run_websocket, daemon=True)
        
        flask_thread.start()
        websocket_thread.start()
        
        print("✅ Python Blockchain Service Started!")
        print("📡 REST API: http://localhost:5001")
        print("🔴 WebSocket: ws://localhost:8765")
        print("=" * 60)
        print("Press Ctrl+C to stop")
        
        # Keep running
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            print("\n⏹️ Shutting down...")
            blockchain.stop_event_listener()
            
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()

