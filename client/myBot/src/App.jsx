import './App.css'
import { useState, useRef, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'

function App() {
  const [messages, setMessages] = useState([
    { id: 1, text: 'Hello! I\'m your AI assistant. How can I help you today?', sender: 'bot' }
  ])
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleGenerateResponse = async () => {
    if (!prompt.trim()) return

    // Add user message
    const userMessage = {
      id: messages.length + 1,
      text: prompt,
      sender: 'user'
    }

    setMessages(prev => [...prev, userMessage])
    setPrompt('')
    setLoading(true)

    try {
      const apiBaseUrl = import.meta.env.VITE_API_BASE_URL
      console.log('apiBaseUrl',apiBaseUrl);
      
      const response = await fetch(`${apiBaseUrl}/generate-response`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      })
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`)
      }
      
      const data = await response.json()
      
      const botMessage = {
        id: messages.length + 2,
        text: data.finalResponse,
        sender: 'bot'
      }
      setMessages(prev => [...prev, botMessage])
    } catch (error) {
      console.error('Error:', error)
      const errorMessage = {
        id: messages.length + 2,
        text: 'Sorry, there was an error generating the response. Please try again.',
        sender: 'bot'
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleGenerateResponse()
    }
  }

  return (
    <div className="chatbot-container">
      {/* Header */}
      <header className="chatbot-header">
        <div className="header-content">
          <h1 className="header-title">My Bot</h1>
          <p className="header-subtitle">Search Smarter, Not Harder</p>
        </div>
      </header>

      {/* Messages Area */}
      <div className="messages-wrapper">
        <div className="messages-container">
          {messages.map(message => (
            <div
              key={message.id}
              className={`message-group ${message.sender === 'user' ? 'message-user' : 'message-bot'}`}
            >
              <div className={`message-avatar ${message.sender}`}>
                {message.sender === 'user' ? '👤' : '🤖'}
              </div>
              <div className={`message-bubble ${message.sender}`}>
                <ReactMarkdown>{message.text}</ReactMarkdown>
              </div>
            </div>
          ))}
          {loading && (
            <div className="message-group message-bot">
              <div className="message-avatar bot">🤖</div>
              <div className="message-bubble bot typing">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <footer className="chatbot-footer">
        <div className="input-wrapper">
          <textarea
            ref={inputRef}
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message here..."
            className="input-field"
            disabled={loading}
          />
          <button
            onClick={handleGenerateResponse}
            disabled={loading || !prompt.trim()}
            className="generate-button"
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                <span>Generating...</span>
              </>
            ) : (
              <>
                <span>Generate</span>
                <span className="button-icon">→</span>
              </>
            )}
          </button>
        </div>
      </footer>
    </div>
  )
}

export default App
