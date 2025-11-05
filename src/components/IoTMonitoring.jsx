function IoTMonitoring() {
  const sensorData = [
    {
      id: 'SENSOR-001',
      location: 'Green Valley Farm - Storage Unit A',
      product: 'Organic Tomatoes',
      temperature: 4.2,
      humidity: 65,
      soilMoisture: 72,
      ph: 6.8,
      status: 'Optimal',
      lastUpdate: '2 minutes ago',
      alerts: []
    },
    {
      id: 'SENSOR-002',
      location: 'Distribution Center - Cold Storage',
      product: 'Fresh Potatoes',
      temperature: 3.8,
      humidity: 70,
      soilMoisture: null,
      ph: null,
      status: 'Optimal',
      lastUpdate: '5 minutes ago',
      alerts: []
    },
    {
      id: 'SENSOR-003',
      location: 'Golden Fields - Warehouse 2',
      product: 'Premium Wheat',
      temperature: 22.5,
      humidity: 45,
      soilMoisture: null,
      ph: null,
      status: 'Warning',
      lastUpdate: '1 minute ago',
      alerts: ['Temperature slightly above optimal range']
    },
    {
      id: 'SENSOR-004',
      location: 'Transport Truck #MH-12-AB-3456',
      product: 'Organic Tomatoes',
      temperature: 5.1,
      humidity: 68,
      soilMoisture: null,
      ph: null,
      status: 'Optimal',
      lastUpdate: '30 seconds ago',
      alerts: []
    },
  ]

  const getStatusColor = (status) => {
    switch(status) {
      case 'Optimal': return 'bg-green-100 text-green-800 border-green-500'
      case 'Warning': return 'bg-yellow-100 text-yellow-800 border-yellow-500'
      case 'Critical': return 'bg-red-100 text-red-800 border-red-500'
      default: return 'bg-gray-100 text-gray-800 border-gray-500'
    }
  }

  const getTempColor = (temp, optimalMin = 2, optimalMax = 8) => {
    if (temp >= optimalMin && temp <= optimalMax) return 'text-green-600'
    if (temp > optimalMax + 2 || temp < optimalMin - 2) return 'text-red-600'
    return 'text-yellow-600'
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">IoT Monitoring</h2>
        <p className="text-gray-600">Real-time sensor data for soil quality, temperature, and storage conditions</p>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
          <div className="text-sm text-gray-600 mb-1">Active Sensors</div>
          <div className="text-3xl font-bold text-gray-800">24</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
          <div className="text-sm text-gray-600 mb-1">Optimal Conditions</div>
          <div className="text-3xl font-bold text-gray-800">21</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
          <div className="text-sm text-gray-600 mb-1">Warnings</div>
          <div className="text-3xl font-bold text-gray-800">2</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500">
          <div className="text-sm text-gray-600 mb-1">Critical Alerts</div>
          <div className="text-3xl font-bold text-gray-800">1</div>
        </div>
      </div>

      {/* Sensor Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {sensorData.map((sensor) => (
          <div key={sensor.id} className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-1">{sensor.id}</h3>
                <p className="text-sm text-gray-600">{sensor.location}</p>
                <p className="text-xs text-gray-500 mt-1">Product: {sensor.product}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium border-2 ${getStatusColor(sensor.status)}`}>
                {sensor.status}
              </span>
            </div>

            {/* Sensor Readings */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-600 mb-1">Temperature</p>
                <p className={`text-2xl font-bold ${getTempColor(sensor.temperature)}`}>
                  {sensor.temperature}°C
                </p>
                <p className="text-xs text-gray-500 mt-1">Optimal: 2-8°C</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-600 mb-1">Humidity</p>
                <p className="text-2xl font-bold text-blue-600">
                  {sensor.humidity}%
                </p>
                <p className="text-xs text-gray-500 mt-1">Optimal: 60-70%</p>
              </div>
              {sensor.soilMoisture !== null && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-600 mb-1">Soil Moisture</p>
                  <p className="text-2xl font-bold text-brown-600">
                    {sensor.soilMoisture}%
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Optimal: 65-75%</p>
                </div>
              )}
              {sensor.ph !== null && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-600 mb-1">pH Level</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {sensor.ph}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Optimal: 6.5-7.0</p>
                </div>
              )}
            </div>

            {/* Alerts */}
            {sensor.alerts.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-3">
                <p className="text-xs font-medium text-yellow-800 mb-1">⚠️ Alerts:</p>
                {sensor.alerts.map((alert, idx) => (
                  <p key={idx} className="text-xs text-yellow-700">{alert}</p>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-gray-200">
              <p className="text-xs text-gray-500">Last updated: {sensor.lastUpdate}</p>
              <button className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                View Details →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Real-time Graph Visualization */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Real-time Temperature Monitoring (24h)</h3>
        <div className="h-64 flex items-end justify-between gap-2">
          {Array.from({ length: 24 }, (_, i) => {
            const hour = i
            const temp = 4 + Math.sin(i / 12 * Math.PI) * 2 + Math.random() * 0.5
            const isOptimal = temp >= 2 && temp <= 8
            return (
              <div key={i} className="flex-1 flex flex-col items-center">
                <div 
                  className={`w-full rounded-t-lg transition-all hover:opacity-80 ${
                    isOptimal ? 'bg-green-500' : temp > 8 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ height: `${(temp / 12) * 100}%` }}
                  title={`${hour}:00 - ${temp.toFixed(1)}°C`}
                ></div>
                {i % 4 === 0 && (
                  <span className="text-xs text-gray-500 mt-1">{hour}:00</span>
                )}
              </div>
            )
          })}
        </div>
        <p className="text-sm text-gray-500 mt-4 text-center">
          Continuous monitoring ensures optimal storage conditions throughout the supply chain
        </p>
      </div>
    </div>
  )
}

export default IoTMonitoring
