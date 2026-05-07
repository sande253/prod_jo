# Fragrance Studio

Production-grade fragrance formulation studio with AI-powered assistance using Groq.

## Features

- **7-Phase Development Pipeline**: Inspiration → Ingredients → Notes Pyramid → Formula Balance → Concentration → Bottle Design → Sourcing
- **AI Assistant**: Real-time chat with Groq LLM, context-aware suggestions, quick-action chips
- **Interactive Tools**: Drag-and-drop pyramid, formula sliders, donut chart visualization
- **Session Persistence**: Auto-save to localStorage, restore previous sessions
- **Professional UI**: Dark theme, smooth animations, responsive design

## Setup

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Configure Your Groq API Key

1. Visit [console.groq.com](https://console.groq.com)
2. Sign up for a free account
3. Generate an API key
4. Add it to your `.env` file:

```
GROQ_API_KEY=gsk_your_key_here
```

### 3. Run the Server

```bash
python app.py
```

### 4. Open in Browser

Navigate to `http://localhost:3000`

## Architecture

```
fragrance-studio/
├── index.html              # Main HTML file
├── css/                    # Modular stylesheets
│   ├── main.css           # Base styles & variables
│   ├── layout.css         # Layout components
│   ├── components.css     # UI components
│   ├── phases.css         # Phase-specific styles
│   └── animations.css     # Transitions & keyframes
├── js/                     # ES6 modules
│   ├── state.js           # Global state management
│   ├── api.js             # Groq API integration
│   ├── phases.js          # Phase navigation
│   ├── assistant.js       # AI chat sidebar
│   └── app.js             # Main initialization
└── app.py                  # Flask server
```

## Tech Stack

- **Frontend**: Vanilla JavaScript (ES6 modules), CSS3, HTML5
- **Backend**: Flask (Python)
- **AI**: Groq API (llama-3.3-70b-versatile)
- **Fonts**: Cormorant Garamond, DM Sans
- **Icons**: Tabler Icons

## No Build Step Required

This app uses native ES6 modules - just open `index.html` in a modern browser or run the Flask server. No webpack, no npm, no compilation.

## Browser Support

- Chrome/Edge 89+
- Firefox 89+
- Safari 15+

## License

MIT
