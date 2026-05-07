// AI Assistant Sidebar
import { state, setState, buildSystemPrompt } from './state.js';
import { streamGroq, checkApiStatus } from './api.js';

const quickChipsByPhase = {
    1: [
        "Suggest accords for my mood",
        "What's trending in niche perfumery?",
        "Surprise me 🎲"
    ],
    2: [
        "What pairs with my current picks?",
        "Suggest a natural musk",
        "Check for allergens"
    ],
    3: [
        "Is my pyramid balanced?",
        "Suggest a missing note",
        "Critique my structure"
    ],
    4: [
        "Optimize for longevity",
        "Check IFRA limits",
        "Reduce cost without losing soul"
    ],
    5: [
        "Best concentration for summer?",
        "Calculate my batch cost",
        "EDP vs EDT explained"
    ],
    6: [
        "Write my brand story",
        "Name this fragrance",
        "Suggest label copy"
    ],
    7: [
        "Draft supplier email",
        "Find sustainable alternatives",
        "Estimate launch cost"
    ]
};

export function initAssistant() {
    checkApiStatus().then(hasKey => {
        const statusIcon = document.getElementById('keyStatus');
        const statusText = document.getElementById('keyStatusText');
        if (hasKey) {
            statusIcon.classList.add('valid');
            statusText.textContent = 'API Connected';
        } else {
            statusIcon.classList.remove('valid');
            statusText.textContent = 'API Key Missing';
        }
    });
    
    document.getElementById('sendMessage').addEventListener('click', sendMessage);
    document.getElementById('chatInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    // Show send button when typing
    document.getElementById('chatInput').addEventListener('input', (e) => {
        const btn = document.getElementById('sendMessage');
        if (e.target.value.trim()) {
            btn.classList.add('visible');
        } else {
            btn.classList.remove('visible');
        }
    });
    
    document.getElementById('toggleSidebar').addEventListener('click', toggleSidebar);
    
    updateQuickChips();
    renderChatHistory();
}

export function updateQuickChips() {
    const container = document.getElementById('quickChips');
    const chips = quickChipsByPhase[state.currentPhase] || [];
    
    container.innerHTML = chips.map(text => 
        `<div class="chip" onclick="window.sendQuickChip('${text}')">${text}</div>`
    ).join('');
}

window.sendQuickChip = function(text) {
    document.getElementById('chatInput').value = text;
    sendMessage();
};

async function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    input.value = '';
    document.getElementById('sendMessage').classList.remove('visible');
    
    // Add user message
    state.assistantHistory.push({ role: 'user', content: message, timestamp: Date.now() });
    renderChatHistory();
    
    // Show typing indicator
    showTypingIndicator();
    
    try {
        let aiResponse = '';
        const systemPrompt = buildSystemPrompt() + `\n\nWhen you have a concrete suggestion that changes a value in the formula, always end your response with a JSON block in this exact format:
<suggestion>
{
  "type": "formula" | "ingredients" | "pyramid" | "concentration" | "label" | "accords",
  "changes": [
    { "action": "modify" | "add" | "remove", "target": "Vetiver", "from": 8, "to": 14, "unit": "%" }
  ],
  "reason": "one line explaining why"
}
</suggestion>

Only include the suggestion block when you are making a specific, actionable change. For general advice, omit it entirely.`;
        
        await streamGroq(
            state.assistantHistory.filter(m => m.role !== 'system').map(m => ({ role: m.role, content: m.content })),
            (chunk) => {
                aiResponse += chunk;
                updateStreamingMessage(aiResponse);
            },
            systemPrompt
        );
        
        // Parse and extract suggestions
        const { cleanMessage, suggestion } = extractSuggestion(aiResponse);
        
        // Save complete response
        state.assistantHistory.push({ 
            role: 'assistant', 
            content: cleanMessage,
            suggestion: suggestion,
            timestamp: Date.now()
        });
        renderChatHistory();
        
    } catch (error) {
        console.error('AI Error:', error);
        showError(error.message);
    }
}

