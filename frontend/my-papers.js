// =============================================================================
// MY QUESTION PAPERS PAGE FUNCTIONALITY
// Integrated with Backend Authentication and Storage
// =============================================================================

// DOM Elements
const papersContainer = document.getElementById('papers-container');
const emptyState = document.getElementById('empty-state');
const statsSection = document.getElementById('stats-section');
const searchInput = document.getElementById('search-input');
const typeFilter = document.getElementById('type-filter');
const difficultyFilter = document.getElementById('difficulty-filter');
const sourceFilter = document.getElementById('source-filter');
const clearFiltersBtn = document.getElementById('clear-filters');

// Statistics Elements
const totalPapersEl = document.getElementById('total-papers');
const totalQuestionsEl = document.getElementById('total-questions');
const papersThisMonthEl = document.getElementById('papers-this-month');
const totalDownloadsEl = document.getElementById('total-downloads');

// Confirmation Modal Elements
const confirmModalOverlay = document.getElementById('confirm-modal-overlay');
const confirmClose = document.getElementById('confirm-close');
const confirmCancel = document.getElementById('confirm-cancel');
const confirmAction = document.getElementById('confirm-action');
const confirmTitle = document.getElementById('confirm-title');
const confirmMessage = document.getElementById('confirm-message');

// State variables
let allPapers = [];
let filteredPapers = [];
let currentAction = null;
let isLoading = false;

// Initialize My Papers Page
document.addEventListener('DOMContentLoaded', () => {
    console.log('My Papers page initializing...');
    
    // Wait for AuthService to be available
    const initializeWhenReady = () => {
        if (window.AuthService) {
            initializePage();
        } else {
            setTimeout(initializeWhenReady, 100);
        }
    };
    
    initializeWhenReady();
});

function initializePage() {
    // Check authentication first
    if (!window.AuthService.isAuthenticated()) {
        showUnauthenticatedState();
        return;
    }
    
    console.log('User authenticated, loading papers...');
    loadQuestionPapers();
    setupEventListeners();
}

function showUnauthenticatedState() {
    papersContainer.innerHTML = `
        <div class="auth-required">
            <i class="fas fa-lock"></i>
            <h3>Authentication Required</h3>
            <p>Please login to view your question papers.</p>
            <button onclick="window.location.href='index.html'" class="cta-btn">
                <i class="fas fa-sign-in-alt"></i>
                Go to Login
            </button>
        </div>
    `;
    statsSection.style.display = 'none';
}

// Data Management Functions with Backend Integration
async function loadQuestionPapers() {
    if (isLoading) return;
    
    try {
        isLoading = true;
        showLoadingState();
        
        const result = await window.AuthService.getQuestionPapers();
        
        if (result.success) {
            allPapers = result.papers || [];
            console.log('Loaded papers from backend:', allPapers.length);
        } else {
            console.error('Failed to load papers:', result.error);
            // Fallback to localStorage if backend fails
            loadFromLocalStorage();
        }
        
        // If no papers, add sample data for demo
        if (allPapers.length === 0) {
            await addSampleData();
        }
        
        filteredPapers = [...allPapers];
        displayPapers();
        updateStatistics();
    } catch (error) {
        console.error('Error loading papers:', error);
        // Fallback to localStorage
        loadFromLocalStorage();
        displayPapers();
    } finally {
        isLoading = false;
        hideLoadingState();
    }
}

function loadFromLocalStorage() {
    try {
        const stored = localStorage.getItem('examCrafterPapers');
        allPapers = stored ? JSON.parse(stored) : [];
        console.log('Loaded papers from localStorage:', allPapers.length);
    } catch (error) {
        console.error('Error loading from localStorage:', error);
        allPapers = [];
    }
}

function showLoadingState() {
    papersContainer.innerHTML = `
        <div class="loading-state">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Loading your question papers...</p>
        </div>
    `;
}

function hideLoadingState() {
    // Loading state will be replaced by actual content
}

