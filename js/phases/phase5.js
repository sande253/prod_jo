// Phase 6: Bottle Design
import { state, setState } from '../state.js';
import { nextPhase, prevPhase } from '../phases.js';
import { bottles, colorPalettes, brandTones } from '../../assets/bottles.js';
import { singleGroq } from '../api.js';

export function render() {
    return `
        <h1 class="phase-title">Bottle Design</h1>
        <p class="phase-subtitle">Visualize your fragrance with the perfect vessel</p>
        
        <div class="form-group">
            <label class="form-label">Brand Aesthetic & Inspiration</label>
            <textarea 
                id="brandPrompt" 
                class="form-textarea" 
                placeholder="Describe your brand aesthetic, target customer, or visual inspiration..."
            >${state.labelCopy.description || ''}</textarea>
        </div>
        
        <h3 style="margin: 2rem 0 1rem;">Brand Tone</h3>
        <div class="tone-selector">
            ${brandTones.map(tone => `
                <div class="card ${state.brandTone === tone.id ? 'selected' : ''}" 
                     data-tone="${tone.id}"
                     style="cursor: pointer; padding: 1.5rem;">
                    <div class="card-title" style="font-size: 1rem;">${tone.name}</div>
                    <div class="card-subtitle">${tone.description}</div>
                </div>
            `).join('')}
        </div>
        
        <h3 style="margin: 2rem 0 1rem;">Select Bottle Style</h3>
        <div class="bottle-grid">
            ${Object.entries(bottles).map(([id, bottle]) => `
                <div class="card bottle-card ${state.bottleStyle === id ? 'selected' : ''}" 
                     data-bottle="${id}">
                    ${bottle.svg}
                    <div class="card-title">${bottle.name}</div>
                    <div class="card-subtitle">${bottle.subtitle}</div>
                </div>
            `).join('')}
        </div>
        
        <h3 style="margin: 2rem 0 1rem;">Color Palette</h3>
        <div class="palette-grid">
            <div class="palette-card ${state.colorPalette === 'noir' ? 'selected' : ''}" onclick="window.selectPalette('noir')" data-palette="noir">
                <div class="palette-swatches">
                    <span style="background:#0a0a0a"></span>
                    <span style="background:#1a1a1a"></span>
                    <span style="background:#c9a84c"></span>
                    <span style="background:#f0ede8"></span>
                </div>
                <div class="palette-name">Noir</div>
                <div class="palette-mood">Dark, mysterious</div>
            </div>
            <div class="palette-card ${state.colorPalette === 'boudoir' ? 'selected' : ''}" onclick="window.selectPalette('boudoir')" data-palette="boudoir">
                <div class="palette-swatches">
                    <span style="background:#8b5a5a"></span>
                    <span style="background:#d4a5a5"></span>
                    <span style="background:#f0e6d2"></span>
                    <span style="background:#c9a84c"></span>
                </div>
                <div class="palette-name">Boudoir</div>
                <div class="palette-mood">Romantic, intimate</div>
            </div>
            <div class="palette-card ${state.colorPalette === 'nordic' ? 'selected' : ''}" onclick="window.selectPalette('nordic')" data-palette="nordic">
                <div class="palette-swatches">
                    <span style="background:#e8f4f8"></span>
                    <span style="background:#b8d4e0"></span>
                    <span style="background:#7a9eb0"></span>
                    <span style="background:#4a6b7c"></span>
                </div>
                <div class="palette-name">Nordic</div>
                <div class="palette-mood">Clean, minimal</div>
            </div>
            <div class="palette-card ${state.colorPalette === 'desert' ? 'selected' : ''}" onclick="window.selectPalette('desert')" data-palette="desert">
                <div class="palette-swatches">
                    <span style="background:#d4a574"></span>
                    <span style="background:#e8c9a0"></span>
                    <span style="background:#f0ede8"></span>
                    <span style="background:#8b6f47"></span>
                </div>
                <div class="palette-name">Desert</div>
                <div class="palette-mood">Warm, earthy</div>
            </div>
            <div class="palette-card ${state.colorPalette === 'ocean' ? 'selected' : ''}" onclick="window.selectPalette('ocean')" data-palette="ocean">
                <div class="palette-swatches">
                    <span style="background:#1a4d5c"></span>
                    <span style="background:#2d7a8e"></span>
                    <span style="background:#5fa8ba"></span>
                    <span style="background:#a8d5e2"></span>
                </div>
                <div class="palette-name">Ocean</div>
                <div class="palette-mood">Fresh, aquatic</div>
            </div>
            <div class="palette-card ${state.colorPalette === 'verdant' ? 'selected' : ''}" onclick="window.selectPalette('verdant')" data-palette="verdant">
                <div class="palette-swatches">
                    <span style="background:#2d4a2c"></span>
                    <span style="background:#4a7c59"></span>
                    <span style="background:#7ba882"></span>
                    <span style="background:#c9d5b5"></span>
                </div>
                <div class="palette-name">Verdant</div>
                <div class="palette-mood">Natural, botanical</div>
            </div>
        </div>
        
        <button class="btn" id="generateLabelBtn" style="margin-top: 2rem;">
            <i class="ti ti-sparkles"></i>
            Generate Label Concept
        </button>
        
        <div class="label-preview" id="labelPreview" style="display: none;">
            <h3 style="margin-bottom: 1.5rem;">Label Concept</h3>
            
            <div class="label-field">
                <label class="form-label">Fragrance Name</label>
                <input type="text" id="labelName" class="form-input" placeholder="Generated name..." />
            </div>
            
            <div class="label-field">
                <label class="form-label">House Name</label>
                <input type="text" id="labelHouse" class="form-input" placeholder="Generated house name..." />
            </div>
            
            <div class="label-field">
                <label class="form-label">Tagline</label>
                <input type="text" id="labelTagline" class="form-input" placeholder="Generated tagline..." />
            </div>
            
            <div class="label-field">
                <label class="form-label">Description</label>
                <textarea id="labelDescription" class="form-textarea" placeholder="Generated description..."></textarea>
            </div>
            
            <div style="margin-top: 2rem; padding: 2rem; background: var(--bg-card); border-radius: var(--radius); text-align: center;">
                <div id="bottlePreview" style="max-width: 200px; margin: 0 auto 1rem;"></div>
                <div style="font-family: var(--font-display); font-size: 1.5rem; font-weight: 600; margin-bottom: 0.5rem;" id="previewName"></div>
                <div style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.5rem;" id="previewHouse"></div>
                <div style="font-style: italic; color: var(--text-secondary); font-size: 0.875rem;" id="previewTagline"></div>
            </div>
        </div>
        
        <div class="phase-actions">
            <div class="phase-actions-left">
                <button class="btn-secondary" id="backBtn">← Back</button>
                <span class="phase-progress-hint">Phase 5 of 6</span>
            </div>
            <div class="phase-actions-right">
                <button class="btn-primary" id="continueBtn">Continue →</button>
            </div>
        </div>
    `;
}

