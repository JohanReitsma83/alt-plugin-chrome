/**
 * Simple script to create placeholder icon files
 * This creates basic colored squares as temporary icons
 */

const fs = require('fs');
const path = require('path');

// Create a simple SVG icon (blue square with "A")
function createSVGIcon(size, text) {
    return `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" fill="#007bff"/>
  <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="${size * 0.6}" 
        fill="white" text-anchor="middle" dominant-baseline="middle">${text}</text>
</svg>`;
}

// Create icons directory if it doesn't exist
const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir, { recursive: true });
}

// Create SVG icons (Chrome can use SVG icons)
const icon16 = createSVGIcon(16, 'A');
const icon48 = createSVGIcon(48, 'A');
const icon128 = createSVGIcon(128, 'Alt');

// Write SVG files
fs.writeFileSync(path.join(iconsDir, 'icon16.svg'), icon16);
fs.writeFileSync(path.join(iconsDir, 'icon48.svg'), icon48);
fs.writeFileSync(path.join(iconsDir, 'icon128.svg'), icon128);

console.log('✅ Created SVG icon files in icons/ directory');
console.log('Note: Chrome extensions support SVG icons, so these will work fine!');
