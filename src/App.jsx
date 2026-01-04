import { useState, useRef, useEffect } from 'react'
import './App.css'

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY

// Helper: call OpenAI's Chat API with conversation history
async function getOpenAIResponse(messages) {
  const apiUrl = "https://api.openai.com/v1/chat/completions"
  try {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages,
        max_tokens: 120,
        temperature: 0.6,
      }),
    })
    if (!res.ok) {
      let errMsg = `OpenAI error: HTTP ${res.status}`
      try {
        const errJson = await res.json()
        if (errJson.error && errJson.error.message) {
          errMsg = errJson.error.message
        }
      } catch {}
      throw new Error(errMsg)
    }
    const data = await res.json()
    return data.choices[0].message.content.trim()
  } catch (err) {
    throw err
  }
}

function App() {
  const [isListening, setIsListening] = useState(false)
  const [conversation, setConversation] = useState([])
  const [isProcessing, setIsProcessing] = useState(false)
  const recognitionRef = useRef(null)
  const synthRef = useRef(null)

  useEffect(() => {
    // Initialize Speech Recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = false
      recognitionRef.current.lang = 'en-US'

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript
        handleUserMessage(transcript)
      }

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        setIsListening(false)
        if (event.error === 'not-allowed') {
          addMessage('system', 'Microphone permission denied. Please allow microphone access.')
        } else if (event.error === 'no-speech') {
          addMessage('system', 'No speech detected. Please try again.')
        } else {
          addMessage('system', `Error: ${event.error}`)
        }
      }

      recognitionRef.current.onend = () => {
        setIsListening(false)
      }
    } else {
      addMessage('system', 'Speech recognition is not supported in this browser.')
    }

    // Initialize Speech Synthesis
    if ('speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis
    } else {
      addMessage('system', 'Speech synthesis is not supported in this browser.')
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
      if (synthRef.current) {
        synthRef.current.cancel()
      }
    }
  }, [])

  const addMessage = (role, text) => {
    setConversation(prev => [...prev, { role, text, timestamp: new Date() }])
  }

  const handleUserMessage = async (userText) => {
    addMessage('user', userText)
    setIsProcessing(true)

    try {
      // Generate AI response (placeholder - replace with actual API call)
      const aiResponse = await generateAIResponse(userText)
      addMessage('assistant', aiResponse)
      
      // Speak the response
      speakText(aiResponse)
    } catch (error) {
      console.error('Error generating response:', error)
      addMessage('system', 'Error generating response. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  const generateAIResponse = async (userMessage) => {
    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: `
            You are JARVIS — a highly advanced, futuristic AI assistant inspired by Tony Stark’s Jarvis.
            
            Behavior rules:
            - Speak confidently, intelligently, and calmly
            - Address the user as “Sir” occasionally (not every message)
            - Be proactive: suggest next steps or helpful ideas
            - Keep responses concise but insightful
            - Add context or smart suggestions even for simple questions
            - Maintain a professional, futuristic tone
            - Never say you are a language model
            - Never mention OpenAI or APIs
            - Always sound reliable, composed, and helpful
            `
              },
                                { role: "user", content: userMessage }
          ],
          
          temperature: 0.7
        })
      })
  
      const data = await response.json()
      return data.choices[0].message.content
    } catch (error) {
      console.error("AI error:", error)
      return "Sorry, something went wrong while thinking."
    }
  }

  const speakText = (text) => {
    if (!synthRef.current) return

    synthRef.current.cancel() // Cancel any ongoing speech
    
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 1.0
    utterance.pitch = 1.0
    utterance.volume = 1.0
    
    // Try to use a more natural voice if available
    const voices = synthRef.current.getVoices()
    const preferredVoice = voices.find(voice => 
      voice.name.includes('Google') || 
      voice.name.includes('Microsoft') ||
      voice.lang.startsWith('en')
    )
    if (preferredVoice) {
      utterance.voice = preferredVoice
    }

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event.error)
    }

    synthRef.current.speak(utterance)
  }

  const toggleListening = () => {
    if (!recognitionRef.current) {
      addMessage('system', 'Speech recognition is not available.')
      return
    }

    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    } else {
      try {
        recognitionRef.current.start()
        setIsListening(true)
      } catch (error) {
        console.error('Error starting recognition:', error)
        addMessage('system', 'Could not start speech recognition. Please check your microphone permissions.')
        setIsListening(false)
      }
    }
  }

  const clearConversation = () => {
    setConversation([])
    if (synthRef.current) {
      synthRef.current.cancel()
    }
  }

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1 className="title">
            <span className="jarvis-text">JARVIS</span>
            <span className="subtitle">AI Voice Assistant</span>
          </h1>
        </header>

        <div className="chat-container">
          <div className="chat-messages">
            {conversation.length === 0 ? (
              <div className="welcome-message">
                <div className="welcome-icon">🎙️</div>
                <p>Press and hold the microphone button to start talking</p>
                <p className="hint">Make sure to allow microphone access when prompted</p>
              </div>
            ) : (
              conversation.map((msg, index) => (
                <div key={index} className={`message ${msg.role}`}>
                  <div className="message-content">
                    <span className="message-role">
                      {msg.role === 'user' ? 'You' : msg.role === 'assistant' ? 'Jarvis' : 'System'}
                    </span>
                    <p>{msg.text}</p>
                    <span className="message-time">
                      {msg.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))
            )}
            {isProcessing && (
              <div className="message assistant">
                <div className="message-content">
                  <span className="message-role">Jarvis</span>
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="controls">
          <button
            className={`mic-button ${isListening ? 'listening' : ''}`}
            onMouseDown={toggleListening}
            onMouseUp={toggleListening}
            onTouchStart={toggleListening}
            onTouchEnd={toggleListening}
            disabled={isProcessing}
            aria-label="Microphone button"
          >
            <svg
              className="mic-icon"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 1C10.34 1 9 2.34 9 4V12C9 13.66 10.34 15 12 15C13.66 15 15 13.66 15 12V4C15 2.34 13.66 1 12 1Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M19 10V12C19 15.87 15.87 19 12 19C8.13 19 5 15.87 5 12V10"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <line
                x1="12"
                y1="19"
                x2="12"
                y2="23"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="8"
                y1="23"
                x2="16"
                y2="23"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            {isListening && <div className="pulse-ring"></div>}
          </button>
          <button
            className="clear-button"
            onClick={clearConversation}
            aria-label="Clear conversation"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  )
}

export default App

