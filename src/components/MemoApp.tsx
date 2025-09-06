import React, { useState, useEffect } from 'react'
import './MemoApp.css'

interface Memo {
  id: string
  title: string
  content: string
  createdAt: Date
  updatedAt: Date
}


interface MemoAppProps {
  onLogout: () => void
}

const MemoApp: React.FC<MemoAppProps> = ({ onLogout }) => {
  const [memos, setMemos] = useState<Memo[]>([])
  const [selectedMemo, setSelectedMemo] = useState<Memo | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [viewMode, setViewMode] = useState<'list' | 'create' | 'detail'>('list')
  const [newMemoTitle, setNewMemoTitle] = useState('')
  const [newMemoContent, setNewMemoContent] = useState('')
  const [draggedMemo, setDraggedMemo] = useState<string | null>(null)
  const [memoPositions, setMemoPositions] = useState<{[key: string]: {x: number, y: number}}>({})
  const [bubbleTailPositions, setBubbleTailPositions] = useState<{[key: string]: number}>({})
  const [longPressTimer, setLongPressTimer] = useState<number | null>(null)
  const [isLongPressing, setIsLongPressing] = useState(false)
  const [bubbleAnimations, setBubbleAnimations] = useState<{[key: string]: {duration: number, delay: number}}>({})
  const [userProfile, setUserProfile] = useState<{username: string, avatar: string} | null>(null)

  // ローカルストレージからメモを読み込み
  useEffect(() => {
    const savedMemos = localStorage.getItem('u-memo-app-memos')
    if (savedMemos) {
      try {
        const parsedMemos = JSON.parse(savedMemos).map((memo: any) => ({
          ...memo,
          createdAt: new Date(memo.createdAt),
          updatedAt: new Date(memo.updatedAt)
        }))
        setMemos(parsedMemos)
      } catch (error) {
        console.error('メモの読み込みに失敗しました:', error)
        setMemos([])
      }
    }

    // 保存された位置情報を読み込み
    const savedPositions = localStorage.getItem('u-memo-positions')
    if (savedPositions) {
      try {
        setMemoPositions(JSON.parse(savedPositions))
      } catch (error) {
        console.error('メモ位置の読み込みに失敗しました:', error)
      }
    }

    // 保存されたふきだしの尻尾位置を読み込み
    const savedTailPositions = localStorage.getItem('u-bubble-tail-positions')
    if (savedTailPositions) {
      try {
        setBubbleTailPositions(JSON.parse(savedTailPositions))
      } catch (error) {
        console.error('ふきだし位置の読み込みに失敗しました:', error)
      }
    }

    // 保存されたアニメーション設定を読み込み
    const savedAnimations = localStorage.getItem('u-bubble-animations')
    if (savedAnimations) {
      try {
        setBubbleAnimations(JSON.parse(savedAnimations))
      } catch (error) {
        console.error('アニメーション設定の読み込みに失敗しました:', error)
      }
    }
  }, [])

  // メモが変更されたらローカルストレージに保存
  useEffect(() => {
    if (memos.length > 0) {
      try {
        localStorage.setItem('u-memo-app-memos', JSON.stringify(memos))
      } catch (error) {
        console.error('メモの保存に失敗しました:', error)
      }
    }
  }, [memos])

  // メモの位置情報を保存
  useEffect(() => {
    if (Object.keys(memoPositions).length > 0) {
      try {
        localStorage.setItem('u-memo-positions', JSON.stringify(memoPositions))
      } catch (error) {
        console.error('メモ位置の保存に失敗しました:', error)
      }
    }
  }, [memoPositions])

  // ふきだしの尻尾位置を保存
  useEffect(() => {
    if (Object.keys(bubbleTailPositions).length > 0) {
      try {
        localStorage.setItem('u-bubble-tail-positions', JSON.stringify(bubbleTailPositions))
      } catch (error) {
        console.error('ふきだし位置の保存に失敗しました:', error)
      }
    }
  }, [bubbleTailPositions])

  // アニメーション設定を保存
  useEffect(() => {
    if (Object.keys(bubbleAnimations).length > 0) {
      try {
        localStorage.setItem('u-bubble-animations', JSON.stringify(bubbleAnimations))
      } catch (error) {
        console.error('アニメーション設定の保存に失敗しました:', error)
      }
    }
  }, [bubbleAnimations])

  // ユーザープロフィールを読み込み
  useEffect(() => {
    const profileData = localStorage.getItem('u-app-profile')
    if (profileData) {
      const profile = JSON.parse(profileData)
      setUserProfile({
        username: profile.username,
        avatar: profile.avatar
      })
    }
  }, [])



  const createNewMemo = () => {
    if (newMemoTitle.trim() || newMemoContent.trim()) {
      const newMemo: Memo = {
        id: Date.now().toString(),
        title: newMemoTitle.trim() || '無題のメモ',
        content: newMemoContent.trim(),
        createdAt: new Date(),
        updatedAt: new Date()
      }
      
      // 新しいメモのアニメーション設定を生成
      const duration = 2 + Math.random() * 3 // 2-5秒
      const delay = Math.random() * 2 // 0-2秒の遅延
      
      const updatedMemos = [newMemo, ...memos]
      setMemos(updatedMemos)
      
      // 即座にローカルストレージに保存
      try {
        localStorage.setItem('u-memo-app-memos', JSON.stringify(updatedMemos))
        console.log('メモが正常に保存されました:', newMemo.title)
      } catch (error) {
        console.error('メモの保存に失敗しました:', error)
        // ストレージが満杯の場合の処理
        if (error instanceof DOMException && error.code === 22) {
          alert('ストレージが満杯です。古いメモを削除してください。')
        }
      }
      
      setBubbleAnimations(prev => ({
        ...prev,
        [newMemo.id]: { duration, delay }
      }))
      setNewMemoTitle('')
      setNewMemoContent('')
      setViewMode('list')
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (draggedMemo && isLongPressing) {
      const rect = e.currentTarget.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      
      setMemoPositions(prev => ({
        ...prev,
        [draggedMemo]: { x, y }
      }))
    }
  }

  const handleMouseDown = (e: React.MouseEvent, memoId: string) => {
    e.preventDefault()
    
    // 長押し検知のタイマーを開始
    const timer = setTimeout(() => {
      setIsLongPressing(true)
      setDraggedMemo(memoId)
    }, 500) // 500msで長押し判定
    
    setLongPressTimer(timer)
  }

  const handleMouseUp = () => {
    // タイマーをクリア
    if (longPressTimer) {
      clearTimeout(longPressTimer)
      setLongPressTimer(null)
    }
    
    setIsLongPressing(false)
    setDraggedMemo(null)
  }

  const handleMouseLeave = () => {
    // マウスが離れた時もタイマーをクリア
    if (longPressTimer) {
      clearTimeout(longPressTimer)
      setLongPressTimer(null)
    }
    
    setIsLongPressing(false)
    setDraggedMemo(null)
  }

  const randomizeMemoPositions = () => {
    const newPositions: {[key: string]: {x: number, y: number}} = {}
    const newTailPositions: {[key: string]: number} = {}
    const newAnimations: {[key: string]: {duration: number, delay: number}} = {}
    
    memos.forEach(memo => {
      // タイトルの長さに応じてサイズを計算
      const titleLength = memo.title.length
      const estimatedWidth = titleLength * 10 + 80
      const bubbleWidth = Math.min(500, Math.max(120, estimatedWidth))
      
      // 画面内に収まるようにランダム配置（ふきだしのサイズを考慮）
      const maxX = Math.max(200, window.innerWidth - bubbleWidth - 50)
      const maxY = Math.max(150, window.innerHeight - 200 - 50)
      const x = Math.random() * maxX + 25
      const y = Math.random() * maxY + 25
      
      // 尻尾の位置をランダムに設定（ふきだしの幅内）
      const tailX = Math.random() * (bubbleWidth - 40) + 20
      
      // ランダムなアニメーション設定
      const duration = 2 + Math.random() * 3 // 2-5秒
      const delay = Math.random() * 2 // 0-2秒の遅延
      
      newPositions[memo.id] = { x, y }
      newTailPositions[memo.id] = tailX
      newAnimations[memo.id] = { duration, delay }
    })
    
    setMemoPositions(newPositions)
    setBubbleTailPositions(newTailPositions)
    setBubbleAnimations(newAnimations)
  }


  const updateMemo = (id: string, updates: Partial<Memo>) => {
    setMemos(memos.map(memo => 
      memo.id === id 
        ? { ...memo, ...updates, updatedAt: new Date() }
        : memo
    ))
    if (selectedMemo?.id === id) {
      setSelectedMemo({ ...selectedMemo, ...updates, updatedAt: new Date() })
    }
  }

  const saveMemo = (id: string, updates: Partial<Memo>) => {
    const hasContent = updates.content && updates.content.trim().length > 0
    const hasTitle = updates.title && updates.title.trim().length > 0
    
    updateMemo(id, updates)
    
    // メモが保存されました
    if (hasContent || hasTitle) {
      console.log('メモが保存されました:', updates.title || '無題のメモ')
    }
  }



  const formatDate = (date: Date) => {
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="memo-app">

      {/* ヘッダー */}
      <header className="memo-header">
        <div className="header-content">
          <div className="header-left">
            <div className="app-logo">
              <div className="logo-frame">
                <div className="logo-u">U</div>
              </div>
            </div>
          </div>
          <div className="header-right">
            {userProfile && (
              <div className="user-profile">
                <div className="user-avatar">
                  <img 
                    src={`/avatars/${userProfile.avatar}.png`} 
                    alt="アバター" 
                    className="avatar-image"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.style.display = 'none'
                      target.nextElementSibling?.classList.remove('hidden')
                    }}
                  />
                  <div className="avatar-placeholder hidden">👤</div>
                </div>
                <span className="username">{userProfile.username}</span>
              </div>
            )}
            <button className="logout-button" onClick={onLogout}>
              ログアウト
            </button>
          </div>
        </div>
      </header>

      <div className="memo-content">
        {/* サイドバー */}
        <aside className="memo-sidebar">
          <div className="sidebar-header">
            <button className="view-memo-button" onClick={() => {
              setViewMode('list')
              randomizeMemoPositions()
            }}>
              メモを確認
            </button>
            <button className="create-memo-button" onClick={() => setViewMode('create')}>
              メモを作成
            </button>
          </div>
          
          <div className="memo-list">
            {memos.length === 0 ? (
              <div className="empty-state">
                <p>メモがありません</p>
              </div>
            ) : (
              <div className="memo-count">
                <p>{memos.length}件のメモ</p>
              </div>
            )}
          </div>
        </aside>

        {/* メインコンテンツ */}
        <main className="memo-main">
          {viewMode === 'list' ? (
            <div 
              className="memo-bubble-list"
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseLeave}
            >
              {memos.length === 0 ? (
                <div className="empty-state">
                  <p>メモがありません</p>
                </div>
              ) : (
                memos.map((memo, index) => {
                // タイトルの内容に応じてサイズを調整
                const titleLength = memo.title.length
                const minWidth = 120
                const maxWidth = 500
                // より正確なサイズ計算（文字数 × 文字幅 + パディング）
                const estimatedWidth = titleLength * 10 + 80
                const width = Math.min(maxWidth, Math.max(minWidth, estimatedWidth))
                
                // 保存された位置があるかチェック
                const savedPosition = memoPositions[memo.id]
                let x, y
                
                if (savedPosition) {
                  x = savedPosition.x
                  y = savedPosition.y
                } else {
                  // 画面内に収まるようにランダム配置（ふきだしのサイズを考慮）
                  const maxX = Math.max(200, window.innerWidth - width - 50)
                  const maxY = Math.max(150, window.innerHeight - 200 - 50)
                  x = Math.random() * maxX + 25
                  y = Math.random() * maxY + 25
                }
                
                // 尻尾の位置を取得（保存されていない場合はランダム生成）
                const savedTailPosition = bubbleTailPositions[memo.id]
                const tailX = savedTailPosition !== undefined ? savedTailPosition : Math.random() * (width - 40) + 20
                
                // アニメーション設定を取得（保存されていない場合はデフォルト値）
                const savedAnimation = bubbleAnimations[memo.id]
                const animationDuration = savedAnimation ? savedAnimation.duration : 3
                const animationDelay = savedAnimation ? savedAnimation.delay : 0
                
                return (
                  <div 
                    key={memo.id} 
                    className={`memo-bubble ${draggedMemo === memo.id && isLongPressing ? 'long-pressing' : ''}`}
                    style={{
                      left: `${x}px`,
                      top: `${y}px`,
                      position: 'absolute',
                      animationDelay: `${index * 0.1}s`,
                      '--float-duration': `${animationDuration}s`,
                      '--float-delay': `${animationDelay}s`
                    } as React.CSSProperties}
                    onMouseDown={(e) => handleMouseDown(e, memo.id)}
                    onClick={() => {
                      if (!isLongPressing && !draggedMemo) {
                        setSelectedMemo(memo)
                        setViewMode('detail')
                      }
                    }}
                  >
                    <div 
                      className="bubble-content"
                      style={{
                        width: `${width}px`,
                        '--tail-x': `${tailX}px`
                      } as React.CSSProperties}
                    >
                      <div className="bubble-memo-title">
                        {memo.title}
                      </div>
                    </div>
                  </div>
                )
                })
              )}
            </div>
          ) : viewMode === 'create' ? (
            <div className="memo-create-form">
              <div className="form-group">
                <label className="form-label">タイトル</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="メモのタイトルを入力"
                  value={newMemoTitle}
                  onChange={(e) => setNewMemoTitle(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">内容</label>
                <textarea
                  className="form-textarea"
                  placeholder="メモの内容を入力"
                  rows={10}
                  value={newMemoContent}
                  onChange={(e) => setNewMemoContent(e.target.value)}
                />
              </div>
              <button className="save-button" onClick={createNewMemo}>保存</button>
            </div>
          ) : viewMode === 'detail' && selectedMemo ? (
            <div className="memo-detail">
              <div className="detail-header">
                <button className="back-button" onClick={() => setViewMode('list')}>
                  ← 戻る
                </button>
              </div>
              <div className="detail-content">
                <h2 className="detail-title">{selectedMemo.title}</h2>
                <p className="detail-text">{selectedMemo.content}</p>
              </div>
            </div>
          ) : selectedMemo ? (
            <div className="memo-editor">
              <div className="editor-header">
                {isEditing ? (
                  <input
                    type="text"
                    className="title-input"
                    value={selectedMemo.title}
                    onChange={(e) => updateMemo(selectedMemo.id, { title: e.target.value })}
                    placeholder="メモのタイトル"
                  />
                ) : (
                  <h2 className="memo-title">{selectedMemo.title}</h2>
                )}
                <div className="editor-actions">
                  <button
                    className="edit-button"
                    onClick={() => {
                      if (isEditing) {
                        // 保存時
                        if (selectedMemo) {
                          saveMemo(selectedMemo.id, {
                            title: selectedMemo.title,
                            content: selectedMemo.content
                          })
                        }
                        setIsEditing(false)
                      } else {
                        // 編集開始時
                        setIsEditing(true)
                      }
                    }}
                  >
                    {isEditing ? '保存' : '編集'}
                  </button>
                </div>
              </div>
              
              <div className="editor-content">
                {isEditing ? (
                  <textarea
                    className="content-textarea"
                    value={selectedMemo.content}
                    onChange={(e) => updateMemo(selectedMemo.id, { content: e.target.value })}
                    placeholder="メモの内容を入力してください..."
                  />
                ) : (
                  <div className="content-display">
                    {selectedMemo.content || 'メモの内容がありません'}
                  </div>
                )}
              </div>
              
              <div className="memo-meta">
                <p>作成日: {formatDate(selectedMemo.createdAt)}</p>
                <p>更新日: {formatDate(selectedMemo.updatedAt)}</p>
              </div>
            </div>
          ) : (
            <div className="welcome-screen">
              <div className="welcome-content">
                <div className="welcome-logo">
                  <div className="logo-frame">
                    <div className="logo-u">U</div>
                  </div>
                </div>
                <h2>メモを選択してください</h2>
                <p>左側のメモリストからメモを選択するか、新しいメモを作成してください。</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default MemoApp
