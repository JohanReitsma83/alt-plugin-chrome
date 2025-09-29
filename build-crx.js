/**
 * Build script for creating CRX files and ZIP packages
 * Supports both Chrome Web Store (ZIP) and self-distribution (CRX) formats
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Building extension packages (ZIP + CRX)...\n');

// Configuration
const config = {
    sourceDir: './store-ready',
    outputDir: './packages',
    extensionName: 'alt-attribute-inspector',
    version: '1.0.0'
};

// Ensure packages directory exists
function ensurePackagesDirectory() {
    if (!fs.existsSync(config.outputDir)) {
        fs.mkdirSync(config.outputDir, { recursive: true });
        console.log('✅ Created packages directory');
    }
}

// Create ZIP package (for Chrome Web Store)
function createZipPackage() {
    console.log('📦 Creating ZIP package for Chrome Web Store...');
    
    const zipName = `${config.extensionName}-store-v${config.version}.zip`;
    const zipPath = path.join(config.outputDir, zipName);
    
    try {
        if (process.platform === 'win32') {
            execSync(`powershell -command "Compress-Archive -Path '${config.sourceDir}/*' -DestinationPath '${zipPath}' -Force"`, { stdio: 'inherit' });
        } else {
            execSync(`cd ${config.sourceDir} && zip -r ../${zipPath} .`, { stdio: 'inherit' });
        }
        console.log(`✅ ZIP package created: ${zipName}`);
        return zipPath;
    } catch (error) {
        console.error('❌ ZIP creation failed:', error.message);
        return null;
    }
}

// Create CRX package (for self-distribution)
function createCrxPackage() {
    console.log('🔧 Creating CRX package for self-distribution...');
    
    const crxName = `${config.extensionName}-v${config.version}.crx`;
    const pemName = `${config.extensionName}-v${config.version}.pem`;
    const crxPath = path.join(config.outputDir, crxName);
    const pemPath = path.join(config.outputDir, pemName);
    
    try {
        // Check if we have a private key from previous builds
        const existingPem = fs.readdirSync(config.outputDir).find(file => file.endsWith('.pem'));
        const keyFile = existingPem ? path.join(config.outputDir, existingPem) : '';
        
        // Use Chrome's pack extension functionality
        // Note: This requires Chrome to be installed and accessible
        const chromeCommand = process.platform === 'win32' 
            ? '"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"'
            : process.platform === 'darwin'
            ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
            : 'google-chrome';
        
        // Create a temporary script to pack the extension
        const packScript = `
const { execSync } = require('child_process');
const path = require('path');

// Navigate to Chrome extensions page and pack extension
// This is a simplified approach - in practice, you'd use Chrome's extension API
console.log('Note: CRX creation requires manual steps in Chrome browser');
console.log('1. Open chrome://extensions/');
console.log('2. Enable Developer mode');
console.log('3. Click "Pack extension"');
console.log('4. Select directory: ${config.sourceDir}');
console.log('5. Use existing key: ${keyFile || 'Leave empty for new key'}');
console.log('6. Save CRX and PEM files to: ${config.outputDir}');
`;
        
        fs.writeFileSync(path.join(config.outputDir, 'pack-instructions.js'), packScript);
        console.log('📋 CRX creation instructions saved to packages/pack-instructions.js');
        
        // Alternative: Use crx3 package if available
        try {
            execSync('npm list crx3', { stdio: 'pipe' });
            console.log('✅ crx3 package found - attempting automated CRX creation...');
            
            const crxScript = `
const crx3 = require('crx3');
const fs = require('fs');
const path = require('path');

async function createCrx() {
    const crx = await crx3(['${config.sourceDir}'], {
        keyPath: '${keyFile}',
        crxPath: '${crxPath}',
        zipPath: '${path.join(config.outputDir, 'temp.zip')}'
    });
    
    console.log('CRX created successfully');
}

createCrx().catch(console.error);
`;
            
            fs.writeFileSync(path.join(config.outputDir, 'create-crx.js'), crxScript);
            console.log('📋 Automated CRX script created: packages/create-crx.js');
            console.log('💡 Run: node packages/create-crx.js');
            
        } catch (error) {
            console.log('💡 Install crx3 for automated CRX creation: npm install -g crx3');
        }
        
    } catch (error) {
        console.error('❌ CRX creation setup failed:', error.message);
    }
}

// Create installation instructions
function createInstallationInstructions() {
    const instructions = `# Installation Instructions

## Chrome Web Store Installation (Recommended)
1. Upload the ZIP file to Chrome Web Store Developer Dashboard
2. Fill in store listing details
3. Submit for review
4. Users can install from the store

## Self-Distribution Installation
1. Use the CRX file for direct installation
2. **Important**: Chrome restricts CRX installations on most platforms
3. Users need to enable Developer Mode and load unpacked extensions

## Manual Installation (Developer Mode)
1. Extract the ZIP file contents
2. Open Chrome and go to chrome://extensions/
3. Enable Developer Mode
4. Click "Load Unpacked" and select the extracted folder

## File Formats Explained
- **ZIP**: Required for Chrome Web Store submission
- **CRX**: Self-contained package for direct installation (limited support)
- **PEM**: Private key file (keep secure for updates)

## Security Notes
- Never share your PEM file publicly
- Store PEM files securely for future updates
- CRX files are signed and tamper-proof
- ZIP files are unsigned and require manual verification
`;

    fs.writeFileSync(path.join(config.outputDir, 'INSTALLATION.md'), instructions);
    console.log('📋 Installation instructions created: packages/INSTALLATION.md');
}

// Main build function
function build() {
    console.log('🚀 Starting package creation...\n');
    
    try {
        // Check if store-ready directory exists
        if (!fs.existsSync(config.sourceDir)) {
            console.error(`❌ Source directory not found: ${config.sourceDir}`);
            console.log('💡 Run "npm run store" first to create the store-ready package');
            process.exit(1);
        }
        
        ensurePackagesDirectory();
        
        // Create ZIP package (primary for Chrome Web Store)
        const zipPath = createZipPackage();
        
        // Create CRX package (for self-distribution)
        createCrxPackage();
        
        // Create installation instructions
        createInstallationInstructions();
        
        console.log('\n🎉 Package creation completed!');
        console.log(`📁 Packages are ready in: ${path.resolve(config.outputDir)}`);
        
        if (zipPath) {
            console.log(`📦 Chrome Web Store ZIP: ${path.basename(zipPath)}`);
        }
        
        console.log('\n📋 Next steps:');
        console.log('1. For Chrome Web Store: Upload the ZIP file');
        console.log('2. For self-distribution: Follow CRX creation instructions');
        console.log('3. Review installation instructions in packages/INSTALLATION.md');
        
    } catch (error) {
        console.error('\n❌ Package creation failed:', error.message);
        process.exit(1);
    }
}

// Run build if this script is executed directly
if (require.main === module) {
    build();
}

module.exports = { build };
