/**
 * Alt Attribute Inspector - Popup Script
 * Handles the popup interface and communicates with content scripts
 */

class AltAttributeInspector {
    private scanButton: HTMLButtonElement;
    private clearButton: HTMLButtonElement;
    private loadingIndicator: HTMLElement;
    private resultsHeader: HTMLElement;
    private resultsList: HTMLElement;
    private imageCount: HTMLElement;

    constructor() {
        this.initializeElements();
        this.attachEventListeners();
    }

    private initializeElements(): void {
        this.scanButton = document.getElementById('scanButton') as HTMLButtonElement;
        this.clearButton = document.getElementById('clearButton') as HTMLButtonElement;
        this.loadingIndicator = document.getElementById('loadingIndicator') as HTMLElement;
        this.resultsHeader = document.getElementById('resultsHeader') as HTMLElement;
        this.resultsList = document.getElementById('resultsList') as HTMLElement;
        this.imageCount = document.getElementById('imageCount') as HTMLElement;
    }

    private attachEventListeners(): void {
        this.scanButton.addEventListener('click', () => this.scanCurrentPage());
        this.clearButton.addEventListener('click', () => this.clearResults());
    }

    private async scanCurrentPage(): Promise<void> {
        try {
            this.showLoading();
            
            // Get the current active tab
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            if (!tab.id) {
                throw new Error('No active tab found');
            }

            // Execute content script to scan for images
            const results = await chrome.scripting.executeScript({
                target: { tabId: tab.id },
                function: this.scanImagesForAltAttributes
            });

            const imagesWithAlt = results[0]?.result || [];
            this.displayResults(imagesWithAlt);
            
        } catch (error) {
            console.error('Error scanning page:', error);
            this.showError('Failed to scan page. Please try again.');
        } finally {
            this.hideLoading();
        }
    }

    private scanImagesForAltAttributes(): Array<{
        src: string;
        alt: string;
        width: number;
        height: number;
        naturalWidth: number;
        naturalHeight: number;
    }> {
        const images = document.querySelectorAll('img');
        const imagesWithAlt: Array<{
            src: string;
            alt: string;
            width: number;
            height: number;
            naturalWidth: number;
            naturalHeight: number;
        }> = [];

        images.forEach((img) => {
            const alt = img.getAttribute('alt');
            if (alt && alt.trim() !== '') {
                imagesWithAlt.push({
                    src: img.src || img.getAttribute('data-src') || '',
                    alt: alt.trim(),
                    width: img.width || 0,
                    height: img.height || 0,
                    naturalWidth: img.naturalWidth || 0,
                    naturalHeight: img.naturalHeight || 0
                });
            }
        });

        return imagesWithAlt;
    }

    private displayResults(images: Array<{
        src: string;
        alt: string;
        width: number;
        height: number;
        naturalWidth: number;
        naturalHeight: number;
    }>): void {
        this.resultsHeader.classList.remove('hidden');
        this.imageCount.textContent = images.length.toString();

        if (images.length === 0) {
            this.resultsList.innerHTML = `
                <div class="empty-state">
                    <p>No images with alt attributes found on this page</p>
                </div>
            `;
            return;
        }

        const resultsHTML = images.map((image, index) => this.createImageItemHTML(image, index)).join('');
        this.resultsList.innerHTML = resultsHTML;
    }

    private createImageItemHTML(image: {
        src: string;
        alt: string;
        width: number;
        height: number;
        naturalWidth: number;
        naturalHeight: number;
    }, index: number): string {
        const dimensions = image.naturalWidth > 0 && image.naturalHeight > 0 
            ? `${image.naturalWidth} × ${image.naturalHeight}`
            : `${image.width} × ${image.height}`;

        return `
            <div class="image-item">
                <div class="image-preview">
                    ${image.src ? `<img src="${image.src}" alt="Preview" loading="lazy">` : 'No preview available'}
                </div>
                <div class="image-info">
                    <strong>Dimensions:</strong> ${dimensions}<br>
                    <strong>Source:</strong> ${this.truncateUrl(image.src)}
                </div>
                <div class="alt-text">
                    <strong>Alt Text:</strong> ${this.escapeHtml(image.alt)}
                </div>
            </div>
        `;
    }

    private truncateUrl(url: string): string {
        if (!url) return 'N/A';
        try {
            const urlObj = new URL(url);
            return urlObj.hostname + urlObj.pathname.substring(0, 30) + (urlObj.pathname.length > 30 ? '...' : '');
        } catch {
            return url.length > 40 ? url.substring(0, 40) + '...' : url;
        }
    }

    private escapeHtml(text: string): string {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    private clearResults(): void {
        this.resultsHeader.classList.add('hidden');
        this.resultsList.innerHTML = `
            <div class="empty-state">
                <p>Click "Scan Current Page" to find images with alt attributes</p>
            </div>
        `;
    }

    private showLoading(): void {
        this.loadingIndicator.classList.remove('hidden');
        this.scanButton.disabled = true;
        this.scanButton.textContent = 'Scanning...';
    }

    private hideLoading(): void {
        this.loadingIndicator.classList.add('hidden');
        this.scanButton.disabled = false;
        this.scanButton.textContent = 'Scan Current Page';
    }

    private showError(message: string): void {
        this.resultsList.innerHTML = `
            <div class="empty-state">
                <p style="color: #dc3545;">${message}</p>
            </div>
        `;
    }
}

// Initialize the extension when the popup loads
document.addEventListener('DOMContentLoaded', () => {
    new AltAttributeInspector();
});
