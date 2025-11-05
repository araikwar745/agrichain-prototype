import React, { useState, useEffect } from 'react';
import BlockchainService from '../services/BlockchainService';
import EtherscanService from '../services/EtherscanService';
import BlockchainEventService from '../services/BlockchainEventService';
import toast from 'react-hot-toast';

const BlockchainLedger = () => {
  const [productId, setProductId] = useState('');
  const [history, setHistory] = useState([]);
  const [stages, setStages] = useState([]);
  const [product, setProduct] = useState(null);
  const [currentStage, setCurrentStage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState(null);
  const [network, setNetwork] = useState(null);
  const [etherscanApiKey, setEtherscanApiKey] = useState(import.meta.env.VITE_ETHERSCAN_API_KEY || '');
  const [chainId, setChainId] = useState(import.meta.env.VITE_CHAIN_ID || '1');
  const [contractAddress, setContractAddressInput] = useState('');
  const [contractInitialized, setContractInitialized] = useState(false);
  const [realTimeUpdates, setRealTimeUpdates] = useState(0);

  // Registration form state
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [regForm, setRegForm] = useState({
    productId: '',
    name: '',
    origin: ''
  });

  // Stage update form state
  const [showStageForm, setShowStageForm] = useState(false);
  const [stageForm, setStageForm] = useState({
    newStage: '',
    newOwner: '',
    location: '',
    certification: ''
  });

  useEffect(() => {
    checkConnection();
    loadContractAddress();
    setupRealTimeListeners();

    return () => {
      // Cleanup event listeners on unmount
      BlockchainEventService.stopListening();
    };
  }, [contractInitialized]);

  const loadContractAddress = async () => {
    try {
      const address = await BlockchainService.loadContractAddressFromDeployment();
      if (address) {
        setContractAddressInput(address);
        setContractInitialized(BlockchainService.isContractInitialized());
        toast.success(`Contract address loaded: ${address.substring(0, 10)}...`);
      }
    } catch (e) {
      console.log('Could not auto-load contract address:', e);
    }
  };

  const setupRealTimeListeners = () => {
    if (!contractInitialized) return;

    try {
      BlockchainEventService.initialize();
      
      // Listen to product registration events
      BlockchainEventService.onProductRegistered((data) => {
        setRealTimeUpdates(prev => prev + 1);
        toast.success(`🆕 New product registered: ${data.name} (ID: ${data.productId})`, { 
          duration: 5000,
          icon: '📦'
        });
        // Refresh product list if current product matches
        if (productId === data.productId.toString()) {
          setTimeout(() => fetchProduct(), 2000);
        }
      });

      // Listen to stage update events
      BlockchainEventService.onStageUpdated((data) => {
        setRealTimeUpdates(prev => prev + 1);
        toast.info(`🔄 Stage updated: ${data.stageName} for product ${data.productId}`, {
          duration: 4000,
          icon: '🔄'
        });
        // Refresh if it's the current product
        if (productId === data.productId.toString()) {
          setTimeout(() => fetchProduct(), 2000);
        }
      });

      // Listen to transaction events
      BlockchainEventService.onTransactionRecorded((data) => {
        setRealTimeUpdates(prev => prev + 1);
        if (productId === data.productId.toString()) {
          setTimeout(() => fetchProduct(), 2000);
        }
      });
    } catch (e) {
      console.error('Error setting up real-time listeners:', e);
    }
  };

  const checkConnection = async () => {
    try {
      const addr = await BlockchainService.getAccount();
      if (addr) {
        setConnected(true);
        setAccount(addr);
        
        // Fetch balance using Etherscan API if configured
        if (etherscanApiKey) {
          try {
            EtherscanService.setApiKey(etherscanApiKey);
            EtherscanService.setChainId(chainId);
            const bal = await BlockchainService.getBalance(addr);
            setBalance(bal);
          } catch (e) {
            console.log('Etherscan balance fetch failed, using RPC:', e);
            const bal = await BlockchainService.getBalance(addr);
            setBalance(bal);
          }
        } else {
          const bal = await BlockchainService.getBalance(addr);
          setBalance(bal);
        }
        
        const net = await BlockchainService.getNetwork();
        if (net) setNetwork(net.name);
      }
    } catch (e) {
      // Not connected
    }
  };

  const handleConnect = async () => {
    try {
      const addr = await BlockchainService.connectWallet();
      setConnected(true);
      setAccount(addr);
      
      // Fetch balance using Etherscan API if configured
      if (etherscanApiKey) {
        try {
          EtherscanService.setApiKey(etherscanApiKey);
          EtherscanService.setChainId(chainId);
          const bal = await BlockchainService.getBalance(addr);
          setBalance(bal);
        } catch (e) {
          console.log('Etherscan balance fetch failed, using RPC:', e);
          const bal = await BlockchainService.getBalance(addr);
          setBalance(bal);
        }
      } else {
        const bal = await BlockchainService.getBalance(addr);
        setBalance(bal);
      }
      
      const net = await BlockchainService.getNetwork();
      if (net) setNetwork(net.name);
      toast.success(`Connected: ${addr.substring(0, 6)}...${addr.substring(38)}`);
    } catch (e) {
      toast.error(e.message || 'Failed to connect wallet');
    }
  };

  const handleSetContract = () => {
    if (contractAddress) {
      try {
        BlockchainService.setContractAddress(contractAddress);
        setContractInitialized(BlockchainService.isContractInitialized());
        toast.success('Contract address set!');
        // Setup real-time listeners after contract is set
        setTimeout(() => setupRealTimeListeners(), 500);
      } catch (e) {
        toast.error(e.message || 'Failed to set contract address');
        setContractInitialized(false);
      }
    } else {
      toast.error('Please enter a contract address');
    }
  };

  const fetchProduct = async () => {
    if (!productId || productId.trim() === '') {
      toast.error('Please enter a Product ID');
      return;
    }

    // Validate product ID is a number
    const numericId = parseInt(productId, 10);
    if (isNaN(numericId)) {
      toast.error('Product ID must be a valid number');
      return;
    }

    if (!BlockchainService.isContractInitialized()) {
      toast.error('Contract not initialized. Please set the contract address first.');
      return;
    }

    setLoading(true);
    try {
      const exists = await BlockchainService.productExists(numericId);
      if (!exists) {
        toast.error('Product does not exist on blockchain');
        setProduct(null);
        setHistory([]);
        setStages([]);
        setCurrentStage(null);
        setLoading(false);
        return;
      }

      const [prod, h, s, currStage] = await Promise.all([
        BlockchainService.getProduct(numericId).catch((e) => {
          console.error('Error fetching product:', e);
          return null;
        }),
        BlockchainService.getHistory(numericId).catch((e) => {
          console.error('Error fetching history:', e);
          return [];
        }),
        BlockchainService.getAllStages(numericId).catch((e) => {
          console.error('Error fetching stages:', e);
          return [];
        }),
        BlockchainService.getCurrentStage(numericId).catch((e) => {
          console.error('Error fetching current stage:', e);
          return null;
        })
      ]);

      setProduct(prod);
      setHistory(h);
      setStages(s);
      setCurrentStage(currStage);
      
      if (prod) {
        toast.success(`✅ Product ${numericId} loaded successfully!`, { icon: '📦' });
      }
      if (!h.length) {
        toast('No transaction history found for this product');
      }
    } catch (e) {
      console.error('Error in fetchProduct:', e);
      toast.error(e.message || 'Failed to fetch product data. Make sure the contract address is set and the network is connected.');
      setProduct(null);
      setHistory([]);
      setStages([]);
      setCurrentStage(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterProduct = async () => {
    if (!regForm.productId || !regForm.name || !regForm.origin) {
      toast.error('Please fill all fields');
      return;
    }
    
    // Validate product ID is a number
    const numericId = parseInt(regForm.productId, 10);
    if (isNaN(numericId)) {
      toast.error('Product ID must be a valid number');
      return;
    }

    if (!BlockchainService.isContractInitialized()) {
      toast.error('Contract not initialized. Please set the contract address first.');
      return;
    }

    if (!connected) {
      toast.error('Please connect your wallet first');
      return;
    }

    try {
      setLoading(true);
      toast.loading('Registering product on blockchain...', { id: 'register' });
      
      const receipt = await BlockchainService.registerProduct(
        numericId,
        regForm.name.trim(),
        regForm.origin.trim()
      );
      
      const registeredProductId = numericId.toString();
      toast.success(`✅ Product registered! TX: ${receipt.transactionHash.substring(0, 10)}...`, { id: 'register' });
      setShowRegisterForm(false);
      setRegForm({ productId: '', name: '', origin: '' });
      setProductId(registeredProductId);
      
      // Wait a bit for the transaction to be mined and then fetch
      setTimeout(() => {
        fetchProduct();
      }, 2000);
    } catch (e) {
      console.error('Error registering product:', e);
      toast.error(e.message || 'Failed to register product', { id: 'register' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStage = async () => {
    if (!stageForm.newStage || !stageForm.newOwner || !stageForm.location) {
      toast.error('Please fill required fields');
      return;
    }

    if (!connected) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (!BlockchainService.isContractInitialized()) {
      toast.error('Contract not initialized. Please set contract address first.');
      return;
    }

    try {
      setLoading(true);
      const numericId = parseInt(productId, 10);
      if (isNaN(numericId)) {
        toast.error('Product ID must be a valid number');
        setLoading(false);
        return;
      }
      
      const receipt = await BlockchainService.updateStage(
        numericId,
        stageForm.newStage,
        stageForm.newOwner,
        stageForm.location,
        stageForm.certification || 'NONE'
      );
      toast.success(`✅ Stage updated! TX: ${receipt.transactionHash.substring(0, 10)}...`);
      setShowStageForm(false);
      setTimeout(() => fetchProduct(), 2000);
    } catch (e) {
      toast.error(e.message || 'Failed to update stage');
    } finally {
      setLoading(false);
    }
  };

  const addTransaction = async () => {
    try {
      setLoading(true);
      const stage = currentStage?.stageName || 'Unknown';
      const numericId = parseInt(productId, 10);
      if (isNaN(numericId)) {
        toast.error('Product ID must be a valid number');
        setLoading(false);
        return;
      }
      
      const receipt = await BlockchainService.recordTransaction(
        numericId,
        'TRANSACTION',
        'Manual transaction recorded',
        stage
      );
      toast.success(`✅ Transaction recorded! TX: ${receipt.transactionHash.substring(0, 10)}...`);
      setTimeout(() => fetchProduct(), 2000);
    } catch (e) {
      toast.error(e.message || 'Failed to submit transaction');
    } finally {
      setLoading(false);
    }
  };

  const formatAddress = (addr) => {
    if (!addr) return '';
    return `${addr.substring(0, 6)}...${addr.substring(38)}`;
  };

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold dark:text-white">🔗 Blockchain Connection</h2>
          {realTimeUpdates > 0 && (
            <span className="text-xs bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-2 py-1 rounded">
              🔴 Live ({realTimeUpdates} updates)
            </span>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium dark:text-gray-300">Contract Address</label>
              {contractInitialized && (
                <span className="text-xs text-green-600 dark:text-green-400">✓ Initialized</span>
              )}
            </div>
            <div className="flex gap-2">
              <input
                value={contractAddress}
                onChange={(e) => setContractAddressInput(e.target.value)}
                placeholder={import.meta.env.VITE_CONTRACT_ADDRESS || 'Enter contract address'}
                className="border px-3 py-2 rounded flex-1 dark:bg-gray-700 dark:text-white font-mono text-xs"
              />
              <button
                onClick={handleSetContract}
                className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600"
              >
                Set
              </button>
            </div>
            {!contractInitialized && (
              <p className="text-xs text-yellow-600 dark:text-yellow-400">
                ⚠️ Contract not initialized. Please set the contract address above.
              </p>
            )}
            {contractAddress && (
              <button
                onClick={() => {
                  navigator.clipboard.writeText(contractAddress);
                  toast.success('Contract address copied!');
                }}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
              >
                📋 Copy address
              </button>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium dark:text-gray-300">Etherscan API Key (Optional)</label>
            <div className="flex gap-2">
              <input
                type="password"
                value={etherscanApiKey}
                onChange={(e) => {
                  setEtherscanApiKey(e.target.value);
                  if (e.target.value) {
                    EtherscanService.setApiKey(e.target.value);
                  }
                }}
                placeholder="Enter Etherscan API key"
                className="border px-3 py-2 rounded flex-1 dark:bg-gray-700 dark:text-white text-xs"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={chainId}
                onChange={(e) => {
                  setChainId(e.target.value);
                  EtherscanService.setChainId(e.target.value);
                }}
                placeholder="Chain ID (1 for Ethereum)"
                className="border px-3 py-2 rounded w-32 dark:bg-gray-700 dark:text-white text-xs"
              />
              <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center">
                Chain: {chainId === '1' ? 'Ethereum' : chainId === '8453' ? 'Base' : chainId === '137' ? 'Polygon' : `Chain ${chainId}`}
              </span>
            </div>
            {!etherscanApiKey && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                💡 Add Etherscan API key for accurate balance fetching
              </p>
            )}
          </div>
          
          <div className="flex items-end gap-2">
            {!connected ? (
              <button
                onClick={handleConnect}
                className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600"
              >
                Connect Wallet
              </button>
            ) : (
              <div className="space-y-1">
                <div className="text-sm text-green-600 dark:text-green-400">
                  ✓ Connected: <span className="font-mono">{formatAddress(account)}</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(account);
                      toast.success('Address copied!');
                    }}
                    className="ml-2 text-xs text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    📋
                  </button>
                </div>
                {balance && (
                  <div className="text-xs text-gray-500 dark:text-gray-400 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400"
                    onClick={() => toast.info(`Balance: ${parseFloat(balance).toFixed(6)} ETH`)}
                  >
                    Balance: {parseFloat(balance).toFixed(4)} ETH
                  </div>
                )}
                {network && (
                  <div className="text-xs text-gray-500 dark:text-gray-400 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400"
                    onClick={() => toast.info(`Network: ${network}`)}
                  >
                    Network: {network}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Product Search/Register */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4 dark:text-white">📦 Product Management</h2>
        
        <div className="flex items-center gap-4 mb-4">
          <input
            type="number"
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            placeholder="Enter Product ID (number)"
            className="border px-3 py-2 rounded flex-1 dark:bg-gray-700 dark:text-white"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                fetchProduct();
              }
            }}
          />
          <button
            onClick={fetchProduct}
            disabled={loading}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? 'Loading...' : '🔍 Fetch Product'}
          </button>
          <button
            onClick={() => setShowRegisterForm(!showRegisterForm)}
            className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600"
          >
            {showRegisterForm ? 'Cancel' : '➕ Register New'}
          </button>
        </div>

        {showRegisterForm && (
          <div className="border-t pt-4 mt-4 dark:border-gray-600">
            <h3 className="font-semibold mb-3 dark:text-white">Register New Product</h3>
            <div className="grid grid-cols-2 gap-4">
              <input
                type="number"
                placeholder="Product ID (number)"
                value={regForm.productId}
                onChange={(e) => setRegForm({...regForm, productId: e.target.value})}
                className="border px-3 py-2 rounded dark:bg-gray-700 dark:text-white"
              />
              <input
                placeholder="Product Name"
                value={regForm.name}
                onChange={(e) => setRegForm({...regForm, name: e.target.value})}
                className="border px-3 py-2 rounded dark:bg-gray-700 dark:text-white"
              />
              <input
                placeholder="Origin"
                value={regForm.origin}
                onChange={(e) => setRegForm({...regForm, origin: e.target.value})}
                className="border px-3 py-2 rounded dark:bg-gray-700 dark:text-white col-span-2"
              />
            </div>
            <button
              onClick={handleRegisterProduct}
              disabled={loading}
              className="mt-3 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50"
            >
              {loading ? 'Registering...' : '✅ Register on Blockchain'}
            </button>
          </div>
        )}
      </div>

      {/* Product Information */}
      {product && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold dark:text-white">📋 Product Information</h2>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(productId);
                  toast.success('Product ID copied!');
                }}
                className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600"
              >
                📋 Copy ID
              </button>
              <button
                onClick={() => fetchProduct()}
                className="text-xs bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded hover:bg-blue-200 dark:hover:bg-blue-800"
              >
                🔄 Refresh
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div 
              className="p-3 rounded hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
              onClick={() => toast.info(`Product: ${product.name}`)}
            >
              <div className="text-sm text-gray-500 dark:text-gray-400">Name</div>
              <div className="font-semibold dark:text-white">{product.name}</div>
            </div>
            <div 
              className="p-3 rounded hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
              onClick={() => toast.info(`Origin: ${product.origin}`)}
            >
              <div className="text-sm text-gray-500 dark:text-gray-400">Origin</div>
              <div className="font-semibold dark:text-white">{product.origin}</div>
            </div>
            <div 
              className="p-3 rounded hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
              onClick={() => toast.info(`Created: ${new Date(product.created).toLocaleString()}`)}
            >
              <div className="text-sm text-gray-500 dark:text-gray-400">Created</div>
              <div className="font-semibold dark:text-white">{new Date(product.created).toLocaleString()}</div>
            </div>
            <div 
              className="p-3 rounded hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
              onClick={() => {
                navigator.clipboard.writeText(product.manufacturer);
                toast.success('Manufacturer address copied!');
              }}
            >
              <div className="text-sm text-gray-500 dark:text-gray-400">Manufacturer</div>
              <div className="font-semibold dark:text-white font-mono text-xs">{formatAddress(product.manufacturer)}</div>
              <div className="text-xs text-blue-500 mt-1">Click to copy</div>
            </div>
          </div>
        </div>
      )}

      {/* Current Stage */}
      {currentStage && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold dark:text-white">📍 Current Stage</h2>
            <button
              onClick={() => setShowStageForm(!showStageForm)}
              className="bg-indigo-500 text-white px-4 py-2 rounded hover:bg-indigo-600"
            >
              {showStageForm ? 'Cancel' : '🔄 Update Stage'}
            </button>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-4 mb-4 cursor-pointer hover:shadow-md transition-all"
            onClick={() => {
              const details = `Stage: ${currentStage.stageName}\nLocation: ${currentStage.location}\nOwner: ${formatAddress(currentStage.owner)}\nCertification: ${currentStage.certification}`;
              toast.info(details, { duration: 5000 });
            }}
          >
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Stage Name</div>
                <div className="font-semibold text-lg dark:text-white">{currentStage.stageName}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Location</div>
                <div className="font-semibold dark:text-white">{currentStage.location}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Certification</div>
                <div className="font-semibold dark:text-white">{currentStage.certification}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Owner</div>
                <div 
                  className="font-semibold dark:text-white font-mono text-xs cursor-pointer hover:text-blue-600 dark:hover:text-blue-400"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigator.clipboard.writeText(currentStage.owner);
                    toast.success('Owner address copied!');
                  }}
                >
                  {formatAddress(currentStage.owner)} 📋
                </div>
              </div>
            </div>
          </div>

          {showStageForm && (
            <div className="border-t pt-4 mt-4 dark:border-gray-600">
              <h3 className="font-semibold mb-3 dark:text-white">Update Supply Chain Stage</h3>
              <div className="grid grid-cols-2 gap-4">
                <input
                  placeholder="New Stage (e.g., Distributor, Retailer)"
                  value={stageForm.newStage}
                  onChange={(e) => setStageForm({...stageForm, newStage: e.target.value})}
                  className="border px-3 py-2 rounded dark:bg-gray-700 dark:text-white"
                />
                <input
                  placeholder="New Owner Address"
                  value={stageForm.newOwner}
                  onChange={(e) => setStageForm({...stageForm, newOwner: e.target.value})}
                  className="border px-3 py-2 rounded dark:bg-gray-700 dark:text-white font-mono text-xs"
                />
                <input
                  placeholder="Location"
                  value={stageForm.location}
                  onChange={(e) => setStageForm({...stageForm, location: e.target.value})}
                  className="border px-3 py-2 rounded dark:bg-gray-700 dark:text-white"
                />
                <input
                  placeholder="Certification (optional)"
                  value={stageForm.certification}
                  onChange={(e) => setStageForm({...stageForm, certification: e.target.value})}
                  className="border px-3 py-2 rounded dark:bg-gray-700 dark:text-white"
                />
              </div>
              <button
                onClick={handleUpdateStage}
                disabled={loading}
                className="mt-3 bg-indigo-500 text-white px-4 py-2 rounded hover:bg-indigo-600 disabled:opacity-50"
              >
                {loading ? 'Updating...' : '✅ Update Stage'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Supply Chain Journey */}
      {stages.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-4 dark:text-white">🛤️ Supply Chain Journey ({stages.length} stages)</h2>
          <div className="space-y-3">
            {stages.map((stage, idx) => (
              <div
                key={idx}
                className={`p-4 border-l-4 rounded cursor-pointer hover:shadow-md transition-all ${
                  idx === stages.length - 1
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                    : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700'
                }`}
                onClick={() => {
                  const details = `Stage: ${stage.stageName}\nLocation: ${stage.location}\nOwner: ${formatAddress(stage.owner)}\nCertification: ${stage.certification}\nTime: ${new Date(stage.timestamp).toLocaleString()}`;
                  toast.info(details, { duration: 5000 });
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold dark:text-white">{stage.stageName}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">
                      {stage.location} • {new Date(stage.timestamp).toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Owner: <span className="font-mono">{formatAddress(stage.owner)}</span> • Certification: {stage.certification}
                    </div>
                  </div>
                  {idx < stages.length - 1 && (
                    <div className="text-gray-400 dark:text-gray-500">↓</div>
                  )}
                  {idx === stages.length - 1 && (
                    <span className="text-xs bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-2 py-1 rounded">
                      Current
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transaction History */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold dark:text-white">📜 Transaction History ({history.length} transactions)</h2>
          <button
            onClick={addTransaction}
            disabled={loading || !product}
            className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 disabled:opacity-50"
          >
            ➕ Add Transaction
          </button>
        </div>

        {loading && history.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">Loading...</div>
        ) : history.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            No transaction history found
            {product && (
              <div className="mt-2">
                <button
                  onClick={addTransaction}
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Add first transaction
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((h, idx) => (
              <div
                key={idx}
                className="p-4 border rounded dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 cursor-pointer hover:shadow-md transition-all"
                onClick={() => {
                  const details = `Action: ${h.action}\nData: ${h.data}\nStage: ${h.stage}\nActor: ${formatAddress(h.actor)}\nTime: ${new Date(h.timestamp).toLocaleString()}`;
                  toast.info(details, { duration: 5000 });
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold dark:text-white">{h.action}</span>
                      <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded">
                        {h.stage}
                      </span>
                    </div>
                    <div className="text-sm text-gray-700 dark:text-gray-300 mb-2">{h.data}</div>
                    <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                      <span>{new Date(h.timestamp).toLocaleString()}</span>
                      <span 
                        className="font-mono hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard.writeText(h.actor);
                          toast.success('Actor address copied!');
                        }}
                      >
                        Actor: {formatAddress(h.actor)} 📋
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BlockchainLedger;
