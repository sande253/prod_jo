// SVG Bottle Definitions
export const bottles = {
    minimal: {
        name: 'Minimal Column',
        subtitle: 'modern, unisex',
        svg: `<svg viewBox="0 0 100 150" class="bottle-svg">
            <defs>
                <linearGradient id="grad-minimal" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:currentColor;stop-opacity:0.4" />
                    <stop offset="100%" style="stop-color:currentColor;stop-opacity:0.2" />
                </linearGradient>
            </defs>
            <rect x="35" y="20" width="30" height="110" fill="url(#grad-minimal)" stroke="currentColor" stroke-width="2" rx="2"/>
            <rect x="42" y="10" width="16" height="15" fill="currentColor" opacity="0.6" rx="1"/>
            <line x1="35" y1="60" x2="65" y2="60" stroke="currentColor" opacity="0.3" stroke-width="1"/>
            <line x1="35" y1="90" x2="65" y2="90" stroke="currentColor" opacity="0.3" stroke-width="1"/>
        </svg>`
    },
    
    oval: {
        name: 'Oval Flacon',
        subtitle: 'classic, feminine',
        svg: `<svg viewBox="0 0 100 150" class="bottle-svg">
            <defs>
                <radialGradient id="grad-oval">
                    <stop offset="0%" style="stop-color:currentColor;stop-opacity:0.5" />
                    <stop offset="100%" style="stop-color:currentColor;stop-opacity:0.2" />
                </radialGradient>
            </defs>
            <ellipse cx="50" cy="80" rx="25" ry="45" fill="url(#grad-oval)" stroke="currentColor" stroke-width="2"/>
            <rect x="42" y="10" width="16" height="25" fill="currentColor" opacity="0.6" rx="2"/>
            <ellipse cx="50" cy="70" rx="15" ry="25" fill="none" stroke="currentColor" opacity="0.2" stroke-width="1"/>
        </svg>`
    },
    
    faceted: {
        name: 'Faceted Cut',
        subtitle: 'luxury, bold',
        svg: `<svg viewBox="0 0 100 150" class="bottle-svg">
            <defs>
                <linearGradient id="grad-faceted" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" style="stop-color:currentColor;stop-opacity:0.3" />
                    <stop offset="50%" style="stop-color:currentColor;stop-opacity:0.5" />
                    <stop offset="100%" style="stop-color:currentColor;stop-opacity:0.3" />
                </linearGradient>
            </defs>
            <polygon points="50,20 70,40 70,120 30,120 30,40" fill="url(#grad-faceted)" stroke="currentColor" stroke-width="2"/>
            <polygon points="50,20 60,40 60,120 40,120 40,40" fill="currentColor" opacity="0.2"/>
            <rect x="42" y="5" width="16" height="20" fill="currentColor" opacity="0.6" rx="1"/>
            <line x1="30" y1="60" x2="70" y2="60" stroke="currentColor" opacity="0.4" stroke-width="1"/>
            <line x1="35" y1="90" x2="65" y2="90" stroke="currentColor" opacity="0.4" stroke-width="1"/>
        </svg>`
    },
    
    curved: {
        name: 'Curved Torso',
        subtitle: 'sensual, editorial',
        svg: `<svg viewBox="0 0 100 150" class="bottle-svg">
            <defs>
                <linearGradient id="grad-curved" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style="stop-color:currentColor;stop-opacity:0.4" />
                    <stop offset="50%" style="stop-color:currentColor;stop-opacity:0.3" />
                    <stop offset="100%" style="stop-color:currentColor;stop-opacity:0.5" />
                </linearGradient>
            </defs>
            <path d="M 35 20 Q 30 50 32 80 Q 33 110 35 120 L 65 120 Q 67 110 68 80 Q 70 50 65 20 Z" 
                  fill="url(#grad-curved)" stroke="currentColor" stroke-width="2"/>
            <path d="M 40 25 Q 38 50 39 80 Q 40 110 41 115 L 59 115 Q 60 110 61 80 Q 62 50 60 25 Z" 
                  fill="currentColor" opacity="0.2"/>
            <rect x="42" y="8" width="16" height="18" fill="currentColor" opacity="0.6" rx="2"/>
        </svg>`
    },
    
    square: {
        name: 'Square Block',
        subtitle: 'streetwear, gender-neutral',
        svg: `<svg viewBox="0 0 100 150" class="bottle-svg">
            <defs>
                <linearGradient id="grad-square" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:currentColor;stop-opacity:0.5" />
                    <stop offset="100%" style="stop-color:currentColor;stop-opacity:0.3" />
                </linearGradient>
            </defs>
            <rect x="30" y="25" width="40" height="100" fill="url(#grad-square)" stroke="currentColor" stroke-width="2" rx="3"/>
            <rect x="35" y="30" width="30" height="90" fill="currentColor" opacity="0.2" rx="2"/>
            <rect x="40" y="10" width="20" height="20" fill="currentColor" opacity="0.6" rx="2"/>
            <line x1="30" y1="65" x2="70" y2="65" stroke="currentColor" opacity="0.3" stroke-width="1"/>
            <line x1="30" y1="95" x2="70" y2="95" stroke="currentColor" opacity="0.3" stroke-width="1"/>
        </svg>`
    },
    
    round: {
        name: 'Round Globe',
        subtitle: 'playful, niche',
        svg: `<svg viewBox="0 0 100 150" class="bottle-svg">
            <defs>
                <radialGradient id="grad-round">
                    <stop offset="30%" style="stop-color:currentColor;stop-opacity:0.6" />
                    <stop offset="100%" style="stop-color:currentColor;stop-opacity:0.2" />
                </radialGradient>
            </defs>
            <circle cx="50" cy="75" r="35" fill="url(#grad-round)" stroke="currentColor" stroke-width="2"/>
            <circle cx="50" cy="75" r="25" fill="none" stroke="currentColor" opacity="0.2" stroke-width="1"/>
            <rect x="42" y="10" width="16" height="30" fill="currentColor" opacity="0.6" rx="2"/>
            <circle cx="50" cy="75" r="10" fill="currentColor" opacity="0.3"/>
        </svg>`
    }
};

