# Jarvis - AI Voice Assistant

A modern, web-based AI voice assistant built with React and Vite. Interact with Jarvis using your voice through the browser's Web Speech API.

## Features

- 🎙️ **Voice Input**: Push-to-talk microphone button for voice commands
- 🔊 **Voice Output**: Text-to-speech responses using browser Speech Synthesis
- 💬 **Chat Interface**: Beautiful dark-themed UI with conversation history
- 🤖 **AI Responses**: Intelligent responses to your queries (placeholder implementation)
- 📱 **Responsive Design**: Works on desktop and mobile devices

## Prerequisites

- Node.js (version 16 or higher)
- npm (comes with Node.js)
- A modern web browser with microphone access (Chrome, Edge, Safari, Firefox)

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

## Running the Application

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Open your browser:**
   - The terminal will display a local URL (usually `http://localhost:5173`)
   - Open this URL in your browser
   - **Important**: Allow microphone access when prompted by your browser

## Usage

1. **Start a conversation:**
   - Press and hold the microphone button
   - Speak your question or command
   - Release the button when finished

2. **Listen to responses:**
   - Jarvis will display and speak its response automatically
   - The conversation history is saved in the chat interface

3. **Clear conversation:**
   - Click the "Clear" button to reset the chat

## Browser Compatibility

- **Chrome/Edge**: Full support for Web Speech API
- **Safari**: Full support (may require HTTPS in production)
- **Firefox**: Limited support (may not work in all versions)

## Customization

### Adding Real AI Integration

To connect a real AI service (OpenAI, Anthropic, etc.), modify the `generateAIResponse` function in `src/App.jsx`:

```javascript
const generateAIResponse = async (userMessage) => {
  // Replace with your API call
  const response = await fetch('YOUR_API_ENDPOINT', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer YOUR_API_KEY'
    },
    body: JSON.stringify({ message: userMessage })
  });
  
  const data = await response.json();
  return data.response;
}
```

## Project Structure

```
jarvis-web/
├── index.html          # HTML entry point
├── package.json        # Dependencies and scripts
├── vite.config.js      # Vite configuration
├── src/
│   ├── main.jsx        # React entry point
│   ├── App.jsx         # Main application component
│   ├── App.css         # Component styles
│   └── index.css       # Global styles
└── README.md           # This file
```

## Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## Troubleshooting

- **Microphone not working**: Check browser permissions and ensure you've allowed microphone access
- **No speech recognition**: Make sure you're using a supported browser (Chrome/Edge recommended)
- **Voice not speaking**: Check browser console for errors and ensure Speech Synthesis is supported

## License

MIT
