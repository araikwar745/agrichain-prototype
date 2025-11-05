/**
 * Etherscan API Service
 * Fetches blockchain data from Etherscan API
 */

class EtherscanService {
  constructor() {
    this.apiKey = import.meta.env.VITE_ETHERSCAN_API_KEY || 'YourApiKeyToken';
    this.baseUrl = 'https://api.etherscan.io/api';
    this.chainId = import.meta.env.VITE_CHAIN_ID || '1'; // Default to Ethereum mainnet
    this.supportedChains = {
      '1': 'https://api.etherscan.io/api', // Ethereum Mainnet
      '8453': 'https://api.basescan.org/api', // Base
      '137': 'https://api.polygonscan.com/api', // Polygon
      '56': 'https://api.bscscan.com/api', // BSC
      '42161': 'https://api.arbiscan.io/api', // Arbitrum
      '10': 'https://api-optimistic.etherscan.io/api', // Optimism
      '43114': 'https://api.snowtrace.io/api', // Avalanche
    };
  }

  /**
   * Get the base URL for the current chain
   */
  getBaseUrl() {
    return this.supportedChains[this.chainId] || this.baseUrl;
  }

  /**
   * Make API request to Etherscan
   */
  async request(params) {
    const url = this.getBaseUrl();
    const queryParams = new URLSearchParams({
      apikey: this.apiKey,
      chainid: this.chainId,
      ...params,
    });

    try {
      const response = await fetch(`${url}?${queryParams}`);
      const data = await response.json();

      if (data.status === '1' || data.status === '0') {
        return data;
      } else {
        throw new Error(data.message || 'Etherscan API error');
      }
    } catch (error) {
      console.error('Etherscan API Error:', error);
      throw error;
    }
  }

  /**
   * Get account balance
   * @param {string} address - Ethereum address
   * @param {string} tag - Block tag (default: 'latest')
   */
  async getBalance(address, tag = 'latest') {
    try {
      const result = await this.request({
        module: 'account',
        action: 'balance',
        address: address,
        tag: tag,
      });

      if (result.status === '1') {
        // Balance is returned in Wei, convert to Ether
        const balanceInWei = result.result;
        const balanceInEth = parseFloat(balanceInWei) / 1e18;
        return {
          wei: balanceInWei,
          eth: balanceInEth,
          formatted: balanceInEth.toFixed(6),
        };
      } else {
        throw new Error(result.message || 'Failed to fetch balance');
      }
    } catch (error) {
      console.error('Error fetching balance:', error);
      throw error;
    }
  }

  /**
   * Get multiple account balances
   * @param {string[]} addresses - Array of Ethereum addresses
   * @param {string} tag - Block tag (default: 'latest')
   */
  async getMultipleBalances(addresses, tag = 'latest') {
    try {
      const addressList = Array.isArray(addresses) ? addresses.join(',') : addresses;
      const result = await this.request({
        module: 'account',
        action: 'balancemulti',
        address: addressList,
        tag: tag,
      });

      if (result.status === '1') {
        return result.result.map((item) => ({
          account: item.account,
          balance: {
            wei: item.balance,
            eth: parseFloat(item.balance) / 1e18,
            formatted: (parseFloat(item.balance) / 1e18).toFixed(6),
          },
        }));
      } else {
        throw new Error(result.message || 'Failed to fetch balances');
      }
    } catch (error) {
      console.error('Error fetching multiple balances:', error);
      throw error;
    }
  }

  /**
   * Get account balance history
   * @param {string} address - Ethereum address
   * @param {string} startBlock - Start block number
   * @param {string} endBlock - End block number
   */
  async getBalanceHistory(address, startBlock = '0', endBlock = 'latest') {
    try {
      const result = await this.request({
        module: 'account',
        action: 'balancehistory',
        address: address,
        startblock: startBlock,
        endblock: endBlock,
      });

      if (result.status === '1') {
        return result.result.map((item) => ({
          blockNumber: item.blockNumber,
          timeStamp: parseInt(item.timeStamp) * 1000,
          balance: {
            wei: item.balance,
            eth: parseFloat(item.balance) / 1e18,
          },
        }));
      } else {
        throw new Error(result.message || 'Failed to fetch balance history');
      }
    } catch (error) {
      console.error('Error fetching balance history:', error);
      throw error;
    }
  }

