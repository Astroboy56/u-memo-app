import React, { useState } from 'react'
import './AvatarSelection.css'

interface AvatarSelectionProps {
  onComplete: (username: string, avatar: string) => void
}

const AvatarSelection: React.FC<AvatarSelectionProps> = ({ onComplete }) => {
  const [selectedAvatar, setSelectedAvatar] = useState<string>('')
  const [username, setUsername] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // アバターのリスト（実際の画像パスに変更してください）
  const avatars = [
    { id: 'avater1', name: 'アバター1', image: '/avatars/avater1.png' }
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedAvatar || !username.trim()) {
      return
    }

    setIsSubmitting(true)

    // プロフィール情報を保存
    const profileData = {
      username: username.trim(),
      avatar: selectedAvatar,
      isFirstLogin: false,
      createdAt: new Date().toISOString()
    }

    localStorage.setItem('u-app-profile', JSON.stringify(profileData))

    // 少し遅延を入れてスムーズな遷移
    setTimeout(() => {
      onComplete(username.trim(), selectedAvatar)
      setIsSubmitting(false)
    }, 500)
  }

  return (
    <div className="avatar-selection">
      <div className="avatar-container">
        <div className="avatar-header">
          <div className="app-logo">
            <div className="logo-frame">
              <div className="logo-u">U</div>
            </div>
          </div>
          <h1 className="avatar-title">プロフィール設定</h1>
          <p className="avatar-subtitle">アバターと名前を設定してください</p>
        </div>

        <form onSubmit={handleSubmit} className="avatar-form">
          <div className="avatar-selection-section">
            <h3 className="section-title">アバターを選択</h3>
            <div className="avatar-grid">
              {avatars.map((avatar) => (
                <div
                  key={avatar.id}
                  className={`avatar-item ${selectedAvatar === avatar.id ? 'selected' : ''}`}
                  onClick={() => setSelectedAvatar(avatar.id)}
                >
                  <div className="avatar-image-container">
                    <img
                      src={avatar.image}
                      alt={avatar.name}
                      className="avatar-image"
                      onError={(e) => {
                        // 画像が読み込めない場合のフォールバック
                        const target = e.target as HTMLImageElement
                        target.style.display = 'none'
                        target.nextElementSibling?.classList.remove('hidden')
                      }}
                    />
                    <div className="avatar-placeholder hidden">
                      <div className="placeholder-icon">👤</div>
                    </div>
                  </div>
                  <span className="avatar-name">{avatar.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="username-section">
            <h3 className="section-title">名前を入力</h3>
            <input
              type="text"
              className="username-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="あなたの名前を入力してください"
              maxLength={20}
              required
            />
          </div>

          <button
            type="submit"
            className={`save-button ${isSubmitting ? 'loading' : ''}`}
            disabled={!selectedAvatar || !username.trim() || isSubmitting}
          >
            {isSubmitting ? '保存中...' : 'プロフィールを保存'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default AvatarSelection
