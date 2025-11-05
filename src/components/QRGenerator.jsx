import React from 'react';
import QRCode from 'qrcode.react';

const QRGenerator = ({ batchId, productData }) => {
    const qrData = JSON.stringify({
        batchId,
        timestamp: Date.now(),
        ...productData
    });

    return (
        <div className="p-4 bg-white dark:bg-dark-secondary rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4 dark:text-dark-primary">Product Batch QR Code</h3>
            <div className="flex justify-center">
                <QRCode value={qrData} size={200} level="H" />
            </div>
            <p className="mt-4 text-sm text-gray-600 dark:text-dark-secondary">Batch ID: {batchId}</p>
        </div>
    );
};

export default QRGenerator;