window.selectPalette = function(paletteId) {
    document.querySelectorAll('.palette-card').forEach(c => c.classList.remove('selected'));
    document.querySelector(`[data-palette="${paletteId}"]`).classList.add('selected');
    setState({ colorPalette: paletteId });
};

export function init() {
    // Brand tone selector
    document.querySelectorAll('[data-tone]').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('[data-tone]').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            setState({ brandTone: card.dataset.tone });
        });
    });
    
    // Bottle selector
    document.querySelectorAll('.bottle-card').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.bottle-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            setState({ bottleStyle: card.dataset.bottle });
            updateBottlePreview();
        });
    });
    
    // Generate label
    document.getElementById('generateLabelBtn').addEventListener('click', generateLabel);
    
    // Live preview updates
    ['labelName', 'labelHouse', 'labelTagline'].forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', updateLivePreview);
        }
    });
    
    document.getElementById('backBtn').addEventListener('click', () => prevPhase());
    document.getElementById('continueBtn').addEventListener('click', () => nextPhase());
    
    // Show existing label if any
    if (state.labelCopy.name) {
        showLabelPreview();
    }
}

function applyPaletteToBottle(paletteId) {
    const palette = colorPalettes[paletteId];
    if (!palette) return;
    
    document.querySelectorAll('.bottle-card.selected svg').forEach(svg => {
        svg.style.color = palette.primary;
    });
    
    updateBottlePreview();
}

