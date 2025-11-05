function SmartContracts() {
  const contracts = [
    {
      id: 'SC-001',
      type: 'Purchase Agreement',
      parties: ['Green Valley Farm', 'Distribution Center - Mumbai'],
      product: 'Organic Tomatoes',
      amount: '₹5,000',
      quantity: '500 kg',
      status: 'Active',
      autoPayment: true,
      terms: 'Payment on delivery verification',
      createdDate: '2024-01-10',
      executedDate: null,
      blockchainHash: '0x1a2b3c4d5e6f7890abcdef1234567890'
    },
    {
      id: 'SC-002',
      type: 'Fair Trade Agreement',
      parties: ['Golden Fields Farm', 'Grain Storage - Punjab'],
      product: 'Premium Wheat',
      amount: '₹12,000',
      quantity: '1000 kg',
      status: 'Executed',
      autoPayment: true,
      terms: 'Automatic payment upon quality verification',
      createdDate: '2024-01-08',
      executedDate: '2024-01-12',
      blockchainHash: '0x2b3c4d5e6f7890abcdef1234567890abcdef'
    },
    {
      id: 'SC-003',
      type: 'Quality Assurance Contract',
      parties: ['Mountain Farm', 'Processing Unit - Pune'],
      product: 'Fresh Potatoes',
      amount: '₹3,500',
      quantity: '350 kg',
      status: 'Pending',
      autoPayment: false,
      terms: 'Payment after quality inspection',
      createdDate: '2024-01-15',
      executedDate: null,
      blockchainHash: '0x3c4d5e6f7890abcdef1234567890abcdef12'
    },
  ]

  const getStatusColor = (status) => {
    switch(status) {
      case 'Active': return 'bg-blue-100 text-blue-800'
      case 'Executed': return 'bg-green-100 text-green-800'
      case 'Pending': return 'bg-yellow-100 text-yellow-800'
      case 'Cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const totalValue = contracts.reduce((sum, contract) => {
    const value = parseInt(contract.amount.replace(/[₹,]/g, ''))
    return sum + (isNaN(value) ? 0 : value)
  }, 0)

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Smart Contracts</h2>
        <p className="text-gray-600">Automated agreements ensuring fair trade and timely payments</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
          <div className="text-sm text-gray-600 mb-1">Total Contracts</div>
          <div className="text-3xl font-bold text-gray-800">{contracts.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
          <div className="text-sm text-gray-600 mb-1">Executed</div>
          <div className="text-3xl font-bold text-gray-800">
            {contracts.filter(c => c.status === 'Executed').length}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
          <div className="text-sm text-gray-600 mb-1">Active</div>
          <div className="text-3xl font-bold text-gray-800">
            {contracts.filter(c => c.status === 'Active').length}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
          <div className="text-sm text-gray-600 mb-1">Total Value</div>
          <div className="text-3xl font-bold text-gray-800">₹{totalValue.toLocaleString()}</div>
        </div>
      </div>

      {/* Contracts List */}
      <div className="space-y-6 mb-8">
        {contracts.map((contract) => (
          <div key={contract.id} className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-bold text-gray-800">{contract.id}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(contract.status)}`}>
                    {contract.status}
                  </span>
                  {contract.autoPayment && (
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                      ⚡ Auto Payment
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600">{contract.type}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-800">{contract.amount}</p>
                <p className="text-sm text-gray-500">{contract.quantity}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-xs text-gray-500 mb-1">Parties</p>
                <div className="space-y-1">
                  {contract.parties.map((party, idx) => (
                    <p key={idx} className="text-sm font-medium text-gray-800">
                      {idx === 0 ? '👤 From: ' : '→ To: '}{party}
                    </p>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Product</p>
                <p className="text-sm font-medium text-gray-800">{contract.product}</p>
                <p className="text-xs text-gray-500 mt-2">Terms: {contract.terms}</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <div className="flex gap-6 text-sm">
                <div>
                  <p className="text-gray-500">Created</p>
                  <p className="font-medium text-gray-800">{contract.createdDate}</p>
                </div>
                {contract.executedDate && (
                  <div>
                    <p className="text-gray-500">Executed</p>
                    <p className="font-medium text-green-600">{contract.executedDate}</p>
                  </div>
                )}
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 mb-1">Blockchain Hash</p>
                <p className="text-xs font-mono text-gray-600">{contract.blockchainHash}</p>
              </div>
            </div>

            {contract.status === 'Active' && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex gap-3">
                  <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors">
                    ✓ Execute Contract
                  </button>
                  <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium transition-colors">
                    View Details
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Benefits Section */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 border-2 border-green-200">
        <h3 className="text-xl font-bold text-gray-800 mb-4">🤝 Smart Contract Benefits</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-4">
            <h4 className="font-bold text-gray-800 mb-2">⚡ Automated Payments</h4>
            <p className="text-sm text-gray-600">
              Payments are automatically processed when contract conditions are met, ensuring timely compensation for farmers.
            </p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <h4 className="font-bold text-gray-800 mb-2">🔒 Immutable Agreements</h4>
            <p className="text-sm text-gray-600">
              All contract terms are stored on the blockchain, making them tamper-proof and transparent to all parties.
            </p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <h4 className="font-bold text-gray-800 mb-2">💰 Fair Trade</h4>
            <p className="text-sm text-gray-600">
              Ensures fair pricing and eliminates middlemen exploitation, directly benefiting farmers.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SmartContracts
