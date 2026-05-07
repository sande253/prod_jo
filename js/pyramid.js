// Pyramid Drag & Drop Management
import { state, setState } from './state.js';

let draggedIngredient = null;

export function initPyramid() {
    const layers = document.querySelectorAll('.pyramid-layer');
    
    layers.forEach(layer => {
        layer.addEventListener('dragover', handleDragOver);
        layer.addEventListener('drop', handleDrop);
        layer.addEventListener('dragleave', handleDragLeave);
    });
    
    setupDraggableChips();
}

export function setupDraggableChips() {
    const chips = document.querySelectorAll('.chip.draggable');
    
    chips.forEach(chip => {
        chip.addEventListener('dragstart', handleDragStart);
        chip.addEventListener('dragend', handleDragEnd);
    });
}

function handleDragStart(e) {
    draggedIngredient = e.target.dataset.ingredient;
    e.target.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.target.innerHTML);
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
    draggedIngredient = null;
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    e.currentTarget.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    
    if (!draggedIngredient) return;
    
    const targetLayer = e.currentTarget.dataset.layer;
    
    // Update state
    const newNotes = { ...state.ingredientNotes };
    newNotes[draggedIngredient] = targetLayer;
    
    setState({ ingredientNotes: newNotes });
    
    // Re-render pyramid
    if (window.currentPhaseRender) {
        window.currentPhaseRender();
    }
}

export function calculateBalanceScore() {
    const top = state.selectedIngredients.filter(n => state.ingredientNotes[n] === 'top').length;
    const heart = state.selectedIngredients.filter(n => state.ingredientNotes[n] === 'heart').length;
    const base = state.selectedIngredients.filter(n => state.ingredientNotes[n] === 'base').length;
    
    const total = top + heart + base;
    
    if (total === 0) return { score: 0, rating: 'Empty', warnings: ['Add ingredients to your formula'] };
    
    const topRatio = top / total;
    const heartRatio = heart / total;
    const baseRatio = base / total;
    
    // Ideal ratios: 20% top, 50% heart, 30% base
    const topDeviation = Math.abs(topRatio - 0.2);
    const heartDeviation = Math.abs(heartRatio - 0.5);
    const baseDeviation = Math.abs(baseRatio - 0.3);
    
    let score = 100 - ((topDeviation + heartDeviation + baseDeviation) * 100);
    
    // Penalties
    if (base === 0) score -= 30; // No base notes is critical
    if (top === 0) score -= 20; // No top notes is bad
    if (heart === 0) score -= 25; // No heart notes is very bad
    if (base >= 3) score += 10; // Bonus for multiple base notes
    
    score = Math.max(0, Math.min(100, Math.round(score)));
    
    let rating = 'Poor';
    if (score >= 85) rating = 'Excellent';
    else if (score >= 70) rating = 'Good';
    else if (score >= 50) rating = 'Fair';
    
    const warnings = [];
    if (base === 0) warnings.push('Missing base notes - fragrance will fade quickly');
    if (top === 0) warnings.push('Missing top notes - no initial impact');
    if (heart === 0) warnings.push('Missing heart notes - no character development');
    if (topRatio > 0.4) warnings.push('Too many top notes - will be fleeting');
    if (baseRatio < 0.2) warnings.push('Insufficient base - poor longevity');
    
    return { score, rating, warnings, top, heart, base, total };
}

export function getUnplacedIngredients() {
    return state.selectedIngredients.filter(name => !state.ingredientNotes[name]);
}
