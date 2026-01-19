// OpenRouter API Service
// This module handles all API interactions with OpenRouter for question generation

class OpenRouterAPI {
    constructor() {
        this.baseUrl = null;
        this.apiKey = null;
        this.model = null;
        this.initialized = false;
    }

    async initialize() {
        // Wait for environment config to load
        if (!window.ENV || !window.ENV.loaded) {
            await new Promise(resolve => {
                const checkConfig = () => {
                    if (window.ENV && window.ENV.loaded) {
                        resolve();
                    } else {
                        setTimeout(checkConfig, 100);
                    }
                };
                checkConfig();
            });
        }

        this.baseUrl = window.ENV.getApiBaseUrl();
        this.apiKey = window.ENV.getApiKey();
        this.model = window.ENV.getModel();
        
        // Check if we have a valid API key (not demo_mode or empty)
        this.demoMode = !this.apiKey || this.apiKey === 'demo_mode' || this.apiKey.length < 10;
        
        if (this.demoMode) {
            console.warn('⚠️ No valid API key found. Running in demo mode with sample questions.');
        } else {
            console.log(`✅ OpenRouter API initialized with key: ${this.apiKey.substring(0, 5)}...`);
        }
        
        this.initialized = true;
    }

    async generateQuestions(content, questionType, difficulty, questionCount = 10, contentType = 'topic') {
        if (!this.initialized) {
            await this.initialize();
        }

        // Demo mode for when API key is not configured
        if (this.demoMode) {
            return this.generateDemoQuestions(content, questionType, difficulty, questionCount, contentType);
        }

        try {
            const prompt = this.buildPrompt(content, questionType, difficulty, questionCount, contentType);
            
            const response = await fetch(`${this.baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json',
                    'HTTP-Referer': window.location.origin,
                    'X-Title': 'Exam Crafter'
                },
                body: JSON.stringify({
                    model: this.model,
                    messages: [
                        {
                            role: 'system',
                            content: 'You are an expert question generator for educational purposes. Generate high-quality, relevant questions based on the given content.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.7,
                    max_tokens: 4000
                })
            });

            if (!response.ok) {
                throw new Error(`API request failed: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            
            if (!data.choices || !data.choices[0] || !data.choices[0].message) {
                throw new Error('Invalid API response format');
            }

            const generatedContent = data.choices[0].message.content;
            return this.parseQuestions(generatedContent, questionType);

        } catch (error) {
            console.error('API Error:', error);
            throw new Error(`Failed to generate questions: ${error.message}`);
        }
    }

    buildPrompt(content, questionType, difficulty, questionCount, contentType) {
        const questionTypeText = questionType === 'mcq' ? 'Multiple Choice Questions (MCQ)' : 
                                questionType === 'descriptive' ? 'Descriptive Questions' : 
                                'Mixed (MCQ and Descriptive)';

        const contentTypeText = contentType === 'pdf' ? 'extracted from a PDF document' :
                               contentType === 'paragraph' ? 'provided as a text paragraph' :
                               'given as a topic';

        let prompt = `Generate ${questionCount} ${questionTypeText} based on the following content ${contentTypeText}.\n\n`;
        prompt += `Content: "${content}"\n\n`;
        prompt += `Requirements:\n`;
        prompt += `- Difficulty Level: ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}\n`;
        prompt += `- Question Type: ${questionTypeText}\n`;
        prompt += `- Number of Questions: ${questionCount}\n\n`;

        if (questionType === 'mcq' || questionType === 'mixed') {
            prompt += `For Multiple Choice Questions:\n`;
            prompt += `- Provide 4 options (A, B, C, D)\n`;
            prompt += `- Clearly mark the correct answer\n`;
            prompt += `- Ensure distractors are plausible but incorrect\n\n`;
        }

        if (questionType === 'descriptive' || questionType === 'mixed') {
            prompt += `For Descriptive Questions:\n`;
            prompt += `- Provide clear, specific questions\n`;
            prompt += `- Include sample answer points or brief explanations\n\n`;
        }

        prompt += `Format the response as JSON with the following structure:\n`;
        prompt += `{\n`;
        prompt += `  "questions": [\n`;
        prompt += `    {\n`;
        prompt += `      "id": 1,\n`;
        prompt += `      "type": "mcq" or "descriptive",\n`;
        prompt += `      "question": "Question text",\n`;
        prompt += `      "options": ["A", "B", "C", "D"] (for MCQ only),\n`;
        prompt += `      "correct_answer": "A" (for MCQ) or "Sample answer" (for descriptive),\n`;
        prompt += `      "difficulty": "${difficulty}",\n`;
        prompt += `      "explanation": "Brief explanation or rationale"\n`;
        prompt += `    }\n`;
        prompt += `  ]\n`;
        prompt += `}\n\n`;
        prompt += `Ensure the JSON is valid and properly formatted.`;

        return prompt;
    }

    parseQuestions(content, questionType) {
        try {
            // Try to extract JSON from the response
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('No JSON found in response');
            }

            const parsed = JSON.parse(jsonMatch[0]);
            
            if (!parsed.questions || !Array.isArray(parsed.questions)) {
                throw new Error('Invalid questions format');
            }

            // Validate and format questions
            const questions = parsed.questions.map((q, index) => ({
                id: q.id || (index + 1),
                type: q.type || questionType,
                question: q.question || `Question ${index + 1}`,
                options: q.options || [],
                correct_answer: q.correct_answer || '',
                difficulty: q.difficulty || 'medium',
                explanation: q.explanation || '',
                points: this.getPointsForDifficulty(q.difficulty || 'medium')
            }));

            return {
                success: true,
                questions: questions,
                total: questions.length,
                timestamp: new Date().toISOString()
            };

        } catch (error) {
            console.error('Error parsing questions:', error);
            throw new Error('Failed to parse generated questions');
        }
    }

