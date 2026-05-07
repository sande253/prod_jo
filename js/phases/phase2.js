// Phase 2: Build Your Formula (merged Ingredients + Pyramid)
import { state, setState } from '../state.js';
import { ingredientsDatabase, searchIngredients, addIngredient, removeIngredient } from '../ingredients.js';
import { nextPhase, prevPhase } from '../phases.js';

export function render() {
    return `
        <h1 class="phase-title">Build Your Formula</h1>
        <p class="phase-subtitle">Select ingredients and assign them to notes layers</p>
        
        <div class="split-panel-layout">
            <!-- Left Panel: Ingredient Browser -->
            <div class="ingredient-browser">
                <div class="search-wrapper">
                    <i class="ti ti-search search-icon"></i>
                    <input 
                        type="text" 
                        id="ingredientSearch" 
                        class="search-input" 
                        placeholder="Search oils, absolutes, synthetics..."
                    />
                </div>
                
                <div class="ingredient-grid-2col" id="ingredientGrid"></div>
            </div>
            
            <!-- Right Panel: Live Pyramid + AI Guide -->
            <div class="pyramid-panel">
                <div class="live-pyramid-container">
                    <h3 style="font-size: 1.1rem; margin-bottom: 1rem; color: var(--text-primary);">Your Pyramid</h3>
                    <div class="live-pyramid">
                        <div class="pyramid-layer pyramid-layer-top" data-note="top">
                            <div class="pyramid-layer-label">TOP NOTES</div>
                            <div class="pyramid-layer-ingredients" id="pyramidTop"></div>
                        </div>
                        <div class="pyramid-layer pyramid-layer-heart" data-note="heart">
                            <div class="pyramid-layer-label">HEART NOTES</div>
                            <div class="pyramid-layer-ingredients" id="pyramidHeart"></div>
                        </div>
                        <div class="pyramid-layer pyramid-layer-base" data-note="base">
                            <div class="pyramid-layer-label">BASE NOTES</div>
                            <div class="pyramid-layer-ingredients" id="pyramidBase"></div>
                        </div>
                    </div>
                    
                    <div class="balance-score-widget" id="balanceWidget">
                        <div class="balance-score-label">Balance Score</div>
                        <div class="balance-score-value" id="balanceScore">—</div>
                    </div>
                </div>
                
                <div class="ai-guide-panel">
                    <div class="ai-guide-header">
                        <i class="ti ti-bulb"></i>
                        <span>AI Guide</span>
                    </div>
                    <div class="ai-guide-tips" id="aiGuideTips">
                        <p class="ai-guide-tip">Start by selecting top notes — these create the first impression.</p>
                    </div>
                    <button class="btn-secondary" id="askAboutPyramid" style="width: 100%; margin-top: 12px;">
                        <i class="ti ti-message-circle"></i>
                        Ask about my pyramid
                    </button>
                </div>
            </div>
        </div>
        
        <div class="phase-actions">
            <div class="phase-actions-left">
                <button class="btn-secondary" id="backBtn">← Back</button>
                <span class="phase-progress-hint">Phase 2 of 6</span>
            </div>
            <div class="phase-actions-right">
                <button class="btn-primary" id="continueBtn">Continue →</button>
            </div>
        </div>
    `;
}

export function init() {
    // Store ingredients database globally for pyramid suggestions
    window.__INGREDIENTS_DB__ = ingredientsDatabase;
    
    renderIngredients(ingredientsDatabase);
    updatePyramid();
    updateBalanceScore();
    updateAIGuideTips();
    
    document.getElementById('ingredientSearch').addEventListener('input', (e) => {
        const results = searchIngredients(e.target.value);
        renderIngredients(results);
    });
    
    document.getElementById('askAboutPyramid').addEventListener('click', openChatWithPyramid);
    document.getElementById('backBtn').addEventListener('click', () => prevPhase());
    document.getElementById('continueBtn').addEventListener('click', () => nextPhase());
}