function extractSuggestion(text) {
    const suggestionMatch = text.match(/<suggestion>([\s\S]*?)<\/suggestion>/);
    
    if (!suggestionMatch) {
        return { cleanMessage: text, suggestion: null };
    }
    
    try {
        const suggestionJSON = suggestionMatch[1].trim();
        const suggestion = JSON.parse(suggestionJSON);
        const cleanMessage = text.replace(/<suggestion>[\s\S]*?<\/suggestion>/, '').trim();
        
        return { cleanMessage, suggestion };
    } catch (e) {
        console.error('Failed to parse suggestion:', e);
        return { cleanMessage: text, suggestion: null };
    }
}

function renderChatHistory() {
    const container = document.getElementById('chatContainer');
    container.innerHTML = state.assistantHistory
        .filter(m => m.role !== 'system')
        .map(msg => createMessageElement(msg))
        .join('');
    
    container.scrollTop = container.scrollHeight;
    
    // Add event delegation for diff card buttons
    setupDiffCardListeners();
}

function setupDiffCardListeners() {
    const container = document.getElementById('chatContainer');
    
    // Remove old listener if exists
    if (container.__diffListener) {
        container.removeEventListener('click', container.__diffListener);
    }
    
    // Add new listener
    container.__diffListener = function(e) {
        const target = e.target;
        
        // Accept single change
        if (target.classList.contains('diff-accept-single')) {
            const diffId = target.dataset.diffId;
            const changeIdx = parseInt(target.dataset.changeIdx);
            window.acceptSingleChange(diffId, changeIdx);
        }
        
        // Accept all changes
        if (target.classList.contains('diff-accept-all')) {
            const diffId = target.dataset.diffId;
            window.acceptAllChanges(diffId);
        }
        
        // Reject/dismiss
        if (target.classList.contains('diff-reject')) {
            const diffId = target.dataset.diffId;
            window.rejectDiff(diffId);
        }
    };
    
    container.addEventListener('click', container.__diffListener);
}

function createMessageElement(msg) {
    const isUser = msg.role === 'user';
    const time = msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
    
    if (isUser) {
        return `
            <div class="message-user">
                <div class="message-text">${msg.content}</div>
            </div>
        `;
    }
    
    // Format AI message with headings
    const formattedContent = formatAIMessage(msg.content);
    
    let html = `
        <div class="message-ai">
            <div class="message-header">
                <div class="ai-orb">✦</div>
                <span class="ai-label">AI Assistant</span>
            </div>
            <div class="message-text">${formattedContent}</div>
    `;
    
    // Add diff card if suggestion exists
    if (msg.suggestion) {
        html += renderDiffCard(msg.suggestion);
    }
    
    html += `</div>`;
    
    return html;
}

function formatAIMessage(content) {
    // Split content into paragraphs
    const paragraphs = content.split('\n\n').filter(p => p.trim());
    
    if (paragraphs.length === 1) {
        return content;
    }
    
    // Format with headings and structure
    let formatted = '';
    
    paragraphs.forEach((para, idx) => {
        const trimmed = para.trim();
        
        // Check if it's a list
        if (trimmed.match(/^[-•*]\s/m)) {
            const items = trimmed.split('\n').filter(l => l.trim());
            formatted += '<ul class="ai-list">';
            items.forEach(item => {
                const cleaned = item.replace(/^[-•*]\s/, '');
                formatted += `<li>${cleaned}</li>`;
            });
            formatted += '</ul>';
        }
        // Check if it's a numbered list
        else if (trimmed.match(/^\d+\.\s/m)) {
            const items = trimmed.split('\n').filter(l => l.trim());
            formatted += '<ol class="ai-list">';
            items.forEach(item => {
                const cleaned = item.replace(/^\d+\.\s/, '');
                formatted += `<li>${cleaned}</li>`;
            });
            formatted += '</ol>';
        }
        // First paragraph is intro
        else if (idx === 0) {
            formatted += `<p class="ai-intro">${trimmed}</p>`;
        }
        // Check if it looks like a heading (short, ends with colon, or all caps)
        else if (trimmed.length < 50 && (trimmed.endsWith(':') || trimmed === trimmed.toUpperCase())) {
            formatted += `<h4 class="ai-heading">${trimmed.replace(/:$/, '')}</h4>`;
        }
        // Regular paragraph
        else {
            formatted += `<p class="ai-para">${trimmed}</p>`;
        }
    });
    
    return formatted || content;
}

