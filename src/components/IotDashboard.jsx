import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

const IotDashboard = () => {
    const [sensorData, setSensorData] = useState({
        temperature: [],
        humidity: [],
        location: { lat: 0, lng: 0 }
    });

    useEffect(() => {
        // Simulated IoT data updates
        const interval = setInterval(() => {
            setSensorData(prev => ({
                temperature: [...prev.temperature, Math.random() * 30 + 10].slice(-10),
                humidity: [...prev.humidity, Math.random() * 40 + 30].slice(-10),
                location: {
                    lat: 12.9716 + (Math.random() - 0.5) * 0.01,
                    lng: 77.5946 + (Math.random() - 0.5) * 0.01
                }
            }));
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    const chartData = {
        labels: Array(10).fill('').map((_, i) => `${i + 1}m ago`),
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

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
            <div className="bg-white dark:bg-dark-secondary p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-4 dark:text-dark-primary">Environmental Monitoring</h3>
                <Line data={chartData} />
            </div>
            <div className="bg-white dark:bg-dark-secondary p-4 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-4 dark:text-dark-primary">Current Location</h3>
                <div className="h-64 bg-gray-100 dark:bg-gray-700 rounded">
                    {/* Replace with actual map implementation */}
                    <p className="p-4 text-sm dark:text-dark-secondary">
                        Lat: {sensorData.location.lat.toFixed(4)}<br />
                        Lng: {sensorData.location.lng.toFixed(4)}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default IotDashboard;