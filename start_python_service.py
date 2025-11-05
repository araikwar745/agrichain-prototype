"""
Start Python Blockchain Service
Run this script to start the Python blockchain service
"""

import subprocess
import sys
import os

def main():
    print("🚀 Starting Python Blockchain Service...")
    print("=" * 60)
    
    # Check if Python is available
    try:
        import web3
        import flask
        import websockets
        print("✅ All Python dependencies are installed")
    except ImportError as e:
        print(f"❌ Missing Python dependency: {e}")
        print("📦 Installing dependencies...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
        print("✅ Dependencies installed")
    
    # Start the service
    try:
        from websocket_server import app, run_websocket, run_flask
        import threading
        import time
        
        # Run Flask and WebSocket in separate threads
        flask_thread = threading.Thread(target=run_flask, daemon=True)
        websocket_thread = threading.Thread(target=run_websocket, daemon=True)
        
        flask_thread.start()
        websocket_thread.start()
        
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
            
    except Exception as e:
        print(f"❌ Error starting service: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    main()