    getPointsForDifficulty(difficulty) {
        const pointsMap = {
            'easy': 1,
            'medium': 2,
            'hard': 3
        };
        return pointsMap[difficulty.toLowerCase()] || 2;
    }

    // Demo mode question generator
    async generateDemoQuestions(content, questionType, difficulty, questionCount, contentType) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        const demoQuestions = [];
        const topics = this.extractTopicsFromContent(content, contentType);

        for (let i = 1; i <= questionCount; i++) {
            if (questionType === 'mcq' || (questionType === 'mixed' && i % 2 === 1)) {
                demoQuestions.push({
                    id: i,
                    type: 'mcq',
                    question: `${this.generateDemoMCQQuestion(topics, difficulty)} (Demo Mode)`,
                    options: [
                        this.generateDemoOption(topics, true),
                        this.generateDemoOption(topics, false),
                        this.generateDemoOption(topics, false),
                        this.generateDemoOption(topics, false)
                    ],
                    correct_answer: 'A',
                    difficulty: difficulty,
                    explanation: 'This is a demo question generated in offline mode.',
                    points: this.getPointsForDifficulty(difficulty)
                });
            } else {
                demoQuestions.push({
                    id: i,
                    type: 'descriptive',
                    question: `${this.generateDemoDescriptiveQuestion(topics, difficulty)} (Demo Mode)`,
                    options: [],
                    correct_answer: 'Sample answer points would be provided here.',
                    difficulty: difficulty,
                    explanation: 'This is a demo question generated in offline mode.',
                    points: this.getPointsForDifficulty(difficulty)
                });
            }
        }

        return {
            success: true,
            questions: demoQuestions,
            total: demoQuestions.length,
            timestamp: new Date().toISOString(),
            demo_mode: true
        };
    }

    extractTopicsFromContent(content, contentType) {
        // Simple topic extraction logic for demo mode
        const words = content.toLowerCase().split(/\s+/);
        const commonWords = ['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those'];
        
        const significantWords = words
            .filter(word => word.length > 3 && !commonWords.includes(word))
            .slice(0, 5);

        return significantWords.length > 0 ? significantWords : ['general topic'];
    }

    generateDemoMCQQuestion(topics, difficulty) {
        const templates = {
            easy: [
                `What is the main concept related to ${topics[0] || 'this topic'}?`,
                `Which of the following best describes ${topics[0] || 'the subject'}?`,
                `What is ${topics[0] || 'this concept'} primarily used for?`
            ],
            medium: [
                `How does ${topics[0] || 'this concept'} relate to ${topics[1] || 'other concepts'}?`,
                `What are the key characteristics of ${topics[0] || 'this topic'}?`,
                `Which factor most influences ${topics[0] || 'this process'}?`
            ],
            hard: [
                `Analyze the relationship between ${topics[0] || 'concept A'} and ${topics[1] || 'concept B'}.`,
                `What would be the most likely outcome if ${topics[0] || 'this factor'} were changed?`,
                `Critically evaluate the impact of ${topics[0] || 'this element'} on the overall system.`
            ]
        };

        const questionTemplates = templates[difficulty] || templates.medium;
        return questionTemplates[Math.floor(Math.random() * questionTemplates.length)];
    }

    generateDemoDescriptiveQuestion(topics, difficulty) {
        const templates = {
            easy: [
                `Explain what ${topics[0] || 'this topic'} means.`,
                `Describe the basic features of ${topics[0] || 'this concept'}.`,
                `List the main points about ${topics[0] || 'this subject'}.`
            ],
            medium: [
                `Discuss the importance of ${topics[0] || 'this concept'} in detail.`,
                `Compare and contrast ${topics[0] || 'concept A'} with related ideas.`,
                `Explain how ${topics[0] || 'this process'} works step by step.`
            ],
            hard: [
                `Critically analyze the implications of ${topics[0] || 'this theory'}.`,
                `Evaluate the effectiveness of ${topics[0] || 'this approach'} in different contexts.`,
                `Synthesize the relationships between ${topics[0] || 'concept A'}, ${topics[1] || 'concept B'}, and their broader applications.`
            ]
        };

        const questionTemplates = templates[difficulty] || templates.medium;
        return questionTemplates[Math.floor(Math.random() * questionTemplates.length)];
    }

    generateDemoOption(topics, isCorrect) {
        const correctOptions = [
            `Correct answer related to ${topics[0] || 'the topic'}`,
            `The primary definition of ${topics[0] || 'this concept'}`,
            `The most accurate description`,
            `The correct interpretation`
        ];

        const incorrectOptions = [
            `Incorrect option about ${topics[0] || 'something else'}`,
            `A plausible but wrong answer`,
            `Partially correct but incomplete`,
            `Common misconception`,
            `Unrelated concept`,
            `Opposite of the correct answer`
        ];

        const options = isCorrect ? correctOptions : incorrectOptions;
        return options[Math.floor(Math.random() * options.length)];
    }
}

// Create global instance
window.OpenRouterAPI = new OpenRouterAPI();