import t from '../i18n'

function Header({ currentView, setCurrentView, userRole, setUserRole, currentUser, setCurrentUser, theme, setTheme, language, setLanguage }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'tracking', label: 'Track Product', icon: '🔍' },
    { id: 'ledger', label: 'Blockchain Ledger', icon: '⛓️' },
    { id: 'analytics', label: 'Analytics', icon: '📈' },
    { id: 'iot', label: 'IoT Monitoring', icon: '🌡️' },
    { id: 'contracts', label: 'Smart Contracts', icon: '🤝' },
    { id: 'auth', label: 'Auth', icon: '🔐' },
  ]

  const roles = [
    { id: 'farmer', label: 'Farmer', icon: '👨‍🌾' },
    { id: 'distributor', label: 'Distributor', icon: '🚚' },
    { id: 'retailer', label: 'Retailer', icon: '🏪' },
    { id: 'consumer', label: 'Consumer', icon: '🛒' },
  ]

  return (
    <header className="bg-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-green-800 bg-clip-text text-transparent">
              🌾 AgriChain
            </h1>
            <span className="text-sm text-gray-500">Blockchain for Agriculture</span>
          </div>
          
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-gray-700">{t('header.role', language)}</label>
            <select
              value={userRole}
              onChange={(e) => setUserRole(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {roles.map(role => (
                <option key={role.id} value={role.id}>
                  {role.icon} {role.label}
                </option>
              ))}
            </select>

            {/* language */}
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-2 py-1 border rounded bg-white text-sm hidden sm:block"
              aria-label={t('header.language', language)}
            >
              <option value="en">EN</option>
              <option value="hi">HI</option>
            </select>

            {/* theme */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="px-3 py-1 border rounded bg-gray-100 text-sm hidden sm:block"
              aria-label={t('header.theme', language)}
            >
              {theme === 'dark' ? t('header.dark', language) : t('header.light', language)}
            </button>

            {/* auth */}
            {currentUser ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-700">{currentUser.name}</span>
                <button
                  onClick={() => { setCurrentUser(null); localStorage.removeItem('agrichain_user'); setCurrentView('dashboard') }}
                  className="px-3 py-2 bg-red-500 text-white rounded-lg text-sm"
                >
                  {t('header.logout', language)}
                </button>
              </div>
            ) : (
              <button
                onClick={() => setCurrentView('auth')}
                className="px-3 py-2 bg-green-600 text-white rounded-lg text-sm"
              >
                {t('header.login', language)}
              </button>
            )}
          </div>
        </div>

        <nav className="flex gap-2 overflow-x-auto pb-2">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${currentView === item.id ? 'bg-green-600 text-white shadow-md' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
              <span className="mr-2">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  )
}

export default Header
