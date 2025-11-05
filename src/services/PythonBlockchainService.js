/**
 * Python Blockchain Service - Real-time WebSocket connection
 * Connects to Python blockchain service for live updates
 */

class PythonBlockchainService {
  constructor() {
    this.ws = null;
    this.apiUrl = import.meta.env.VITE_PYTHON_API_URL || 'http://localhost:5001';
    this.wsUrl = import.meta.env.VITE_PYTHON_WS_URL || 'ws://localhost:8765';
    this.listeners = new Map();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.isConnected = false;
  }

  /**
   * Connect to Python WebSocket service
   */
  connect(callbacks = {}) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      console.log('WebSocket already connected');
      return;
    }

    try {
      this.ws = new WebSocket(this.wsUrl);
      
      this.ws.onopen = () => {
        console.log('✅ Connected to Python blockchain service');
        this.isConnected = true;
        this.reconnectAttempts = 0;
        if (callbacks.onConnect) callbacks.onConnect();
        
        // Send ping to keep connection alive
        this.startPingInterval();
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          // Handle different message types
          if (data.type === 'connected') {
            console.log('✅ WebSocket connection confirmed');
          } else if (data.type === 'pong') {
            // Ping response
          } else if (data.type === 'ProductRegistered') {
            this.notifyListeners('ProductRegistered', data);
            if (callbacks.onProductRegistered) callbacks.onProductRegistered(data);
          } else if (data.type === 'StageUpdated') {
            this.notifyListeners('StageUpdated', data);
            if (callbacks.onStageUpdated) callbacks.onStageUpdated(data);
          } else if (data.type === 'TransactionRecorded') {
            this.notifyListeners('TransactionRecorded', data);
            if (callbacks.onTransactionRecorded) callbacks.onTransactionRecorded(data);
          } else if (data.type === 'product') {
            if (callbacks.onProductUpdate) callbacks.onProductUpdate(data);
          } else {
            // Generic event
            this.notifyListeners('event', data);
            if (callbacks.onEvent) callbacks.onEvent(data);
          }
        } catch (e) {
          console.error('Error parsing WebSocket message:', e);
        }
      };

      this.ws.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
        this.isConnected = false;
        if (callbacks.onError) callbacks.onError(error);
      };

      this.ws.onclose = () => {
        console.log('❌ WebSocket disconnected');
        this.isConnected = false;
        if (callbacks.onDisconnect) callbacks.onDisconnect();
        
        // Attempt to reconnect
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          console.log(`Reconnecting... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
          setTimeout(() => this.connect(callbacks), 3000);
        }
      };
    } catch (e) {
      console.error('Error connecting to WebSocket:', e);
    }
  }

  /**
   * Start ping interval to keep connection alive
   */
  startPingInterval() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
    }
    
    this.pingInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'ping' }));
      }
    }, 30000); // Ping every 30 seconds
  }

  /**
   * Disconnect from WebSocket
   */
  disconnect() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
    }
    
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
  }

  /**
   * Add event listener
   */
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  /**
   * Remove event listener
   */
  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  /**
   * Notify all listeners for an event
   */
  notifyListeners(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (e) {
          console.error('Error in event listener:', e);
        }
      });
    }
  }

  /**
   * Request product data via WebSocket
   */
  requestProduct(productId) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'get_product',
        productId: productId
      }));
    }
  }

  /**
   * Get product from REST API
   */
  async getProduct(productId) {
    try {
      const response = await fetch(`${this.apiUrl}/api/blockchain/product/${productId}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (e) {
      console.error('Error fetching product:', e);
      throw e;
    }
  }

  /**
   * Get all products from REST API
   */
  async getAllProducts() {
    try {
      const response = await fetch(`${this.apiUrl}/api/blockchain/products`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (e) {
      console.error('Error fetching products:', e);
      return [];
    }
  }

  /**
   * Get blockchain statistics from REST API
   */
  async getStatistics() {
    try {
      const response = await fetch(`${this.apiUrl}/api/blockchain/stats`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (e) {
      console.error('Error fetching statistics:', e);
      return {
        totalProducts: 0,
        totalTransactions: 0,
        totalStages: 0,
        efficiency: 0,
        transparency: 0,
        qualityScore: 0,
        avgTransitTime: '0 days'
      };
    }
  }

  /**
   * Set contract address
   */
  async setContract(address) {
    try {
      const response = await fetch(`${this.apiUrl}/api/blockchain/contract`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ address })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (e) {
      console.error('Error setting contract:', e);
      throw e;
    }
  }

  /**
   * Check health
   */
  async health() {
    try {
      const response = await fetch(`${this.apiUrl}/api/health`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (e) {
      console.error('Error checking health:', e);
      return { status: 'error', message: e.message };
    }
  }
}

export default new PythonBlockchainService();

