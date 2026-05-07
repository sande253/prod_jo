// Phase 3: Formula Balance (redesigned with spider graph)
import { state, setState } from '../state.js';
import { getTotalPercentage } from '../ingredients.js';
import { nextPhase, prevPhase } from '../phases.js';
import { checkIFRACompliance } from '../formula.js';

export function render() {
    return `
        <h1 class="phase-title">Formula Balance</h1>
        <p class="phase-subtitle">Fine-tune percentages and analyze your formula</p>
        
        <div class="total-display" id="totalDisplay">Total: 0% of 100%</div>
        
        <div class="formula-list" id="formulaList"></div>
        
        <h3 style="margin: 2rem 0 1rem;">Formula Analysis</h3>
        <div class="spider-graph-container">
            <canvas id="spiderGraph" width="400" height="400"></canvas>
        </div>
        
        <div class="metric-pills" id="metricPills"></div>
        
        <div id="ifraAlerts"></div>
        
        <div class="phase-actions">
            <div class="phase-actions-left">
                <button class="btn-secondary" id="backBtn">← Back</button>
                <span class="phase-progress-hint">Phase 3 of 6</span>
            </div>
            <div class="phase-actions-right">
                <button class="btn-primary" id="continueBtn">Continue →</button>
            </div>
        </div>
    `;
}

export function init() {
    renderFormulaList();
    updateTotal();
    drawSpiderGraph();
    checkAndDisplayIFRA();
    
    window.updateFormulaList = renderFormulaList;
    
    document.getElementById('backBtn').addEventListener('click', () => prevPhase());
    document.getElementById('continueBtn').addEventListener('click', () => nextPhase());
}

