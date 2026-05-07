// Formula Balance & Visualization
import { state, setState } from './state.js';
import { getTotalPercentage } from './ingredients.js';

export function drawDonutChart(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 80;
    const lineWidth = 40;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Calculate totals by note
    const topTotal = state.selectedIngredients.reduce((sum, name) => {
        return sum + (state.ingredientNotes[name] === 'top' ? (state.formulaPercentages[name] || 0) : 0);
    }, 0);
    
    const heartTotal = state.selectedIngredients.reduce((sum, name) => {
        return sum + (state.ingredientNotes[name] === 'heart' ? (state.formulaPercentages[name] || 0) : 0);
    }, 0);
    
    const baseTotal = state.selectedIngredients.reduce((sum, name) => {
        return sum + (state.ingredientNotes[name] === 'base' ? (state.formulaPercentages[name] || 0) : 0);
    }, 0);
    
    const total = topTotal + heartTotal + baseTotal;
    
    if (total === 0) {
        // Draw empty state
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.strokeStyle = '#374151';
        ctx.lineWidth = lineWidth;
        ctx.stroke();
        
        ctx.fillStyle = '#6b7280';
        ctx.font = '14px DM Sans';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('No formula', centerX, centerY);
        return;
    }
    
    let currentAngle = -Math.PI / 2;
    
    // Draw Top notes (orange)
    if (topTotal > 0) {
        const angle = (topTotal / total) * 2 * Math.PI;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + angle);
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = lineWidth;
        ctx.stroke();
        currentAngle += angle;
    }
    
    // Draw Heart notes (green)
    if (heartTotal > 0) {
        const angle = (heartTotal / total) * 2 * Math.PI;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + angle);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = lineWidth;
        ctx.stroke();
        currentAngle += angle;
    }
    
    // Draw Base notes (indigo)
    if (baseTotal > 0) {
        const angle = (baseTotal / total) * 2 * Math.PI;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + angle);
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }
    
    // Draw center text
    ctx.fillStyle = '#e5e7eb';
    ctx.font = 'bold 24px DM Sans';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${total.toFixed(1)}%`, centerX, centerY);
    
    // Draw legend
    const legendY = canvas.height - 30;
    const legendSpacing = 80;
    const legendStartX = centerX - legendSpacing * 1.5;
    
    // Top
    ctx.fillStyle = '#f97316';
    ctx.fillRect(legendStartX, legendY, 12, 12);
    ctx.fillStyle = '#e5e7eb';
    ctx.font = '12px DM Sans';
    ctx.textAlign = 'left';
    ctx.fillText(`Top ${topTotal.toFixed(1)}%`, legendStartX + 18, legendY + 10);
    
    // Heart
    ctx.fillStyle = '#10b981';
    ctx.fillRect(legendStartX + legendSpacing, legendY, 12, 12);
    ctx.fillStyle = '#e5e7eb';
    ctx.fillText(`Heart ${heartTotal.toFixed(1)}%`, legendStartX + legendSpacing + 18, legendY + 10);
    
    // Base
    ctx.fillStyle = '#6366f1';
    ctx.fillRect(legendStartX + legendSpacing * 2, legendY, 12, 12);
    ctx.fillStyle = '#e5e7eb';
    ctx.fillText(`Base ${baseTotal.toFixed(1)}%`, legendStartX + legendSpacing * 2 + 18, legendY + 10);
}

export function checkIFRACompliance() {
    const warnings = [];
    
    state.selectedIngredients.forEach(name => {
        const percentage = state.formulaPercentages[name] || 0;
        
        // IFRA limits (simplified - real limits vary by category)
        const limits = {
            'Rose Absolute': 22,
            'Jasmine Sambac': 20,
            'Bergamot FCF': 100, // FCF is safe
            'Lemon': 2, // Due to photosensitivity
            'Oakmoss': 0.1, // Highly restricted
            'Cinnamon': 0.6,
            'Eugenol': 1
        };
        
        if (limits[name] && percentage > limits[name]) {
            warnings.push({
                ingredient: name,
                current: percentage,
                limit: limits[name],
                severity: 'high'
            });
        } else if (percentage > 25) {
            warnings.push({
                ingredient: name,
                current: percentage,
                limit: 25,
                severity: 'medium',
                message: 'High concentration may cause skin sensitization'
            });
        }
    });
    
    return warnings;
}

export function optimizeForLongevity() {
    // AI-suggested optimization: increase base notes, reduce top notes
    const optimized = { ...state.formulaPercentages };
    
    state.selectedIngredients.forEach(name => {
        const note = state.ingredientNotes[name];
        const current = optimized[name] || 0;
        
        if (note === 'base' && current < 20) {
            optimized[name] = Math.min(current + 5, 20);
        } else if (note === 'top' && current > 10) {
            optimized[name] = Math.max(current - 3, 5);
        }
    });
    
    // Normalize to 100%
    const total = Object.values(optimized).reduce((sum, val) => sum + val, 0);
    if (total > 0) {
        Object.keys(optimized).forEach(name => {
            optimized[name] = (optimized[name] / total) * 100;
        });
    }
    
    return optimized;
}

export function calculateBatchCost(concentration, units) {
    const baseCosts = {
        'Natural': 150, // per kg
        'Absolute': 800,
        'Synthetic': 50
    };
    
    let ingredientCost = 0;
    
    state.selectedIngredients.forEach(name => {
        const ingredient = window.__INGREDIENTS_DB__.find(i => i.name === name);
        if (ingredient) {
            const percentage = (state.formulaPercentages[name] || 0) / 100;
            const costPerKg = baseCosts[ingredient.type] || 100;
            ingredientCost += costPerKg * percentage;
        }
    });
    
    const concentrationMultipliers = {
        'parfum': 0.25,
        'edp': 0.18,
        'edt': 0.10,
        'edc': 0.04
    };
    
    const multiplier = concentrationMultipliers[concentration] || 0.15;
    const alcoholCost = 5; // per liter
    const bottleCost = 2; // per unit
    
    const costPer100ml = (ingredientCost * multiplier) + (alcoholCost * 0.1) + bottleCost;
    const totalCost = costPer100ml * units;
    const suggestedRetail = costPer100ml * 5; // 5x markup
    
    return {
        ingredientCost: ingredientCost * multiplier,
        alcoholCost: alcoholCost * 0.1,
        bottleCost,
        costPer100ml,
        totalCost,
        suggestedRetail,
        margin: suggestedRetail - costPer100ml
    };
}