async function addSampleData() {
    const samplePapers = [
        {
            title: 'Biology - Photosynthesis',
            description: '10 MCQ questions • Medium difficulty',
            content: 'photosynthesis',
            contentType: 'topic',
            questionType: 'mcq',
            difficulty: 'medium',
            questionCount: 10,
            questions: [
                {
                    question: 'What is the primary function of chlorophyll in photosynthesis?',
                    type: 'mcq',
                    options: ['Absorb light energy', 'Store glucose', 'Release oxygen', 'Break down water'],
                    correct_answer: 'A',
                    difficulty: 'medium',
                    points: 1
                }
            ]
        },
        {
            title: 'World War II History',
            description: '5 Descriptive questions • Hard difficulty',
            content: 'World War II was a global conflict...',
            contentType: 'paragraph',
            questionType: 'descriptive',
            difficulty: 'hard',
            questionCount: 5,
            questions: [
                {
                    question: 'Analyze the major factors that led to World War II.',
                    type: 'descriptive',
                    correct_answer: 'The major factors included the Treaty of Versailles, economic depression, rise of totalitarian regimes, and failure of the League of Nations.',
                    difficulty: 'hard',
                    points: 5
                }
            ]
        }
    ];
    
    // Save sample papers to backend
    for (const paperData of samplePapers) {
        try {
            const result = await window.AuthService.saveQuestionPaper(paperData);
            if (result.success) {
                allPapers.push(result.paper);
                console.log('Sample paper saved:', result.paper.title);
            }
        } catch (error) {
            console.error('Error saving sample paper:', error);
        }
    }
}

