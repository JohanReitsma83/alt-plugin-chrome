/**
 * Alt Attribute Inspector - Content Script
 * Injected into web pages to scan for images with alt attributes
 */

class ContentScriptScanner {
    private static instance: ContentScriptScanner;
    private isScanning: boolean = false;

    private constructor() {
        this.initializeMessageListener();
    }

    public static getInstance(): ContentScriptScanner {
        if (!ContentScriptScanner.instance) {
            ContentScriptScanner.instance = new ContentScriptScanner();
        }
        return ContentScriptScanner.instance;
    }

    private initializeMessageListener(): void {
        // Listen for messages from the popup
        chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
            if (request.action === 'scanImages') {
                this.scanImagesForAltAttributes().then(sendResponse);
                return true; // Keep the message channel open for async response
            }
        });
    }

    /**
     * Scans the current page for images with filled alt attributes
     */
    public async scanImagesForAltAttributes(): Promise<Array<{
        src: string;
        alt: string;
        width: number;
        height: number;
        naturalWidth: number;
        naturalHeight: number;
        tagName: string;
        className: string;
        id: string;
        title: string;
        ariaLabel: string;
    }>> {
        if (this.isScanning) {
            return [];
        }

        this.isScanning = true;
        
        try {
            const images = this.findAllImages();
            const imagesWithAlt = this.filterImagesWithAlt(images);
            const enrichedImages = this.enrichImageData(imagesWithAlt);
            
            return enrichedImages;
        } finally {
            this.isScanning = false;
        }
    }

    /**
     * Finds all image elements on the page
     */
    private findAllImages(): HTMLImageElement[] {
        const selectors = [
            'img',
            'picture img',
            '[role="img"]',
            'svg[role="img"]',
            'canvas[role="img"]'
        ];

        const images: HTMLImageElement[] = [];
        
        selectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(element => {
                if (element instanceof HTMLImageElement) {
                    images.push(element);
                }
            });
        });

        return images;
    }

    /**
     * Filters images to only include those with filled alt attributes
     */
    private filterImagesWithAlt(images: HTMLImageElement[]): HTMLImageElement[] {
        return images.filter(img => {
            const alt = img.getAttribute('alt');
            return alt && alt.trim() !== '';
        });
    }

    /**
     * Enriches image data with additional information
     */
    private enrichImageData(images: HTMLImageElement[]): Array<{
        src: string;
        alt: string;
        width: number;
        height: number;
        naturalWidth: number;
        naturalHeight: number;
        tagName: string;
        className: string;
        id: string;
        title: string;
        ariaLabel: string;
    }> {
        return images.map(img => ({
            src: this.getImageSource(img),
            alt: img.getAttribute('alt')?.trim() || '',
            width: img.width || 0,
            height: img.height || 0,
            naturalWidth: img.naturalWidth || 0,
            naturalHeight: img.naturalHeight || 0,
            tagName: img.tagName.toLowerCase(),
            className: img.className || '',
            id: img.id || '',
            title: img.getAttribute('title') || '',
            ariaLabel: img.getAttribute('aria-label') || ''
        }));
    }

    /**
     * Gets the image source, handling various source attributes
     */
    private getImageSource(img: HTMLImageElement): string {
        // Check for various source attributes in order of preference
        const sources = [
            img.src,
            img.getAttribute('data-src'),
            img.getAttribute('data-lazy-src'),
            img.getAttribute('data-original'),
            img.getAttribute('data-srcset')?.split(',')[0]?.trim().split(' ')[0]
        ];

        for (const source of sources) {
            if (source && source.trim() !== '') {
                return source.trim();
            }
        }

        return '';
    }

    /**
     * Highlights images with alt attributes on the page
     */
    public highlightImagesWithAlt(): void {
        const images = this.findAllImages();
        const imagesWithAlt = this.filterImagesWithAlt(images);
        
        imagesWithAlt.forEach(img => {
            this.addHighlightBorder(img);
        });
    }

    /**
     * Adds a highlight border to an image
     */
    private addHighlightBorder(img: HTMLImageElement): void {
        const existingHighlight = img.querySelector('.alt-highlight');
        if (existingHighlight) {
            return; // Already highlighted
        }

        const highlight = document.createElement('div');
        highlight.className = 'alt-highlight';
        highlight.style.cssText = `
            position: absolute;
            border: 3px solid #28a745;
            border-radius: 4px;
            pointer-events: none;
            z-index: 10000;
            box-shadow: 0 0 10px rgba(40, 167, 69, 0.5);
        `;

        // Position the highlight
        const rect = img.getBoundingClientRect();
        highlight.style.left = rect.left + 'px';
        highlight.style.top = rect.top + 'px';
        highlight.style.width = rect.width + 'px';
        highlight.style.height = rect.height + 'px';

        document.body.appendChild(highlight);

        // Remove highlight after 3 seconds
        setTimeout(() => {
            if (highlight.parentNode) {
                highlight.parentNode.removeChild(highlight);
            }
        }, 3000);
    }

    /**
     * Removes all highlights from the page
     */
    public removeHighlights(): void {
        const highlights = document.querySelectorAll('.alt-highlight');
        highlights.forEach(highlight => {
            if (highlight.parentNode) {
                highlight.parentNode.removeChild(highlight);
            }
        });
    }
}

// Initialize the content script scanner
const scanner = ContentScriptScanner.getInstance();

// Expose the scanner globally for debugging
(window as any).altAttributeScanner = scanner;
