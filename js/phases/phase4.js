// Phase 5: Concentration
import { state, setState } from '../state.js';
import { nextPhase, prevPhase } from '../phases.js';
import { calculateBatchCost } from '../formula.js';

const concentrations = [
    { id: 'parfum', name: 'Parfum', range: '20–30%', longevity: '8–12 hours', width: 100 },
    { id: 'edp', name: 'Eau de Parfum', range: '15–20%', longevity: '6–8 hours', width: 75 },
    { id: 'edt', name: 'Eau de Toilette', range: '5–15%', longevity: '3–5 hours', width: 50 },
    { id: 'edc', name: 'Eau de Cologne', range: '2–5%', longevity: '1–2 hours', width: 25 }
];

export function render() {
    return `
        <h1 class="phase-title">Concentration</h1>
        <p class="phase-subtitle">Choose the strength and longevity of your fragrance</p>
        
        <div class="concentration-grid">
            ${concentrations.map(conc => `
                <div class="card concentration-card ${state.concentration === conc.id ? 'selected' : ''}" 
                     data-concentration="${conc.id}">
                    <div class="concentration-title">${conc.name}</div>
                    <div class="concentration-details">
                        ${conc.range} concentration<br>
                        ${conc.longevity} longevity
                    </div>
                    <div class="longevity-bar">
                        <div class="longevity-fill" style="width: ${conc.width}%"></div>
                    </div>
                </div>
            `).join('')}
        </div>
        
        <div class="ai-box" style="margin-top: 2rem;">
            <div class="ai-box-title">
                <i class="ti ti-bulb"></i>
                AI Recommendation
            </div>
            <div class="ai-box-content">
                For your woody-citrus profile, Eau de Parfum (EDP) is the industry standard. It provides enough concentration for the base notes to develop fully on skin while maintaining the freshness of your citrus top notes.
            </div>
        </div>
        
        <div class="batch-calculator" id="batchCalculator" style="display: none;">
            <h3 style="margin-bottom: 1.5rem;">Batch Cost Calculator</h3>
            
            <div class="form-group">
                <label class="form-label">Number of Units (100ml bottles)</label>
                <input type="number" id="batchUnits" class="form-input" value="100" min="1" />
            </div>
            
            <div id="costBreakdown"></div>
        </div>
        
        <div class="phase-actions">
            <div class="phase-actions-left">
                <button class="btn-secondary" id="backBtn">← Back</button>
                <span class="phase-progress-hint">Phase 4 of 6</span>
            </div>
            <div class="phase-actions-right">
                <button class="btn-primary" id="continueBtn">Continue →</button>
            </div>
        </div>
    `;
}

export function init() {
    document.querySelectorAll('.concentration-card').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.concentration-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            const concentration = card.dataset.concentration;
            setState({ concentration });
            showBatchCalculator(concentration);
        });
    });
    
    if (state.concentration) {
        showBatchCalculator(state.concentration);
    }
    
    document.getElementById('backBtn').addEventListener('click', () => prevPhase());
    document.getElementById('continueBtn').addEventListener('click', () => nextPhase());
}

function showBatchCalculator(concentration) {
    const calculator = document.getElementById('batchCalculator');
    calculator.style.display = 'block';
    
    const unitsInput = document.getElementById('batchUnits');
    
    const updateCosts = () => {
        const units = parseInt(unitsInput.value) || 100;
        const costs = calculateBatchCost(concentration, units);
        
        document.getElementById('costBreakdown').innerHTML = `
            <div class="calculator-row">
                <span>Fragrance Oils</span>
                <span>$${costs.ingredientCost.toFixed(2)}</span>
            </div>
            <div class="calculator-row">
                <span>Alcohol/Carrier</span>
                <span>$${costs.alcoholCost.toFixed(2)}</span>
            </div>
            <div class="calculator-row">
                <span>Bottle & Packaging</span>
                <span>$${costs.bottleCost.toFixed(2)}</span>
            </div>
            <div class="calculator-row">
                <span><strong>Cost per 100ml</strong></span>
                <span><strong>$${costs.costPer100ml.toFixed(2)}</strong></span>
            </div>
            <div class="calculator-row" style="border-top: 2px solid var(--border); padding-top: 1rem; margin-top: 1rem;">
                <span><strong>Total for ${units} units</strong></span>
                <span><strong>$${costs.totalCost.toFixed(2)}</strong></span>
            </div>
            <div class="calculator-row" style="color: var(--primary);">
                <span>Suggested Retail (5× markup)</span>
                <span>$${costs.suggestedRetail.toFixed(2)}</span>
            </div>
            <div class="calculator-row" style="color: #10b981;">
                <span>Profit Margin per Unit</span>
                <span>$${costs.margin.toFixed(2)}</span>
            </div>
        `;
    };
    
    unitsInput.addEventListener('input', updateCosts);
    updateCosts();
}