function renderIngredients(ingredients) {
    const grid = document.getElementById('ingredientGrid');
    
    grid.innerHTML = ingredients.map(ing => {
        const isSelected = state.selectedIngredients.includes(ing.name);
        const selectedNote = state.ingredientNotes[ing.name];
        
        return `
            <div class="ingredient-card-2col ${isSelected ? 'added' : ''}" data-ingredient="${ing.name}">
                <div class="ingredient-name">${ing.name}</div>
                <div class="ingredient-meta">
                    <span class="badge badge-${ing.type.toLowerCase()}">${ing.type}</span>
                    <span class="ingredient-origin">📍 ${ing.origin}</span>
                </div>
                <div class="ingredient-description">${ing.description}</div>
                
                ${!isSelected ? `
                    <button class="btn-add" onclick="window.addIngredientToPyramid('${ing.name}')">
                        Add to pyramid
                    </button>
                ` : `
                    <div class="ingredient-assigned">
                        <span class="badge badge-${selectedNote}">${selectedNote.toUpperCase()}</span>
                        <button class="btn-remove" onclick="window.removeFromFormula('${ing.name}')">Remove</button>
                    </div>
                `}
            </div>
        `;
    }).join('');
}

function updatePyramid() {
    ['top', 'heart', 'base'].forEach(note => {
        const container = document.getElementById(`pyramid${note.charAt(0).toUpperCase() + note.slice(1)}`);
        const ingredients = state.selectedIngredients.filter(name => state.ingredientNotes[name] === note);
        
        // Get suggested ingredients for this layer (not yet added)
        const allIngredients = window.__INGREDIENTS_DB__ || [];
        const suggestedForLayer = allIngredients
            .filter(ing => ing.note === note && !state.selectedIngredients.includes(ing.name))
            .slice(0, 3); // Show max 3 suggestions per layer
        
        if (ingredients.length === 0 && suggestedForLayer.length === 0) {
            container.innerHTML = '<div class="pyramid-empty">Drag ingredients here</div>';
        } else {
            // Render actual ingredients
            let html = ingredients.map(name => 
                `<div class="pyramid-ingredient-chip" draggable="true" data-ingredient="${name}">${name}</div>`
            ).join('');
            
            // Add ghost suggestions
            html += suggestedForLayer.map(ing => 
                `<div class="pyramid-ingredient-ghost" onclick="window.addIngredientToPyramid('${ing.name}')" title="Click to add ${ing.name}">
                    ${ing.name}
                </div>`
            ).join('');
            
            container.innerHTML = html;
        }
    });
    
    // Add drag event listeners
    setupDragAndDrop();
}

function calculateBalanceScore() {
    const top = state.selectedIngredients.filter(n => state.ingredientNotes[n] === 'top').length;
    const heart = state.selectedIngredients.filter(n => state.ingredientNotes[n] === 'heart').length;
    const base = state.selectedIngredients.filter(n => state.ingredientNotes[n] === 'base').length;
    
    if (top + heart + base === 0) return 0;
    
    // Ideal ratio: 3:4:3 (top:heart:base)
    const total = top + heart + base;
    const topRatio = top / total;
    const heartRatio = heart / total;
    const baseRatio = base / total;
    
    const idealTop = 0.3;
    const idealHeart = 0.4;
    const idealBase = 0.3;
    
    const deviation = Math.abs(topRatio - idealTop) + Math.abs(heartRatio - idealHeart) + Math.abs(baseRatio - idealBase);
    const score = Math.max(0, 100 - (deviation * 150));
    
    return Math.round(score);
}

function updateBalanceScore() {
    const score = calculateBalanceScore();
    const scoreEl = document.getElementById('balanceScore');
    scoreEl.textContent = score;
    
    scoreEl.className = 'balance-score-value';
    if (score >= 80) scoreEl.classList.add('excellent');
    else if (score >= 60) scoreEl.classList.add('good');
    else scoreEl.classList.add('poor');
}

