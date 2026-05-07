// Sourcing & Outreach Management
import { state } from './state.js';
import { singleGroq } from './api.js';

export const suppliers = {
    manufacturers: [
        {
            name: 'Cosmetic Solutions',
            location: 'Florida, USA',
            moq: '500 units',
            specialty: 'Private label EDP',
            email: 'sales@cosmeticsolutions.com',
            website: 'cosmeticsolutions.com'
        },
        {
            name: 'Eurofragrance',
            location: 'Barcelona, Spain',
            moq: '1000 units',
            specialty: 'Fine fragrance',
            email: 'export@eurofragrance.es',
            website: 'eurofragrance.com'
        },
        {
            name: 'Alpha Aromatics',
            location: 'Pittsburgh, USA',
            moq: '250 units',
            specialty: 'Custom blends',
            email: 'info@alphaaromatics.com',
            website: 'alphaaromatics.com'
        }
    ],
    rawMaterials: [
        {
            name: 'Hermitage Oils',
            location: 'United Kingdom',
            moq: '100g per material',
            specialty: 'Natural botanicals',
            email: 'sales@hermitageoils.com',
            website: 'hermitageoils.com'
        },
        {
            name: 'Vigon International',
            location: 'Pennsylvania, USA',
            moq: '1kg per material',
            specialty: 'Aroma chemicals',
            email: 'customerservice@vigon.com',
            website: 'vigon.com'
        },
        {
            name: 'Berjé',
            location: 'New Jersey, USA',
            moq: '500g per material',
            specialty: 'Citrus oils',
            email: 'sales@berje.com',
            website: 'berje.com'
        }
    ],
    distributors: [
        {
            name: 'Jovoy Paris',
            location: 'Europe',
            focus: 'Niche fragrance',
            market: 'High-end boutiques',
            email: 'contact@jovoy.com',
            website: 'jovoy.com'
        },
        {
            name: 'Luckyscent',
            location: 'California, USA',
            focus: 'Indie brands',
            market: 'Online + retail',
            email: 'info@luckyscent.com',
            website: 'luckyscent.com'
        },
        {
            name: 'Twisted Lily',
            location: 'Colorado, USA',
            focus: 'Artisan perfumes',
            market: 'Curated selection',
            email: 'hello@twistedlily.com',
            website: 'twistedlily.com'
        }
    ]
};

export async function generateOutreach(supplier, channel, batchSize) {
    const ingredientList = state.selectedIngredients.slice(0, 5).join(', ');
    
    const systemPrompt = `You are an expert B2B outreach copywriter for the fragrance industry. Write concise, professional, warm messages that feel human and personalized. Always mention specific ingredients, the brand name, and a clear call-to-action.`;
    
    let userPrompt = '';
    
    if (channel === 'email') {
        userPrompt = `Write a professional email to ${supplier.name} in ${supplier.location} for ${state.fragranceName}, a niche fragrance brand. We're interested in sourcing ${ingredientList}. Our initial order would be ${batchSize}. Ask about pricing, lead times, MOQ, and sample availability. Include a subject line. Keep it under 200 words.`;
    } else if (channel === 'whatsapp') {
        userPrompt = `Write a brief WhatsApp message to ${supplier.name} for ${state.fragranceName}. We need ${ingredientList} for our new collection (${batchSize} to start). Keep it friendly, direct, under 100 words. Ask if they're available for a quick chat about pricing and samples.`;
    } else if (channel === 'linkedin') {
        userPrompt = `Write a LinkedIn connection message to ${supplier.name} for ${state.fragranceName}, a niche fragrance brand. We're sourcing ${ingredientList} for our launch (${batchSize}). Keep it professional but warm, under 150 words. Express interest in partnership.`;
    }
    
    const message = await singleGroq(
        [{ role: 'user', content: userPrompt }],
        systemPrompt
    );
    
    return message;
}

export async function generateSampleRequest(selectedIngredients, vialSize) {
    const systemPrompt = `You are an expert B2B email writer for the fragrance industry. Write professional, concise sample request emails that suppliers take seriously.`;
    
    const userPrompt = `Write a professional sample request email to fragrance raw material suppliers. Brand: ${state.fragranceName}. We need ${vialSize} vials of: ${selectedIngredients.join(', ')}. We're a serious indie perfume brand evaluating suppliers for ongoing orders. Ask for pricing per kg, lead time, spec sheets, and SDS. Include subject line. Keep under 250 words.`;
    
    const message = await singleGroq(
        [{ role: 'user', content: userPrompt }],
        systemPrompt
    );
    
    return message;
}

export function exportFormulaSheet() {
    let sheet = `FRAGRANCE FORMULA SHEET\n`;
    sheet += `${'='.repeat(50)}\n\n`;
    sheet += `Fragrance Name: ${state.fragranceName}\n`;
    sheet += `Created: ${new Date().toLocaleDateString()}\n\n`;
    
    sheet += `INSPIRATION\n`;
    sheet += `${'-'.repeat(50)}\n`;
    sheet += `${state.inspirationText || 'Not specified'}\n\n`;
    
    if (state.selectedAccords.length > 0) {
        sheet += `Accords: ${state.selectedAccords.join(', ')}\n\n`;
    }
    
    sheet += `FORMULA\n`;
    sheet += `${'-'.repeat(50)}\n`;
    
    ['top', 'heart', 'base'].forEach(note => {
        const ingredients = state.selectedIngredients.filter(name => 
            state.ingredientNotes[name] === note
        );
        
        if (ingredients.length > 0) {
            sheet += `\n${note.toUpperCase()} NOTES:\n`;
            ingredients.forEach(name => {
                const pct = state.formulaPercentages[name] || 0;
                sheet += `  ${name.padEnd(30)} ${pct.toFixed(2)}%\n`;
            });
        }
    });
    
    const total = Object.values(state.formulaPercentages).reduce((sum, val) => sum + val, 0);
    sheet += `\nTOTAL: ${total.toFixed(2)}%\n\n`;
    
    sheet += `CONCENTRATION\n`;
    sheet += `${'-'.repeat(50)}\n`;
    sheet += `${state.concentration ? state.concentration.toUpperCase() : 'Not selected'}\n\n`;
    
    sheet += `BOTTLE DESIGN\n`;
    sheet += `${'-'.repeat(50)}\n`;
    sheet += `Style: ${state.bottleStyle || 'Not selected'}\n`;
    sheet += `Brand Tone: ${state.brandTone || 'Not specified'}\n\n`;
    
    sheet += `SUPPLIERS\n`;
    sheet += `${'-'.repeat(50)}\n`;
    sheet += `Manufacturers: ${suppliers.manufacturers.map(s => s.name).join(', ')}\n`;
    sheet += `Raw Materials: ${suppliers.rawMaterials.map(s => s.name).join(', ')}\n`;
    sheet += `Distributors: ${suppliers.distributors.map(s => s.name).join(', ')}\n`;
    
    return sheet;
}

export function downloadFormulaSheet() {
    const sheet = exportFormulaSheet();
    const blob = new Blob([sheet], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.fragranceName.replace(/\s+/g, '-')}-formula.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
