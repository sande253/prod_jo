// Groq API Integration (via Flask backend)
import { state } from './state.js';

// Stream response from Groq via Flask
export async function streamGroq(messages, onChunk, systemPrompt) {
    const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            messages,
            systemPrompt
        })
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "API error");
    }
    
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    
    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const lines = decoder.decode(value).split("\n").filter(l => l.trim().startsWith("data:"));
        
        for (const line of lines) {
            const data = line.slice(5).trim();
            if (data === "[DONE]") return;
            
            try {
                const chunk = JSON.parse(data);
                const content = chunk.choices[0]?.delta?.content || "";
                if (content) onChunk(content);
            } catch (e) {
                // Skip invalid JSON
            }
        }
    }
}

// Single non-streaming call to Groq via Flask
export async function singleGroq(messages, systemPrompt) {
    const response = await fetch('/api/chat/single', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            messages,
            systemPrompt
        })
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "API error");
    }
    
    const data = await response.json();
    return data.message;
}

// Check if API key is configured
export async function checkApiStatus() {
    try {
        const response = await fetch('/api/status');
        const data = await response.json();
        return data.hasApiKey;
    } catch (e) {
        return false;
    }
}
