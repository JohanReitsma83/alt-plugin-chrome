/**
 * Alt Attribute Inspector - Content Script
 * Injected into web pages to provide additional functionality
 */

// This content script is now minimal since highlighting is handled by the background script
// It can be extended later for additional features like right-click context menus

console.log('Alt Attribute Inspector content script loaded');

// Expose a simple API for debugging
(window as any).altAttributeInspector = {
    getImagesWithAlt: () => {
        const images = document.querySelectorAll('img');
        const imagesWithAlt: any[] = [];
        
        images.forEach((img) => {
            const alt = img.getAttribute('alt');
            if (alt && alt.trim() !== '') {
                imagesWithAlt.push({
                    src: img.src,
                    alt: alt.trim(),
                    width: img.width,
                    height: img.height
                });
            }
        });
        
        return imagesWithAlt;
    }
};
