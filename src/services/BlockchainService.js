import { ethers } from 'ethers';
import EtherscanService from './EtherscanService';

// Complete ABI for the ProductChain contract
const ProductChainABI = [
    // Product Registration
    "function registerProduct(uint256 productId, string name, string origin) external",
    "function productExists(uint256 productId) external view returns (bool)",
    "function getProduct(uint256 productId) external view returns (string name, string origin, uint256 created, address manufacturer)",
    
    // Transaction Recording
    "function recordTransaction(uint256 productId, string action, string data, string stage) external",
    "function getHistoryCount(uint256 productId) external view returns (uint256)",
    "function getHistoryEntry(uint256 productId, uint256 index) external view returns (string action, string data, uint256 timestamp, address actor, string stage)",
    "function getAllHistory(uint256 productId) external view returns (string[] actions, string[] datas, uint256[] timestamps, address[] actors, string[] stages)",
    
    // Supply Chain Stages
    "function updateStage(uint256 productId, string newStage, address newOwner, string location, string certification) external",
    "function getCurrentStage(uint256 productId) external view returns (string stageName, address owner, uint256 timestamp, string location, string certification)",
    "function getAllStages(uint256 productId) external view returns (string[] stageNames, address[] owners, uint256[] timestamps, string[] locations, string[] certifications)",
    
    // Events
    "event ProductRegistered(uint256 indexed productId, address indexed manufacturer, string name, uint256 timestamp)",
    "event TransactionRecorded(uint256 indexed productId, string action, string data, uint256 timestamp, address indexed actor, string stage)",
    "event StageUpdated(uint256 indexed productId, string stageName, address indexed owner, string location, uint256 timestamp)",
    "event OwnershipTransferred(uint256 indexed productId, address indexed from, address indexed to, string stage)",
];

class BlockchainService {
    constructor() {
        this.provider = null;
        this.signer = null;
        this.contract = null;
        this.contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS || '';
        this.network = null;
        this.rpcUrl = import.meta.env.VITE_RPC_URL || 'http://127.0.0.1:8545';

        // Initialize a read-only provider so the app can function without a wallet
        try {
            this.provider = new ethers.JsonRpcProvider(this.rpcUrl);
        } catch (e) {
            console.warn('Failed to initialize provider:', e);
        }

        if (this.contractAddress) {
            this._initContract();
        }
    }

    // Load contract address from deployment file
    async loadContractAddressFromDeployment() {
        try {
            const response = await fetch('/deployments/latest.json');
            if (response.ok) {
                const deployment = await response.json();
                if (deployment.contractAddress) {
                    if (!this.contractAddress || this.contractAddress !== deployment.contractAddress) {
                        this.contractAddress = deployment.contractAddress;
                        this._initContract();
                        console.log('Loaded contract address from deployment file:', this.contractAddress);
                        return this.contractAddress;
                    }
                }
            }
        } catch (e) {
            // Deployment file not found or not accessible, use env var or manual input
            console.log('Could not load deployment file, using env var or manual input');
        }
        return this.contractAddress;
    }

    // Wait briefly for injected provider (MetaMask/Brave/etc.) to initialize
    async waitForInjectedProvider(timeoutMs = 2000) {
        if (typeof window === 'undefined') return null;
        if (window.ethereum) return window.ethereum;
        return await new Promise((resolve) => {
            let resolved = false;
            const handler = () => {
                if (!resolved) {
                    resolved = true;
                    resolve(window.ethereum || null);
                }
            };
            window.addEventListener('ethereum#initialized', handler, { once: true });
            setTimeout(() => {
                if (!resolved) resolve(window.ethereum || null);
            }, timeoutMs);
        });
    }

    // Pick MetaMask if multiple providers are injected
    getInjectedProvider() {
        const eth = typeof window !== 'undefined' ? window.ethereum : null;
        if (!eth) return null;
        if (Array.isArray(eth.providers) && eth.providers.length) {
            const metamask = eth.providers.find((p) => p.isMetaMask);
            return metamask || eth.providers[0];
        }
        return eth;
    }

    async connectWallet() {
        const injected = (await this.waitForInjectedProvider()) || this.getInjectedProvider();
        if (!injected) {
            throw new Error(
                'No Ethereum provider found. Install MetaMask and refresh, or use a Web3-enabled browser. Read-only mode works without a wallet.'
            );
        }
        this.provider = new ethers.BrowserProvider(injected);
        await injected.request({ method: 'eth_requestAccounts' });
        this.signer = await this.provider.getSigner();
        this.network = await this.provider.getNetwork();
        if (this.contractAddress) {
            this._initContract();
        }
        return await this.getAccount();
    }

