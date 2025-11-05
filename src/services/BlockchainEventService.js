/**
 * Blockchain Event Service - Real-time blockchain event listeners
 */

import { ethers } from 'ethers';
import BlockchainService from './BlockchainService';

class BlockchainEventService {
  constructor() {
    this.listeners = new Map();
    this.eventFilters = new Map();
    this.provider = null;
    this.contract = null;
    this.isListening = false;
  }

  /**
   * Initialize event listeners
   */
  async initialize() {
    if (!BlockchainService.isContractInitialized()) {
      return false;
    }

    try {
      this.provider = BlockchainService.provider;
      this.contract = BlockchainService.contract;
      
      if (!this.contract) {
        return false;
      }

      return true;
    } catch (e) {
      console.error('Error initializing event service:', e);
      return false;
    }
  }

  /**
   * Listen to ProductRegistered events
   */
  onProductRegistered(callback) {
    if (!this.contract) {
      console.warn('Contract not initialized for event listening');
      return () => {};
    }

    const handler = (productId, manufacturer, name, timestamp, event) => {
      callback({
        productId: productId.toString(),
        manufacturer,
        name,
        timestamp: Number(timestamp) * 1000,
        event,
        txHash: event.transactionHash,
        blockNumber: event.blockNumber
      });
    };

    this.contract.on('ProductRegistered', handler);
    
    const listenerId = `ProductRegistered-${Date.now()}`;
    this.listeners.set(listenerId, {
      event: 'ProductRegistered',
      handler,
      callback
    });

    return () => {
      this.contract.off('ProductRegistered', handler);
      this.listeners.delete(listenerId);
    };
  }

  /**
   * Listen to StageUpdated events
   */
  onStageUpdated(callback) {
    if (!this.contract) {
      console.warn('Contract not initialized for event listening');
      return () => {};
    }

    const handler = (productId, stageName, owner, location, timestamp, event) => {
      callback({
        productId: productId.toString(),
        stageName,
        owner,
        location,
        timestamp: Number(timestamp) * 1000,
        event,
        txHash: event.transactionHash,
        blockNumber: event.blockNumber
      });
    };

    this.contract.on('StageUpdated', handler);
    
    const listenerId = `StageUpdated-${Date.now()}`;
    this.listeners.set(listenerId, {
      event: 'StageUpdated',
      handler,
      callback
    });

    return () => {
      this.contract.off('StageUpdated', handler);
      this.listeners.delete(listenerId);
    };
  }

  /**
   * Listen to TransactionRecorded events
   */
  onTransactionRecorded(callback) {
    if (!this.contract) {
      console.warn('Contract not initialized for event listening');
      return () => {};
    }

    const handler = (productId, action, data, timestamp, actor, stage, event) => {
      callback({
        productId: productId.toString(),
        action,
        data,
        timestamp: Number(timestamp) * 1000,
        actor,
        stage,
        event,
        txHash: event.transactionHash,
        blockNumber: event.blockNumber
      });
    };

    this.contract.on('TransactionRecorded', handler);
    
    const listenerId = `TransactionRecorded-${Date.now()}`;
    this.listeners.set(listenerId, {
      event: 'TransactionRecorded',
      handler,
      callback
    });

    return () => {
      this.contract.off('TransactionRecorded', handler);
      this.listeners.delete(listenerId);
    };
  }

  /**
   * Get past events
   */
  async getPastEvents(eventName, fromBlock = 0, toBlock = 'latest') {
    if (!this.contract) {
      return [];
    }

    try {
      const filter = this.contract.filters[eventName]();
      const events = await this.contract.queryFilter(filter, fromBlock, toBlock);
      
      return events.map(event => {
        const args = event.args;
        return {
          event: eventName,
          txHash: event.transactionHash,
          blockNumber: event.blockNumber,
          args: Array.isArray(args) ? args : Object.values(args),
          timestamp: event.blockTimestamp ? Number(event.blockTimestamp) * 1000 : Date.now()
        };
      });
    } catch (e) {
      console.error(`Error getting past ${eventName} events:`, e);
      return [];
    }
  }

  /**
   * Get all past events for a product
   */
  async getProductEvents(productId, fromBlock = 0) {
    if (!this.contract) {
      return [];
    }

    try {
      const [productRegistered, stageUpdated, transactionRecorded] = await Promise.all([
        this.getPastEvents('ProductRegistered', fromBlock),
        this.getPastEvents('StageUpdated', fromBlock),
        this.getPastEvents('TransactionRecorded', fromBlock)
      ]);

      // Filter by productId
      const allEvents = [
        ...productRegistered.filter(e => e.args[0]?.toString() === productId.toString()),
        ...stageUpdated.filter(e => e.args[0]?.toString() === productId.toString()),
        ...transactionRecorded.filter(e => e.args[0]?.toString() === productId.toString())
      ];

      return allEvents.sort((a, b) => (b.blockNumber || 0) - (a.blockNumber || 0));
    } catch (e) {
      console.error('Error getting product events:', e);
      return [];
    }
  }

  /**
   * Stop all listeners
   */
  removeAllListeners() {
    if (this.contract) {
      this.contract.removeAllListeners();
    }
    this.listeners.clear();
  }

  /**
   * Start listening to all events
   */
  startListening(callbacks = {}) {
    if (!this.contract) {
      return false;
    }

    this.isListening = true;

    if (callbacks.onProductRegistered) {
      this.onProductRegistered(callbacks.onProductRegistered);
    }

    if (callbacks.onStageUpdated) {
      this.onStageUpdated(callbacks.onStageUpdated);
    }

    if (callbacks.onTransactionRecorded) {
      this.onTransactionRecorded(callbacks.onTransactionRecorded);
    }

    return true;
  }

  /**
   * Stop listening
   */
  stopListening() {
    this.isListening = false;
    this.removeAllListeners();
  }
}

export default new BlockchainEventService();

