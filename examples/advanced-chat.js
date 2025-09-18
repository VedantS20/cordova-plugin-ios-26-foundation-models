/**
 * Advanced Example: Multi-turn Chat with Tool Calling
 * 
 * This example demonstrates advanced features including:
 * - Multi-turn conversation sessions
 * - Tool registration and calling
 * - Streaming responses
 * - Complex error handling
 */

class FoundationModelsChatApp {
    constructor() {
        this.currentSessionId = null;
        this.messageHistory = [];
        this.registeredTools = new Set();
        this.isStreaming = false;
        
        this.init();
    }
    
    async init() {
        console.log('Initializing Foundation Models Chat App...');
        
        try {
            await this.checkAvailability();
            await this.registerTools();
            this.setupUI();
            this.createNewSession();
        } catch (error) {
            console.error('Initialization failed:', error);
            this.handleInitError(error);
        }
    }
    
    checkAvailability() {
        return new Promise((resolve, reject) => {
            FoundationModels.checkAvailability(
                (info) => {
                    console.log('Availability info:', info);
                    
                    if (info.available) {
                        this.updateStatus('✅ Foundation Models Available', 'success');
                        this.displayCapabilities(info.capabilities);
                        resolve(info);
                    } else {
                        this.updateStatus('❌ Foundation Models Unavailable', 'error');
                        reject(new Error('Foundation Models not available'));
                    }
                },
                (error) => {
                    this.updateStatus('❌ Availability Check Failed', 'error');
                    reject(error);
                }
            );
        });
    }
    
    async registerTools() {
        console.log('Registering tools...');
        
        // Weather tool
        await this.registerTool({
            name: 'get_weather',
            description: 'Get current weather information for a location',
            parameters: {
                type: 'object',
                properties: {
                    location: {
                        type: 'string',
                        description: 'The city and state/country'
                    },
                    units: {
                        type: 'string',
                        enum: ['celsius', 'fahrenheit'],
                        description: 'Temperature units'
                    }
                },
                required: ['location']
            }
        }, this.getWeather.bind(this));
        
        // Calculator tool
        await this.registerTool({
            name: 'calculate',
            description: 'Perform basic mathematical calculations',
            parameters: {
                type: 'object',
                properties: {
                    expression: {
                        type: 'string',
                        description: 'Mathematical expression to evaluate (e.g., "2 + 2", "sqrt(16)")'
                    }
                },
                required: ['expression']
            }
        }, this.calculate.bind(this));
        
        // Search tool
        await this.registerTool({
            name: 'search_knowledge',
            description: 'Search for information in a knowledge base',
            parameters: {
                type: 'object',
                properties: {
                    query: {
                        type: 'string',
                        description: 'Search query'
                    },
                    category: {
                        type: 'string',
                        enum: ['general', 'science', 'technology', 'history'],
                        description: 'Category to search in'
                    }
                },
                required: ['query']
            }
        }, this.searchKnowledge.bind(this));
        
        this.updateToolsList();
    }
    
    registerTool(definition, implementation) {
        return new Promise((resolve, reject) => {
            FoundationModels.registerTool(
                definition,
                implementation,
                (result) => {
                    console.log(`Tool registered: ${result.toolName}`);
                    this.registeredTools.add(result.toolName);
                    resolve(result);
                },
                (error) => {
                    console.error(`Tool registration failed: ${definition.name}`, error);
                    reject(error);
                }
            );
        });
    }
    
    // Tool implementations
    async getWeather(params) {
        console.log('Getting weather for:', params.location);
        
        // Simulate weather API call
        await this.delay(1000);
        
        const weatherData = {
            location: params.location,
            temperature: Math.round(Math.random() * 30 + 10),
            condition: ['sunny', 'cloudy', 'rainy', 'snowy'][Math.floor(Math.random() * 4)],
            humidity: Math.round(Math.random() * 50 + 30),
            units: params.units || 'celsius'
        };
        
        return {
            success: true,
            data: weatherData,
            message: `Current weather in ${weatherData.location}: ${weatherData.temperature}°${weatherData.units === 'fahrenheit' ? 'F' : 'C'}, ${weatherData.condition}, ${weatherData.humidity}% humidity`
        };
    }
    
    async calculate(params) {
        console.log('Calculating:', params.expression);
        
        try {
            // Simple expression evaluator (in production, use a proper math library)
            const result = this.evaluateExpression(params.expression);
            
            return {
                success: true,
                result: result,
                expression: params.expression
            };
        } catch (error) {
            return {
                success: false,
                error: 'Invalid mathematical expression'
            };
        }
    }
    
