import { useState } from 'react'
import t from '../i18n'

function Auth({ onLogin, language = 'en' }) {
  const [mode, setMode] = useState('login') // login | signup
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const user = {
      name: name || 'Guest User',
      email: email || 'guest@example.com',
    }
    const token = 'demo-token'
    onLogin({ user, token })
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8">
        <h1 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white text-center">
          {t('auth.welcome', language)}
        </h1>
        <p className="text-center text-gray-600 dark:text-gray-300 mb-6">
          {t('auth.subtitle', language)}
        </p>

        <div className="flex justify-center gap-2 mb-6">
          <button
            onClick={() => setMode('login')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${mode === 'login' ? 'bg-green-600 text-white' : 'bg-gray-100 dark:bg-gray-700 dark:text-white'}`}
          >
            {t('auth.login', language)}
          </button>
          <button
            onClick={() => setMode('signup')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${mode === 'signup' ? 'bg-green-600 text-white' : 'bg-gray-100 dark:bg-gray-700 dark:text-white'}`}
          >
            {t('auth.signup', language)}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-sm text-gray-700 dark:text-gray-200 mb-1">{t('auth.name', language)}</label>
              <input
                type="text"
                className="w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 dark:text-white"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
              />
            </div>
          )}
          <div>
            <label className="block text-sm text-gray-700 dark:text-gray-200 mb-1">{t('auth.email', language)}</label>
            <input
              type="email"
              className="w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 dark:text-white"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 dark:text-gray-200 mb-1">{t('auth.password', language)}</label>
            <input
              type="password"
              className="w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-700 dark:text-white"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
          >
            {t(mode === 'login' ? 'auth.login' : 'auth.signup', language)}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Auth


