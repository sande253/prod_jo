// Phase Navigation & Stepper
import { state, setState } from './state.js';

const phaseNames = [
    "", "Inspiration", "Build Your Formula", "Formula Balance",
    "Concentration", "Bottle Design", "Sourcing"
];

export function initStepper() {
    const stepper = document.getElementById('stepper');
    
    for (let i = 1; i <= 6; i++) {
        const step = document.createElement('div');
        step.className = i === 1 ? 'step active' : 'step future';
        step.dataset.phase = i;
        
        const circle = document.createElement('div');
        circle.className = 'step-circle';
        circle.textContent = i;
        
        const label = document.createElement('div');
        label.className = 'step-label';
        label.textContent = phaseNames[i];
        
        step.appendChild(circle);
        step.appendChild(label);
        step.addEventListener('click', () => handleStepClick(i));
        
        stepper.appendChild(step);
    }
}

function handleStepClick(phase) {
    const step = document.querySelector(`.step[data-phase="${phase}"]`);
    if (step.classList.contains('completed') || step.classList.contains('active')) {
        goToPhase(phase);
    }
}

export function goToPhase(phase) {
    setState({ currentPhase: phase });
    updateStepper();
    updatePhaseBadge();
    renderCurrentPhase();
}

export function nextPhase() {
    if (state.currentPhase < 6) {
        goToPhase(state.currentPhase + 1);
    }
}

export function prevPhase() {
    if (state.currentPhase > 1) {
        goToPhase(state.currentPhase - 1);
    }
}

function updateStepper() {
    document.querySelectorAll('.step').forEach(step => {
        const phase = parseInt(step.dataset.phase);
        step.classList.remove('completed', 'active', 'future');
        
        const circle = step.querySelector('.step-circle');
        
        if (phase < state.currentPhase) {
            step.classList.add('completed');
            circle.textContent = '✓';
        } else if (phase === state.currentPhase) {
            step.classList.add('active');
            circle.textContent = phase;
        } else {
            step.classList.add('future');
            circle.textContent = phase;
        }
    });
    
    const progress = ((state.currentPhase - 1) / 5) * 100;
    document.getElementById('stepProgress').style.width = progress + '%';
}

function updatePhaseBadge() {
    document.getElementById('phaseBadge').textContent = phaseNames[state.currentPhase];
}

function renderCurrentPhase() {
    const container = document.getElementById('phaseContainer');
    container.innerHTML = '';
    
    const phase = document.createElement('div');
    phase.className = 'phase';
    phase.id = `phase${state.currentPhase}`;
    
    // Import and render the appropriate phase
    import(`./phases/phase${state.currentPhase}.js`)
        .then(module => {
            phase.innerHTML = module.render();
            container.appendChild(phase);
            if (module.init) module.init();
        })
        .catch(err => {
            console.error('Failed to load phase:', err);
            phase.innerHTML = `<h1 class="phase-title">Phase ${state.currentPhase}</h1><p>Coming soon...</p>`;
            container.appendChild(phase);
        });
}

export { phaseNames };


// Expose globally for inline handlers
if (typeof window !== 'undefined') {
    window.goToPhase = goToPhase;
}