function renderFormulaList() {
    const list = document.getElementById('formulaList');
    
    if (state.selectedIngredients.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">◎</div>
                <p class="empty-title">No ingredients yet</p>
                <p class="empty-sub">Go back to Phase 2 and add ingredients to your formula</p>
                <button onclick="window.goToPhase(2)" class="btn-ghost">← Add ingredients</button>
            </div>
        `;
        return;
    }
    
    list.innerHTML = state.selectedIngredients.map(name => {
        const value = state.formulaPercentages[name] || 10;
        let valueClass = '';
        if (value >= 25) valueClass = 'value-red';
        else if (value >= 20) valueClass = 'value-amber';
        
        return `
            <div class="formula-row" data-ingredient="${name}">
                <div class="formula-name">${name}</div>
                <div class="formula-slider-container">
                    <input 
                        type="range" 
                        class="slider" 
                        min="0" 
                        max="30" 
                        step="0.5"
                        value="${value}"
                        data-ingredient="${name}"
                    />
                </div>
                <div class="formula-value ${valueClass}" id="value-${name.replace(/\s/g, '-')}">${value.toFixed(1)}%</div>
            </div>
        `;
    }).join('');
    
    document.querySelectorAll('.slider').forEach(slider => {
        slider.addEventListener('input', (e) => {
            const name = e.target.dataset.ingredient;
            const value = parseFloat(e.target.value);
            state.formulaPercentages[name] = value;
            
            const valueEl = document.getElementById(`value-${name.replace(/\s/g, '-')}`);
            valueEl.textContent = value.toFixed(1) + '%';
            valueEl.className = 'formula-value';
            if (value >= 25) valueEl.classList.add('value-red');
            else if (value >= 20) valueEl.classList.add('value-amber');
            
            updateTotal();
            drawSpiderGraph();
            checkAndDisplayIFRA();
        });
    });
}

function updateTotal() {
    const total = getTotalPercentage();
    const display = document.getElementById('totalDisplay');
    display.textContent = `Total: ${total.toFixed(1)}% of 100%`;
    
    display.classList.remove('over', 'optimal');
    if (total > 100) {
        display.classList.add('over');
    } else if (total >= 95 && total <= 100) {
        display.classList.add('optimal');
    }
}

function calculateMetrics() {
    const top = state.selectedIngredients.filter(n => state.ingredientNotes[n] === 'top');
    const heart = state.selectedIngredients.filter(n => state.ingredientNotes[n] === 'heart');
    const base = state.selectedIngredients.filter(n => state.ingredientNotes[n] === 'base');
    
    const topPct = top.reduce((sum, n) => sum + (state.formulaPercentages[n] || 0), 0);
    const heartPct = heart.reduce((sum, n) => sum + (state.formulaPercentages[n] || 0), 0);
    const basePct = base.reduce((sum, n) => sum + (state.formulaPercentages[n] || 0), 0);
    
    // Sillage (projection) - base notes and synthetics
    const sillage = Math.min(100, basePct * 1.2 + (state.selectedIngredients.filter(n => n.includes('Musk') || n.includes('Ambroxan')).length * 10));
    
    // Longevity - weighted base notes
    const longevity = Math.min(100, basePct * 1.5);
    
    // Freshness - top notes
    const freshness = Math.min(100, topPct * 1.8);
    
    // Warmth - base resins, woods, orientals
    const warmIngredients = state.selectedIngredients.filter(n => 
        n.includes('Oud') || n.includes('Sandalwood') || n.includes('Benzoin') || n.includes('Labdanum') || n.includes('Patchouli')
    );
    const warmth = Math.min(100, warmIngredients.reduce((sum, n) => sum + (state.formulaPercentages[n] || 0), 0) * 2);
    
    // Complexity - number of distinct ingredients
    const complexity = Math.min(100, state.selectedIngredients.length * 6);
    
    // Balance - pyramid balance score
    const balance = calculateBalanceScore();
    
    return { sillage, longevity, freshness, warmth, complexity, balance };
}

function calculateBalanceScore() {
    const top = state.selectedIngredients.filter(n => state.ingredientNotes[n] === 'top').length;
    const heart = state.selectedIngredients.filter(n => state.ingredientNotes[n] === 'heart').length;
    const base = state.selectedIngredients.filter(n => state.ingredientNotes[n] === 'base').length;
    
    if (top + heart + base === 0) return 0;
    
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

function drawSpiderGraph() {
    const canvas = document.getElementById('spiderGraph');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const metrics = calculateMetrics();
    
    // Clear canvas
    ctx.clearRect(0, 0, 400, 400);
    
    const cx = 200, cy = 200, r = 140;
    const axes = ['Sillage', 'Longevity', 'Freshness', 'Warmth', 'Complexity', 'Balance'];
    const n = axes.length;
    const angleStep = (2 * Math.PI) / n;
    
    // Draw background rings
    [0.25, 0.5, 0.75, 1].forEach(scale => {
        ctx.beginPath();
        axes.forEach((_, i) => {
            const angle = i * angleStep - Math.PI / 2;
            const x = cx + r * scale * Math.cos(angle);
            const y = cy + r * scale * Math.sin(angle);
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 1;
        ctx.stroke();
    });
    
    // Draw axis lines
    axes.forEach((_, i) => {
        const angle = i * angleStep - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + r * Math.cos(angle), cy + r * Math.sin(angle));
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        ctx.stroke();
    });
    
    // Draw data polygon
    ctx.beginPath();
    axes.forEach((axis, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const val = metrics[axis.toLowerCase()] / 100;
        const x = cx + r * val * Math.cos(angle);
        const y = cy + r * val * Math.sin(angle);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(201,168,76,0.15)';
    ctx.fill();
    ctx.strokeStyle = '#c9a84c';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Draw axis labels
    ctx.fillStyle = '#8a8799';
    ctx.font = '11px DM Sans';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    axes.forEach((axis, i) => {
        const angle = i * angleStep - Math.PI / 2;
        const x = cx + (r + 22) * Math.cos(angle);
        const y = cy + (r + 22) * Math.sin(angle);
        ctx.fillText(axis, x, y);
    });
    
    // Update metric pills
    const pillsContainer = document.getElementById('metricPills');
    pillsContainer.innerHTML = axes.map(axis => {
        const value = Math.round(metrics[axis.toLowerCase()]);
        return `<div class="metric-pill">${axis}: <span>${value}</span></div>`;
    }).join('');
}

function checkAndDisplayIFRA() {
    const warnings = checkIFRACompliance();
    const container = document.getElementById('ifraAlerts');
    
    if (warnings.length === 0) {
        container.innerHTML = '';
        return;
    }
    
    container.innerHTML = '<h3 style="margin: 2rem 0 1rem; color: var(--red);">IFRA Compliance Alerts</h3>' + 
        warnings.map(w => {
            const severity = w.severity === 'high' ? 'error' : 'warning';
            return `
                <div class="ifra-alert ifra-alert--${severity}">
                    <div class="ifra-alert-header">
                        <span class="ifra-alert-icon">⚠</span>
                        <span class="ifra-alert-ingredient">${w.ingredient}</span>
                        <span class="ifra-alert-current">${w.current.toFixed(1)}% used</span>
                        <span class="ifra-alert-limit">IFRA limit: ${w.limit}% (leave-on)</span>
                    </div>
                    <div class="ifra-alert-body">
                        ${w.message || `At ${w.current.toFixed(1)}% this exceeds the IFRA 51st Amendment Category 4 limit by ${(w.current / w.limit).toFixed(1)}×.`}
                    </div>
                    <div class="ifra-alert-actions">
                        <span class="ifra-fix-label">Recommended fix:</span>
                        <button class="ifra-fix-btn" onclick="window.applyIFRAFix('${w.ingredient}', ${w.limit})">
                            Reduce to ${w.limit}% ↓
                        </button>
                    </div>
                </div>
            `;
        }).join('');
}

window.applyIFRAFix = function(ingredientName, newValue) {
    const slider = document.querySelector(`[data-ingredient="${ingredientName}"]`);
    if (slider) {
        slider.value = newValue;
        state.formulaPercentages[ingredientName] = newValue;
        
        const valueEl = document.getElementById(`value-${ingredientName.replace(/\s/g, '-')}`);
        valueEl.textContent = newValue.toFixed(1) + '%';
        valueEl.className = 'formula-value';
        
        // Flash green
        const row = document.querySelector(`[data-ingredient="${ingredientName}"]`)?.closest('.formula-row');
        if (row) {
            row.classList.add('flash-accepted');
            setTimeout(() => row.classList.remove('flash-accepted'), 1200);
        }
        
        updateTotal();
        drawSpiderGraph();
        checkAndDisplayIFRA();
    }
};
