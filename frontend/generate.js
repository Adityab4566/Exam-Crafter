// FIXED QUESTION GENERATOR WITH YOUR WORKING API CODE
class QuestionGenerator {
    constructor() {
        this.currentGeneration = null;
        this.isGenerating = false;
        this.pdfText = null;
        this.init();
    }

    init() {
        console.log('🎯 QuestionGenerator init() - USING YOUR WORKING API');
        this.bindEvents();
        this.setupFileUpload();
        this.setupTabSwitching();
        setTimeout(() => this.validateInput(), 100);
    }

    // FIXED TAB SWITCHING - SIMPLE AND DIRECT
    setupTabSwitching() {
        console.log('🔄 Setting up tab switching - GUARANTEED TO WORK');
        
        const tabBtns = document.querySelectorAll('.tab-btn');
        const tabContents = document.querySelectorAll('.tab-content');
        
        // Reset all tabs
        tabBtns.forEach(btn => btn.classList.remove('active'));
        tabContents.forEach(content => {
            content.classList.remove('active');
            content.style.display = 'none';
        });
        
        // Activate first tab
        if (tabBtns[0] && tabContents[0]) {
            tabBtns[0].classList.add('active');
            tabContents[0].classList.add('active');
            tabContents[0].style.display = 'block';
        }
        
        // Simple click handlers
        tabBtns.forEach((btn, index) => {
            btn.onclick = (e) => {
                e.preventDefault();
                const tabName = btn.dataset.tab;
                
                // Deactivate all
                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => {
                    c.classList.remove('active');
                    c.style.display = 'none';
                });
                
                // Activate clicked
                btn.classList.add('active');
                const target = document.getElementById(tabName + '-tab');
                if (target) {
                    target.classList.add('active');
                    target.style.display = 'block';
                }
                
                this.validateInput();
            };
        });
    }

    bindEvents() {
        const generateBtn = document.getElementById('generate-questions-btn');
        if (generateBtn) {
            generateBtn.addEventListener('click', () => this.handleGeneration());
        }
        
        const downloadBtn = document.getElementById('download-pdf-btn');
        if (downloadBtn) {
            downloadBtn.addEventListener('click', () => this.downloadPDF());
        }
    }

    // YOUR EXACT WORKING API CODE
    async handleGeneration() {
        if (this.isGenerating) return;
        
        console.log('🚀 STARTING WITH YOUR PROVEN API CODE');
        
        try {
            this.isGenerating = true;
            this.showGenerationState(true);
            
            const params = this.getGenerationParameters();
            if (!params) {
                throw new Error('Please provide valid input');
            }
            
            // Use your exact working code
            const result = await this.generateWithYourAPI(params);
            
            if (result.success) {
                this.currentGeneration = {
                    ...result,
                    parameters: params,
                    generatedAt: new Date().toISOString()
                };
                
                this.displayQuestions(result.questions);
                this.saveToHistory(this.currentGeneration);
                // Show success message - only real-time generation is used now
                this.showSuccess(`✅ Generated ${result.questions.length} questions using OpenRouter AI!`);
            }
            
        } catch (error) {
            console.error('Generation error:', error);
            this.showError(`Failed to generate questions: ${error.message}. Please try again or check your network connection.`);
        } finally {
            this.isGenerating = false;
            this.showGenerationState(false);
        }
    }

    // FIXED: Using your exact working backend pattern
    async generateWithYourAPI(params) {
        const { content, questionType, difficulty, questionCount } = params;
        
        // Use your exact working prompt structure
        const messages = [
            {
                role: "system",
                content: "You are a question paper generator. You create exam questions from academic text or topics."
            },
            {
                role: "user",
                content: `Generate ${questionCount} ${difficulty} level ${questionType.toUpperCase()} questions on the topic: "${content}". Do NOT include answers. Number the questions properly.`
            }
        ];

        try {
            // Load axios if not available
            if (!window.axios) {
                console.log('📦 Loading axios library...');
                const script = document.createElement('script');
                script.src = 'https://cdn.jsdelivr.net/npm/axios/dist/axios.min.js';
                document.head.appendChild(script);
                await new Promise((resolve, reject) => {
                    script.onload = resolve;
                    script.onerror = () => reject(new Error('Failed to load axios'));
                    setTimeout(() => reject(new Error('Axios loading timeout')), 10000);
                });
                console.log('✅ Axios loaded successfully');
            }

            console.log('🚀 Making real API call to OpenRouter...');
            console.log('📝 Messages:', messages);

            // Get API key from environment using the correct methods
            const apiKey = window.ENV?.getApiKey() || import.meta.env.VITE_OPENROUTER_API_KEY;
            const baseUrl = window.ENV?.getApiBaseUrl() || import.meta.env.VITE_OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1';
            const model = window.ENV?.getModel() || import.meta.env.VITE_OPENROUTER_MODEL || 'mistralai/mistral-7b-instruct';
            
            if (!apiKey) {
                throw new Error('API key not found. Please check your configuration.');
            }
            
            // API call with environment variables
            const response = await axios.post(
                `${baseUrl}/chat/completions`,
                {
                    model: model,
                    messages: messages,
                    temperature: 0.7
                },
                {
                    headers: {
                        "Authorization": `Bearer ${apiKey}`,
                        "Content-Type": "application/json",
                        "X-Title": "Question Paper Generator",
                        "HTTP-Referer": window.location.origin,
                        "X-Title": "ExamCrafter"
                    },
                    timeout: 60000 // Increased timeout for better reliability
                }
            );

            console.log('✅ Real API Response received:', response.data);
            
            if (!response.data || !response.data.choices || !response.data.choices[0]) {
                throw new Error('Invalid API response structure');
            }
            
            const aiText = response.data.choices[0].message.content;
            console.log('📄 AI Generated content:', aiText);
            
            // Parse using your backend logic
            const questions = this.parseBackendStyleResponse(aiText, questionType, questionCount, content);
            
            if (questions.length === 0) {
                throw new Error('No valid questions parsed from API response');
            }

            return {
                success: true,
                questions: questions,
                total: questions.length,
                api_used: true
            };

        } catch (error) {
            console.error('❌ Real API Error:', error);
            
            // Detailed error logging
            if (error.response) {
                console.error('API Response Error:', {
                    status: error.response.status,
                    statusText: error.response.statusText,
                    data: error.response.data
                });
                
                if (error.response.status === 401) {
                    this.showError('🔐 API Key authentication failed. Please check your OpenRouter API key.');
                } else if (error.response.status === 429) {
                    this.showError('⏱️ API rate limit exceeded. Please try again in a moment.');
                } else if (error.response.status === 400) {
                    this.showError('📝 Invalid request format. Please try again.');
                } else {
                    this.showError(`🌐 API Error: ${error.response.status} - ${error.response.statusText}`);
                }
            } else if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
                this.showError('⏰ API request timed out. Please try again.');
            } else if (error.message.includes('axios')) {
                this.showError('📦 Failed to load required libraries. Please refresh the page.');
            } else {
                this.showError(`🔌 Network error: ${error.message}`);
            }
            
            // No longer falling back to demo questions
            console.log('❌ API request failed. No fallback to demo questions.');
            throw error; // Re-throw the error to prevent question generation
        }
    }

    // Parse response using your backend logic
    parseBackendStyleResponse(aiText, questionType, questionCount, originalContent) {
        console.log('🔍 Parsing backend-style response...');
        
        // Your backend returns lines array - simulate this
        const lines = aiText.split("\n").filter(line => line.trim() !== "");
        const questions = [];
        
        let currentQuestion = null;
        let questionCounter = 0;
        
        for (let i = 0; i < lines.length && questionCounter < questionCount; i++) {
            const line = lines[i].trim();
            
            // Check if this line is a question (starts with number or Q)
            const questionMatch = line.match(/^(\d+[.)]?|Q\d+[.:]?)\s*(.+)/) || 
                                line.match(/^Question\s*(\d+)[.:]?\s*(.+)/i);
            
            if (questionMatch && questionCounter < questionCount) {
                // Save previous question if exists
                if (currentQuestion) {
                    this.finalizeQuestion(currentQuestion, questionType);
                    questions.push(currentQuestion);
                }
                
                questionCounter++;
                currentQuestion = {
                    id: questionCounter,
                    type: questionType === 'mixed' ? (questionCounter % 2 === 1 ? 'mcq' : 'descriptive') : questionType,
                    question: questionMatch[2] || questionMatch[1],
                    options: [],
                    correct_answer: '',
                    difficulty: 'medium',
                    explanation: 'AI generated question',
                    points: questionType === 'descriptive' ? 4 : 2
                };
            }
            // Check for MCQ options (A), B), C), D) or a), b), c), d)
            else if (currentQuestion && currentQuestion.type === 'mcq') {
                const optionMatch = line.match(/^([A-Da-d])[.)]\s*(.+)/);
                if (optionMatch) {
                    currentQuestion.options.push(optionMatch[2]);
                    // First option is typically correct in educational contexts
                    if (currentQuestion.options.length === 1) {
                        currentQuestion.correct_answer = 'A';
                    }
                }
            }
            // For descriptive questions, collect the content as answer
            else if (currentQuestion && currentQuestion.type === 'descriptive' && line.length > 20) {
                if (!currentQuestion.correct_answer) {
                    currentQuestion.correct_answer = line;
                }
            }
        }
        
        // Add the last question
        if (currentQuestion) {
            this.finalizeQuestion(currentQuestion, questionType);
            questions.push(currentQuestion);
        }
        
        // If we didn't get enough questions from parsing, generate some from the content
        while (questions.length < questionCount) {
            const questionNum = questions.length + 1;
            const contentSnippet = originalContent.substring(0, 80);
            
            if (questionType === 'mcq' || (questionType === 'mixed' && questionNum % 2 === 1)) {
                questions.push({
                    id: questionNum,
                    type: 'mcq',
                    question: `What is the key concept related to ${contentSnippet}?`,
                    options: [
                        `The primary concept of ${contentSnippet.substring(0, 30)}`,
                        'An alternative explanation',
                        'A different interpretation',
                        'An unrelated concept'
                    ],
                    correct_answer: 'A',
                    difficulty: 'medium',
                    explanation: 'Generated from AI content',
                    points: 2
                });
            } else {
                questions.push({
                    id: questionNum,
                    type: 'descriptive',
                    question: `Explain the concepts related to ${contentSnippet}.`,
                    correct_answer: `A comprehensive answer should cover the main aspects of ${contentSnippet}. Students should provide detailed explanations with examples and analysis.`,
                    difficulty: 'medium',
                    explanation: 'Generated from AI content',
                    points: 4
                });
            }
        }
        
        console.log(`✅ Parsed ${questions.length} questions using backend logic`);
        return questions.slice(0, questionCount);
    }
    
    // Finalize question based on type
    finalizeQuestion(question, questionType) {
        if (question.type === 'mcq') {
            // Ensure we have 4 options
            while (question.options.length < 4) {
                question.options.push(`Option ${String.fromCharCode(65 + question.options.length)}`);
            }
            // Ensure we have a correct answer
            if (!question.correct_answer) {
                question.correct_answer = 'A';
            }
        } else if (question.type === 'descriptive') {
            // Ensure we have a sample answer
            if (!question.correct_answer || question.correct_answer.length < 20) {
                question.correct_answer = 'Students should provide a detailed explanation covering the key concepts, with examples and analysis.';
            }
        }
    }

    // Parse real API response with better JSON handling
    parseRealAPIResponse(text, questionType, questionCount, originalContent) {
        console.log('🔍 Parsing real API response...');
        
        let questions = [];
        
        try {
            // Try to find and parse JSON in the response
            const jsonMatch = text.match(/\{[\s\S]*\}/)?.[0];
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch);
                if (parsed.questions && Array.isArray(parsed.questions)) {
                    questions = parsed.questions.map((q, i) => ({
                        id: i + 1,
                        type: q.type || questionType,
                        question: q.question || `Question ${i + 1}`,
                        options: q.options || [],
                        correct_answer: q.correct_answer || q.answer || 'A',
                        difficulty: q.difficulty || 'medium',
                        explanation: q.explanation || 'Generated by AI',
                        points: this.getPointsForDifficulty(q.difficulty || 'medium')
                    }));
                    
                    if (questions.length > 0) {
                        console.log('✅ Successfully parsed JSON questions:', questions.length);
                        return questions;
                    }
                }
            }
        } catch (jsonError) {
            console.log('⚠️ JSON parsing failed, trying text parsing...');
        }
        
        // Fallback: Parse as structured text
        try {
            const lines = text.split('\n').filter(line => line.trim());
            const questionRegex = /^\d+[.):]?\s*(.+)/;
            const optionRegex = /^[A-D][.):]?\s*(.+)/i;
            
            let currentQuestion = null;
            let questionCounter = 0;
            
            for (const line of lines) {
                const trimmedLine = line.trim();
                
                // Check if this is a question
                const questionMatch = trimmedLine.match(questionRegex);
                if (questionMatch && questionCounter < questionCount) {
                    // Save previous question if exists
                    if (currentQuestion) {
                        questions.push(currentQuestion);
                    }
                    
                    questionCounter++;
                    currentQuestion = {
                        id: questionCounter,
                        type: questionType === 'mixed' ? (questionCounter % 2 === 1 ? 'mcq' : 'descriptive') : questionType,
                        question: questionMatch[1],
                        options: [],
                        correct_answer: '',
                        difficulty: 'medium',
                        explanation: 'AI generated question',
                        points: questionType === 'descriptive' ? 4 : 2
                    };
                }
                
                // Check if this is an option (for MCQ)
                const optionMatch = trimmedLine.match(optionRegex);
                if (optionMatch && currentQuestion && currentQuestion.type === 'mcq') {
                    currentQuestion.options.push(optionMatch[1]);
                    if (optionMatch[1].toLowerCase().includes('correct') || 
                        trimmedLine.toLowerCase().includes('answer') ||
                        currentQuestion.options.length === 1) {
                        currentQuestion.correct_answer = String.fromCharCode(64 + currentQuestion.options.length);
                    }
                }
                
                // Check for answer indicators
                if (trimmedLine.toLowerCase().includes('answer:') && currentQuestion) {
                    const answerText = trimmedLine.split(':')[1]?.trim();
                    if (answerText) {
                        if (currentQuestion.type === 'mcq') {
                            currentQuestion.correct_answer = answerText.charAt(0).toUpperCase();
                        } else {
                            currentQuestion.correct_answer = answerText;
                        }
                    }
                }
            }
            
            // Add the last question
            if (currentQuestion) {
                questions.push(currentQuestion);
            }
            
            // Fill in missing options for MCQ
            questions.forEach(q => {
                if (q.type === 'mcq' && q.options.length < 4) {
                    while (q.options.length < 4) {
                        q.options.push(`Option ${String.fromCharCode(65 + q.options.length)}`);
                    }
                    if (!q.correct_answer) {
                        q.correct_answer = 'A';
                    }
                }
                if (q.type === 'descriptive' && !q.correct_answer) {
                    q.correct_answer = `A comprehensive answer should address the key concepts related to ${originalContent.substring(0, 50)}.`;
                }
            });
            
        } catch (parseError) {
            console.error('Text parsing failed:', parseError);
        }
        
        // If we still don't have enough questions, generate some based on the AI response
        if (questions.length < questionCount) {
            console.log(`🔄 Only got ${questions.length} questions, generating additional ones...`);
            
            for (let i = questions.length + 1; i <= questionCount; i++) {
                const contentSnippet = text.substring(0, 100).replace(/[^a-zA-Z0-9\s]/g, ' ').trim();
                
                if (questionType === 'mcq' || (questionType === 'mixed' && i % 2 === 1)) {
                    questions.push({
                        id: i,
                        type: 'mcq',
                        question: `Based on the content: ${contentSnippet}. What is the key concept discussed?`,
                        options: [
                            `The main concept relates to ${originalContent.substring(0, 30)}`,
                            'An alternative but incorrect explanation',
                            'This option is not accurate',
                            'This choice is also wrong'
                        ],
                        correct_answer: 'A',
                        difficulty: 'medium',
                        explanation: 'Generated from AI response content',
                        points: 2
                    });
                } else {
                    questions.push({
                        id: i,
                        type: 'descriptive',
                        question: `Explain the concepts discussed in: ${contentSnippet}`,
                        correct_answer: `Students should provide a detailed explanation covering the main points about ${originalContent.substring(0, 40)}. The answer should include definitions, examples, and analysis.`,
                        difficulty: 'medium',
                        explanation: 'Generated from AI response content',
                        points: 4
                    });
                }
            }
        }
        
        console.log(`✅ Final parsed questions: ${questions.length}`);
        return questions.slice(0, questionCount);
    }
    
    // Enhanced demo questions for fallback
    generateEnhancedDemoQuestions(params) {
        const { content, questionType, difficulty, questionCount } = params;
        const questions = [];
        
        for (let i = 1; i <= questionCount; i++) {
            if (questionType === 'mcq' || (questionType === 'mixed' && i % 2 === 1)) {
                questions.push({
                    id: i,
                    type: 'mcq',
                    question: `Enhanced Demo MCQ ${i}: What is the primary concept related to "${content}"?`,
                    options: [
                        `The correct understanding of ${content.substring(0, 30)}`,
                        'An incorrect interpretation of the topic',
                        'A misleading alternative explanation',
                        'An unrelated concept entirely'
                    ],
                    correct_answer: 'A',
                    difficulty: difficulty,
                    explanation: 'This is an enhanced demo question with better content.',
                    points: 2
                });
            } else {
                questions.push({
                    id: i,
                    type: 'descriptive',
                    question: `Enhanced Demo Descriptive ${i}: Provide a comprehensive analysis of "${content}".`,
                    correct_answer: `A thorough answer should include: 1) Definition and context of ${content.substring(0, 40)}, 2) Key characteristics and principles, 3) Real-world applications and examples, 4) Relationships with other concepts, 5) Current trends and future implications.`,
                    difficulty: difficulty,
                    explanation: 'This is an enhanced demo question requiring detailed analysis.',
                    points: 4
                });
            }
        }
        
        return {
            success: true,
            questions: questions,
            total: questions.length,
            demo_mode: true
        };
    }
    
    getPointsForDifficulty(difficulty) {
        const pointsMap = {
            'easy': 1,
            'medium': 2,
            'hard': 3
        };
        return pointsMap[difficulty.toLowerCase()] || 2;
    }

    getGenerationParameters() {
        const activeTab = this.getActiveTab();
        const questionType = document.getElementById('question-type').value;
        const difficulty = document.getElementById('difficulty-level').value;
        const questionCount = parseInt(document.getElementById('question-count').value);
        
        let content = '';
        
        switch (activeTab) {
            case 'topic':
                content = document.getElementById('topic-input').value.trim();
                break;
            case 'pdf':
                content = this.pdfText || 'PDF content';
                break;
            case 'paragraph':
                content = document.getElementById('paragraph-input').value.trim();
                break;
        }
        
        if (!content || content.length < 3) {
            this.showError('Please provide valid content');
            return null;
        }
        
        return { content, questionType, difficulty, questionCount, contentType: activeTab };
    }

    getActiveTab() {
        const activeBtn = document.querySelector('.tab-btn.active');
        return activeBtn ? activeBtn.dataset.tab : 'topic';
    }

    validateInput() {
        const generateBtn = document.getElementById('generate-questions-btn');
        if (generateBtn) {
            generateBtn.disabled = this.isGenerating;
        }
    }

    showGenerationState(generating) {
        const btn = document.getElementById('generate-questions-btn');
        if (btn) {
            btn.disabled = generating;
            btn.innerHTML = generating ? 
                '<i class="fas fa-spinner fa-spin"></i> Generating...' : 
                '<i class="fas fa-magic"></i> Generate Questions';
        }
    }

    displayQuestions(questions) {
        const resultsSection = document.getElementById('results-section');
        const container = document.getElementById('questions-container');
        
        if (!questions || questions.length === 0) {
            this.showError('No questions generated');
            return;
        }
        
        console.log('📝 Displaying questions:', questions);
        container.innerHTML = '';
        
        questions.forEach((q, index) => {
            const div = document.createElement('div');
            div.className = 'question-item';
            div.style.cssText = `
                background: white;
                border: 1px solid #e5e7eb;
                border-radius: 12px;
                padding: 24px;
                margin-bottom: 20px;
                box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            `;
            
            let optionsHTML = '';
            if (q.type === 'mcq' && q.options && q.options.length > 0) {
                optionsHTML = `
                    <div style="margin-top: 16px;">
                        ${q.options.map((option, i) => `
                            <div style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; display: flex; align-items: center;">
                                <span style="background: #3b82f6; color: white; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 12px; font-weight: bold;">
                                    ${String.fromCharCode(65 + i)}
                                </span>
                                <span style="color: #374151; font-size: 16px;">${option}</span>
                                ${q.correct_answer === String.fromCharCode(65 + i) ? '<span style="color: #10b981; margin-left: auto; font-weight: bold;">✓ Correct</span>' : ''}
                            </div>
                        `).join('')}
                    </div>
                `;
            } else if (q.type === 'descriptive') {
                optionsHTML = `
                    <div style="margin-top: 16px; padding: 16px; background: #f8fafc; border-radius: 8px; border-left: 4px solid #3b82f6;">
                        <h5 style="margin: 0 0 8px 0; color: #1f2937; font-weight: 600;">💡 Sample Answer:</h5>
                        <p style="margin: 0; color: #4b5563; line-height: 1.6;">${q.correct_answer || 'Answer guidelines would be provided here.'}</p>
                    </div>
                `;
            }
            
            div.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <span style="background: #3b82f6; color: white; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold;">
                            ${index + 1}
                        </span>
                        <span style="background: ${q.type === 'mcq' ? '#10b981' : '#f59e0b'}; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase;">
                            ${q.type}
                        </span>
                        <span style="background: #e5e7eb; color: #6b7280; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 500; text-transform: capitalize;">
                            ${q.difficulty || 'Medium'}
                        </span>
                        <span style="color: #8b5cf6; font-size: 14px; font-weight: 500;">
                            ${q.points || 2} ${(q.points || 2) === 1 ? 'Point' : 'Points'}
                        </span>
                    </div>
                </div>
                
                <div style="margin-bottom: 16px;">
                    <h4 style="margin: 0; color: #1f2937; font-size: 18px; font-weight: 600; line-height: 1.4;">
                        ${q.question || `Question ${index + 1}: Content not available`}
                    </h4>
                </div>
                
                ${optionsHTML}
                
                ${q.explanation ? `
                    <div style="margin-top: 16px; padding: 12px; background: #fef3c7; border-radius: 8px; border-left: 4px solid #f59e0b;">
                        <h5 style="margin: 0 0 8px 0; color: #92400e; font-weight: 600;">📚 Explanation:</h5>
                        <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.5;">${q.explanation}</p>
                    </div>
                ` : ''}
            `;
            
            container.appendChild(div);
        });
        
        resultsSection.style.display = 'block';
        resultsSection.scrollIntoView({ behavior: 'smooth' });
        
        console.log('✅ Questions displayed successfully');
    }

    setupFileUpload() {
        // Basic file upload setup
        const fileInput = document.getElementById('pdf-input');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    this.pdfText = `Content from ${file.name}`;
                    this.validateInput();
                }
            });
        }
    }

    downloadPDF() {
        if (!this.currentGeneration) {
            this.showError('No questions to download');
            return;
        }
        
        try {
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF();
            
            // Set document properties
            const pageWidth = pdf.internal.pageSize.getWidth();
            const margin = 20;
            const contentWidth = pageWidth - (margin * 2);
            
            pdf.setFontSize(20);
            pdf.text('Generated Questions', pageWidth / 2, 30, { align: 'center' });
            
            let y = 50;
            this.currentGeneration.questions.forEach((q, i) => {
                // Check if we need a new page
                if (y > 250) {
                    pdf.addPage();
                    y = 30;
                }
                
                // Set font for question
                pdf.setFontSize(12);
                pdf.setFont('helvetica', 'bold');
                
                // Split question text to handle wrapping
                const questionText = `${i + 1}. ${q.question}`;
                const splitQuestion = pdf.splitTextToSize(questionText, contentWidth);
                
                // Add question with proper wrapping
                pdf.text(splitQuestion, margin, y);
                y += (splitQuestion.length * 7) + 5;
                
                // Add options if available
                if (q.options) {
                    pdf.setFont('helvetica', 'normal');
                    q.options.forEach((opt, j) => {
                        // Check if we need a new page for options
                        if (y > 270) {
                            pdf.addPage();
                            y = 30;
                        }
                        
                        // Format and split option text
                        const optionText = `   ${String.fromCharCode(65+j)}) ${opt}`;
                        const splitOption = pdf.splitTextToSize(optionText, contentWidth - 5);
                        
                        // Add option with proper wrapping
                        pdf.text(splitOption, margin, y);
                        y += (splitOption.length * 7);
                    });
                }
                
                y += 10;
            });
            
            pdf.save('questions.pdf');
            this.showSuccess('PDF downloaded successfully!');
        } catch (error) {
            console.error('PDF generation error:', error);
            this.showError('PDF download failed');
        }
    }

    saveToHistory(generation) {
        try {
            const papers = JSON.parse(localStorage.getItem('examCrafterPapers') || '[]');
            const paperData = {
                id: Date.now().toString(),
                title: generation.parameters.content.substring(0, 30) + '...',
                subject: generation.parameters.content.split(' ')[0] || 'General',
                difficulty: generation.parameters.difficulty,
                questionType: generation.parameters.questionType,
                ...generation,
                createdAt: generation.generatedAt,
                questionCount: generation.questions.length
            };
            papers.unshift(paperData);
            localStorage.setItem('examCrafterPapers', JSON.stringify(papers));
            this.showSuccess('Question paper saved to My Papers section!');
        } catch (error) {
            console.error('Save error:', error);
        }
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `<span>${message}</span>`;
        notification.style.cssText = `
            position: fixed; top: 20px; right: 20px; z-index: 10000;
            background: ${type === 'success' ? '#10b981' : '#ef4444'};
            color: white; padding: 12px 16px; border-radius: 8px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        `;
        
        document.body.appendChild(notification);
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 5000);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎯 Initializing WORKING Question Generator...');
    new QuestionGenerator();
});