// Ingredients Database & Management
import { state, setState } from './state.js';

export const ingredientsDatabase = [
    { name: 'Bergamot FCF', type: 'Natural', origin: 'Italy', note: 'top', description: 'Bright citrus with subtle floral undertones' },
    { name: 'Lemon', type: 'Natural', origin: 'Sicily', note: 'top', description: 'Sharp, clean, zesty freshness' },
    { name: 'Yuzu', type: 'Natural', origin: 'Japan', note: 'top', description: 'Tart citrus with grapefruit nuances' },
    { name: 'Rose Absolute', type: 'Absolute', origin: 'Bulgaria', note: 'heart', description: 'Deep, honeyed, velvety rose' },
    { name: 'Jasmine Sambac', type: 'Absolute', origin: 'India', note: 'heart', description: 'Creamy white floral, indolic' },
    { name: 'Geranium', type: 'Natural', origin: 'Egypt', note: 'heart', description: 'Green, rosy, slightly minty' },
    { name: 'Violet Leaf', type: 'Absolute', origin: 'France', note: 'heart', description: 'Green, cucumber-like, aquatic' },
    { name: 'Iris', type: 'Absolute', origin: 'Italy', note: 'heart', description: 'Powdery, elegant, lipstick-like' },
    { name: 'Cardamom', type: 'Natural', origin: 'Guatemala', note: 'heart', description: 'Spicy, warm, slightly sweet' },
    { name: 'Iso E Super', type: 'Synthetic', origin: 'IFF', note: 'base', description: 'Transparent woody, velvety' },
    { name: 'Ambroxan', type: 'Synthetic', origin: 'Firmenich', note: 'base', description: 'Amber, marine, musky' },
    { name: 'Vetiver', type: 'Natural', origin: 'Haiti', note: 'base', description: 'Earthy, woody, smoky roots' },
    { name: 'Musk Molecule', type: 'Synthetic', origin: 'Givaudan', note: 'base', description: 'Clean, skin-like, radiant' },
    { name: 'Oud', type: 'Natural', origin: 'Cambodia', note: 'base', description: 'Dark, resinous, animalic wood' },
    { name: 'Sandalwood', type: 'Natural', origin: 'Australia', note: 'base', description: 'Creamy, milky, soft wood' },
    { name: 'Patchouli', type: 'Natural', origin: 'Indonesia', note: 'base', description: 'Earthy, dark, slightly sweet' },
    { name: 'Labdanum', type: 'Absolute', origin: 'Spain', note: 'base', description: 'Amber, leathery, resinous' },
    { name: 'Benzoin', type: 'Absolute', origin: 'Laos', note: 'base', description: 'Vanilla-like, balsamic, sweet' }
];

export function searchIngredients(query) {
    const q = query.toLowerCase();
    return ingredientsDatabase.filter(ing =>
        ing.name.toLowerCase().includes(q) ||
        ing.type.toLowerCase().includes(q) ||
        ing.origin.toLowerCase().includes(q) ||
        ing.description.toLowerCase().includes(q)
    );
}

export function addIngredient(name) {
    if (!state.selectedIngredients.includes(name)) {
        const ingredient = ingredientsDatabase.find(i => i.name === name);
        if (ingredient) {
            setState({
                selectedIngredients: [...state.selectedIngredients, name],
                ingredientNotes: { ...state.ingredientNotes, [name]: ingredient.note },
                formulaPercentages: { ...state.formulaPercentages, [name]: 10 }
            });
            updateFormulaTray();
            return true;
        }
    }
    return false;
}

export function removeIngredient(name) {
    const newIngredients = state.selectedIngredients.filter(i => i !== name);
    const newNotes = { ...state.ingredientNotes };
    const newPercentages = { ...state.formulaPercentages };
    
    delete newNotes[name];
    delete newPercentages[name];
    
    setState({
        selectedIngredients: newIngredients,
        ingredientNotes: newNotes,
        formulaPercentages: newPercentages
    });
    updateFormulaTray();
}

export function updateFormulaTray() {
    const tray = document.getElementById('formulaTray');
    const count = document.getElementById('ingredientCount');
    
    if (state.selectedIngredients.length > 0) {
        count.textContent = state.selectedIngredients.length;
        tray.classList.add('visible');
    } else {
        tray.classList.remove('visible');
    }
}

export function getIngredientsByNote(note) {
    return state.selectedIngredients.filter(name => state.ingredientNotes[name] === note);
}

export function getTotalPercentage() {
    return Object.values(state.formulaPercentages).reduce((sum, val) => sum + val, 0);
}


// Expose database globally for assistant
if (typeof window !== 'undefined') {
    window.__INGREDIENTS_DB__ = ingredientsDatabase;
}
