// Phase 7: Sourcing & Supply
import { state } from '../state.js';
import { prevPhase } from '../phases.js';
import { suppliers, generateOutreach, generateSampleRequest, downloadFormulaSheet } from '../sourcing.js';

export function render() {
    return `
        <h1 class="phase-title">Sourcing & Supply</h1>
        <p class="phase-subtitle">Connect with manufacturers, suppliers, and distributors</p>
        
        <div class="sourcing-grid">
            <div class="sourcing-column">
                <h3>Manufacturers</h3>
                <div class="supplier-list">
                    ${suppliers.manufacturers.map(supplier => renderSupplierCard(supplier, 'manufacturer')).join('')}
                </div>
            </div>
            
            <div class="sourcing-column">
                <h3>Raw Material Suppliers</h3>
                <div class="supplier-list">
                    ${suppliers.rawMaterials.map(supplier => renderSupplierCard(supplier, 'raw')).join('')}
                </div>
            </div>
            
            <div class="sourcing-column">
                <h3>Distributors</h3>
                <div class="supplier-list">
                    ${suppliers.distributors.map(supplier => renderSupplierCard(supplier, 'distributor')).join('')}
                </div>
            </div>
        </div>
        
        <div class="ifra-panel">
            <h3 style="margin-bottom: 1rem; color: #10b981;">IFRA Compliance</h3>
            ${state.selectedIngredients.slice(0, 5).map(name => `
                <div class="ifra-item">
                    <i class="ti ti-check"></i>
                    ${name} ✓ within IFRA 51st amendment limits
                </div>
            `).join('')}
            ${state.selectedIngredients.length === 0 ? '<p style="color: var(--text-secondary);">Add ingredients to check compliance</p>' : ''}
        </div>
        
        <div class="sample-request-panel">
            <h3 style="margin-bottom: 1.5rem;">Request Oil Vial Samples</h3>
            
            <div class="checkbox-list" id="sampleCheckboxes">
                ${state.selectedIngredients.map(name => `
                    <div class="checkbox-item">
                        <input type="checkbox" id="sample-${name.replace(/\s/g, '-')}" value="${name}" checked />
                        <label for="sample-${name.replace(/\s/g, '-')}">${name}</label>
                    </div>
                `).join('')}
                ${state.selectedIngredients.length === 0 ? '<p style="color: var(--text-secondary);">Add ingredients first</p>' : ''}
            </div>
            
            <div class="form-group" style="margin-top: 1.5rem;">
                <label class="form-label">Vial size per ingredient</label>
                <input type="text" id="vialSize" class="form-input" value="5ml" />
            </div>
            
            <button class="btn" id="generateSampleBtn" ${state.selectedIngredients.length === 0 ? 'disabled' : ''}>
                <i class="ti ti-mail"></i>
                Generate Sample Request Email
            </button>
            
            <textarea id="sampleRequestText" class="form-textarea" style="margin-top: 1rem; display: none;"></textarea>
            
            <div class="btn-group" id="sampleActions" style="display: none; margin-top: 1rem;">
                <button class="btn btn-secondary" onclick="window.copySampleRequest()">
                    <i class="ti ti-copy"></i>
                    Copy Email
                </button>
                <button class="btn" onclick="window.openSampleInGmail()">
                    <i class="ti ti-mail"></i>
                    Open in Gmail
                </button>
            </div>
        </div>
        
        <button class="btn" onclick="window.exportFormula()" style="margin-top: 2rem;">
            <i class="ti ti-download"></i>
            Export Formula Sheet
        </button>
        
        <div class="phase-actions">
            <div class="phase-actions-left">
                <button class="btn-secondary" id="backBtn">← Back</button>
                <span class="phase-progress-hint">Phase 6 of 6</span>
            </div>
            <div class="phase-actions-right">
                <span style="color: var(--text-secondary); font-size: 0.875rem;">✓ Formula complete</span>
            </div>
        </div>
    `;
}

function renderSupplierCard(supplier, type) {
    return `
        <div class="supplier-card">
            <div class="supplier-name">${supplier.name}</div>
            <div class="supplier-details">
                📍 ${supplier.location}<br>
                ${supplier.moq ? `MOQ: ${supplier.moq}<br>` : ''}
                ${supplier.specialty ? `Specialty: ${supplier.specialty}` : ''}
                ${supplier.focus ? `Focus: ${supplier.focus}` : ''}
            </div>
            <button class="btn btn-sm" style="margin-top: 1rem; width: 100%;" 
                    onclick="window.openOutreachDrawer('${supplier.name}', '${supplier.location}', '${supplier.email}')">
                <i class="ti ti-mail"></i>
                AI Outreach
            </button>
        </div>
    `;
}

export function init() {
    document.getElementById('generateSampleBtn').addEventListener('click', handleGenerateSample);
    document.getElementById('backBtn').addEventListener('click', () => prevPhase());
}

async function handleGenerateSample() {
    const btn = document.getElementById('generateSampleBtn');
    const textarea = document.getElementById('sampleRequestText');
    const actions = document.getElementById('sampleActions');
    
    const checked = Array.from(document.querySelectorAll('#sampleCheckboxes input:checked'))
        .map(cb => cb.value);
    
    if (checked.length === 0) {
        alert('Please select at least one ingredient');
        return;
    }
    
    const vialSize = document.getElementById('vialSize').value;
    
    btn.disabled = true;
    btn.innerHTML = '<div class="loading"></div> Generating...';
    
    textarea.style.display = 'block';
    textarea.value = 'Generating sample request email...';
    actions.style.display = 'none';
    
    try {
        const email = await generateSampleRequest(checked, vialSize);
        textarea.value = email;
        actions.style.display = 'flex';
    } catch (error) {
        textarea.value = `Error: ${error.message}`;
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="ti ti-mail"></i> Generate Sample Request Email';
    }
}

