import { toast } from 'react-hot-toast';

class NotificationService {
    static notify(message, type = 'info') {
        switch (type) {
            case 'success':
                toast.success(message);
                break;
            case 'error':
                toast.error(message);
                break;
            case 'info':
            default:
                toast(message);
                break;
        }
    }

    static async sendWhatsApp(phoneNumber, message) {
        // Integration with WhatsApp Business API would go here
        console.log('WhatsApp notification:', { phoneNumber, message });
    }

    static async sendSMS(phoneNumber, message) {
        // Integration with SMS gateway would go here
        console.log('SMS notification:', { phoneNumber, message });
    }
}

export default NotificationService;