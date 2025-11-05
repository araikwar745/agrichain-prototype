import { useEffect, useState } from 'react'
import { Toaster } from 'react-hot-toast'
import Header from './components/Header'
import Dashboard from './components/Dashboard'
import ProductTracking from './components/ProductTracking'
import BlockchainLedger from './components/BlockchainLedger'
import Analytics from './components/Analytics'
import IoTMonitoring from './components/IoTMonitoring'
import SmartContracts from './components/SmartContracts'
import Auth from './components/Auth'
import Chatbot from './components/Chatbot'
import t from './i18n'

function App() {
  const [currentView, setCurrentView] = useState('dashboard')
  const [userRole, setUserRole] = useState('farmer') // farmer, distributor, retailer, consumer
  const [currentUser, setCurrentUser] = useState(null)
  const [theme, setTheme] = useState('light')
  const [language, setLanguage] = useState('en')

  useEffect(() => {
    try {
      const raw = localStorage.getItem('agrichain_user')
      if (raw) setCurrentUser(JSON.parse(raw))
      const savedTheme = localStorage.getItem('agrichain_theme')
      if (savedTheme) setTheme(savedTheme)
      const savedLang = localStorage.getItem('agrichain_lang')
      if (savedLang) setLanguage(savedLang)
    } catch { }
  }, [])

  useEffect(() => {
    try {
      if (theme === 'dark') document.documentElement.classList.add('dark')
      else document.documentElement.classList.remove('dark')
      localStorage.setItem('agrichain_theme', theme)
    } catch { }
  }, [theme])

  useEffect(() => {
    try { localStorage.setItem('agrichain_lang', language) } catch { }
  }, [language])

  function handleLogin({ user, token }) {
    const payload = { ...user, token }
    try { localStorage.setItem('agrichain_user', JSON.stringify(payload)) } catch { }
    setCurrentUser(payload)
    setCurrentView('dashboard')
  }

  const views = {
    auth: <Auth onLogin={handleLogin} language={language} />,
    dashboard: <Dashboard userRole={userRole} />,
    tracking: <ProductTracking />,
    ledger: <BlockchainLedger />,
    analytics: <Analytics />,
    iot: <IoTMonitoring />,
    contracts: <SmartContracts />
  }

  const initialView = currentUser ? currentView : 'auth'

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <Toaster position="top-right" />
      <Header
        currentView={currentView}
        setCurrentView={setCurrentView}
        userRole={userRole}
        setUserRole={setUserRole}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        theme={theme}
        setTheme={setTheme}
        language={language}
        setLanguage={setLanguage}
      />
      <main className="container mx-auto px-4 py-8">
        {views[initialView]}
      </main>
      <Chatbot />
    </div>
  )
}

export default App