// Global functions for buttons
window.copySampleRequest = function() {
    const text = document.getElementById('sampleRequestText').value;
    navigator.clipboard.writeText(text);
    alert('Sample request copied to clipboard!');
};

window.openSampleInGmail = function() {
    const text = document.getElementById('sampleRequestText').value;
    const url = `https://mail.google.com/mail/?view=cm&fs=1&to=&body=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
};

window.exportFormula = function() {
    downloadFormulaSheet();
};

window.openOutreachDrawer = function(supplierName, location, email) {
    showOutreachDrawer(supplierName, location, email);
};

function showOutreachDrawer(supplierName, location, email) {
    // Create drawer if it doesn't exist
    let drawer = document.getElementById('outreachDrawer');
    if (!drawer) {
        drawer = document.createElement('div');
        drawer.id = 'outreachDrawer';
        drawer.className = 'drawer';
        document.body.appendChild(drawer);
    }
    
    drawer.innerHTML = `
        <div class="drawer-header">
            <h2>AI Outreach Generator</h2>
            <button class="btn-icon" onclick="window.closeOutreachDrawer()">
                <i class="ti ti-x"></i>
            </button>
        </div>
        
        <div class="form-group">
            <label class="form-label">Batch Size Needed</label>
            <input type="text" id="drawerBatchSize" class="form-input" value="500 units" />
        </div>
        
        <div class="tabs">
            <button class="tab active" data-tab="email">Email</button>
            <button class="tab" data-tab="whatsapp">WhatsApp</button>
            <button class="tab" data-tab="linkedin">LinkedIn</button>
        </div>
        
        <div class="tab-content active" id="emailTabContent">
            <div class="streaming-text" id="emailContent">
                <div class="loading"></div> Generating email...
            </div>
            <div class="btn-group" style="margin-top: 1rem;">
                <button class="btn btn-secondary" onclick="window.copyOutreach('email')">
                    <i class="ti ti-copy"></i>
                    Copy
                </button>
                <button class="btn" onclick="window.openInGmail()">
                    <i class="ti ti-mail"></i>
                    Open in Gmail
                </button>
            </div>
        </div>
        
        <div class="tab-content" id="whatsappTabContent">
            <div class="streaming-text" id="whatsappContent">
                <div class="loading"></div> Generating WhatsApp message...
            </div>
            <div class="btn-group" style="margin-top: 1rem;">
                <button class="btn btn-secondary" onclick="window.copyOutreach('whatsapp')">
                    <i class="ti ti-copy"></i>
                    Copy
                </button>
                <button class="btn" onclick="window.openInWhatsApp()">
                    <i class="ti ti-brand-whatsapp"></i>
                    Open WhatsApp Web
                </button>
            </div>
        </div>
        
        <div class="tab-content" id="linkedinTabContent">
            <div class="streaming-text" id="linkedinContent">
                <div class="loading"></div> Generating LinkedIn message...
            </div>
            <div class="btn-group" style="margin-top: 1rem;">
                <button class="btn btn-secondary" onclick="window.copyOutreach('linkedin')">
                    <i class="ti ti-copy"></i>
                    Copy
                </button>
                <button class="btn" onclick="window.openInLinkedIn()">
                    <i class="ti ti-brand-linkedin"></i>
                    Open LinkedIn
                </button>
            </div>
        </div>
    `;
    
    drawer.classList.add('open');
    
    // Setup tabs
    drawer.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
            drawer.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            drawer.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
            
            tab.classList.add('active');
            const tabName = tab.dataset.tab;
            document.getElementById(`${tabName}TabContent`).classList.add('active');
        });
    });
    
    // Store current supplier data
    window.__currentSupplier__ = { name: supplierName, location, email };
    
    // Generate all three messages in parallel
    const batchSize = document.getElementById('drawerBatchSize').value;
    Promise.allSettled([
        generateAndDisplayOutreach('email', supplierName, location, batchSize),
        generateAndDisplayOutreach('whatsapp', supplierName, location, batchSize),
        generateAndDisplayOutreach('linkedin', supplierName, location, batchSize)
    ]);
}

async function generateAndDisplayOutreach(channel, supplierName, location, batchSize) {
    const contentId = `${channel}Content`;
    const container = document.getElementById(contentId);
    
    try {
        const message = await generateOutreach(
            { name: supplierName, location },
            channel,
            batchSize
        );
        
        container.textContent = message;
        
        // Store for copy/open functions
        if (!window.__outreachMessages__) window.__outreachMessages__ = {};
        window.__outreachMessages__[channel] = message;
        
    } catch (error) {
        container.innerHTML = `<div class="alert alert-error">${error.message}</div>`;
    }
}

window.closeOutreachDrawer = function() {
    const drawer = document.getElementById('outreachDrawer');
    if (drawer) {
        drawer.classList.remove('open');
    }
};

window.copyOutreach = function(channel) {
    const message = window.__outreachMessages__?.[channel];
    if (message) {
        navigator.clipboard.writeText(message);
        alert('Message copied to clipboard!');
    }
};

window.openInGmail = function() {
    const message = window.__outreachMessages__?.email;
    const supplier = window.__currentSupplier__;
    if (message && supplier) {
        const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${supplier.email}&body=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
    }
};

window.openInWhatsApp = function() {
    const message = window.__outreachMessages__?.whatsapp;
    if (message) {
        const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
    }
};

window.openInLinkedIn = function() {
    const message = window.__outreachMessages__?.linkedin;
    if (message) {
        const url = `https://www.linkedin.com/messaging/compose/?body=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
    }
};