    async getAccount() {
        if (!this.signer) return null;
        try {
            const address = await this.signer.getAddress();
            return address;
        } catch (e) {
            return null;
        }
    }

    async getBalance(address = null) {
        try {
            const signerAddress = address || (this.signer ? await this.signer.getAddress() : null);
            if (!signerAddress) {
                return null;
            }

            // Try to get balance from Etherscan API first (more reliable)
            try {
                const balanceData = await EtherscanService.getBalance(signerAddress, 'latest');
                return balanceData.formatted; // Return formatted ETH balance
            } catch (etherscanError) {
                // Fallback to RPC provider if Etherscan fails
                console.log('Etherscan API not available, using RPC provider');
                const balance = await this.provider.getBalance(signerAddress);
                return ethers.formatEther(balance);
            }
        } catch (e) {
            console.error('Error fetching balance:', e);
            return null;
        }
    }

    async getNetwork() {
        try {
            return await this.provider.getNetwork();
        } catch (e) {
            return null;
        }
    }

    _initContract() {
        if (!this.contractAddress || !this.provider) {
            console.warn('Cannot initialize contract: missing address or provider');
            return;
        }
        try {
            const providerOrSigner = this.signer || this.provider;
            this.contract = new ethers.Contract(this.contractAddress, ProductChainABI, providerOrSigner);
            console.log('Contract initialized at:', this.contractAddress);
        } catch (e) {
            console.error('Failed to initialize contract:', e);
            this.contract = null;
        }
    }

    setContractAddress(address) {
        if (!address || address.trim() === '') {
            throw new Error('Contract address cannot be empty');
        }
        // Validate address format
        if (!ethers.isAddress(address)) {
            throw new Error('Invalid contract address format');
        }
        this.contractAddress = address;
        this._initContract();
    }

    setRpcUrl(url) {
        this.rpcUrl = url;
        this.provider = new ethers.JsonRpcProvider(this.rpcUrl);
        this._initContract();
    }

    // Product Management
    async registerProduct(productId, name, origin) {
        if (!this.contract) {
            throw new Error('Contract not initialized. Please set contract address first.');
        }
        if (!this.signer) {
            throw new Error('Wallet not connected. Please connect your wallet first.');
        }
        if (productId === null || productId === undefined || name === null || name === undefined || origin === null || origin === undefined) {
            throw new Error('All fields are required: Product ID (number), Name, and Origin');
        }
        
        // Convert productId to number if it's a string
        const numericId = typeof productId === 'string' ? parseInt(productId, 10) : productId;
        if (isNaN(numericId)) {
            throw new Error('Product ID must be a valid number');
        }
        
        // Check if product already exists
        try {
            const exists = await this.productExists(numericId);
            if (exists) {
                throw new Error('Product with this ID already exists on the blockchain');
            }
        } catch (e) {
            // If it's not a "product exists" error, rethrow
            if (!e.message.includes('already exists')) {
                throw e;
            }
        }

        try {
            const tx = await this.contract.registerProduct(numericId, name.trim(), origin.trim());
            const receipt = await tx.wait();
            return receipt;
        } catch (e) {
            console.error('Error registering product:', e);
            if (e.message && e.message.includes('already exists')) {
                throw new Error('Product with this ID already exists on the blockchain');
            }
            if (e.message && e.message.includes('insufficient funds')) {
                throw new Error('Insufficient funds. Please ensure your wallet has enough ETH for gas fees.');
            }
            throw new Error(`Failed to register product: ${e.message || 'Unknown error'}`);
        }
    }

    async productExists(productId) {
        if (!this.contract) {
            throw new Error('Contract not initialized. Please set contract address first.');
        }
        if (productId === null || productId === undefined) {
            throw new Error('Product ID cannot be empty');
        }
        
        // Convert productId to number if it's a string
        const numericId = typeof productId === 'string' ? parseInt(productId, 10) : productId;
        if (isNaN(numericId)) {
            throw new Error('Product ID must be a valid number');
        }
        
        try {
            return await this.contract.productExists(numericId);
        } catch (e) {
            console.error('Error checking product existence:', e);
            throw new Error('Failed to check if product exists. Make sure the contract is deployed and the network is connected.');
        }
    }

