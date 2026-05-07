// Phase 1: Inspiration
import { state, setState } from '../state.js';
import { streamGroq } from '../api.js';
import { nextPhase } from '../phases.js';

const accords = [
    { id: 'woody-musk', icon: '🌲', name: 'Woody Musk', subtitle: 'grounding warmth' },
    { id: 'aquatic-fougere', icon: '🌊', name: 'Aquatic Fougère', subtitle: 'clean energy' },
    { id: 'solar-floral', icon: '☀️', name: 'Solar Floral', subtitle: 'sun-drenched bloom' },
    { id: 'dark-oud', icon: '🔥', name: 'Dark Oud', subtitle: 'smoky depth' },
    { id: 'citrus-aromatic', icon: '🍋', name: 'Citrus Aromatic', subtitle: 'sharp clarity' },
    { id: 'gourmand-amber', icon: '🍯', name: 'Gourmand Amber', subtitle: 'sweet comfort' }
];

export function render() {
    return `
        <h1 class="phase-title">Inspiration</h1>
        <p class="phase-subtitle">Begin with a mood, memory, or moment that inspires your fragrance</p>
        
        <div class="form-group">
            <label class="form-label">Describe your inspiration</label>
            <textarea 
                id="inspirationText" 
                class="form-textarea" 
                placeholder="A morning walk through a misty forest... The warmth of amber light on skin... A memory of summer rain..."
            >${state.inspirationText}</textarea>
            <div class="character-count">
                <span id="charCount">0</span> / 500 characters
            </div>
        </div>
        
        <h3 style="margin: 2rem 0 1rem;">Select Trending Accords</h3>
        <div class="accord-grid">
            ${accords.map(accord => `
                <div class="card selectable accord-card ${state.selectedAccords.includes(accord.id) ? 'selected' : ''}" 
                     data-accord="${accord.id}">
                    <div class="card-icon">${accord.icon}</div>
                    <div class="card-title">${accord.name}</div>
                    <div class="card-subtitle">${accord.subtitle}</div>
                </div>
            `).join('')}
        </div>
        
        <div style="display: flex; gap: 1rem; margin: 2rem 0;">
            <button class="btn" id="generateProfile">
                <i class="ti ti-sparkles"></i>
                Generate Olfactive Profile
            </button>
            <button class="btn btn-secondary" id="surpriseMe">
                🎲 Surprise me
            </button>
        </div>
        
        <div id="profileContainer"></div>
        
        <div class="phase-actions">
            <div class="phase-actions-left">
                <span class="phase-progress-hint">Phase 1 of 6</span>
            </div>
            <div class="phase-actions-right">
                <button class="btn-primary" id="continueBtn">Continue →</button>
            </div>
        </div>
    `;
}

export function init() {
    // Character counter
    const textarea = document.getElementById('inspirationText');
    const charCount = document.getElementById('charCount');
    
    const updateCount = () => {
        const count = textarea.value.length;
        charCount.textContent = count;
        state.inspirationText = textarea.value;
    };
    
    textarea.addEventListener('input', updateCount);
    updateCount();
    
    // Accord selection
    document.querySelectorAll('.accord-card').forEach(card => {
        card.addEventListener('click', () => {
            const accordId = card.dataset.accord;
            card.classList.toggle('selected');
            
            if (state.selectedAccords.includes(accordId)) {
                state.selectedAccords = state.selectedAccords.filter(a => a !== accordId);
            } else {
                state.selectedAccords.push(accordId);
            }
        });
    });
    
    // Generate profile
    document.getElementById('generateProfile').addEventListener('click', generateProfile);
    
    // Surprise me
    document.getElementById('surpriseMe').addEventListener('click', surpriseMe);
    
    // Continue button
    document.getElementById('continueBtn').addEventListener('click', () => nextPhase());
    
    // Show existing profile if any
    if (state.olfactiveProfile) {
        showProfile(state.olfactiveProfile);
    }
}

async function generateProfile() {
    const btn = document.getElementById('generateProfile');
    const container = document.getElementById('profileContainer');
    
    if (!state.inspirationText && state.selectedAccords.length === 0) {
        alert('Please add some inspiration text or select accords first');
        return;
    }
    
    btn.disabled = true;
    btn.innerHTML = '<div class="loading"></div> Generating...';
    
    container.innerHTML = `
        <div class="olfactive-profile">
            <div class="skeleton skeleton-text"></div>
            <div class="skeleton skeleton-text"></div>
            <div class="skeleton skeleton-text"></div>
        </div>
    `;
    
    try {
        let profile = '';
        const systemPrompt = `You are an expert perfumer. Create a 3-paragraph olfactive profile based on the user's inspiration. 
        
Paragraph 1: Describe the scent arc (opening, heart, drydown)
Paragraph 2: Capture the emotional tone and atmosphere
Paragraph 3: Suggest 3-4 ingredient families that would bring this vision to life

Be poetic but precise. Write in a refined, editorial style.`;
        
        const userMessage = `Inspiration: ${state.inspirationText}\nSelected accords: ${state.selectedAccords.join(', ')}`;
        
        await streamGroq(
            [{ role: 'user', content: userMessage }],
            (chunk) => {
                profile += chunk;
                container.innerHTML = `<div class="olfactive-profile">${profile}<span class="streaming-cursor"></span></div>`;
            },
            systemPrompt
        );
        
        state.olfactiveProfile = profile;
        showProfile(profile);
        
    } catch (error) {
        container.innerHTML = `<div class="alert alert-error">${error.message}</div>`;
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="ti ti-sparkles"></i> Generate Olfactive Profile';
    }
}

function showProfile(profile) {
    const container = document.getElementById('profileContainer');
    container.innerHTML = `<div class="olfactive-profile">${profile}</div>`;
}

function surpriseMe() {
    // Randomly select 2 accords
    const shuffled = [...accords].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 2);
    
    state.selectedAccords = selected.map(a => a.id);
    
    // Update UI
    document.querySelectorAll('.accord-card').forEach(card => {
        card.classList.toggle('selected', state.selectedAccords.includes(card.dataset.accord));
    });
    
    // Generate random inspiration
    const inspirations = [
        "A foggy morning in a cedar forest, where earth meets sky",
        "The golden hour glow on warm skin, amber and radiant",
        "Fresh linen drying in a Mediterranean breeze",
        "A hidden library filled with leather-bound books and beeswax candles",
        "Midnight jasmine blooming under a full moon"
    ];
    
    const randomInspiration = inspirations[Math.floor(Math.random() * inspirations.length)];
    document.getElementById('inspirationText').value = randomInspiration;
    state.inspirationText = randomInspiration;
    
    // Auto-generate profile
    setTimeout(() => generateProfile(), 500);
}