export const colorPalettes = {
    noir: {
        name: 'Noir',
        primary: '#1a1a1a',
        secondary: '#2d2d2d',
        accent: '#ffffff'
    },
    boudoir: {
        name: 'Boudoir',
        primary: '#8b4789',
        secondary: '#d4a5d4',
        accent: '#ffd700'
    },
    nordic: {
        name: 'Nordic',
        primary: '#e8f4f8',
        secondary: '#b8d4e0',
        accent: '#4a7c8c'
    },
    desert: {
        name: 'Desert',
        primary: '#d4a574',
        secondary: '#e8d4b8',
        accent: '#8b6f47'
    },
    ocean: {
        name: 'Ocean',
        primary: '#2c5f7c',
        secondary: '#4a8fb0',
        accent: '#7ec8e3'
    },
    verdant: {
        name: 'Verdant',
        primary: '#3d5a3d',
        secondary: '#6b8e6b',
        accent: '#a8d5a8'
    }
};

export const brandTones = [
    { id: 'niche-luxury', name: 'Niche Luxury', description: 'Exclusive, refined, editorial' },
    { id: 'indie-artisan', name: 'Indie Artisan', description: 'Handcrafted, authentic, personal' },
    { id: 'streetwear', name: 'Streetwear', description: 'Bold, urban, gender-neutral' },
    { id: 'clinical-wellness', name: 'Clinical Wellness', description: 'Clean, minimal, therapeutic' },
    { id: 'romantic', name: 'Romantic', description: 'Dreamy, poetic, nostalgic' },
    { id: 'avant-garde', name: 'Avant-Garde', description: 'Experimental, conceptual, provocative' }
];
