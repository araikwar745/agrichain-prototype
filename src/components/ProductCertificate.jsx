import React, { useState, useEffect } from 'react';
import BlockchainService from '../services/BlockchainService';
import AIService from '../services/AIService';
import NotificationService from '../services/NotificationService';

const ProductCertificate = ({ productId, metadata }) => {
    const [certificate, setCertificate] = useState(null);
    const [isVerified, setIsVerified] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);

    useEffect(() => {
        if (productId) {
            loadCertificate();
        }
    }, [productId]);

    const loadCertificate = async () => {
        try {
            const certData = await BlockchainService.getNFTCertificate(productId);
            setCertificate(certData);
        } catch (error) {
            NotificationService.notify('Failed to load certificate', 'error');
        }
    };

    const handleVerify = async () => {
        setIsVerifying(true);
        try {
            // Verify on blockchain
            const blockchainVerified = await BlockchainService.verifyProduct(productId);

            // Verify digital certificate
            const certificateVerified = await AIService.verifyDigitalCertificate({
                productId,
                certificateHash: certificate?.hash
            });

            setIsVerified(blockchainVerified && certificateVerified);

            NotificationService.notify(
                blockchainVerified && certificateVerified
                    ? 'Product verified successfully!'
                    : 'Product verification failed!',
                blockchainVerified && certificateVerified ? 'success' : 'error'
            );
        } catch (error) {
            NotificationService.notify('Verification process failed', 'error');
            setIsVerified(false);
        } finally {
            setIsVerifying(false);
        }
    };

    const handleMintNFT = async () => {
        try {
            await BlockchainService.createNFTCertificate(productId, metadata);
            NotificationService.notify('NFT Certificate minted successfully!', 'success');
            loadCertificate();
        } catch (error) {
            NotificationService.notify('Failed to mint NFT Certificate', 'error');
        }
    };

    return (
        <div className="bg-white dark:bg-dark-secondary rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-4 dark:text-white">
                Product Certificate
            </h3>

            {certificate ? (
                <div className="space-y-4">
                    <div className="p-4 border rounded-lg dark:border-gray-600">
                        <p className="text-sm text-gray-600 dark:text-gray-300">Certificate ID</p>
                        <p className="font-mono dark:text-white">{certificate.id}</p>
                    </div>

                    <div className="p-4 border rounded-lg dark:border-gray-600">
                        <p className="text-sm text-gray-600 dark:text-gray-300">Blockchain Hash</p>
                        <p className="font-mono dark:text-white">{certificate.hash}</p>
                    </div>

                    <button
                        onClick={handleVerify}
                        disabled={isVerifying}
                        className={`w-full py-2 px-4 rounded-lg text-white ${isVerified
                                ? 'bg-green-500 hover:bg-green-600'
                                : 'bg-agri-green hover:bg-agri-dark'
                            } transition-colors`}
                    >
                        {isVerifying ? 'Verifying...' : isVerified ? 'Verified ✓' : 'Verify'}
                    </button>
                </div>
            ) : (
                <div className="space-y-4">
                    <p className="text-gray-600 dark:text-gray-300">
                        No certificate found for this product
                    </p>
                    <button
                        onClick={handleMintNFT}
                        className="w-full py-2 px-4 rounded-lg text-white bg-agri-green hover:bg-agri-dark transition-colors"
                    >
                        Mint NFT Certificate
                    </button>
                </div>
            )}
        </div>
    );
};

export default ProductCertificate;