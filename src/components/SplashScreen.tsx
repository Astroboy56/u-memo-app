import React, { useState, useEffect } from 'react'
import './SplashScreen.css'

interface SplashScreenProps {
  logoSlide: boolean
}

const SplashScreen: React.FC<SplashScreenProps> = ({ logoSlide }) => {
  const [showLogo, setShowLogo] = useState(false)
  const [showText, setShowText] = useState(false)
  const [showTyping, setShowTyping] = useState(false)
  const [text, setText] = useState('')
  const [isTypingComplete, setIsTypingComplete] = useState(false)
  const [backgroundFade, setBackgroundFade] = useState(false)
  const [showLoading, setShowLoading] = useState(false)

  const fullText = "Reading your biometric information"

  useEffect(() => {
    // ロゴのフェードイン
    const logoTimer = setTimeout(() => {
      setShowLogo(true)
    }, 800)

    // テキストの表示開始
    const textTimer = setTimeout(() => {
      setShowText(true)
      setShowTyping(true)
    }, 2000)

    // 読み込みアニメーション表示（タイピング完了後）
    const loadingTimer = setTimeout(() => {
      setShowLoading(true)
    }, 4000)

    // 背景のフェードイン（読み込みアニメーション後）
    const backgroundTimer = setTimeout(() => {
      setBackgroundFade(true)
    }, 7000)

    return () => {
      clearTimeout(logoTimer)
      clearTimeout(textTimer)
      clearTimeout(loadingTimer)
      clearTimeout(backgroundTimer)
    }
  }, [])

  useEffect(() => {
    if (showTyping && text.length < fullText.length) {
      const timer = setTimeout(() => {
        setText(fullText.slice(0, text.length + 1))
      }, 80)
      return () => clearTimeout(timer)
    } else if (text.length === fullText.length) {
      setIsTypingComplete(true)
    }
  }, [showTyping, text, fullText])

  return (
    <div className={`splash-screen ${backgroundFade ? 'background-fade' : ''}`}>
      <div className="splash-content">
        {/* Uロゴ */}
        <div className={`logo-container ${showLogo ? 'fade-in' : ''} ${logoSlide ? 'slide-up' : ''}`}>
          <div className="logo-frame">
            <div className="logo-u">U</div>
          </div>
        </div>

        {/* タイピングテキスト */}
        {showText && (
          <div className={`text-container ${showTyping ? 'typing' : ''}`}>
            <div className={`typing-text ${isTypingComplete ? 'complete' : ''}`}>
              {text}
              {showLoading && (
                <span className="loading-dots-inline">
                  <span className="dot">.</span>
                  <span className="dot">.</span>
                  <span className="dot">.</span>
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default SplashScreen