function updateAIGuideTips() {
    const tips = [];
    const top = state.selectedIngredients.filter(n => state.ingredientNotes[n] === 'top').length;
    const heart = state.selectedIngredients.filter(n => state.ingredientNotes[n] === 'heart').length;
    const base = state.selectedIngredients.filter(n => state.ingredientNotes[n] === 'base').length;
    
    if (top === 0 && heart === 0 && base === 0) {
        tips.push("Start by selecting top notes — these create the first impression.");
    } else {
        if (base === 0) {
            tips.push("⚠️ You have no base notes — your fragrance will fade in under an hour.");
        }
        if (top === 0) {
            tips.push("💡 Add some top notes for an opening burst of freshness.");
        }
        if (heart === 0) {
            tips.push("💡 Heart notes form the soul of your fragrance — don't skip them.");
        }
        if (top > 0 && heart > 0 && base > 0) {
            tips.push("✨ Great structure! All three layers are represented.");
        }
    }
    
    const container = document.getElementById('aiGuideTips');
    container.innerHTML = tips.map(tip => `<p class="ai-guide-tip">${tip}</p>`).join('');
}

function openChatWithPyramid() {
    const sidebar = document.getElementById('assistantSidebar');
    sidebar.classList.remove('collapsed');
    
    const pyramidState = {
        top: state.selectedIngredients.filter(n => state.ingredientNotes[n] === 'top'),
        heart: state.selectedIngredients.filter(n => state.ingredientNotes[n] === 'heart'),
        base: state.selectedIngredients.filter(n => state.ingredientNotes[n] === 'base')
    };
    
    const message = `Analyze my current pyramid:\nTop: ${pyramidState.top.join(', ') || 'none'}\nHeart: ${pyramidState.heart.join(', ') || 'none'}\nBase: ${pyramidState.base.join(', ') || 'none'}`;
    
    document.getElementById('chatInput').value = message;
    document.getElementById('sendMessage').classList.add('visible');
}

function setupDragAndDrop() {
    // Make pyramid chips draggable
    document.querySelectorAll('.pyramid-ingredient-chip').forEach(chip => {
        chip.addEventListener('dragstart', (e) => {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', chip.dataset.ingredient);
            chip.classList.add('dragging');
        });
        
        chip.addEventListener('dragend', (e) => {
            chip.classList.remove('dragging');
        });
    });
    
    // Make pyramid layers drop zones
    document.querySelectorAll('.pyramid-layer').forEach(layer => {
        layer.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            layer.classList.add('drag-over');
        });
        
        layer.addEventListener('dragleave', (e) => {
            layer.classList.remove('drag-over');
        });
        
        layer.addEventListener('drop', (e) => {
            e.preventDefault();
            layer.classList.remove('drag-over');
            
            const ingredientName = e.dataTransfer.getData('text/plain');
            const targetNote = layer.dataset.note;
            
            if (ingredientName && targetNote) {
                // Update the note assignment
                setState({
                    ingredientNotes: { ...state.ingredientNotes, [ingredientName]: targetNote }
                });
                
                updatePyramid();
                updateBalanceScore();
                updateAIGuideTips();
            }
        });
    });
}

// Global functions
window.addIngredientToPyramid = function(ingredientName) {
    if (!state.selectedIngredients.includes(ingredientName)) {
        // Add to staging area (no note assigned yet)
        setState({
            selectedIngredients: [...state.selectedIngredients, ingredientName],
            ingredientNotes: { ...state.ingredientNotes, [ingredientName]: 'top' }, // Default to top
            formulaPercentages: { ...state.formulaPercentages, [ingredientName]: 10 }
        });
        
        const searchValue = document.getElementById('ingredientSearch')?.value || '';
        const results = searchValue ? searchIngredients(searchValue) : ingredientsDatabase;
        renderIngredients(results);
        updatePyramid();
        updateBalanceScore();
        updateAIGuideTips();
    }
};

window.removeFromFormula = function(ingredientName) {
    removeIngredient(ingredientName);
    
    const searchValue = document.getElementById('ingredientSearch')?.value || '';
    const results = searchValue ? searchIngredients(searchValue) : ingredientsDatabase;
    renderIngredients(results);
    updatePyramid();
    updateBalanceScore();
    updateAIGuideTips();
};
