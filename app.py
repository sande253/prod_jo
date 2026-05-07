from flask import Flask, request, jsonify, send_from_directory, Response
from flask_cors import CORS
import os
from dotenv import load_dotenv
import requests
import json

load_dotenv()

app = Flask(__name__, static_folder='.')
CORS(app)

GROQ_BASE = "https://api.groq.com/openai/v1/chat/completions"
MODEL = "llama-3.3-70b-versatile"

# Serve static files
@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('.', path)

# Groq streaming endpoint
@app.route('/api/chat/stream', methods=['POST'])
def chat_stream():
    data = request.json
    messages = data.get('messages', [])
    system_prompt = data.get('systemPrompt', '')
    
    try:
        response = requests.post(
            GROQ_BASE,
            headers={
                'Content-Type': 'application/json',
                'Authorization': f"Bearer {os.getenv('GROQ_API_KEY')}"
            },
            json={
                'model': MODEL,
                'messages': [
                    {'role': 'system', 'content': system_prompt},
                    *messages
                ],
                'stream': True,
                'max_tokens': 1024,
                'temperature': 0.85
            },
            stream=True
        )
        
        def generate():
            for line in response.iter_lines():
                if line:
                    yield line.decode('utf-8') + '\n'
        
        return Response(generate(), mimetype='text/event-stream')
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Groq non-streaming endpoint
@app.route('/api/chat/single', methods=['POST'])
def chat_single():
    data = request.json
    messages = data.get('messages', [])
    system_prompt = data.get('systemPrompt', '')
    
    try:
        response = requests.post(
            GROQ_BASE,
            headers={
                'Content-Type': 'application/json',
                'Authorization': f"Bearer {os.getenv('GROQ_API_KEY')}"
            },
            json={
                'model': MODEL,
                'messages': [
                    {'role': 'system', 'content': system_prompt},
                    *messages
                ],
                'stream': False,
                'max_tokens': 1024,
                'temperature': 0.85
            }
        )
        
        result = response.json()
        message = result['choices'][0]['message']['content']
        
        return jsonify({'message': message})
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Check API key status
@app.route('/api/status', methods=['GET'])
def api_status():
    has_key = bool(os.getenv('GROQ_API_KEY'))
    return jsonify({'hasApiKey': has_key})

if __name__ == '__main__':
    app.run(debug=True, port=3000)