function updateBottlePreview() {
    const preview = document.getElementById('bottlePreview');
    if (!preview || !state.bottleStyle) return;
    
    const bottle = bottles[state.bottleStyle];
    const palette = state.colorPalette ? colorPalettes[state.colorPalette] : null;
    
    let svg = bottle.svg;
    if (palette) {
        svg = svg.replace(/currentColor/g, palette.primary);
    }
    
    preview.innerHTML = svg;
}

async function generateLabel() {
    const btn = document.getElementById('generateLabelBtn');
    const brandPrompt = document.getElementById('brandPrompt').value;
    
    if (!brandPrompt && !state.inspirationText) {
        alert('Please add brand aesthetic description or inspiration text first');
        return;
    }
    
    btn.disabled = true;
    btn.innerHTML = '<div class="loading"></div> Generating...';
    
    try {
        const systemPrompt = `You are a creative director for luxury fragrance brands. Generate a complete label concept with: fragrance name, house name, tagline, and 2-sentence description. Be poetic, evocative, and sophisticated. Format as JSON: {"name": "...", "house": "...", "tagline": "...", "description": "..."}`;
        
        const context = `
Brand aesthetic: ${brandPrompt || 'Not specified'}
Inspiration: ${state.inspirationText || 'Not specified'}
Accords: ${state.selectedAccords.join(', ') || 'Not specified'}
Ingredients: ${state.selectedIngredients.slice(0, 5).join(', ') || 'Not specified'}
Brand tone: ${state.brandTone || 'Not specified'}
Bottle style: ${state.bottleStyle || 'Not specified'}
`;
        
        const response = await singleGroq(
            [{ role: 'user', content: `Generate a label concept for this fragrance:\n${context}` }],
            systemPrompt
        );
        
        // Try to parse JSON response
        let labelData;
        try {
            // Extract JSON from response
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                labelData = JSON.parse(jsonMatch[0]);
            } else {
                throw new Error('No JSON found');
            }
        } catch (e) {
            // Fallback: parse manually
            labelData = {
                name: extractField(response, 'name') || 'Essence Mystique',
                house: extractField(response, 'house') || 'Maison Lumière',
                tagline: extractField(response, 'tagline') || 'A journey through light and shadow',
                description: extractField(response, 'description') || response.substring(0, 200)
            };
        }
        
        // Update state
        setState({ labelCopy: labelData });
        
        // Populate fields
        document.getElementById('labelName').value = labelData.name;
        document.getElementById('labelHouse').value = labelData.house;
        document.getElementById('labelTagline').value = labelData.tagline;
        document.getElementById('labelDescription').value = labelData.description;
        
        showLabelPreview();
        updateLivePreview();
        
    } catch (error) {
        alert('Error generating label: ' + error.message);
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="ti ti-sparkles"></i> Generate Label Concept';
    }
}

function extractField(text, field) {
    const patterns = [
        new RegExp(`"${field}"\\s*:\\s*"([^"]+)"`, 'i'),
        new RegExp(`${field}\\s*:\\s*([^\\n]+)`, 'i'),
        new RegExp(`\\*\\*${field}\\*\\*\\s*:?\\s*([^\\n]+)`, 'i')
    ];
    
    for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match) return match[1].trim();
    }
    return null;
}

function showLabelPreview() {
    document.getElementById('labelPreview').style.display = 'block';
    updateBottlePreview();
}

function updateLivePreview() {
    document.getElementById('previewName').textContent = document.getElementById('labelName').value || 'Fragrance Name';
    document.getElementById('previewHouse').textContent = document.getElementById('labelHouse').value || 'House Name';
    document.getElementById('previewTagline').textContent = document.getElementById('labelTagline').value || 'Tagline';
}
