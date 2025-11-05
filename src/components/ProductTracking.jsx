import { useState } from 'react';
import ProductService from '../services/ProductService';
import BlockchainService from '../services/BlockchainService';
import toast from 'react-hot-toast';

function ProductTracking() {
  const [productId, setProductId] = useState('');
  const [scannedProduct, setScannedProduct] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleTrack = async () => {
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
      toast.error('Contract not initialized. Please set contract address in Blockchain Ledger.');
      return;
    }

    setLoading(true);
    try {
      const product = await ProductService.getProduct(numericId);
      
      if (!product) {
        toast.error('Product not found on blockchain');
        setScannedProduct(null);
        return;
      }

      // Format product data for display
      const formattedProduct = {
        id: product.productId,
        name: product.name,
        origin: product.origin,
        manufacturer: product.manufacturer,
        created: new Date(product.created).toLocaleString(),
        blockchainHash: product.manufacturer, // Use manufacturer as hash reference
        journey: (product.stages || []).map((stage, index) => ({
          stage: stage.stageName,
          location: stage.location,
          date: new Date(stage.timestamp).toLocaleDateString(),
          time: new Date(stage.timestamp).toLocaleTimeString(),
          verified: true,
          owner: stage.owner,
          certification: stage.certification
        })),
        quality: product.metadata?.quality || 'A+',
        certifications: product.metadata?.certifications || ['Blockchain Verified'],
        temperature: product.metadata?.temperature || '4°C',
        humidity: product.metadata?.humidity || '65%',
        storageConditions: product.metadata?.storageConditions || 'Optimal',
        transactionCount: product.transactionCount || 0,
        history: product.history || []
      };

      setScannedProduct(formattedProduct);
      toast.success(`Product ${numericId} found!`);
    } catch (error) {
      console.error('Error tracking product:', error);
      toast.error(error.message || 'Failed to fetch product from blockchain');
      setScannedProduct(null);
    } finally {
      setLoading(false);
    }
  };

  const generateQRCode = (productId) => {
    return `https://agrichain.com/track/${productId}`;
  };

  const formatAddress = (addr) => {
    if (!addr) return '';
    return `${addr.substring(0, 6)}...${addr.substring(38)}`;
  };

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Product Tracking</h2>
        <p className="text-gray-600 dark:text-gray-300">Trace your agricultural products from farm to consumer</p>
      </div>

      {/* Search/Scan Section */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-8">
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Enter Product ID (Number) or Scan QR Code
            </label>
            <input
              type="number"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              placeholder="Enter product ID (e.g., 1, 2, 3)"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:text-white"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleTrack();
                }
              }}
            />
          </div>
          <button
            onClick={handleTrack}
            disabled={loading || !BlockchainService.isContractInitialized()}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '🔍 Loading...' : '🔍 Track Product'}
          </button>
        </div>

        {!BlockchainService.isContractInitialized() && (
          <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              ⚠️ Contract not initialized. Please set contract address in Blockchain Ledger page.
            </p>
          </div>
        )}

        {/* QR Code Display */}
        {scannedProduct && (
          <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="flex items-center gap-4">
              <div className="w-32 h-32 bg-white dark:bg-gray-600 border-2 border-gray-300 dark:border-gray-500 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl mb-2">📱</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">QR Code</div>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">QR Code Link:</p>
                <p className="text-sm font-mono text-blue-600 dark:text-blue-400">{generateQRCode(scannedProduct.id)}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Scan this QR code to verify product authenticity</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Product Journey Timeline */}
      {scannedProduct && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Product Journey</h3>
          
          {/* Product Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Product</p>
              <p className="font-bold text-gray-800 dark:text-white">{scannedProduct.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Origin</p>
              <p className="font-bold text-gray-800 dark:text-white">{scannedProduct.origin}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Quality Grade</p>
              <p className="font-bold text-green-600 dark:text-green-400">{scannedProduct.quality}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Manufacturer</p>
              <p className="font-mono text-xs text-gray-700 dark:text-gray-300">{formatAddress(scannedProduct.manufacturer)}</p>
            </div>
          </div>

          {/* Timeline */}
          {scannedProduct.journey && scannedProduct.journey.length > 0 ? (
            <div className="relative">
              {scannedProduct.journey.map((step, index) => (
                <div key={index} className="flex gap-4 mb-6">
                  <div className="flex flex-col items-center">
                    <div className={`w-4 h-4 rounded-full ${step.verified ? 'bg-green-500' : 'bg-gray-300'} border-4 border-white dark:border-gray-800 shadow-md`}></div>
                    {index < scannedProduct.journey.length - 1 && (
                      <div className={`w-0.5 h-16 ${step.verified ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                    )}
                  </div>
                  <div className="flex-1 pb-6">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold text-gray-800 dark:text-white">{step.stage}</h4>
                      {step.verified && (
                        <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100 rounded-full text-xs font-medium">
                          ✓ Verified
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 mb-1">📍 {step.location}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{step.date} at {step.time}</p>
                    {step.certification && step.certification !== 'NONE' && (
                      <p className="text-xs text-blue-600 dark:text-blue-400">📜 {step.certification}</p>
                    )}
                    {step.owner && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">Owner: {formatAddress(step.owner)}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No supply chain stages recorded yet
            </div>
          )}

          {/* Certifications & Conditions */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <h4 className="font-bold text-gray-800 dark:text-white mb-3">Certifications</h4>
              <div className="flex flex-wrap gap-2">
                {scannedProduct.certifications.map((cert, idx) => (
                  <span key={idx} className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm">
                    ✓ {cert}
                  </span>
                ))}
              </div>
            </div>
            <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <h4 className="font-bold text-gray-800 dark:text-white mb-3">Storage Conditions</h4>
              <div className="space-y-2">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  <span className="font-medium">Temperature:</span> {scannedProduct.temperature}
                </p>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  <span className="font-medium">Humidity:</span> {scannedProduct.humidity}
                </p>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  <span className="font-medium">Status:</span> {scannedProduct.storageConditions}
                </p>
              </div>
            </div>
          </div>

          {/* Transaction History */}
          {scannedProduct.history && scannedProduct.history.length > 0 && (
            <div className="mt-8">
              <h4 className="font-bold text-gray-800 dark:text-white mb-3">Transaction History ({scannedProduct.transactionCount})</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {scannedProduct.history.slice(0, 5).map((tx, idx) => (
                  <div key={idx} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-800 dark:text-white">{tx.action}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(tx.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">{tx.data}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* No Product Message */}
      {!scannedProduct && !loading && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 text-center">
          <p className="text-gray-500 dark:text-gray-400">
            Enter a product ID and click "Track Product" to view its journey
          </p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
            Try product IDs: 1, 2, 3, 100, 200, 300
          </p>
        </div>
      )}
    </div>
  );
}

export default ProductTracking;
