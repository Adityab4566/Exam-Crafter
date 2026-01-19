// PDF Text Extraction using PDF.js
// This module handles PDF file processing and text extraction

class PDFProcessor {
    constructor() {
        this.pdfjsLib = null;
        this.initialized = false;
    }

    async initialize() {
        if (this.initialized) return;

        try {
            // Load PDF.js from CDN
            if (!window.pdfjsLib) {
                await this.loadPDFJS();
            }
            
            this.pdfjsLib = window.pdfjsLib;
            
            // Configure PDF.js worker
            this.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            
            this.initialized = true;
            console.log('PDF.js initialized successfully');
        } catch (error) {
            console.error('Failed to initialize PDF.js:', error);
            throw new Error('PDF processing not available');
        }
    }

    async loadPDFJS() {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    async extractTextFromFile(file) {
        if (!this.initialized) {
            await this.initialize();
        }

        try {
            // Validate file
            if (!file || file.type !== 'application/pdf') {
                throw new Error('Please select a valid PDF file');
            }

            // Check file size (max 10MB)
            const maxSize = 10 * 1024 * 1024; // 10MB
            if (file.size > maxSize) {
                throw new Error('PDF file is too large. Maximum size is 10MB.');
            }

            // Convert file to array buffer
            const arrayBuffer = await this.fileToArrayBuffer(file);
            
            // Load PDF document
            const pdf = await this.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            
            let fullText = '';
            const numPages = pdf.numPages;
            
            // Extract text from each page
            for (let pageNum = 1; pageNum <= numPages; pageNum++) {
                const page = await pdf.getPage(pageNum);
                const textContent = await page.getTextContent();
                
                // Combine text items from the page
                const pageText = textContent.items
                    .map(item => item.str)
                    .join(' ')
                    .trim();
                
                if (pageText) {
                    fullText += pageText + '\n\n';
                }
            }

            // Clean and validate extracted text
            const cleanedText = this.cleanText(fullText);
            
            if (!cleanedText || cleanedText.length < 50) {
                throw new Error('Could not extract sufficient text from PDF. Please ensure the PDF contains readable text.');
            }

            if (cleanedText.length > 50000) {
                // Truncate if too long, but keep it meaningful
                const truncated = cleanedText.substring(0, 50000);
                const lastPeriod = truncated.lastIndexOf('.');
                const finalText = lastPeriod > 40000 ? truncated.substring(0, lastPeriod + 1) : truncated;
                
                return {
                    success: true,
                    text: finalText,
                    pages: numPages,
                    characters: finalText.length,
                    truncated: true,
                    message: 'PDF text extracted successfully (truncated for processing)'
                };
            }

            return {
                success: true,
                text: cleanedText,
                pages: numPages,
                characters: cleanedText.length,
                truncated: false,
                message: 'PDF text extracted successfully'
            };

        } catch (error) {
            console.error('PDF extraction error:', error);
            throw new Error(`Failed to extract text from PDF: ${error.message}`);
        }
    }

    fileToArrayBuffer(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = () => reject(new Error('Failed to read PDF file'));
            reader.readAsArrayBuffer(file);
        });
    }

    cleanText(text) {
        if (!text) return '';
        
        return text
            // Replace multiple whitespace with single space
            .replace(/\s+/g, ' ')
            // Remove excessive line breaks
            .replace(/\n{3,}/g, '\n\n')
            // Remove common PDF artifacts
            .replace(/\f/g, '') // Form feed characters
            .replace(/\r/g, '') // Carriage returns
            // Clean up spacing around punctuation
            .replace(/\s+([,.!?;:])/g, '$1')
            .replace(/([,.!?;:])\s+/g, '$1 ')
            // Remove extra spaces
            .replace(/\s{2,}/g, ' ')
            // Trim
            .trim();
    }

    // Utility method to estimate reading time
    estimateReadingTime(text) {
        const wordsPerMinute = 200;
        const wordCount = text.split(/\s+/).length;
        const minutes = Math.ceil(wordCount / wordsPerMinute);
        return minutes;
    }

    // Utility method to get text statistics
    getTextStatistics(text) {
        const words = text.split(/\s+/).filter(word => word.length > 0);
        const sentences = text.split(/[.!?]+/).filter(sentence => sentence.trim().length > 0);
        const paragraphs = text.split(/\n\n+/).filter(para => para.trim().length > 0);

        return {
            characters: text.length,
            words: words.length,
            sentences: sentences.length,
            paragraphs: paragraphs.length,
            estimatedReadingTime: this.estimateReadingTime(text)
        };
    }
}

// Create global instance
window.PDFProcessor = new PDFProcessor();

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
    try {
        await window.PDFProcessor.initialize();
        console.log('PDF processor ready');
    } catch (error) {
        console.warn('PDF processor initialization failed:', error);
    }
});