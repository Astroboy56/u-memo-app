import { useState, useEffect } from 'react'
import SplashScreen from './components/SplashScreen'
import LoginScreen from './components/LoginScreen'
import AvatarSelection from './components/AvatarSelection'
import MemoApp from './components/MemoApp'
import './App.css'

type AppState = 'splash' | 'login' | 'avatar' | 'memo'

function App() {
  const [appState, setAppState] = useState<AppState>('splash')
  const [, setIsAuthenticated] = useState(false)
  const [logoSlide, setLogoSlide] = useState(false)

  useEffect(() => {
    // スプラッシュスクリーンから8秒後にログイン画面へ
    if (appState === 'splash') {
      // 7.5秒後にロゴをスライド開始
      const slideTimer = setTimeout(() => {
        setLogoSlide(true)
      }, 7500)
      
      // 8秒後にログイン画面に遷移
      const transitionTimer = setTimeout(() => {
        setAppState('login')
      }, 8000)
      
      return () => {
        clearTimeout(slideTimer)
        clearTimeout(transitionTimer)
      }
    }
  }, [appState])

  const handleLogin = () => {
    setIsAuthenticated(true)
    
    // プロフィール情報をチェック
    const profileData = localStorage.getItem('u-app-profile')
    if (profileData) {
      const profile = JSON.parse(profileData)
      if (profile.isFirstLogin === false) {
        // 既存ユーザーは直接メモアプリへ
        setAppState('memo')
      } else {
        // 初回ユーザーはアバター選択へ
        setAppState('avatar')
      }
    } else {
      // プロフィール情報がない場合は初回ユーザー
      setAppState('avatar')
    }
  }

  const handleAvatarComplete = (_username: string, _avatar: string) => {
    setAppState('memo')
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    setAppState('login')
  }

  return (
    <div className="app">
      {appState === 'splash' && <SplashScreen logoSlide={logoSlide} />}
      {appState === 'login' && <LoginScreen onLogin={handleLogin} />}
      {appState === 'avatar' && <AvatarSelection onComplete={handleAvatarComplete} />}
      {appState === 'memo' && <MemoApp onLogout={handleLogout} />}
    </div>
  )
}

export default App