function renderDiffCard(suggestion) {
    const diffId = 'diff-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    
    // Store suggestion data for later retrieval
    if (!window.__DIFF_SUGGESTIONS__) {
        window.__DIFF_SUGGESTIONS__ = {};
    }
    window.__DIFF_SUGGESTIONS__[diffId] = suggestion;
    
    return `
        <div class="diff-card" data-status="pending" id="${diffId}">
            <div class="diff-header">
                <span class="diff-icon">✦</span>
                <span class="diff-title">Suggested changes</span>
                <span class="diff-reason">${suggestion.reason}</span>
            </div>
            <div class="diff-lines">
                ${suggestion.changes.map((change, idx) => `
                    <div class="diff-line diff-${change.action}">
                        <span class="diff-action">${change.action === 'modify' ? '~' : change.action === 'add' ? '+' : '−'}</span>
                        <span class="diff-target">${change.target}</span>
                        <span class="diff-from">${change.from !== null && change.from !== undefined ? change.from + (change.unit || '') : '—'}</span>
                        <span class="diff-arrow">→</span>
                        <span class="diff-to">${change.to}${change.unit || ''}</span>
                        <button class="diff-accept-single" data-diff-id="${diffId}" data-change-idx="${idx}">✓</button>
                    </div>
                `).join('')}
            </div>
            <div class="diff-actions">
                <button class="diff-accept-all" data-diff-id="${diffId}">✓ Accept all</button>
                <button class="diff-reject" data-diff-id="${diffId}">✗ Dismiss</button>
            </div>
        </div>
    `;
}

// Global functions for diff actions using event delegation
window.acceptSingleChange = function(diffId, changeIdx) {
    const suggestion = window.__DIFF_SUGGESTIONS__[diffId];
    if (!suggestion) return;
    
    const change = suggestion.changes[changeIdx];
    applyDiffChange(change, suggestion.type);
    
    // Mark line as accepted
    const card = document.getElementById(diffId);
    const line = card.querySelectorAll('.diff-line')[changeIdx];
    line.style.opacity = '0.5';
    const btn = line.querySelector('.diff-accept-single');
    btn.textContent = '✓';
    btn.disabled = true;
};

window.acceptAllChanges = function(diffId) {
    const suggestion = window.__DIFF_SUGGESTIONS__[diffId];
    if (!suggestion) return;
    
    suggestion.changes.forEach(change => {
        applyDiffChange(change, suggestion.type);
    });
    
    const card = document.getElementById(diffId);
    card.setAttribute('data-status', 'accepted');
    
    setTimeout(() => {
        card.style.display = 'none';
    }, 1000);
};

window.rejectDiff = function(diffId) {
    const card = document.getElementById(diffId);
    card.setAttribute('data-status', 'rejected');
    
    setTimeout(() => {
        card.remove();
        // Clean up stored data
        if (window.__DIFF_SUGGESTIONS__) {
            delete window.__DIFF_SUGGESTIONS__[diffId];
        }
    }, 300);
};