  /**
   * Get transaction list for an address
   * @param {string} address - Ethereum address
   * @param {number} startBlock - Start block number (default: 0)
   * @param {number} endBlock - End block number (default: 99999999)
   * @param {string} sort - Sort order: 'asc' or 'desc' (default: 'desc')
   */
  async getTransactions(address, startBlock = 0, endBlock = 99999999, sort = 'desc') {
    try {
      const result = await this.request({
        module: 'account',
        action: 'txlist',
        address: address,
        startblock: startBlock,
        endblock: endBlock,
        sort: sort,
      });

      if (result.status === '1') {
        return result.result.map((tx) => ({
          hash: tx.hash,
          blockNumber: tx.blockNumber,
          timeStamp: parseInt(tx.timeStamp) * 1000,
          from: tx.from,
          to: tx.to,
          value: {
            wei: tx.value,
            eth: parseFloat(tx.value) / 1e18,
          },
          gas: tx.gas,
          gasPrice: tx.gasPrice,
          gasUsed: tx.gasUsed,
          isError: tx.isError === '0' ? false : true,
          txreceipt_status: tx.txreceipt_status,
          confirmations: tx.confirmations,
        }));
      } else {
        throw new Error(result.message || 'Failed to fetch transactions');
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
      throw error;
    }
  }

  /**
   * Get internal transactions for an address
   */
  async getInternalTransactions(address, startBlock = 0, endBlock = 99999999, sort = 'desc') {
    try {
      const result = await this.request({
        module: 'account',
        action: 'txlistinternal',
        address: address,
        startblock: startBlock,
        endblock: endBlock,
        sort: sort,
      });

      if (result.status === '1') {
        return result.result;
      } else {
        throw new Error(result.message || 'Failed to fetch internal transactions');
      }
    } catch (error) {
      console.error('Error fetching internal transactions:', error);
      throw error;
    }
  }

  /**
   * Get ERC-20 token transfers for an address
   */
  async getTokenTransfers(address, contractAddress = null, startBlock = 0, endBlock = 99999999, sort = 'desc') {
    try {
      const params = {
        module: 'account',
        action: 'tokentx',
        address: address,
        startblock: startBlock,
        endblock: endBlock,
        sort: sort,
      };

      if (contractAddress) {
        params.contractaddress = contractAddress;
      }

      const result = await this.request(params);

      if (result.status === '1') {
        return result.result;
      } else {
        throw new Error(result.message || 'Failed to fetch token transfers');
      }
    } catch (error) {
      console.error('Error fetching token transfers:', error);
      throw error;
    }
  }

  /**
   * Get contract ABI
   * @param {string} contractAddress - Contract address
   */
  async getContractABI(contractAddress) {
    try {
      const result = await this.request({
        module: 'contract',
        action: 'getabi',
        address: contractAddress,
      });

      if (result.status === '1') {
        return JSON.parse(result.result);
      } else {
        throw new Error(result.message || 'Failed to fetch contract ABI');
      }
    } catch (error) {
      console.error('Error fetching contract ABI:', error);
      throw error;
    }
  }

  /**
   * Get contract source code
   * @param {string} contractAddress - Contract address
   */
  async getContractSourceCode(contractAddress) {
    try {
      const result = await this.request({
        module: 'contract',
        action: 'getsourcecode',
        address: contractAddress,
      });

      if (result.status === '1') {
        return result.result;
      } else {
        throw new Error(result.message || 'Failed to fetch contract source code');
      }
    } catch (error) {
      console.error('Error fetching contract source code:', error);
      throw error;
    }
  }

  /**
   * Get transaction receipt status
   * @param {string} txHash - Transaction hash
   */
  async getTransactionReceiptStatus(txHash) {
    try {
      const result = await this.request({
        module: 'transaction',
        action: 'gettxreceiptstatus',
        txhash: txHash,
      });

      if (result.status === '1') {
        return {
          status: result.result.status === '1' ? 'Success' : 'Failed',
          success: result.result.status === '1',
        };
      } else {
        throw new Error(result.message || 'Failed to fetch transaction status');
      }
    } catch (error) {
      console.error('Error fetching transaction receipt status:', error);
      throw error;
    }
  }

  /**
   * Set API key
   */
  setApiKey(apiKey) {
    this.apiKey = apiKey;
  }

  /**
   * Set chain ID
   */
  setChainId(chainId) {
    this.chainId = chainId.toString();
  }
}

export default new EtherscanService();