async function saveQuestionPapers() {
    // This function is now handled by individual save operations
    // through the AuthService.saveQuestionPaper method
    console.log('Question papers are automatically saved to backend');
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Export function for generate page - Enhanced with backend integration
window.saveGeneratedPaper = async function(paperData) {
    try {
        const result = await window.AuthService.saveQuestionPaper(paperData);
        
        if (result.success) {
            console.log('Paper saved to backend:', result.paper);
            // Update local array if on my-papers page
            if (allPapers) {
                allPapers.unshift(result.paper);
                if (filteredPapers) {
                    filteredPapers = [...allPapers];
                    displayPapers();
                    updateStatistics();
                }
            }
            return result.paper;
        } else {
            console.error('Failed to save paper:', result.error);
            // Fallback to localStorage
            return saveToLocalStorage(paperData);
        }
    } catch (error) {
        console.error('Error saving paper:', error);
        // Fallback to localStorage
        return saveToLocalStorage(paperData);
    }
};

function saveToLocalStorage(paperData) {
    const newPaper = {
        id: generateId(),
        title: generatePaperTitle(paperData),
        source: paperData.contentType || paperData.tab,
        content: paperData.content,
        questionType: paperData.questionType,
        difficulty: paperData.difficulty,
        questionCount: paperData.questionCount || paperData.count,
        createdAt: new Date().toISOString(),
        downloadCount: 0,
        questions: paperData.questions || []
    };
    
    try {
        const papers = JSON.parse(localStorage.getItem('examCrafterPapers') || '[]');
        papers.unshift(newPaper);
        localStorage.setItem('examCrafterPapers', JSON.stringify(papers));
        console.log('Paper saved to localStorage:', newPaper.title);
        return newPaper;
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        return null;
    }
}

function generatePaperTitle(paperData) {
    const content = paperData.content.toLowerCase();
    
    if (content.includes('photosynthesis') || content.includes('biology')) {
        return 'Biology';
    } else if (content.includes('history') || content.includes('war')) {
        return 'History';
    } else if (content.includes('math') || content.includes('algebra')) {
        return 'Mathematics';
    } else if (paperData.tab === 'topic') {
        return paperData.content.length > 50 ? 
            paperData.content.substring(0, 50) + '...' : 
            paperData.content;
    }
    
    return 'Question Paper';
}

// Display Functions
function displayPapers() {
    if (filteredPapers.length === 0) {
        showEmptyState();
        return;
    }
    
    hideEmptyState();
    papersContainer.innerHTML = '';
    
    filteredPapers.forEach((paper, index) => {
        const paperCard = createPaperCard(paper, index);
        papersContainer.appendChild(paperCard);
    });
    
    updateStatistics();
}

function createPaperCard(paper, index) {
    const card = document.createElement('div');
    card.className = 'paper-card';
    card.style.animationDelay = `${index * 0.1}s`;
    
    const formattedDate = formatDate(paper.createdAt || paper.dateGenerated);
    const relativeDate = getRelativeTime(paper.createdAt || paper.dateGenerated);
    
    card.innerHTML = `
        <div class="paper-header">
            <h3 class="paper-title">${escapeHtml(paper.title)}</h3>
            <span class="paper-source ${paper.contentType || paper.source}">${(paper.contentType || paper.source).toUpperCase()}</span>
        </div>
        
        <div class="paper-details">
            <div class="detail-item">
                <span class="detail-label">Type</span>
                <span class="detail-value">${paper.questionType.toUpperCase()}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Level</span>
                <span class="detail-value difficulty-${paper.difficulty}">${paper.difficulty.toUpperCase()}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Questions</span>
                <span class="detail-value">${paper.questionCount}</span>
            </div>
        </div>
        
        <div class="paper-meta">
            <div class="paper-date">
                <i class="fas fa-calendar-alt"></i>
                <span title="${formattedDate}">${relativeDate}</span>
            </div>
            <div class="paper-stats">
                <div class="stat-item">
                    <i class="fas fa-download"></i>
                    <span>${paper.downloadCount || 0}</span>
                </div>
            </div>
        </div>
        
        <div class="paper-actions">
            <button class="paper-btn primary" onclick="downloadPaper('${paper._id || paper.id}')">
                <i class="fas fa-download"></i>
                Download PDF
            </button>
            <button class="paper-btn secondary" onclick="viewPaper('${paper._id || paper.id}')">
                <i class="fas fa-eye"></i>
                View
            </button>
            <button class="paper-btn danger" onclick="deletePaper('${paper._id || paper.id}')">
                <i class="fas fa-trash"></i>
                Delete
            </button>
        </div>
    `;
    
    return card;
}

function showEmptyState() {
    papersContainer.style.display = 'none';
    statsSection.style.display = 'none';
    emptyState.style.display = 'block';
}

function hideEmptyState() {
    papersContainer.style.display = 'grid';
    statsSection.style.display = 'block';
    emptyState.style.display = 'none';
}

function updateStatistics() {
    const totalPapers = allPapers.length;
    const totalQuestions = allPapers.reduce((sum, paper) => sum + paper.questionCount, 0);
    const totalDownloads = allPapers.reduce((sum, paper) => sum + (paper.downloadCount || 0), 0);
    
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const papersThisMonth = allPapers.filter(paper => {
        const paperDate = new Date(paper.dateGenerated);
        return paperDate.getMonth() === currentMonth && paperDate.getFullYear() === currentYear;
    }).length;
    
    totalPapersEl.textContent = totalPapers;
    totalQuestionsEl.textContent = totalQuestions;
    papersThisMonthEl.textContent = papersThisMonth;
    totalDownloadsEl.textContent = totalDownloads;
}

// Event Listeners
function setupEventListeners() {
    searchInput.addEventListener('input', debounce(applyFilters, 300));
    typeFilter.addEventListener('change', applyFilters);
    difficultyFilter.addEventListener('change', applyFilters);
    sourceFilter.addEventListener('change', applyFilters);
    clearFiltersBtn.addEventListener('click', clearAllFilters);
    
    confirmClose.addEventListener('click', hideConfirmModal);
    confirmCancel.addEventListener('click', hideConfirmModal);
    confirmModalOverlay.addEventListener('click', (e) => {
        if (e.target === confirmModalOverlay) hideConfirmModal();
    });
}

function applyFilters() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const typeValue = typeFilter.value;
    const difficultyValue = difficultyFilter.value;
    const sourceValue = sourceFilter.value;
    
    filteredPapers = allPapers.filter(paper => {
        const matchesSearch = !searchTerm || 
            paper.title.toLowerCase().includes(searchTerm) ||
            paper.content.toLowerCase().includes(searchTerm);
        
        const matchesType = typeValue === 'all' || paper.questionType === typeValue;
        const matchesDifficulty = difficultyValue === 'all' || paper.difficulty === difficultyValue;
        const matchesSource = sourceValue === 'all' || 
            (paper.contentType && paper.contentType === sourceValue) ||
            (paper.source && paper.source === sourceValue);
        
        return matchesSearch && matchesType && matchesDifficulty && matchesSource;
    });
    
    displayPapers();
}

function clearAllFilters() {
    searchInput.value = '';
    typeFilter.value = 'all';
    difficultyFilter.value = 'all';
    sourceFilter.value = 'all';
    applyFilters();
    showNotification('Filters cleared', 'info');
}

// Paper Actions - Enhanced with backend integration
async function downloadPaper(paperId) {
    const paper = allPapers.find(p => (p._id || p.id) === paperId);
    if (!paper) {
        showNotification('Paper not found', 'error');
        return;
    }
    
    try {
        // Update download count in backend
        if (window.AuthService.isAuthenticated()) {
            const result = await window.AuthService.updateDownloadCount(paperId);
            if (result.success) {
                paper.downloadCount = result.downloadCount;
            }
        } else {
            // Fallback for localStorage
            paper.downloadCount = (paper.downloadCount || 0) + 1;
            const papers = JSON.parse(localStorage.getItem('examCrafterPapers') || '[]');
            const paperIndex = papers.findIndex(p => (p._id || p.id) === paperId);
            if (paperIndex !== -1) {
                papers[paperIndex].downloadCount = paper.downloadCount;
                localStorage.setItem('examCrafterPapers', JSON.stringify(papers));
            }
        }
        
        generatePaperPDF(paper);
        showNotification('PDF downloaded successfully! 📄', 'success');
        setTimeout(() => applyFilters(), 500);
    } catch (error) {
        console.error('Error updating download count:', error);
        // Still generate PDF even if count update fails
        generatePaperPDF(paper);
        showNotification('PDF downloaded successfully! 📄', 'success');
    }
}

