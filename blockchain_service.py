"""
Python Blockchain Service - Real-time blockchain implementation
Handles all blockchain interactions with live updates
"""

import asyncio
import json
import time
from web3 import Web3
from web3.middleware import geth_poa_middleware
import threading
from typing import Dict, List, Callable, Optional

class BlockchainService:
    def __init__(self, rpc_url: str = "http://127.0.0.1:8545", contract_address: str = None):
        self.rpc_url = rpc_url
        self.contract_address = contract_address
        self.w3 = None
        self.contract = None
        self.event_listeners = []
        self.is_listening = False
        self.latest_block = 0
        self._connect()
        
    def _connect(self):
        """Connect to blockchain"""
        try:
            self.w3 = Web3(Web3.HTTPProvider(self.rpc_url))
            if not self.w3.is_connected():
                raise Exception("Failed to connect to blockchain")
            
            # Add PoA middleware if needed
            self.w3.middleware_onion.inject(geth_poa_middleware, layer=0)
            
            print(f"✅ Connected to blockchain at {self.rpc_url}")
            return True
        except Exception as e:
            print(f"❌ Connection error: {e}")
            return False
    
    def set_contract(self, address: str, abi: List):
        """Set contract address and ABI"""
        try:
            self.contract_address = address
            self.contract = self.w3.eth.contract(address=address, abi=abi)
            print(f"✅ Contract initialized: {address}")
            return True
        except Exception as e:
            print(f"❌ Contract initialization error: {e}")
            return False
    
    def get_product(self, product_id: int) -> Dict:
        """Get product from blockchain"""
        try:
            if not self.contract:
                raise Exception("Contract not initialized")
            
            # Check if product exists
            exists = self.contract.functions.productExists(product_id).call()
            if not exists:
                return None
            
            # Get product data
            result = self.contract.functions.getProduct(product_id).call()
            
            return {
                "productId": product_id,
                "name": result[0],
                "origin": result[1],
                "created": result[2] * 1000,  # Convert to milliseconds
                "manufacturer": result[3]
            }
        except Exception as e:
            print(f"❌ Error getting product {product_id}: {e}")
            return None
    
    def get_all_products(self, product_ids: List[int]) -> List[Dict]:
        """Get all products from blockchain"""
        products = []
        for product_id in product_ids:
            product = self.get_product(product_id)
            if product:
                # Get additional data
                try:
                    history = self.contract.functions.getAllHistory(product_id).call()
                    stages = self.contract.functions.getAllStages(product_id).call()
                    current_stage = self.contract.functions.getCurrentStage(product_id).call()
                    
                    product["transactionCount"] = len(history[0]) if history else 0
                    product["stages"] = self._format_stages(stages)
                    product["currentStage"] = self._format_current_stage(current_stage) if current_stage else None
                except:
                    product["transactionCount"] = 0
                    product["stages"] = []
                    product["currentStage"] = None
                
                products.append(product)
        return products
    
    def get_history(self, product_id: int) -> List[Dict]:
        """Get transaction history for a product"""
        try:
            if not self.contract:
                return []
            
            history = self.contract.functions.getAllHistory(product_id).call()
            
            # Format: [actions, datas, timestamps, actors, stages]
            transactions = []
            if history and len(history) >= 5:
                for i in range(len(history[0])):
                    transactions.append({
                        "action": history[0][i],
                        "data": history[1][i],
                        "timestamp": history[2][i] * 1000,
                        "actor": history[3][i],
                        "stage": history[4][i]
                    })
            
            return sorted(transactions, key=lambda x: x["timestamp"], reverse=True)
        except Exception as e:
            print(f"❌ Error getting history: {e}")
            return []
    
    def get_stages(self, product_id: int) -> List[Dict]:
        """Get all stages for a product"""
        try:
            if not self.contract:
                return []
            
            stages = self.contract.functions.getAllStages(product_id).call()
            return self._format_stages(stages)
        except Exception as e:
            print(f"❌ Error getting stages: {e}")
            return []
    
    def _format_stages(self, stages: tuple) -> List[Dict]:
        """Format stages tuple to list of dicts"""
        if not stages or len(stages) < 5:
            return []
        
        formatted = []
        for i in range(len(stages[0])):
            formatted.append({
                "stageName": stages[0][i],
                "owner": stages[1][i],
                "timestamp": stages[2][i] * 1000,
                "location": stages[3][i],
                "certification": stages[4][i]
            })
        
        return sorted(formatted, key=lambda x: x["timestamp"])
    
    def _format_current_stage(self, stage: tuple) -> Optional[Dict]:
        """Format current stage tuple to dict"""
        if not stage or len(stage) < 5:
            return None
        
        return {
            "stageName": stage[0],
            "owner": stage[1],
            "timestamp": stage[2] * 1000,
            "location": stage[3],
            "certification": stage[4]
        }
    
    def get_statistics(self, product_ids: List[int]) -> Dict:
        """Get blockchain statistics"""
        try:
            products = self.get_all_products(product_ids)
            
            total_products = len(products)
            total_transactions = sum(p.get("transactionCount", 0) for p in products)
            total_stages = sum(len(p.get("stages", [])) for p in products)
            
            # Calculate efficiency
            avg_stages = total_stages / total_products if total_products > 0 else 0
            efficiency = min(100, int((avg_stages / 5) * 100))
            
            # Calculate transparency
            products_with_history = sum(1 for p in products if p.get("transactionCount", 0) > 0)
            transparency = int((products_with_history / total_products) * 100) if total_products > 0 else 0
            
            return {
                "totalProducts": total_products,
                "totalTransactions": total_transactions,
                "totalStages": total_stages,
                "efficiency": efficiency,
                "transparency": transparency,
                "qualityScore": 92,
                "avgTransitTime": f"{(total_stages / total_products / 2):.1f} days" if total_products > 0 else "0 days"
            }
        except Exception as e:
            print(f"❌ Error getting statistics: {e}")
            return {
                "totalProducts": 0,
                "totalTransactions": 0,
                "totalStages": 0,
                "efficiency": 0,
                "transparency": 0,
                "qualityScore": 0,
                "avgTransitTime": "0 days"
            }
    
    def start_event_listener(self, callback: Callable):
        """Start listening for blockchain events"""
        if not self.contract:
            print("❌ Contract not initialized")
            return
        
        self.is_listening = True
        
        def listen():
            """Listen for events in a separate thread"""
            print("🔴 Starting blockchain event listener...")
            
            # Create event filters
            product_registered_filter = self.contract.events.ProductRegistered.create_filter(fromBlock='latest')
            stage_updated_filter = self.contract.events.StageUpdated.create_filter(fromBlock='latest')
            transaction_recorded_filter = self.contract.events.TransactionRecorded.create_filter(fromBlock='latest')
            
            while self.is_listening:
                try:
                    # Check for new events
                    for event in product_registered_filter.get_new_entries():
                        callback({
                            "type": "ProductRegistered",
                            "productId": str(event.args.productId),
                            "manufacturer": event.args.manufacturer,
                            "name": event.args.name,
                            "timestamp": event.args.timestamp * 1000,
                            "txHash": event.transactionHash.hex(),
                            "blockNumber": event.blockNumber
                        })
                    
                    for event in stage_updated_filter.get_new_entries():
                        callback({
                            "type": "StageUpdated",
                            "productId": str(event.args.productId),
                            "stageName": event.args.stageName,
                            "owner": event.args.owner,
                            "location": event.args.location,
                            "timestamp": event.args.timestamp * 1000,
                            "txHash": event.transactionHash.hex(),
                            "blockNumber": event.blockNumber
                        })
                    
                    for event in transaction_recorded_filter.get_new_entries():
                        callback({
                            "type": "TransactionRecorded",
                            "productId": str(event.args.productId),
                            "action": event.args.action,
                            "data": event.args.data,
                            "timestamp": event.args.timestamp * 1000,
                            "actor": event.args.actor,
                            "stage": event.args.stage,
                            "txHash": event.transactionHash.hex(),
                            "blockNumber": event.blockNumber
                        })
                    
                    time.sleep(1)  # Poll every second
                    
                except Exception as e:
                    print(f"❌ Event listener error: {e}")
                    time.sleep(2)
        
        thread = threading.Thread(target=listen, daemon=True)
        thread.start()
    
    def stop_event_listener(self):
        """Stop listening for events"""
        self.is_listening = False
        print("⏹️ Stopped blockchain event listener")

