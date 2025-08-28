/**
 * Build script for Alt Attribute Inspector Chrome Extension
 * Compiles TypeScript files and prepares the extension for distribution
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Configuration
const config = {
    sourceDir: './src',
    distDir: './dist',
    staticFiles: [
        'manifest.json',
        'README.md'
    ],
    iconFiles: [
        'icons/icon16.png',
        'icons/icon48.png',
        'icons/icon128.png'
    ]
};

// Ensure dist directory exists
function ensureDistDirectory() {
    if (!fs.existsSync(config.distDir)) {
        fs.mkdirSync(config.distDir, { recursive: true });
        console.log('✅ Created dist directory');
    }
}

// Copy static files
function copyStaticFiles() {
    config.staticFiles.forEach(file => {
        const sourcePath = path.join(__dirname, file);
        const destPath = path.join(__dirname, config.distDir, file);
        
        if (fs.existsSync(sourcePath)) {
            // Ensure destination directory exists
            const destDir = path.dirname(destPath);
            if (!fs.existsSync(destDir)) {
                fs.mkdirSync(destDir, { recursive: true });
            }
            
            fs.copyFileSync(sourcePath, destPath);
            console.log(`✅ Copied ${file}`);
        } else {
            console.warn(`⚠️  Warning: ${file} not found`);
        }
    });
}

// Copy icon files
function copyIconFiles() {
    const iconDir = path.join(__dirname, config.distDir, 'icons');
    if (!fs.existsSync(iconDir)) {
        fs.mkdirSync(iconDir, { recursive: true });
    }
    
    config.iconFiles.forEach(file => {
        const sourcePath = path.join(__dirname, file);
        const destPath = path.join(__dirname, config.distDir, file);
        
        if (fs.existsSync(sourcePath)) {
            fs.copyFileSync(sourcePath, destPath);
            console.log(`✅ Copied ${file}`);
        } else {
            console.warn(`⚠️  Warning: ${file} not found`);
        }
    });
}

// Compile TypeScript files
function compileTypeScript() {
    try {
        console.log('🔨 Compiling TypeScript files...');
        
        // Use the tsconfig.json configuration
        execSync('npx tsc', { stdio: 'inherit' });
        console.log('✅ Compiled TypeScript files');
        
    } catch (error) {
        console.error('❌ TypeScript compilation failed:', error.message);
        process.exit(1);
    }
}

// Update manifest.json to reference compiled JS files
function updateManifest() {
    const manifestPath = path.join(__dirname, config.distDir, 'manifest.json');
    
    if (fs.existsSync(manifestPath)) {
        let manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        
        // Update content script reference
        manifest.content_scripts[0].js = ['content.js'];
        
        // Remove popup reference since we're using background script now
        if (manifest.action.default_popup) {
            delete manifest.action.default_popup;
        }
        
        fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
        console.log('✅ Updated manifest.json references');
    }
}

// Main build function
function build() {
    console.log('🚀 Starting build process...\n');
    
    try {
        ensureDistDirectory();
        copyStaticFiles();
        copyIconFiles();
        compileTypeScript();
        updateManifest();
        
        console.log('\n🎉 Build completed successfully!');
        console.log(`📁 Extension files are ready in: ${path.resolve(config.distDir)}`);
        console.log('\n📋 Next steps:');
        console.log('1. Open Chrome and go to chrome://extensions/');
        console.log('2. Enable Developer Mode');
        console.log('3. Click "Load Unpacked" and select the dist/ folder');
        console.log('4. Pin the extension to your toolbar');
        
    } catch (error) {
        console.error('\n❌ Build failed:', error.message);
        process.exit(1);
    }
}

// Run build if this script is executed directly
if (require.main === module) {
    build();
}

module.exports = { build };