function viewPaper(paperId) {
    const paper = allPapers.find(p => (p._id || p.id) === paperId);
    if (!paper) {
        showNotification('Paper not found', 'error');
        return;
    }
    
    showNotification('Paper details logged to console', 'info');
    console.log('Paper Details:', paper);
}

async function deletePaper(paperId) {
    const paper = allPapers.find(p => (p._id || p.id) === paperId);
    if (!paper) {
        showNotification('Paper not found', 'error');
        return;
    }
    
    showConfirmModal(
        'Delete Question Paper',
        `Are you sure you want to delete "${paper.title}"?`,
        async () => {
            try {
                // Delete from backend if authenticated
                if (window.AuthService.isAuthenticated()) {
                    const result = await window.AuthService.deleteQuestionPaper(paperId);
                    if (!result.success) {
                        throw new Error(result.error);
                    }
                } else {
                    // Fallback for localStorage
                    const papers = JSON.parse(localStorage.getItem('examCrafterPapers') || '[]');
                    const updatedPapers = papers.filter(p => (p._id || p.id) !== paperId);
                    localStorage.setItem('examCrafterPapers', JSON.stringify(updatedPapers));
                }
                
                allPapers = allPapers.filter(p => (p._id || p.id) !== paperId);
                applyFilters();
                showNotification('Paper deleted successfully', 'success');
                hideConfirmModal();
            } catch (error) {
                console.error('Error deleting paper:', error);
                showNotification('Error deleting paper: ' + error.message, 'error');
            }
        }
    );
}

// PDF Generation
function generatePaperPDF(paper) {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF();
    
    const pageWidth = pdf.internal.pageSize.getWidth();
    const margin = 20;
    let currentY = margin;
    
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Exam Crafter - Question Paper', pageWidth / 2, currentY, { align: 'center' });
    currentY += 15;
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    const subtitle = `${paper.title} | ${formatDate(paper.dateGenerated)} | ${paper.questionCount} Questions`;
    pdf.text(subtitle, pageWidth / 2, currentY, { align: 'center' });
    currentY += 20;
    
    pdf.line(margin, currentY, pageWidth - margin, currentY);
    
    const timestamp = new Date(paper.dateGenerated).toISOString().replace(/[:.]/g, '-').substring(0, 19);
    const filename = `ExamCrafter_${paper.title.replace(/[^a-zA-Z0-9]/g, '_')}_${timestamp}.pdf`;
    pdf.save(filename);
}

// Modal Functions
function showConfirmModal(title, message, actionCallback) {
    confirmTitle.textContent = title;
    confirmMessage.textContent = message;
    currentAction = actionCallback;
    
    confirmModalOverlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    
    confirmAction.onclick = () => {
        if (currentAction) currentAction();
    };
}

function hideConfirmModal() {
    confirmModalOverlay.style.display = 'none';
    document.body.style.overflow = 'auto';
    currentAction = null;
}

// Utility Functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function getRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    return formatDate(dateString);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function debounce(func, wait) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

// Notification System
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${
            type === 'success' ? 'check-circle' :
            type === 'error' ? 'exclamation-circle' :
            type === 'warning' ? 'exclamation-triangle' :
            'info-circle'
        }"></i>
        <span>${message}</span>
        <button class="notification-close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : type === 'warning' ? '#f59e0b' : '#3b82f6'};
        color: white;
        padding: 12px 16px;
        border-radius: 8px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        max-width: 400px;
        display: flex;
        align-items: center;
        gap: 10px;
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    
    // Close button functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.style.cssText = `
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        padding: 0;
        margin-left: auto;
    `;
    
    closeBtn.addEventListener('click', () => {
        removeNotification(notification);
    });
    
    // Add to page
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Auto remove
    setTimeout(() => {
        removeNotification(notification);
    }, type === 'error' ? 8000 : 5000);
}

function removeNotification(notification) {
    if (notification && notification.parentNode) {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }
}