    async searchKnowledge(params) {
        console.log('Searching knowledge:', params.query);
        
        // Simulate knowledge base search
        await this.delay(800);
        
        const mockResults = [
            `Information about "${params.query}" from ${params.category || 'general'} knowledge base.`,
            'This is simulated search data. In a real app, this would query your actual knowledge base.',
            'Results are relevant to your query and category selection.'
        ];
        
        return {
            success: true,
            results: mockResults,
            query: params.query,
            category: params.category || 'general'
        };
    }
    
    setupUI() {
        // Setup event listeners
        document.getElementById('send-btn').addEventListener('click', () => this.sendMessage());
        document.getElementById('message-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        document.getElementById('new-session-btn').addEventListener('click', () => this.createNewSession());
        document.getElementById('clear-btn').addEventListener('click', () => this.clearChat());
        document.getElementById('streaming-toggle').addEventListener('change', (e) => {
            this.isStreaming = e.target.checked;
        });
        
        // Enable UI
        document.getElementById('message-input').disabled = false;
        document.getElementById('send-btn').disabled = false;
        document.getElementById('new-session-btn').disabled = false;
        
        this.updateStatus('Ready to chat', 'success');
    }
    
    createNewSession() {
        const sessionId = `chat-${Date.now()}`;
        
        const sessionOptions = {
            sessionId: sessionId,
            instructions: 'You are a helpful AI assistant with access to tools. Use the available tools when appropriate to provide accurate and helpful information. Be conversational and engaging.'
        };
        
        FoundationModels.createSession(
            sessionOptions,
            (result) => {
                console.log('Session created:', result);
                this.currentSessionId = sessionId;
                this.messageHistory = [];
                this.updateSessionInfo(sessionId);
                this.addSystemMessage(`New conversation started (Session: ${sessionId})`);
                this.updateStatus('New session created', 'success');
            },
            (error) => {
                console.error('Session creation failed:', error);
                this.updateStatus('Failed to create session', 'error');
            }
        );
    }
    
    sendMessage() {
        const input = document.getElementById('message-input');
        const message = input.value.trim();
        
        if (!message || !this.currentSessionId) {
            return;
        }
        
        // Add user message to chat
        this.addUserMessage(message);
        input.value = '';
        
        // Generate response
        if (this.isStreaming) {
            this.generateStreamingResponse(message);
        } else {
            this.generateResponse(message);
        }
    }
    
    generateResponse(message) {
        this.setLoading(true);
        
        const options = {
            sessionId: this.currentSessionId,
            prompt: message,
            temperature: 0.7,
            maxTokens: 300
        };
        
        FoundationModels.continueSession(
            options,
            (result) => {
                console.log('Response generated:', result);
                this.addAssistantMessage(result.text);
                this.setLoading(false);
                this.updateStatus('Response generated', 'success');
            },
            (error) => {
                console.error('Response generation failed:', error);
                this.addErrorMessage(error.message);
                this.setLoading(false);
                this.updateStatus('Generation failed', 'error');
            }
        );
    }
    
    generateStreamingResponse(message) {
        this.setLoading(true);
        
        const options = {
            sessionId: this.currentSessionId,
            prompt: message,
            temperature: 0.7,
            maxTokens: 300
        };
        
        let streamingMessageId = null;
        
        FoundationModels.generateTextStreaming(
            options,
            (chunk, info) => {
                // Handle streaming chunk
                if (!streamingMessageId) {
                    streamingMessageId = this.addAssistantMessage('', true); // Start streaming message
                }
                this.appendToMessage(streamingMessageId, chunk);
            },
            () => {
                // Streaming complete
                this.finishStreamingMessage(streamingMessageId);
                this.setLoading(false);
                this.updateStatus('Streaming complete', 'success');
            },
            (error) => {
                console.error('Streaming failed:', error);
                this.addErrorMessage(error.message);
                this.setLoading(false);
                this.updateStatus('Streaming failed', 'error');
            }
        );
    }
    
    // UI helper methods
    addUserMessage(message) {
        const messageEl = this.createMessageElement('user', message);
        this.appendMessage(messageEl);
        this.messageHistory.push({ role: 'user', content: message });
    }
    
    addAssistantMessage(message, isStreaming = false) {
        const messageEl = this.createMessageElement('assistant', message, isStreaming);
        this.appendMessage(messageEl);
        
        if (!isStreaming) {
            this.messageHistory.push({ role: 'assistant', content: message });
        }
        
        return messageEl.id;
    }
    
    addSystemMessage(message) {
        const messageEl = this.createMessageElement('system', message);
        this.appendMessage(messageEl);
    }
    
    addErrorMessage(message) {
        const messageEl = this.createMessageElement('error', message);
        this.appendMessage(messageEl);
    }
    
    createMessageElement(role, content, isStreaming = false) {
        const messageEl = document.createElement('div');
        messageEl.className = `message ${role}${isStreaming ? ' streaming' : ''}`;
        messageEl.id = `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        
        const roleEl = document.createElement('div');
        roleEl.className = 'role';
        roleEl.textContent = role.charAt(0).toUpperCase() + role.slice(1);
        
        const contentEl = document.createElement('div');
        contentEl.className = 'content';
        contentEl.textContent = content;
        
        const timestampEl = document.createElement('div');
        timestampEl.className = 'timestamp';
        timestampEl.textContent = new Date().toLocaleTimeString();
        
        messageEl.appendChild(roleEl);
        messageEl.appendChild(contentEl);
        messageEl.appendChild(timestampEl);
        
        return messageEl;
    }
    
    appendMessage(messageEl) {
        const chatContainer = document.getElementById('chat-messages');
        chatContainer.appendChild(messageEl);
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }
    
    appendToMessage(messageId, text) {
        const messageEl = document.getElementById(messageId);
        if (messageEl) {
            const contentEl = messageEl.querySelector('.content');
            contentEl.textContent += text;
        }
        
        const chatContainer = document.getElementById('chat-messages');
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }
    
    finishStreamingMessage(messageId) {
        const messageEl = document.getElementById(messageId);
        if (messageEl) {
            messageEl.classList.remove('streaming');
            const content = messageEl.querySelector('.content').textContent;
            this.messageHistory.push({ role: 'assistant', content: content });
        }
    }
    
    setLoading(isLoading) {
        const sendBtn = document.getElementById('send-btn');
        const messageInput = document.getElementById('message-input');
        
        sendBtn.disabled = isLoading;
        messageInput.disabled = isLoading;
        
        if (isLoading) {
            sendBtn.textContent = 'Generating...';
        } else {
            sendBtn.textContent = 'Send';
        }
    }
    
    clearChat() {
        document.getElementById('chat-messages').innerHTML = '';
        this.messageHistory = [];
        this.updateStatus('Chat cleared', 'info');
    }
    
    updateStatus(message, type = 'info') {
        const statusEl = document.getElementById('status');
        statusEl.textContent = message;
        statusEl.className = `status ${type}`;
        
        // Auto-clear status after 3 seconds for non-error messages
        if (type !== 'error') {
            setTimeout(() => {
                if (statusEl.textContent === message) {
                    statusEl.textContent = 'Ready';
                    statusEl.className = 'status';
                }
            }, 3000);
        }
    }
    
    updateSessionInfo(sessionId) {
        document.getElementById('session-info').textContent = `Session: ${sessionId}`;
    }
    
    displayCapabilities(capabilities) {
        const capabilitiesEl = document.getElementById('capabilities');
        capabilitiesEl.textContent = 'Capabilities: ' + capabilities.join(', ');
    }
    
    updateToolsList() {
        const toolsEl = document.getElementById('tools-list');
        toolsEl.textContent = 'Tools: ' + Array.from(this.registeredTools).join(', ');
    }
    
    handleInitError(error) {
        this.updateStatus('Initialization failed', 'error');
        
        // Show error details
        const errorEl = document.getElementById('error-details');
        if (errorEl) {
            errorEl.innerHTML = `
                <h3>Error Details:</h3>
                <p><strong>Message:</strong> ${error.message}</p>
                <p><strong>Code:</strong> ${error.code || 'Unknown'}</p>
                <p>Please check the requirements and try again.</p>
            `;
            errorEl.style.display = 'block';
        }
    }
    
    // Utility methods
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    evaluateExpression(expr) {
        // Simple math evaluator (use a proper library in production)
        const sanitized = expr.replace(/[^0-9+\-*/().\s]/g, '');
        
        if (sanitized !== expr) {
            throw new Error('Invalid characters in expression');
        }
        
        try {
            return Function('"use strict"; return (' + sanitized + ')')();
        } catch (e) {
            throw new Error('Invalid expression');
        }
    }
}

// Initialize the app when device is ready
document.addEventListener('deviceready', () => {
    console.log('Device ready, starting chat app...');
    window.chatApp = new FoundationModelsChatApp();
});

// For testing in browser
if (!window.cordova) {
    document.addEventListener('DOMContentLoaded', () => {
        console.log('DOM ready, starting chat app (browser mode)...');
        // Mock the Foundation Models for browser testing
        window.FoundationModels = {
            checkAvailability: (success) => setTimeout(() => success({
                available: false,
                capabilities: ['mock'],
                deviceInfo: { systemVersion: 'Browser' }
            }), 100)
        };
        window.chatApp = new FoundationModelsChatApp();
    });
}