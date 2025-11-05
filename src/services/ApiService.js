/**
 * API Service for communicating with the backend server
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiService {
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    if (options.body && typeof options.body === 'object') {
      config.body = JSON.stringify(options.body);
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error);
      throw error;
    }
  }

  // Product endpoints
  async getProduct(productId) {
    return this.request(`/products/${productId}`);
  }

  async getAllProducts() {
    return this.request('/products');
  }

  async saveProductMetadata(productData) {
    return this.request('/products', {
      method: 'POST',
      body: productData,
    });
  }

  // User endpoints
  async getUser(walletAddress) {
    return this.request(`/users/${walletAddress}`);
  }

  async saveUser(userData) {
    return this.request('/users', {
      method: 'POST',
      body: userData,
    });
  }

  // Analytics endpoints
  async getAnalytics(productId) {
    return this.request(`/analytics/${productId}`);
  }

  async saveAnalytics(analyticsData) {
    return this.request('/analytics', {
      method: 'POST',
      body: analyticsData,
    });
  }

  // Transaction endpoints
  async getTransactions(productId) {
    return this.request(`/transactions/${productId}`);
  }

  async saveTransaction(transactionData) {
    return this.request('/transactions', {
      method: 'POST',
      body: transactionData,
    });
  }

  // Health check
  async checkHealth() {
    return this.request('/health');
  }
}

export default new ApiService();

