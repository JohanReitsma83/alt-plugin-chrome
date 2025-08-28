/**
 * Alt Attribute Inspector - Background Script
 * Handles extension icon clicks and communicates with content scripts
 */

// Track highlighting state for each tab
const tabStates = new Map<number, boolean>();

// Handle extension icon clicks
chrome.action.onClicked.addListener(async (tab) => {
    if (!tab.id) return;
    
    const isHighlighted = tabStates.get(tab.id) || false;
    const newState = !isHighlighted;
    
    try {
        // Toggle highlighting in the current tab
        await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: (shouldHighlight: boolean) => {
                if (shouldHighlight) {
                    // Enhanced image detection - find more types of images
                    const imageSelectors = [
                        'img',
                        'picture img',
                        '[role="img"]',
                        'svg[role="img"]',
                        'canvas[role="img"]',
                        'img[data-src]', // Lazy-loaded images
                        'img[data-lazy-src]',
                        'img[data-original]'
                    ];
                    
                    let allImages: Element[] = [];
                    imageSelectors.forEach(selector => {
                        const elements = document.querySelectorAll(selector);
                        elements.forEach(el => allImages.push(el));
                    });
                    
                    // Remove duplicates (same element might match multiple selectors)
                    allImages = [...new Set(allImages)];
                    
                    let highlightedCount = 0;
                    allImages.forEach((img) => {
                        if (img instanceof HTMLImageElement) {
                            // Check multiple alt attribute sources
                            const alt = img.getAttribute('alt') || 
                                       img.getAttribute('aria-label') || 
                                       img.getAttribute('title') ||
                                       img.getAttribute('data-alt');
                            
                            if (alt && alt.trim() !== '') {
                                // Add highlight border
                                img.style.outline = '3px solid #28a745';
                                img.style.outlineOffset = '2px';
                                img.style.boxShadow = '0 0 10px rgba(40, 167, 69, 0.5)';
                                img.style.borderRadius = '4px';
                                img.style.transition = 'all 0.3s ease';
                                
                                // Add highlight class for easy removal
                                img.classList.add('alt-highlighted');
                                
                                // Create alt text overlay
                                const overlay = document.createElement('div');
                                overlay.className = 'alt-text-overlay';
                                overlay.style.cssText = `
                                    position: absolute;
                                    top: 0;
                                    left: 0;
                                    right: 0;
                                    background: #28a745;
                                    color: white;
                                    padding: 4px 8px;
                                    font-family: Arial, sans-serif;
                                    font-size: 12px;
                                    font-weight: bold;
                                    text-align: center;
                                    border-radius: 4px 4px 0 0;
                                    z-index: 10001;
                                    max-height: 60px;
                                    overflow: hidden;
                                    text-overflow: ellipsis;
                                    white-space: nowrap;
                                    box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                                `;
                                overlay.textContent = alt.trim();
                                
                                // Position the overlay relative to the image with better positioning logic
                                const rect = img.getBoundingClientRect();
                                const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
                                const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
                                
                                overlay.style.position = 'absolute';
                                overlay.style.top = (rect.top + scrollTop) + 'px';
                                overlay.style.left = (rect.left + scrollLeft) + 'px';
                                overlay.style.width = rect.width + 'px';
                                overlay.style.zIndex = '10001';
                                
                                document.body.appendChild(overlay);
                                
                                // Store reference to overlay for removal
                                img.dataset.altOverlayId = overlay.id || 'overlay-' + Math.random();
                                overlay.id = img.dataset.altOverlayId;
                                
                                highlightedCount++;
                            }
                        }
                    });
                    
                    // Also check for dynamically loaded images
                    setTimeout(() => {
                        const dynamicImages = document.querySelectorAll('img:not(.alt-highlighted)');
                        dynamicImages.forEach((img) => {
                            if (img instanceof HTMLImageElement) {
                                const alt = img.getAttribute('alt') || 
                                           img.getAttribute('aria-label') || 
                                           img.getAttribute('title') ||
                                           img.getAttribute('data-alt');
                                
                                if (alt && alt.trim() !== '') {
                                    img.style.outline = '3px solid #28a745';
                                    img.style.outlineOffset = '2px';
                                    img.style.boxShadow = '0 0 10px rgba(40, 167, 69, 0.5)';
                                    img.style.borderRadius = '4px';
                                    img.style.transition = 'all 0.3s ease';
                                    img.classList.add('alt-highlighted');
                                    
                                    // Create alt text overlay
                                    const overlay = document.createElement('div');
                                    overlay.className = 'alt-text-overlay';
                                    overlay.style.cssText = `
                                        position: absolute;
                                        top: 0;
                                        left: 0;
                                        right: 0;
                                        background: #28a745;
                                        color: white;
                                        padding: 4px 8px;
                                        font-family: Arial, sans-serif;
                                        font-size: 12px;
                                        font-weight: bold;
                                        text-align: center;
                                        border-radius: 4px 4px 0 0;
                                        z-index: 10001;
                                        max-height: 60px;
                                        overflow: hidden;
                                        text-overflow: ellipsis;
                                        white-space: nowrap;
                                        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                                    `;
                                    overlay.textContent = alt.trim();
                                    
                                    // Position the overlay relative to the image with better positioning logic
                                    const rect = img.getBoundingClientRect();
                                    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
                                    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
                                    
                                    overlay.style.position = 'absolute';
                                    overlay.style.top = (rect.top + scrollTop) + 'px';
                                    overlay.style.left = (rect.left + scrollLeft) + 'px';
                                    overlay.style.width = rect.width + 'px';
                                    overlay.style.zIndex = '10001';
                                    
                                    document.body.appendChild(overlay);
                                    
                                    // Store reference to overlay for removal
                                    img.dataset.altOverlayId = overlay.id || 'overlay-' + Math.random();
                                    overlay.id = img.dataset.altOverlayId;
                                    
                                    highlightedCount++;
                                }
                            }
                        });
                        
                        // Update badge count if it changed
                        const badge = document.getElementById('alt-highlight-badge');
                        if (badge && highlightedCount > 0) {
                            badge.textContent = `${highlightedCount} images with alt text found`;
                        }
                    }, 1000); // Check again after 1 second for dynamic content
                    
                    // Set up continuous monitoring for new images
                    if (!(window as any).altInspectorObserver) {
                        (window as any).altInspectorObserver = new MutationObserver((mutations) => {
                            mutations.forEach((mutation) => {
                                mutation.addedNodes.forEach((node) => {
                                    if (node.nodeType === Node.ELEMENT_NODE) {
                                        const element = node as Element;
                                        // Check if the added node is an image or contains images
                                        const images = element.tagName === 'IMG' ? [element] : element.querySelectorAll('img');
                                        
                                        images.forEach((img) => {
                                            if (img instanceof HTMLImageElement && !img.classList.contains('alt-highlighted')) {
                                                const alt = img.getAttribute('alt') || 
                                                           img.getAttribute('aria-label') || 
                                                           img.getAttribute('title') ||
                                                           img.getAttribute('data-alt');
                                                
                                                if (alt && alt.trim() !== '') {
                                                    img.style.outline = '3px solid #28a745';
                                                    img.style.outlineOffset = '2px';
                                                    img.style.boxShadow = '0 0 10px rgba(40, 167, 69, 0.5)';
                                                    img.style.borderRadius = '4px';
                                                    img.style.transition = 'all 0.3s ease';
                                                    img.classList.add('alt-highlighted');
                                                    
                                                    // Create alt text overlay
                                                    const overlay = document.createElement('div');
                                                    overlay.className = 'alt-text-overlay';
                                                    overlay.style.cssText = `
                                                        position: absolute;
                                                        top: 0;
                                                        left: 0;
                                                        right: 0;
                                                        background: #28a745;
                                                        color: white;
                                                        padding: 4px 8px;
                                                        font-family: Arial, sans-serif;
                                                        font-size: 12px;
                                                        font-weight: bold;
                                                        text-align: center;
                                                        border-radius: 4px 4px 0 0;
                                                        z-index: 10001;
                                                        max-height: 60px;
                                                        overflow: hidden;
                                                        text-overflow: ellipsis;
                                                        white-space: nowrap;
                                                        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                                                    `;
                                                    overlay.textContent = alt.trim();
                                                    
                                                    // Position the overlay relative to the image with better positioning logic
                                                    const rect = img.getBoundingClientRect();
                                                    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
                                                    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
                                                    
                                                    overlay.style.position = 'absolute';
                                                    overlay.style.top = (rect.top + scrollTop) + 'px';
                                                    overlay.style.left = (rect.left + scrollLeft) + 'px';
                                                    overlay.style.width = rect.width + 'px';
                                                    overlay.style.zIndex = '10001';
                                                    
                                                    document.body.appendChild(overlay);
                                                    
                                                    // Store reference to overlay for removal
                                                    img.dataset.altOverlayId = overlay.id || 'overlay-' + Math.random();
                                                    overlay.id = img.dataset.altOverlayId;
                                                    
                                                    // Update badge count
                                                    const badge = document.getElementById('alt-highlight-badge');
                                                    if (badge) {
                                                        const currentCount = document.querySelectorAll('img.alt-highlighted').length;
                                                        badge.textContent = `${currentCount} images with alt text found`;
                                                    }
                                                }
                                            }
                                        });
                                    }
                                });
                            });
                        });
                        
                        // Start observing
                        (window as any).altInspectorObserver.observe(document.body, {
                            childList: true,
                            subtree: true
                        });
                        
                        // Set up event listeners for repositioning overlays
                        if (!(window as any).altInspectorEventListeners) {
                            (window as any).altInspectorEventListeners = {
                                scroll: () => repositionOverlays(),
                                resize: () => repositionOverlays(),
                                load: () => repositionOverlays()
                            };
                            
                            window.addEventListener('scroll', (window as any).altInspectorEventListeners.scroll, { passive: true });
                            window.addEventListener('resize', (window as any).altInspectorEventListeners.resize, { passive: true });
                            window.addEventListener('load', (window as any).altInspectorEventListeners.load);
                        }
                    }
                    
                    // Function to reposition all overlays
                    function repositionOverlays() {
                        const highlightedImages = document.querySelectorAll('img.alt-highlighted');
                        highlightedImages.forEach((img) => {
                            if (img instanceof HTMLImageElement && img.dataset.altOverlayId) {
                                const overlay = document.getElementById(img.dataset.altOverlayId);
                                if (overlay) {
                                    const rect = img.getBoundingClientRect();
                                    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
                                    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
                                    
                                    overlay.style.top = (rect.top + scrollTop) + 'px';
                                    overlay.style.left = (rect.left + scrollLeft) + 'px';
                                    overlay.style.width = rect.width + 'px';
                                }
                            }
                        });
                    }
                    
                    // Show count badge
                    const highlightedImages = document.querySelectorAll('img.alt-highlighted');
                    if (highlightedImages.length > 0) {
                        const badge = document.createElement('div');
                        badge.id = 'alt-highlight-badge';
                        badge.style.cssText = `
                            position: fixed;
                            top: 20px;
                            right: 20px;
                            background: #28a745;
                            color: white;
                            padding: 10px 15px;
                            border-radius: 20px;
                            font-family: Arial, sans-serif;
                            font-size: 14px;
                            font-weight: bold;
                            z-index: 10000;
                            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
                            animation: slideIn 0.3s ease;
                        `;
                        badge.textContent = `${highlightedImages.length} images with alt text found`;
                        document.body.appendChild(badge);
                        
                        // Add animation CSS
                        const style = document.createElement('style');
                        style.textContent = `
                            @keyframes slideIn {
                                from { transform: translateX(100%); opacity: 0; }
                                to { transform: translateX(0); opacity: 1; }
                            }
                        `;
                        document.head.appendChild(style);
                    }
                } else {
                    // Remove highlights
                    const highlightedImages = document.querySelectorAll('img.alt-highlighted');
                    highlightedImages.forEach((img) => {
                        if (img instanceof HTMLImageElement) {
                            img.style.outline = '';
                            img.style.outlineOffset = '';
                            img.style.boxShadow = '';
                            img.style.borderRadius = '';
                            img.style.transition = '';
                            img.classList.remove('alt-highlighted');
                            
                            // Remove alt text overlay
                            if (img.dataset.altOverlayId) {
                                const overlay = document.getElementById(img.dataset.altOverlayId);
                                if (overlay) {
                                    overlay.remove();
                                }
                                delete img.dataset.altOverlayId;
                            }
                        }
                    });
                    
                    // Remove all alt text overlays (fallback)
                    const overlays = document.querySelectorAll('.alt-text-overlay');
                    overlays.forEach(overlay => overlay.remove());
                    
                    // Remove badge
                    const badge = document.getElementById('alt-highlight-badge');
                    if (badge) {
                        badge.remove();
                    }
                    
                    // Stop observing and clean up
                    if ((window as any).altInspectorObserver) {
                        (window as any).altInspectorObserver.disconnect();
                        (window as any).altInspectorObserver = null;
                    }
                    
                    // Remove event listeners
                    if ((window as any).altInspectorEventListeners) {
                        window.removeEventListener('scroll', (window as any).altInspectorEventListeners.scroll);
                        window.removeEventListener('resize', (window as any).altInspectorEventListeners.resize);
                        window.removeEventListener('load', (window as any).altInspectorEventListeners.load);
                        (window as any).altInspectorEventListeners = null;
                    }
                }
            },
            args: [newState]
        });
        
        // Update tab state
        tabStates.set(tab.id, newState);
        
        // Update extension icon appearance
        if (newState) {
            chrome.action.setBadgeText({ text: 'ON', tabId: tab.id });
            chrome.action.setBadgeBackgroundColor({ color: '#28a745', tabId: tab.id });
        } else {
            chrome.action.setBadgeText({ text: '', tabId: tab.id });
        }
        
    } catch (error) {
        console.error('Error toggling highlights:', error);
    }
});

// Clean up tab state when tab is closed
chrome.tabs.onRemoved.addListener((tabId) => {
    tabStates.delete(tabId);
});

// Reset state when navigating to a new page
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (changeInfo.status === 'loading') {
        tabStates.set(tabId, false);
        chrome.action.setBadgeText({ text: '', tabId });
    }
});
