/**
 * Guided Generation Example: Structured Data Generation
 * 
 * This example demonstrates the guided generation capabilities
 * for creating structured, type-safe output using schemas.
 */

class GuidedGenerationDemo {
    constructor() {
        this.schemas = this.defineSchemas();
        this.init();
    }
    
    async init() {
        console.log('Initializing Guided Generation Demo...');
        
        try {
            await this.checkAvailability();
            this.setupUI();
            this.loadSchemaOptions();
        } catch (error) {
            console.error('Initialization failed:', error);
            this.handleError(error);
        }
    }
    
    checkAvailability() {
        return new Promise((resolve, reject) => {
            FoundationModels.checkAvailability(
                (info) => {
                    if (info.available && info.capabilities.includes('guidedGeneration')) {
                        this.updateStatus('✅ Guided Generation Available', 'success');
                        resolve(info);
                    } else {
                        reject(new Error('Guided generation not available'));
                    }
                },
                reject
            );
        });
    }
    
    defineSchemas() {
        return {
            person: {
                name: 'Person Profile',
                description: 'Generate a person profile with structured data',
                schema: {
                    type: 'object',
                    properties: {
                        name: { type: 'string', description: 'Full name' },
                        age: { type: 'number', minimum: 0, maximum: 120 },
                        occupation: { type: 'string' },
                        skills: {
                            type: 'array',
                            items: { type: 'string' },
                            description: 'List of skills'
                        },
                        contact: {
                            type: 'object',
                            properties: {
                                email: { type: 'string', format: 'email' },
                                phone: { type: 'string' }
                            }
                        },
                        bio: { type: 'string', description: 'Brief biography' }
                    },
                    required: ['name', 'age', 'occupation']
                },
                samplePrompt: 'Create a profile for a software engineer named Alex who loves hiking and photography.'
            },
            
            product: {
                name: 'Product Description',
                description: 'Generate structured product information',
                schema: {
                    type: 'object',
                    properties: {
                        name: { type: 'string' },
                        description: { type: 'string' },
                        price: { type: 'number', minimum: 0 },
                        category: { 
                            type: 'string',
                            enum: ['electronics', 'clothing', 'books', 'home', 'sports', 'other']
                        },
                        features: {
                            type: 'array',
                            items: { type: 'string' }
                        },
                        specifications: {
                            type: 'object',
                            properties: {
                                dimensions: { type: 'string' },
                                weight: { type: 'string' },
                                material: { type: 'string' }
                            }
                        },
                        rating: { type: 'number', minimum: 1, maximum: 5 }
                    },
                    required: ['name', 'description', 'price', 'category']
                },
                samplePrompt: 'Create a product description for a wireless headphone with noise cancellation.'
            },
            
            recipe: {
                name: 'Recipe',
                description: 'Generate structured recipe data',
                schema: {
                    type: 'object',
                    properties: {
                        title: { type: 'string' },
                        description: { type: 'string' },
                        servings: { type: 'number', minimum: 1 },
                        prepTime: { type: 'string', description: 'Preparation time (e.g., "15 minutes")' },
                        cookTime: { type: 'string', description: 'Cooking time' },
                        difficulty: {
                            type: 'string',
                            enum: ['easy', 'medium', 'hard']
                        },
                        ingredients: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    name: { type: 'string' },
                                    amount: { type: 'string' },
                                    unit: { type: 'string' }
                                },
                                required: ['name', 'amount']
                            }
                        },
                        instructions: {
                            type: 'array',
                            items: { type: 'string' }
                        },
                        tags: {
                            type: 'array',
                            items: { type: 'string' }
                        }
                    },
                    required: ['title', 'ingredients', 'instructions']
                },
                samplePrompt: 'Create a recipe for chocolate chip cookies that are easy to make.'
            },
            
            event: {
                name: 'Event Details',
                description: 'Generate structured event information',
                schema: {
                    type: 'object',
                    properties: {
                        title: { type: 'string' },
                        description: { type: 'string' },
                        date: { type: 'string', format: 'date' },
                        time: { type: 'string' },
                        location: {
                            type: 'object',
                            properties: {
                                venue: { type: 'string' },
                                address: { type: 'string' },
                                city: { type: 'string' },
                                state: { type: 'string' }
                            }
                        },
                        category: {
                            type: 'string',
                            enum: ['conference', 'workshop', 'social', 'sports', 'cultural', 'business']
                        },
                        attendees: {
                            type: 'object',
                            properties: {
                                capacity: { type: 'number' },
                                registered: { type: 'number' },
                                waitlist: { type: 'number' }
                            }
                        },
                        organizer: {
                            type: 'object',
                            properties: {
                                name: { type: 'string' },
                                contact: { type: 'string' }
                            }
                        }
                    },
                    required: ['title', 'description', 'date', 'category']
                },
                samplePrompt: 'Create details for a tech conference about AI and machine learning in San Francisco.'
            }
        };
    }
    
    setupUI() {
        // Schema selection
        document.getElementById('schema-select').addEventListener('change', (e) => {
            this.onSchemaChange(e.target.value);
        });
        
        // Generate button
        document.getElementById('generate-btn').addEventListener('click', () => {
            this.generateStructuredData();
        });
        
        // Clear button
        document.getElementById('clear-btn').addEventListener('click', () => {
            this.clearOutput();
        });
        
        // Load sample prompt button
        document.getElementById('load-sample-btn').addEventListener('click', () => {
            this.loadSamplePrompt();
        });
        
        // Enable UI
        document.getElementById('schema-select').disabled = false;
        document.getElementById('prompt-input').disabled = false;
        document.getElementById('generate-btn').disabled = false;
    }
    
    loadSchemaOptions() {
        const select = document.getElementById('schema-select');
        
        // Clear existing options
        select.innerHTML = '<option value="">Select a schema...</option>';
        
        // Add schema options
        Object.entries(this.schemas).forEach(([key, schema]) => {
            const option = document.createElement('option');
            option.value = key;
            option.textContent = schema.name;
            select.appendChild(option);
        });
    }
    
    onSchemaChange(schemaKey) {
        const schema = this.schemas[schemaKey];
        
        if (schema) {
            // Display schema info
            document.getElementById('schema-info').innerHTML = `
                <h3>${schema.name}</h3>
                <p><strong>Description:</strong> ${schema.description}</p>
                <details>
                    <summary>View Schema</summary>
                    <pre><code>${JSON.stringify(schema.schema, null, 2)}</code></pre>
                </details>
            `;
            
            // Enable load sample button
            document.getElementById('load-sample-btn').disabled = false;
        } else {
            document.getElementById('schema-info').innerHTML = '';
            document.getElementById('load-sample-btn').disabled = true;
        }
    }
    
    loadSamplePrompt() {
        const schemaKey = document.getElementById('schema-select').value;
        const schema = this.schemas[schemaKey];
        
        if (schema && schema.samplePrompt) {
            document.getElementById('prompt-input').value = schema.samplePrompt;
        }
    }
    
    generateStructuredData() {
        const schemaKey = document.getElementById('schema-select').value;
        const prompt = document.getElementById('prompt-input').value.trim();
        
        if (!schemaKey) {
            this.showError('Please select a schema');
            return;
        }
        
        if (!prompt) {
            this.showError('Please enter a prompt');
            return;
        }
        
        const schema = this.schemas[schemaKey];
        this.setLoading(true);
        
        const options = {
            prompt: prompt,
            schema: schema.schema,
            instructions: `Generate structured data that strictly follows the provided schema. Ensure all required fields are included and data types are correct.`,
            temperature: 0.3 // Lower temperature for more consistent structured output
        };
        
        console.log('Generating with schema:', options);
        
        FoundationModels.generateWithSchema(
            options,
            (result) => {
                console.log('Schema generation successful:', result);
                this.displayResult(result, schema);
                this.setLoading(false);
            },
            (error) => {
                console.error('Schema generation failed:', error);
                this.handleGenerationError(error);
                this.setLoading(false);
            }
        );
    }
    
    displayResult(result, schema) {
        const outputEl = document.getElementById('output');
        const metadataEl = document.getElementById('metadata');
        
        // Display the structured data
        outputEl.innerHTML = `
            <div class="result-section">
                <h3>Generated Data (${schema.name})</h3>
                <div class="structured-data">
                    ${this.formatStructuredData(result.data)}
                </div>
            </div>
        `;
        
        // Display metadata
        if (result.metadata) {
            metadataEl.innerHTML = `
                <div class="metadata-section">
                    <h4>Generation Metadata</h4>
                    <ul>
                        <li><strong>Schema Type:</strong> ${result.metadata.schemaType || 'object'}</li>
                        <li><strong>Prompt Length:</strong> ${result.metadata.promptLength} characters</li>
                        <li><strong>Generated:</strong> ${new Date(result.metadata.timestamp).toLocaleString()}</li>
                    </ul>
                </div>
            `;
            metadataEl.style.display = 'block';
        }
        
        // Add JSON view
        this.addJsonView(result.data);
        
        // Validate against schema
        this.validateResult(result.data, schema.schema);
        
        this.updateStatus('Structured data generated successfully', 'success');
    }
    
    formatStructuredData(data) {
        if (typeof data !== 'object' || data === null) {
            return `<span class="primitive-value">${JSON.stringify(data)}</span>`;
        }
        
        if (Array.isArray(data)) {
            return `
                <div class="array-container">
                    ${data.map((item, index) => `
                        <div class="array-item">
                            <span class="array-index">[${index}]</span>
                            ${this.formatStructuredData(item)}
                        </div>
                    `).join('')}
                </div>
            `;
        }
        
        return `
            <div class="object-container">
                ${Object.entries(data).map(([key, value]) => `
                    <div class="object-property">
                        <span class="property-key">${key}:</span>
                        <span class="property-value">${this.formatStructuredData(value)}</span>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    addJsonView(data) {
        const jsonViewEl = document.createElement('div');
        jsonViewEl.className = 'json-view-section';
        jsonViewEl.innerHTML = `
            <details>
                <summary>View Raw JSON</summary>
                <pre><code>${JSON.stringify(data, null, 2)}</code></pre>
                <button onclick="navigator.clipboard?.writeText('${JSON.stringify(data).replace(/'/g, "\\'")}')">
                    Copy JSON
                </button>
            </details>
        `;
        
        document.getElementById('output').appendChild(jsonViewEl);
    }
    
    validateResult(data, schema) {
        const validationEl = document.createElement('div');
        validationEl.className = 'validation-section';
        
        const validation = this.validateAgainstSchema(data, schema);
        
        if (validation.valid) {
            validationEl.innerHTML = `
                <div class="validation-success">
                    ✅ Data validates against schema
                </div>
            `;
        } else {
            validationEl.innerHTML = `
                <div class="validation-errors">
                    <h4>❌ Schema Validation Errors:</h4>
                    <ul>
                        ${validation.errors.map(error => `<li>${error}</li>`).join('')}
                    </ul>
                </div>
            `;
        }
        
        document.getElementById('output').appendChild(validationEl);
    }
    
    validateAgainstSchema(data, schema) {
        const errors = [];
        
        // Basic validation (you'd use a proper JSON schema validator in production)
        if (schema.required) {
            schema.required.forEach(field => {
                if (!(field in data)) {
                    errors.push(`Missing required field: ${field}`);
                }
            });
        }
        
        if (schema.properties) {
            Object.entries(schema.properties).forEach(([field, fieldSchema]) => {
                if (field in data) {
                    const fieldValue = data[field];
                    const fieldType = fieldSchema.type;
                    
                    if (fieldType === 'string' && typeof fieldValue !== 'string') {
                        errors.push(`Field ${field} should be a string`);
                    } else if (fieldType === 'number' && typeof fieldValue !== 'number') {
                        errors.push(`Field ${field} should be a number`);
                    } else if (fieldType === 'array' && !Array.isArray(fieldValue)) {
                        errors.push(`Field ${field} should be an array`);
                    } else if (fieldType === 'object' && (typeof fieldValue !== 'object' || Array.isArray(fieldValue))) {
                        errors.push(`Field ${field} should be an object`);
                    }
                }
            });
        }
        
        return {
            valid: errors.length === 0,
            errors: errors
        };
    }
    
    setLoading(isLoading) {
        const generateBtn = document.getElementById('generate-btn');
        const promptInput = document.getElementById('prompt-input');
        const schemaSelect = document.getElementById('schema-select');
        
        generateBtn.disabled = isLoading;
        promptInput.disabled = isLoading;
        schemaSelect.disabled = isLoading;
        
        if (isLoading) {
            generateBtn.textContent = 'Generating...';
        } else {
            generateBtn.textContent = 'Generate Structured Data';
        }
    }
    
    clearOutput() {
        document.getElementById('output').innerHTML = '';
        document.getElementById('metadata').style.display = 'none';
        this.updateStatus('Output cleared', 'info');
    }
    
    updateStatus(message, type = 'info') {
        const statusEl = document.getElementById('status');
        statusEl.textContent = message;
        statusEl.className = `status ${type}`;
    }
    
    showError(message) {
        this.updateStatus(message, 'error');
        
        // Also show in output for visibility
        document.getElementById('output').innerHTML = `
            <div class="error-message">
                ❌ ${message}
            </div>
        `;
    }
    
    handleError(error) {
        this.updateStatus('Initialization failed', 'error');
        this.showError(`Failed to initialize: ${error.message}`);
    }
    
    handleGenerationError(error) {
        const errorInfo = FoundationModels.getErrorInfo ? FoundationModels.getErrorInfo(error.code) : {};
        
        let errorMessage = error.message;
        
        switch (error.code) {
            case FoundationModels.ERROR_CODES?.SCHEMA_VALIDATION_FAILED:
                errorMessage += '\n\nTip: Try a more specific prompt or check if the schema is too restrictive.';
                break;
            case FoundationModels.ERROR_CODES?.INVALID_PROMPT:
                errorMessage += '\n\nTip: Make sure your prompt clearly describes what you want to generate.';
                break;
            default:
                errorMessage += '\n\nTip: Try again with a different prompt or schema.';
        }
        
        this.showError(errorMessage);
        console.error('Generation error details:', errorInfo);
    }
}

// Initialize the demo when device is ready
document.addEventListener('deviceready', () => {
    console.log('Device ready, starting guided generation demo...');
    window.guidedGenDemo = new GuidedGenerationDemo();
});

// For testing in browser
if (!window.cordova) {
    document.addEventListener('DOMContentLoaded', () => {
        console.log('DOM ready, starting guided generation demo (browser mode)...');
        // Mock for browser testing
        window.FoundationModels = {
            checkAvailability: (success) => setTimeout(() => success({
                available: false,
                capabilities: []
            }), 100)
        };
        window.guidedGenDemo = new GuidedGenerationDemo();
    });
}