import { useState, useEffect } from 'react';
import ProductService from '../services/ProductService';
import BlockchainService from '../services/BlockchainService';
import toast from 'react-hot-toast';

function Dashboard({ userRole }) {
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({
    totalProducts: 0,
    blockchainTransactions: 0,
    pendingPayments: '$0',
    avgQuality: 'A+',
    inTransit: 0,
    delivered: 0,
    sold: 0,
    inStock: 0,
    productsScanned: 0,
    verifiedProducts: 0,
    trustedSources: 0
  });
  const [loading, setLoading] = useState(true);
  const [contractInitialized, setContractInitialized] = useState(false);

  useEffect(() => {
    loadProducts();
    checkContract();
  }, []);

  const checkContract = () => {
    const initialized = BlockchainService.isContractInitialized();
    setContractInitialized(initialized);
    if (!initialized) {
      toast.error('Contract not initialized. Please set contract address in Blockchain Ledger.');
    }
  };

  const loadProducts = async () => {
    setLoading(true);
    try {
      if (!BlockchainService.isContractInitialized()) {
        setLoading(false);
        return;
      }

      const allProducts = await ProductService.getAllProducts();
      setProducts(allProducts);

      // Calculate statistics
      const statistics = await ProductService.getStatistics();
      
      // Role-based stats
      const roleStats = {
        farmer: {
          totalProducts: statistics.totalProducts,
          pendingPayments: '$2,450',
          avgQuality: 'A+',
          blockchainTransactions: statistics.totalTransactions
        },
        distributor: {
          totalProducts: statistics.totalProducts,
          inTransit: Math.floor(statistics.totalProducts * 0.3),
          delivered: Math.floor(statistics.totalProducts * 0.7),
          blockchainTransactions: statistics.totalTransactions
        },
        retailer: {
          totalProducts: statistics.totalProducts,
          sold: Math.floor(statistics.totalProducts * 0.8),
          inStock: Math.floor(statistics.totalProducts * 0.2),
          blockchainTransactions: statistics.totalTransactions
        },
        consumer: {
          productsScanned: statistics.totalProducts,
          verifiedProducts: statistics.totalProducts,
          trustedSources: Math.floor(statistics.totalProducts / 2),
          blockchainTransactions: statistics.totalTransactions
        }
      };

      setStats(roleStats[userRole] || roleStats.farmer);
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error('Failed to load products from blockchain');
    } finally {
      setLoading(false);
    }
  };

  const handleProductClick = (productId) => {
    // Navigate to Blockchain Ledger or Product Tracking with the product ID
    toast.success(`Opening product ${productId}...`);
    // You can use React Router here: navigate(`/ledger?productId=${productId}`);
  };

  const formatAddress = (addr) => {
    if (!addr) return '';
    return `${addr.substring(0, 6)}...${addr.substring(38)}`;
  };

  const getProductStatus = (product) => {
    if (!product.currentStage) return 'Registered';
    const stage = product.currentStage.stageName?.toLowerCase() || '';
    if (stage.includes('retail') || stage.includes('store')) return 'Delivered';
    if (stage.includes('transit') || stage.includes('distributor')) return 'In Transit';
    if (stage.includes('farm')) return 'Harvested';
    return 'Processing';
  };

  const getProductLocation = (product) => {
    if (!product.currentStage) return product.origin;
    return product.currentStage.location || product.origin;
  };

  const currentStats = stats;

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">
            {userRole.charAt(0).toUpperCase() + userRole.slice(1)}'s Dashboard
          </h2>
          <p className="text-gray-600 dark:text-gray-300">Welcome! View your agricultural supply chain overview</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadProducts}
            disabled={loading || !contractInitialized}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? 'Loading...' : '🔄 Refresh'}
          </button>
          {!contractInitialized && (
            <span className="text-xs text-yellow-600 dark:text-yellow-400 flex items-center">
              ⚠️ Contract not initialized
            </span>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {Object.entries(currentStats).map(([key, value]) => (
          <div 
            key={key} 
            className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border-l-4 border-green-500 cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => {
              if (key === 'blockchainTransactions') {
                toast.info('View all transactions in Blockchain Ledger');
              }
            }}
          >
            <div className="text-sm text-gray-600 dark:text-gray-300 mb-1 capitalize">
              {key.replace(/([A-Z])/g, ' $1').trim()}
            </div>
            <div className="text-3xl font-bold text-gray-800 dark:text-white">{value}</div>
          </div>
        ))}
      </div>

      {/* Recent Products */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white">Recent Products</h3>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {products.length} {products.length === 1 ? 'product' : 'products'} found
          </span>
        </div>
        
        {loading ? (
          <div className="text-center py-8">
            <div className="text-gray-500 dark:text-gray-400">Loading products from blockchain...</div>
          </div>
        ) : !contractInitialized ? (
          <div className="text-center py-8">
            <div className="text-yellow-600 dark:text-yellow-400 mb-2">⚠️ Contract not initialized</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Please set contract address in Blockchain Ledger page</div>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-gray-500 dark:text-gray-400 mb-2">No products found on blockchain</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Register products in Blockchain Ledger to see them here</div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-200">Product ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-200">Product</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-200">Origin</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-200">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-200">Location</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-200">Manufacturer</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-200">Transactions</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-200">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {products.slice(0, 10).map((product) => {
                  const status = getProductStatus(product);
                  return (
                    <tr 
                      key={product.productId} 
                      className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                      onClick={() => handleProductClick(product.productId)}
                    >
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">
                        {product.productId}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-200">
                        {product.name}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-200">
                        {product.origin}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          status === 'Delivered' ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100' :
                          status === 'In Transit' ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-100' :
                          'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100'
                        }`}>
                          {status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-200">
                        {getProductLocation(product)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 font-mono text-xs">
                        {formatAddress(product.manufacturer)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-200">
                        {product.transactionCount || 0}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleProductClick(product.productId);
                          }}
                          className="text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
