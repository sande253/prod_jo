// Main Application Initialization
import { state, loadSession, saveSession } from './state.js';
import { initStepper, goToPhase } from './phases.js';
import { initAssistant, updateQuickChips } from './assistant.js';
import { updateFormulaTray } from './ingredients.js';
import { checkApiStatus } from './api.js';

document.addEventListener('DOMContentLoaded', async () => {
    console.log('🌸 Fragrance Studio initializing...');
    
    // Check API status
    const hasApiKey = await checkApiStatus();
    if (!hasApiKey) {
        console.warn('⚠️ Groq API key not configured in .env file');
    }
    
    // Check for saved session
    const hasSavedSession = localStorage.getItem('fragrance_session');
    if (hasSavedSession) {
        showRestoreBanner();
    }
    
    // Initialize components
    initStepper();
    initAssistant();
    initNavbar();
    initFormulaTray();
    initChatBubble();
    
    // Render initial phase
    goToPhase(state.currentPhase);
    
    console.log('✨ Fragrance Studio ready');
});

function initChatBubble() {
    const bubble = document.getElementById('chatBubble');
    const sidebar = document.getElementById('assistantSidebar');
    
    bubble.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
    });
    
    // Close sidebar when clicking toggle button
    document.getElementById('toggleSidebar').addEventListener('click', () => {
        sidebar.classList.add('collapsed');
    });
}

function initNavbar() {
    const nameInput = document.getElementById('fragranceName');
    
    nameInput.addEventListener('blur', () => {
        state.fragranceName = nameInput.textContent.trim() || 'Untitled Fragrance';
        saveSession();
    });
    
    nameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            nameInput.blur();
        }
    });
    
    document.getElementById('saveSession').addEventListener('click', () => {
        saveSession();
        showNotification('Session saved!');
    });
}

function initFormulaTray() {
    document.getElementById('viewFormula').addEventListener('click', () => {
        goToPhase(4); // Go to Formula Balance phase
    });
    
    updateFormulaTray();
}

function showRestoreBanner() {
    const banner = document.getElementById('restoreBanner');
    banner.style.display = 'block';
    
    document.getElementById('restoreSession').addEventListener('click', () => {
        if (loadSession()) {
            banner.style.display = 'none';
            goToPhase(state.currentPhase);
            updateFormulaTray();
            showNotification('Session restored!');
        }
    });
    
    document.getElementById('dismissBanner').addEventListener('click', () => {
        banner.style.display = 'none';
    });
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'alert alert-success';
    notification.style.position = 'fixed';
    notification.style.top = '5rem';
    notification.style.right = '2rem';
    notification.style.zIndex = '300';
    notification.innerHTML = `<i class="ti ti-check"></i> ${message}`;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// Global error handler
window.addEventListener('error', (e) => {
    console.error('Global error:', e.error);
});

// Export for debugging
window.__APP__ = {
    state,
    saveSession,
    loadSession
};