    async getProduct(productId) {
        if (!this.contract) {
            throw new Error('Contract not initialized. Please set contract address first.');
        }
        if (productId === null || productId === undefined) {
            throw new Error('Product ID cannot be empty');
        }
        
        // Convert productId to number if it's a string
        const numericId = typeof productId === 'string' ? parseInt(productId, 10) : productId;
        if (isNaN(numericId)) {
            throw new Error('Product ID must be a valid number');
        }
        
        try {
            const result = await this.contract.getProduct(numericId);
            
            // ethers.js v6 returns tuples as objects with named properties
            // Handle both object and array formats for compatibility
            let name, origin, created, manufacturer;
            
            if (result && typeof result === 'object') {
                // Check if it's an object with named properties (ethers v6)
                if (result.name !== undefined) {
                    name = result.name;
                    origin = result.origin;
                    created = result.created;
                    manufacturer = result.manufacturer;
                } 
                // Check if it's an array/tuple
                else if (Array.isArray(result) || result.length !== undefined) {
                    name = result[0];
                    origin = result[1];
                    created = result[2];
                    manufacturer = result[3];
                }
                // Try accessing by index as fallback
                else {
                    name = result[0] || result.name;
                    origin = result[1] || result.origin;
                    created = result[2] || result.created;
                    manufacturer = result[3] || result.manufacturer;
                }
            }
            
            if (!name || !origin || created === undefined || !manufacturer) {
                console.error('Unexpected result format:', result);
                throw new Error('Invalid product data format received from contract');
            }
            
            // Convert BigNumber to number and handle timestamp
            // ethers v6 BigNumber has .toString() method
            const createdTimestamp = typeof created === 'object' && created.toString 
                ? Number(created.toString()) 
                : Number(created);
            
            if (isNaN(createdTimestamp)) {
                throw new Error('Invalid timestamp received from contract');
            }
            
            return {
                name: String(name),
                origin: String(origin),
                created: createdTimestamp * 1000, // Convert to milliseconds
                manufacturer: String(manufacturer)
            };
        } catch (e) {
            console.error('Error fetching product:', e);
            console.error('Product ID:', numericId);
            if (e.message && (e.message.includes('Product does not exist') || e.message.includes('revert'))) {
                throw new Error('Product does not exist on the blockchain');
            }
            if (e.message && e.message.includes('Invalid product data')) {
                throw e;
            }
            throw new Error(`Failed to fetch product: ${e.message || 'Unknown error. Make sure the contract is deployed and the network is connected.'}`);
        }
    }

    // Transaction Recording
    async recordTransaction(productId, action, data, stage = 'Unknown') {
        if (!this.contract) {
            throw new Error('Contract not initialized. Please set contract address first.');
        }
        if (!this.signer) {
            throw new Error('Wallet not connected. Please connect your wallet to submit transactions.');
        }
        if (productId === null || productId === undefined) {
            throw new Error('Product ID cannot be empty');
        }
        
        // Convert productId to number if it's a string
        const numericId = typeof productId === 'string' ? parseInt(productId, 10) : productId;
        if (isNaN(numericId)) {
            throw new Error('Product ID must be a valid number');
        }
        
        try {
            const tx = await this.contract.recordTransaction(numericId, action, data, stage);
            const receipt = await tx.wait();
            return receipt;
        } catch (e) {
            console.error('Error recording transaction:', e);
            if (e.message && e.message.includes('insufficient funds')) {
                throw new Error('Insufficient funds. Please ensure your wallet has enough ETH for gas fees.');
            }
            throw new Error(`Failed to record transaction: ${e.message || 'Unknown error'}`);
        }
    }

    async getHistory(productId) {
        if (!this.contract) {
            throw new Error('Contract not initialized. Please set contract address first.');
        }
        if (productId === null || productId === undefined) {
            throw new Error('Product ID cannot be empty');
        }
        
        // Convert productId to number if it's a string
        const numericId = typeof productId === 'string' ? parseInt(productId, 10) : productId;
        if (isNaN(numericId)) {
            throw new Error('Product ID must be a valid number');
        }
        
        try {
            const result = await this.contract.getAllHistory(numericId);
            const actions = result[0] || [];
            const datas = result[1] || [];
            const timestamps = result[2] || [];
            const actors = result[3] || [];
            const stages = result[4] || [];
            const history = [];
            for (let i = 0; i < actions.length; i++) {
                history.push({
                    action: actions[i],
                    data: datas[i],
                    timestamp: Number(timestamps[i]) * 1000,
                    actor: actors[i],
                    stage: stages[i]
                });
            }
            return history;
        } catch (e) {
            console.error('Error fetching history:', e);
            if (e.message && e.message.includes('Product does not exist')) {
                return [];
            }
            throw new Error('Failed to fetch history. Make sure the product exists and the network is connected.');
        }
    }

