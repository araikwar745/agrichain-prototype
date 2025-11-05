const STRINGS = {
  en: {
    header: {
      role: 'Role',
      language: 'Language',
      theme: 'Theme',
      light: 'Light',
      dark: 'Dark',
      login: 'Login',
      logout: 'Logout',
    },
    auth: {
      welcome: 'Welcome to AgriChain',
      subtitle: 'Sign in or create an account to continue',
      name: 'Name',
      email: 'Email',
      password: 'Password',
      login: 'Login',
      signup: 'Sign Up',
      or: 'or',
      continue: 'Continue',
    },
    dashboard: {
      title: 'Dashboard',
      welcome: 'Welcome! View your agricultural supply chain overview',
      recentProducts: 'Recent Products',
      stats: {
        totalProducts: 'Total Products',
        pendingPayments: 'Pending Payments',
        avgQuality: 'Average Quality',
        transactions: 'Blockchain Transactions',
      },
    },
    tracking: {
      title: 'Product Tracking',
      scan: 'Scan QR Code',
      history: 'Product History',
      download: 'Download PDF',
      status: {
        harvested: 'Harvested',
        inTransit: 'In Transit',
        delivered: 'Delivered',
      },
    },
    iot: {
      title: 'IoT Monitoring',
      temperature: 'Temperature',
      humidity: 'Humidity',
      location: 'GPS Location',
      alerts: 'Alerts',
    },
    feedback: {
      title: 'Product Feedback',
      rating: 'Rating',
      comment: 'Your Comment',
      submit: 'Submit Feedback',
      thanks: 'Thank you for your feedback!',
    },
    chatbot: {
      title: 'AgriChain Assistant',
      placeholder: 'Type your message...',
      send: 'Send',
    },
  },
  hi: {
    header: {
      role: 'भूमिका',
      language: 'भाषा',
      theme: 'थीम',
      light: 'लाइट',
      dark: 'डार्क',
      login: 'लॉगिन',
      logout: 'लॉगआउट',
    },
    auth: {
      welcome: 'एग्रीचेन में आपका स्वागत है',
      subtitle: 'जारी रखने के लिए साइन इन करें या खाता बनाएँ',
      name: 'नाम',
      email: 'ईमेल',
      password: 'पासवर्ड',
      login: 'लॉगिन',
      signup: 'साइन अप',
      or: 'या',
      continue: 'जारी रखें',
    },
    dashboard: {
      title: 'डैशबोर्ड',
      welcome: 'स्वागत है! अपनी कृषि आपूर्ति श्रृंखला का अवलोकन देखें',
      recentProducts: 'हाल के उत्पाद',
      stats: {
        totalProducts: 'कुल उत्पाद',
        pendingPayments: 'लंबित भुगतान',
        avgQuality: 'औसत गुणवत्ता',
        transactions: 'ब्लॉकचेन लेनदेन',
      },
    },
    tracking: {
      title: 'उत्पाद ट्रैकिंग',
      scan: 'QR कोड स्कैन करें',
      history: 'उत्पाद इतिहास',
      download: 'PDF डाउनलोड',
      status: {
        harvested: 'कटाई की गई',
        inTransit: 'परिवहन में',
        delivered: 'पहुंचा दिया गया',
      },
    },
    iot: {
      title: 'IoT निगरानी',
      temperature: 'तापमान',
      humidity: 'नमी',
      location: 'GPS स्थान',
      alerts: 'चेतावनी',
    },
    feedback: {
      title: 'उत्पाद प्रतिक्रिया',
      rating: 'रेटिंग',
      comment: 'आपकी टिप्पणी',
      submit: 'प्रतिक्रिया जमा करें',
      thanks: 'आपकी प्रतिक्रिया के लिए धन्यवाद!',
    },
    chatbot: {
      title: 'एग्रीचेन सहायक',
      placeholder: 'अपना संदेश लिखें...',
      send: 'भेजें',
    },
  },
}

export default function t(path, lang = 'en') {
  const locale = STRINGS[lang] ? lang : 'en'
  return path.split('.').reduce((obj, key) => (obj && obj[key] !== undefined ? obj[key] : ''), STRINGS[locale])
}


