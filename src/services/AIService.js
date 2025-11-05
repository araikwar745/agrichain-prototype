import axios from 'axios';
import NotificationService from './NotificationService';

class AIService {
    constructor() {
        this.baseUrl = process.env.AI_SERVICE_URL || 'http://localhost:5000';
    }

    async predictFreshness(imageData, sensorData) {
        try {
            const response = await axios.post(`${this.baseUrl}/predict/freshness`, {
                image: imageData,
                temperature: sensorData.temperature,
                humidity: sensorData.humidity,
                timestamp: sensorData.timestamp
            });

            if (response.data.freshness < 0.5) {
                NotificationService.notify('Product freshness alert: Quality degradation detected', 'warning');
            }

            return response.data;
        } catch (error) {
            NotificationService.notify('Failed to predict freshness', 'error');
            throw error;
        }
    }

    async gradeQuality(imageData, productData) {
        try {
            const response = await axios.post(`${this.baseUrl}/grade/quality`, {
                image: imageData,
                productType: productData.type,
                metadata: productData.metadata
            });

            return response.data;
        } catch (error) {
            NotificationService.notify('Failed to grade quality', 'error');
            throw error;
        }
    }

    async detectTampering(imageData, previousImageData) {
        try {
            const response = await axios.post(`${this.baseUrl}/detect/tampering`, {
                currentImage: imageData,
                previousImage: previousImageData
            });

            if (response.data.tampered) {
                NotificationService.notify('ALERT: Product tampering detected!', 'error');
                // Send immediate alerts
                NotificationService.sendWhatsApp(productData.ownerPhone, 'Tampering detected with your product!');
                NotificationService.sendSMS(productData.ownerPhone, 'Tampering detected with your product!');
            }

            return response.data;
        } catch (error) {
            NotificationService.notify('Failed to run tampering detection', 'error');
            throw error;
        }
    }

    async verifyDigitalCertificate(certificateData) {
        try {
            const response = await axios.post(`${this.baseUrl}/verify/certificate`, certificateData);
            return response.data;
        } catch (error) {
            NotificationService.notify('Certificate verification failed', 'error');
            throw error;
        }
    }
}

export default new AIService();