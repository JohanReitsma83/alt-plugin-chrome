const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Building extension for Chrome Web Store...\n');

// Create store-ready directory
const storeDir = 'store-ready';
if (fs.existsSync(storeDir)) {
    fs.rmSync(storeDir, { recursive: true, force: true });
}
fs.mkdirSync(storeDir);

// Build the extension first
console.log('📦 Building extension...');
try {
    execSync('npm run build', { stdio: 'inherit' });
    console.log('✅ Extension built successfully\n');
} catch (error) {
    console.error('❌ Build failed:', error.message);
    process.exit(1);
}

// Copy built files to store-ready directory
console.log('📁 Preparing store-ready package...');
const distDir = 'dist';
const files = fs.readdirSync(distDir);

files.forEach(file => {
    const sourcePath = path.join(distDir, file);
    const destPath = path.join(storeDir, file);
    
    if (fs.statSync(sourcePath).isDirectory()) {
        fs.cpSync(sourcePath, destPath, { recursive: true });
    } else {
        fs.copyFileSync(sourcePath, destPath);
    }
});

// Copy store assets
console.log('🎨 Adding store assets...');
const storeAssetsDir = 'store-assets';
if (fs.existsSync(storeAssetsDir)) {
    const assetFiles = fs.readdirSync(storeAssetsDir);
    assetFiles.forEach(file => {
        const sourcePath = path.join(storeAssetsDir, file);
        const destPath = path.join(storeDir, file);
        fs.copyFileSync(sourcePath, destPath);
    });
}

// Create ZIP file for store submission
console.log('🗜️ Creating ZIP package...');
const zipName = 'alt-attribute-inspector-store.zip';
try {
    // Use PowerShell on Windows, zip on Unix
    if (process.platform === 'win32') {
        execSync(`powershell -command "Compress-Archive -Path '${storeDir}/*' -DestinationPath '${zipName}' -Force"`, { stdio: 'inherit' });
    } else {
        execSync(`cd ${storeDir} && zip -r ../${zipName} .`, { stdio: 'inherit' });
    }
    console.log('✅ ZIP package created successfully\n');
} catch (error) {
    console.error('❌ ZIP creation failed:', error.message);
    console.log('💡 You can manually create a ZIP file from the store-ready folder\n');
}

// Create submission checklist
const checklist = `# Chrome Web Store Submission Checklist

## ✅ Extension Files (included in ZIP)
- manifest.json
- background.js
- content.js
- icons/ (16x16, 48x48, 128x128)

## 🎨 Store Assets (included in ZIP)
- icon-128.png (128x128 PNG icon)
- screenshot-1.png (1280x800 minimum)
- screenshot-2.png (1280x800 minimum)
- description.txt (store description)
- privacy-policy.txt (privacy policy)

## 📋 Store Listing Requirements
- [ ] Extension name: "Alt Attribute Inspector"
- [ ] Description: Use content from description.txt
- [ ] Category: Developer Tools or Productivity
- [ ] Language: English
- [ ] Icon: 128x128 PNG
- [ ] Screenshots: 2 screenshots (1280x800 minimum)
- [ ] Privacy policy: Use content from privacy-policy.txt

## 🔧 Technical Requirements
- [ ] Manifest V3 compliant
- [ ] No external dependencies
- [ ] Permissions properly explained
- [ ] No data collection
- [ ] Works offline

## 📝 Submission Steps
1. Go to Chrome Web Store Developer Dashboard
2. Click "Add new item"
3. Upload the ZIP file
4. Fill in store listing details
5. Submit for review
6. Wait for approval (usually 1-3 business days)

## 💰 Store Fees
- One-time developer registration: $5 USD
- No additional fees for publishing

## 🚀 After Publication
- Monitor user reviews and feedback
- Update extension as needed
- Respond to user questions
- Consider adding more features based on feedback

Good luck with your submission! 🎉
`;

fs.writeFileSync(path.join(storeDir, 'SUBMISSION-CHECKLIST.md'), checklist);

console.log('📋 Submission checklist created in store-ready/SUBMISSION-CHECKLIST.md');
console.log(`\n🎉 Store-ready package prepared in: ${storeDir}/`);
console.log(`📦 ZIP package created: ${zipName}`);
console.log('\n📋 Next steps:');
console.log('1. Review the submission checklist');
console.log('2. Create actual PNG icons and screenshots');
console.log('3. Update the privacy policy with current date');
console.log('4. Submit to Chrome Web Store Developer Dashboard');
console.log('\n🔗 Chrome Web Store Developer Dashboard:');
console.log('https://chrome.google.com/webstore/devconsole/');
