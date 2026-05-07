// Global State Management
export const state = {
    currentPhase: 3,
    fragranceName: "Untitled Fragrance",
    
    // Phase 1: Inspiration
    selectedAccords: [],
    inspirationText: "",
    olfactiveProfile: "",
    
    // Phase 2: Ingredients
    selectedIngredients: [],
    
    // Phase 3: Notes Pyramid
    ingredientNotes: {}, // { ingredientName: "top"|"heart"|"base" }
    
    // Phase 4: Formula Balance
    formulaPercentages: {}, // { ingredientName: percentage }
    carrierSolvent: "ethanol",
    
    // Phase 5: Concentration
    concentration: null,
    batchSize: 100,
    
    // Phase 6: Bottle Design
    bottleStyle: null,
    brandTone: null,
    colorPalette: null,
    labelCopy: {
        name: "",
        house: "",
        tagline: "",
        description: ""
    },
    
    // Phase 7: Sourcing
    selectedSuppliers: [],
    
    // AI Assistant
    assistantHistory: [],
    
    // Metadata
    lastSaved: null,
    sessionId: null
};

// State mutation wrapper with auto-save
export function setState(updates) {
    Object.assign(state, updates);
    saveSession();
}

// Save session to localStorage
export function saveSession() {
    const sessionData = {
        ...state,
        lastSaved: new Date().toISOString()
    };
    localStorage.setItem("fragrance_session", JSON.stringify(sessionData));
    state.lastSaved = sessionData.lastSaved;
}

// Load session from localStorage
export function loadSession() {
    const saved = localStorage.getItem("fragrance_session");
    if (saved) {
        try {
            const sessionData = JSON.parse(saved);
            Object.assign(state, sessionData);
            return true;
        } catch (e) {
            console.error("Failed to load session:", e);
            return false;
        }
    }
    return false;
}

// Clear session
export function clearSession() {
    localStorage.removeItem("fragrance_session");
    location.reload();
}

// Build dynamic system prompt for AI
export function buildSystemPrompt() {
    const phaseNames = [
        "", "Inspiration", "Ingredients", "Notes Pyramid", 
        "Formula Balance", "Concentration", "Bottle Design", "Sourcing"
    ];
    
    let prompt = `You are an expert perfumer and fragrance consultant. You're helping create a fragrance called "${state.fragranceName}".

Current Phase: ${phaseNames[state.currentPhase]}

`;

    if (state.selectedAccords.length > 0) {
        prompt += `Selected Accords: ${state.selectedAccords.join(", ")}\n`;
    }
    
    if (state.inspirationText) {
        prompt += `Inspiration: ${state.inspirationText}\n`;
    }
    
    if (state.olfactiveProfile) {
        prompt += `Olfactive Profile: ${state.olfactiveProfile}\n`;
    }
    
    if (state.selectedIngredients.length > 0) {
        prompt += `\nSelected Ingredients:\n`;
        state.selectedIngredients.forEach(name => {
            const note = state.ingredientNotes[name] || "unplaced";
            const pct = state.formulaPercentages[name] || 0;
            prompt += `- ${name} (${note} note, ${pct}%)\n`;
        });
    }
    
    if (state.concentration) {
        prompt += `\nConcentration: ${state.concentration}\n`;
    }
    
    if (state.bottleStyle) {
        prompt += `Bottle Style: ${state.bottleStyle}\n`;
    }
    
    if (state.brandTone) {
        prompt += `Brand Tone: ${state.brandTone}\n`;
    }
    
    prompt += `\nProvide expert, concise, actionable advice. Be creative but grounded in perfumery principles.`;
    
    return prompt;
}

// Export state for debugging
if (typeof window !== 'undefined') {
    window.__FRAGRANCE_STATE__ = state;
}