function applyDiffChange(change, type) {
    const { action, target, to } = change;
    
    if (type === "formula") {
        if (action === "modify" || action === "add") {
            state.formulaPercentages[target] = to;
            if (!state.selectedIngredients.includes(target)) {
                state.selectedIngredients.push(target);
                // Also set default note if not exists
                if (!state.ingredientNotes[target]) {
                    const ingredient = window.__INGREDIENTS_DB__?.find(i => i.name === target);
                    if (ingredient) {
                        state.ingredientNotes[target] = ingredient.note;
                    }
                }
            }
        }
        if (action === "remove") {
            delete state.formulaPercentages[target];
            state.selectedIngredients = state.selectedIngredients.filter(i => i !== target);
        }
        
        // Update UI if on formula phase
        if (state.currentPhase === 4 && window.updateFormulaList) {
            window.updateFormulaList();
        }
        flashFormulaRow(target, "accepted");
    }
    
    if (type === "pyramid") {
        state.ingredientNotes[target] = to;
        if (state.currentPhase === 3 && window.currentPhaseRender) {
            window.currentPhaseRender();
        }
    }
    
    if (type === "concentration") {
        setState({ concentration: to });
        if (state.currentPhase === 5) {
            document.querySelectorAll('.concentration-card').forEach(card => {
                card.classList.toggle('selected', card.dataset.concentration === to);
            });
        }
    }
    
    if (type === "label") {
        const field = document.getElementById("label" + target.charAt(0).toUpperCase() + target.slice(1));
        if (field) field.value = to;
    }
    
    if (type === "accords") {
        if (action === "add" && !state.selectedAccords.includes(target)) {
            state.selectedAccords.push(target);
        }
        if (action === "remove") {
            state.selectedAccords = state.selectedAccords.filter(a => a !== target);
        }
        if (state.currentPhase === 1) {
            document.querySelectorAll('[data-accord]').forEach(card => {
                card.classList.toggle('selected', state.selectedAccords.includes(card.dataset.accord));
            });
        }
    }
    
    setState(state); // Trigger save
}

function flashFormulaRow(name, status) {
    const row = document.querySelector(`[data-ingredient="${name}"]`)?.closest('.formula-row');
    if (!row) return;
    row.classList.add(`flash-${status}`);
    setTimeout(() => row.classList.remove(`flash-${status}`), 1200);
}

function showTypingIndicator() {
    const container = document.getElementById('chatContainer');
    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator';
    indicator.id = 'typingIndicator';
    indicator.innerHTML = `
        <div class="message-header">
            <div class="ai-orb">✦</div>
        </div>
        <div style="padding-left:30px;display:flex;gap:5px;align-items:center">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        </div>
    `;
    container.appendChild(indicator);
    container.scrollTop = container.scrollHeight;
}

function removeTypingIndicator() {
    document.getElementById('typingIndicator')?.remove();
}

function updateStreamingMessage(content) {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) {
        indicator.remove();
    }
    
    const container = document.getElementById('chatContainer');
    let streamMsg = document.getElementById('streamingMessage');
    
    if (!streamMsg) {
        streamMsg = document.createElement('div');
        streamMsg.className = 'message-ai';
        streamMsg.id = 'streamingMessage';
        streamMsg.innerHTML = `
            <div class="message-header">
                <div class="ai-orb">✦</div>
            </div>
            <div class="message-text">
                <span id="streamContent"></span>
                <span class="stream-cursor"></span>
            </div>
        `;
        container.appendChild(streamMsg);
    }
    
    // Remove suggestion tags from visible content
    const cleanContent = content.replace(/<suggestion>[\s\S]*?<\/suggestion>/, '').trim();
    document.getElementById('streamContent').textContent = cleanContent;
    container.scrollTop = container.scrollHeight;
}

function showError(message) {
    const container = document.getElementById('chatContainer');
    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.remove();
    
    const streamMsg = document.getElementById('streamingMessage');
    if (streamMsg) streamMsg.remove();
    
    const errorMsg = document.createElement('div');
    errorMsg.className = 'message-ai';
    errorMsg.innerHTML = `
        <div class="message-header">
            <div class="ai-orb" style="background: rgba(239,68,68,0.2); border: 1px solid rgba(239,68,68,0.3);">!</div>
            <span class="message-sender">System</span>
        </div>
        <div class="message-text" style="color: #f87171;">
            ${message}
        </div>
    `;
    container.appendChild(errorMsg);
}

function toggleSidebar() {
    const sidebar = document.getElementById('assistantSidebar');
    sidebar.classList.add('collapsed');
}

export function sendProactiveMessage(message) {
    state.assistantHistory.push({ role: 'assistant', content: message, timestamp: Date.now() });
    renderChatHistory();
}

// Make functions globally accessible for inline onclick handlers
if (typeof window !== 'undefined') {
    window.updateFormulaList = null; // Will be set by phase4
    window.currentPhaseRender = null; // Will be set by current phase
    window.__INGREDIENTS_DB__ = null; // Will be set by ingredients module
}