    // Supply Chain Management
    async updateStage(productId, newStage, newOwner, location, certification = 'NONE') {
        if (!this.contract) {
            throw new Error('Contract not initialized. Please set contract address first.');
        }
        if (!this.signer) {
            throw new Error('Wallet not connected. Please connect your wallet to submit transactions.');
        }
        if (productId === null || productId === undefined || !newStage || !newOwner || !location) {
            throw new Error('All required fields must be provided: Product ID, Stage, Owner, and Location');
        }
        
        // Convert productId to number if it's a string
        const numericId = typeof productId === 'string' ? parseInt(productId, 10) : productId;
        if (isNaN(numericId)) {
            throw new Error('Product ID must be a valid number');
        }
        
        // Validate owner address
        if (!ethers.isAddress(newOwner)) {
            throw new Error('Invalid owner address format');
        }
        try {
            const tx = await this.contract.updateStage(numericId, newStage, newOwner, location, certification);
            const receipt = await tx.wait();
            return receipt;
        } catch (e) {
            console.error('Error updating stage:', e);
            if (e.message && e.message.includes('insufficient funds')) {
                throw new Error('Insufficient funds. Please ensure your wallet has enough ETH for gas fees.');
            }
            throw new Error(`Failed to update stage: ${e.message || 'Unknown error'}`);
        }
    }

    // Helper method to check if contract is initialized
    isContractInitialized() {
        return this.contract !== null && this.contractAddress !== '';
    }

    // Helper method to get contract address
    getContractAddress() {
        return this.contractAddress;
    }

    async getCurrentStage(productId) {
        if (!this.contract) {
            throw new Error('Contract not initialized. Please set contract address first.');
        }
        if (productId === null || productId === undefined) {
            throw new Error('Product ID cannot be empty');
        }
        
        // Convert productId to number if it's a string
        const numericId = typeof productId === 'string' ? parseInt(productId, 10) : productId;
        if (isNaN(numericId)) {
            throw new Error('Product ID must be a valid number');
        }
        
        try {
            const result = await this.contract.getCurrentStage(numericId);
            return {
                stageName: result[0],
                owner: result[1],
                timestamp: Number(result[2]) * 1000,
                location: result[3],
                certification: result[4]
            };
        } catch (e) {
            console.error('Error fetching current stage:', e);
            if (e.message && e.message.includes('Product does not exist')) {
                throw new Error('Product does not exist on the blockchain');
            }
            throw new Error('Failed to fetch current stage. Make sure the product exists and the network is connected.');
        }
    }

    async getAllStages(productId) {
        if (!this.contract) {
            throw new Error('Contract not initialized. Please set contract address first.');
        }
        if (productId === null || productId === undefined) {
            throw new Error('Product ID cannot be empty');
        }
        
        // Convert productId to number if it's a string
        const numericId = typeof productId === 'string' ? parseInt(productId, 10) : productId;
        if (isNaN(numericId)) {
            throw new Error('Product ID must be a valid number');
        }
        
        try {
            const result = await this.contract.getAllStages(numericId);
            const stageNames = result[0] || [];
            const owners = result[1] || [];
            const timestamps = result[2] || [];
            const locations = result[3] || [];
            const certifications = result[4] || [];
            const stages = [];
            for (let i = 0; i < stageNames.length; i++) {
                stages.push({
                    stageName: stageNames[i],
                    owner: owners[i],
                    timestamp: Number(timestamps[i]) * 1000,
                    location: locations[i],
                    certification: certifications[i]
                });
            }
            return stages;
        } catch (e) {
            console.error('Error fetching stages:', e);
            if (e.message && e.message.includes('Product does not exist')) {
                return [];
            }
            throw new Error('Failed to fetch stages. Make sure the product exists and the network is connected.');
        }
    }

    // Event Listeners
    async listenToProductRegistered(callback) {
        if (!this.contract) throw new Error('Contract not initialized.');
        this.contract.on('ProductRegistered', (productId, creator, name, timestamp, event) => {
            callback({
                productId,
                creator,
                name,
                timestamp: Number(timestamp) * 1000,
                event
            });
        });
    }

    async listenToStageUpdated(callback) {
        if (!this.contract) throw new Error('Contract not initialized.');
        this.contract.on('StageUpdated', (productId, stageName, owner, location, timestamp, event) => {
            callback({
                productId,
                stageName,
                owner,
                location,
                timestamp: Number(timestamp) * 1000,
                event
            });
        });
    }

    removeAllListeners() {
        if (this.contract) {
            this.contract.removeAllListeners();
        }
    }
}

export default new BlockchainService();