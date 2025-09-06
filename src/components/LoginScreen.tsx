import React, { useState, useEffect } from 'react'
import './LoginScreen.css'

interface LoginScreenProps {
  onLogin: () => void
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // 保存された認証情報を読み込み
  useEffect(() => {
    const savedUsername = localStorage.getItem('u-app-username')
    const savedPassword = localStorage.getItem('u-app-password')
    const savedRememberMe = localStorage.getItem('u-app-remember-me')
    
    if (savedUsername && savedPassword && savedRememberMe === 'true') {
      setUsername(savedUsername)
      setPassword(savedPassword)
      setRememberMe(true)
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // 簡単な認証シミュレーション（実際のアプリでは適切な認証を実装）
    setTimeout(() => {
      if (username && password) {
        // 認証情報を保存
        if (rememberMe) {
          localStorage.setItem('u-app-username', username)
          localStorage.setItem('u-app-password', password)
          localStorage.setItem('u-app-remember-me', 'true')
        } else {
          // 記憶しない場合は保存された情報を削除
          localStorage.removeItem('u-app-username')
          localStorage.removeItem('u-app-password')
          localStorage.removeItem('u-app-remember-me')
        }
        
        onLogin()
      }
      setIsLoading(false)
    }, 1000)
  }

  return (
    <div className="login-screen">
      <div className="login-container">
        <div className="login-header">
          <div className="login-logo">
            <div className="logo-frame">
              <div className="logo-u">U</div>
            </div>
          </div>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username" className="form-label">
              NAME
            </label>
            <input
              type="text"
              id="username"
              className="form-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              PASSWORD
            </label>
            <input
              type="password"
              id="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <div className="remember-me-container">
            <label className="remember-me-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="remember-me-checkbox"
              />
              <span className="remember-me-text">ログイン情報を記憶する</span>
            </label>
          </div>

          <button
            type="submit"
            className={`login-button ${isLoading ? 'loading' : ''}`}
            disabled={isLoading}
          >
            {isLoading ? 'Logging in...' : 'LOGIN'}
          </button>
        </form>

        <div className="login-footer">
          <p className="demo-note">
            Demo: You can login with any name and password
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginScreen
