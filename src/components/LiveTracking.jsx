import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import AIService from '../services/AIService';
import NotificationService from '../services/NotificationService';

const LiveTracking = ({ productId }) => {
    const [sensorData, setSensorData] = useState({
        temperature: [],
        humidity: [],
        locations: [],
        timestamps: []
    });

    const [qualityPredictions, setQualityPredictions] = useState({
        freshness: null,
        quality: null
    });

    useEffect(() => {
        // Simulated IoT data updates - replace with real WebSocket connection
        const interval = setInterval(async () => {
            const newTemp = Math.random() * 30 + 10;
            const newHumidity = Math.random() * 40 + 30;
            const newLocation = {
                lat: 12.9716 + (Math.random() - 0.5) * 0.01,
                lng: 77.5946 + (Math.random() - 0.5) * 0.01
            };

            const newData = {
                temperature: [...sensorData.temperature, newTemp].slice(-20),
                humidity: [...sensorData.humidity, newHumidity].slice(-20),
                locations: [...sensorData.locations, newLocation].slice(-20),
                timestamps: [...sensorData.timestamps, new Date().toISOString()].slice(-20)
            };

            setSensorData(newData);

            // Predict quality using AI service
            try {
                const predictions = await AIService.predictFreshness(null, {
                    temperature: newTemp,
                    humidity: newHumidity,
                    timestamp: new Date().toISOString()
                });

                setQualityPredictions(predictions);

                // Check for anomalies
                if (newTemp > 25 || newHumidity > 60) {
                    NotificationService.notify('Environmental conditions exceed safe limits!', 'warning');
                    NotificationService.sendWhatsApp('+1234567890', 'Environmental alert: Check product conditions');
                }
            } catch (error) {
                console.error('Failed to get predictions:', error);
            }
        }, 5000);

        return () => clearInterval(interval);
    }, [sensorData]);

    const chartData = {
        labels: sensorData.timestamps.map(t => new Date(t).toLocaleTimeString()),
        datasets: [
            {
                label: 'Temperature (°C)',
                data: sensorData.temperature,
                borderColor: 'rgb(255, 99, 132)',
                tension: 0.1
            },
            {
                label: 'Humidity (%)',
                data: sensorData.humidity,
                borderColor: 'rgb(53, 162, 235)',
                tension: 0.1
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    color: 'rgb(var(--color-text-primary))'
                }
            }
        },
        scales: {
            y: {
                ticks: {
                    color: 'rgb(var(--color-text-primary))'
                }
            },
            x: {
                ticks: {
                    color: 'rgb(var(--color-text-primary))'
                }
            }
        }
    };

    const lastLocation = sensorData.locations[sensorData.locations.length - 1] || {
        lat: 12.9716,
        lng: 77.5946
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-dark-secondary rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-semibold mb-4 dark:text-white">
                    Environmental Monitoring
                </h3>
                <Line data={chartData} options={chartOptions} />
            </div>

            <div className="bg-white dark:bg-dark-secondary rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-semibold mb-4 dark:text-white">
                    Live Location Tracking
                </h3>
                <div className="h-[400px] rounded-lg overflow-hidden">
                    <MapContainer
                        center={[lastLocation.lat, lastLocation.lng]}
                        zoom={13}
                        style={{ height: '100%', width: '100%' }}
                    >
                        <TileLayer
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        />
                        {sensorData.locations.map((loc, index) => (
                            <Marker key={index} position={[loc.lat, loc.lng]}>
                                <Popup>
                                    Time: {new Date(sensorData.timestamps[index]).toLocaleString()}<br />
                                    Temperature: {sensorData.temperature[index].toFixed(1)}°C<br />
                                    Humidity: {sensorData.humidity[index].toFixed(1)}%
                                </Popup>
                            </Marker>
                        ))}
                    </MapContainer>
                </div>
            </div>

            <div className="lg:col-span-2 bg-white dark:bg-dark-secondary rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-semibold mb-4 dark:text-white">
                    AI Quality Predictions
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg dark:border-gray-600">
                        <p className="text-sm text-gray-600 dark:text-gray-300">Freshness Score</p>
                        <p className="text-3xl font-bold dark:text-white">
                            {qualityPredictions.freshness
                                ? `${(qualityPredictions.freshness * 100).toFixed(1)}%`
                                : 'N/A'}
                        </p>
                    </div>
                    <div className="p-4 border rounded-lg dark:border-gray-600">
                        <p className="text-sm text-gray-600 dark:text-gray-300">Quality Grade</p>
                        <p className="text-3xl font-bold dark:text-white">
                            {qualityPredictions.quality || 'N/A'}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LiveTracking;