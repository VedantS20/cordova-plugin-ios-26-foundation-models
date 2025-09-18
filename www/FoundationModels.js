/**
 * Cordova plugin for iOS 26 Foundation Models framework
 * Provides on-device large language model capabilities
 */

var exec = require('cordova/exec');

/**
 * Foundation Models plugin main class
 */
var FoundationModels = {
    
    // Plugin information
    PLUGIN_NAME: 'FoundationModelsPlugin',
    
    // Error codes
    ERROR_CODES: {
        MODEL_UNAVAILABLE: 1001,
        APPLE_INTELLIGENCE_DISABLED: 1002,
        UNSUPPORTED_DEVICE: 1003,
        UNSUPPORTED_REGION: 1004,
        INVALID_PROMPT: 1005,
        GUARDRAIL_VIOLATION: 1006,
        SESSION_NOT_FOUND: 1007,
        TOOL_NOT_REGISTERED: 1008,
        SCHEMA_VALIDATION_FAILED: 1009,
        GENERATION_FAILED: 1010,
        STREAMING_NOT_SUPPORTED: 1011,
        INVALID_PARAMETERS: 1012,
        NETWORK_ERROR: 1013,
        QUOTA_EXCEEDED: 1014,
        INTERNAL_ERROR: 1015
    },
    
    // Private properties
    _registeredTools: {},
    _activeSessions: {},
    _streamingCallbacks: {},
    
    /**
     * Check if Foundation Models are available on this device
     * @param {Function} successCallback - Success callback with availability info
     * @param {Function} errorCallback - Error callback
     */
    checkAvailability: function(successCallback, errorCallback) {
        exec(successCallback, errorCallback, this.PLUGIN_NAME, 'checkAvailability', []);
    },
    
    /**
     * Generate text using the Foundation Models
     * @param {Object} options - Generation options
     * @param {string} options.prompt - The text prompt
     * @param {string} [options.instructions] - Instructions for the model
     * @param {number} [options.temperature] - Temperature for generation (0.0-1.0)
     * @param {number} [options.maxTokens] - Maximum number of tokens to generate
     * @param {string} [options.useCase] - Use case for the generation
     * @param {Function} successCallback - Success callback with generated text
     * @param {Function} errorCallback - Error callback
     */
    generateText: function(options, successCallback, errorCallback) {
        if (!options || typeof options.prompt !== 'string' || options.prompt.trim() === '') {
            errorCallback && errorCallback({
                code: this.ERROR_CODES.INVALID_PROMPT,
                message: 'Prompt is required and must be a non-empty string'
            });
            return;
        }
        
        exec(successCallback, errorCallback, this.PLUGIN_NAME, 'generateText', [options]);
    },
    
    /**
     * Generate text with streaming support
     * @param {Object} options - Generation options (same as generateText)
     * @param {Function} chunkCallback - Called for each chunk of generated text
     * @param {Function} completeCallback - Called when generation is complete
     * @param {Function} errorCallback - Error callback
     */
    generateTextStreaming: function(options, chunkCallback, completeCallback, errorCallback) {
        if (!options || typeof options.prompt !== 'string' || options.prompt.trim() === '') {
            errorCallback && errorCallback({
                code: this.ERROR_CODES.INVALID_PROMPT,
                message: 'Prompt is required and must be a non-empty string'
            });
            return;
        }
        
        var streamId = Date.now().toString();
        this._streamingCallbacks[streamId] = {
            chunk: chunkCallback,
            complete: completeCallback,
            error: errorCallback
        };
        
        var self = this;
        exec(
            function(result) {
                if (result.type === 'chunk') {
                    chunkCallback && chunkCallback(result.text, result);
                } else if (result.type === 'complete') {
                    completeCallback && completeCallback();
                    delete self._streamingCallbacks[streamId];
                }
            },
            function(error) {
                errorCallback && errorCallback(error);
                delete self._streamingCallbacks[streamId];
            },
            this.PLUGIN_NAME,
            'generateTextStreaming',
            [options]
        );
    },
    
    // MARK: - Session Management
    
    /**
     * Create a new conversation session
     * @param {Object} options - Session options
     * @param {string} options.sessionId - Unique session identifier
     * @param {string} [options.instructions] - Instructions for the session
     * @param {Function} successCallback - Success callback
     * @param {Function} errorCallback - Error callback
     */
    createSession: function(options, successCallback, errorCallback) {
        if (!options || !options.sessionId) {
            errorCallback && errorCallback({
                code: this.ERROR_CODES.INVALID_PARAMETERS,
                message: 'Session ID is required'
            });
            return;
        }
        
        var self = this;
        exec(
            function(result) {
                self._activeSessions[options.sessionId] = {
                    id: options.sessionId,
                    created: new Date(),
                    instructions: options.instructions
                };
                successCallback && successCallback(result);
            },
            errorCallback,
            this.PLUGIN_NAME,
            'createSession',
            [options]
        );
    },
    
    /**
     * Continue a conversation in an existing session
     * @param {Object} options - Continuation options
     * @param {string} options.sessionId - Session identifier
     * @param {string} options.prompt - The prompt to continue with
     * @param {number} [options.temperature] - Temperature for generation
     * @param {number} [options.maxTokens] - Maximum tokens to generate
     * @param {Function} successCallback - Success callback with response
     * @param {Function} errorCallback - Error callback
     */
    continueSession: function(options, successCallback, errorCallback) {
        if (!options || !options.sessionId || !options.prompt) {
            errorCallback && errorCallback({
                code: this.ERROR_CODES.INVALID_PARAMETERS,
                message: 'Session ID and prompt are required'
            });
            return;
        }
        
        if (!this._activeSessions[options.sessionId]) {
            errorCallback && errorCallback({
                code: this.ERROR_CODES.SESSION_NOT_FOUND,
                message: 'Session not found: ' + options.sessionId
            });
            return;
        }
        
        exec(successCallback, errorCallback, this.PLUGIN_NAME, 'continueSession', [options]);
    },
    
    /**
     * Remove a session
     * @param {string} sessionId - Session identifier
     * @param {Function} successCallback - Success callback
     * @param {Function} errorCallback - Error callback
     */
    removeSession: function(sessionId, successCallback, errorCallback) {
        if (!sessionId) {
            errorCallback && errorCallback({
                code: this.ERROR_CODES.INVALID_PARAMETERS,
                message: 'Session ID is required'
            });
            return;
        }
        
        var self = this;
        exec(
            function(result) {
                delete self._activeSessions[sessionId];
                successCallback && successCallback(result);
            },
            errorCallback,
            this.PLUGIN_NAME,
            'removeSession',
            [sessionId]
        );
    },
    
    /**
     * Get all active session IDs
     * @returns {Array<string>} Array of session IDs
     */
    getActiveSessions: function() {
        return Object.keys(this._activeSessions);
    },
    
    // MARK: - Tool Management
    
    /**
     * Register a tool that the model can call
     * @param {Object} toolDefinition - Tool definition
     * @param {string} toolDefinition.name - Tool name
     * @param {string} toolDefinition.description - Tool description
     * @param {Object} [toolDefinition.parameters] - Parameter schema
     * @param {Function} implementation - Function to call when tool is invoked
     * @param {Function} successCallback - Success callback
     * @param {Function} errorCallback - Error callback
     */
    registerTool: function(toolDefinition, implementation, successCallback, errorCallback) {
        if (!toolDefinition || !toolDefinition.name || !toolDefinition.description) {
            errorCallback && errorCallback({
                code: this.ERROR_CODES.INVALID_PARAMETERS,
                message: 'Tool name and description are required'
            });
            return;
        }
        
        if (typeof implementation !== 'function') {
            errorCallback && errorCallback({
                code: this.ERROR_CODES.INVALID_PARAMETERS,
                message: 'Tool implementation must be a function'
            });
            return;
        }
        
        var self = this;
        exec(
            function(result) {
                self._registeredTools[toolDefinition.name] = {
                    definition: toolDefinition,
                    implementation: implementation
                };
                successCallback && successCallback(result);
            },
            errorCallback,
            this.PLUGIN_NAME,
            'registerTool',
            [toolDefinition]
        );
    },
    
    /**
     * Unregister a tool
     * @param {string} toolName - Tool name
     * @param {Function} successCallback - Success callback
     * @param {Function} errorCallback - Error callback
     */
    unregisterTool: function(toolName, successCallback, errorCallback) {
        if (!toolName) {
            errorCallback && errorCallback({
                code: this.ERROR_CODES.INVALID_PARAMETERS,
                message: 'Tool name is required'
            });
            return;
        }
        
        var self = this;
        exec(
            function(result) {
                delete self._registeredTools[toolName];
                successCallback && successCallback(result);
            },
            errorCallback,
            this.PLUGIN_NAME,
            'unregisterTool',
            [toolName]
        );
    },
    
    /**
     * Get all registered tool names
     * @returns {Array<string>} Array of tool names
     */
    getRegisteredTools: function() {
        return Object.keys(this._registeredTools);
    },
    
    // MARK: - Guided Generation
    
    /**
     * Generate content with schema validation
     * @param {Object} options - Generation options
     * @param {string} options.prompt - The prompt
     * @param {Object} options.schema - JSON schema for output validation
     * @param {string} [options.instructions] - Additional instructions
     * @param {Function} successCallback - Success callback with structured data
     * @param {Function} errorCallback - Error callback
     */
    generateWithSchema: function(options, successCallback, errorCallback) {
        if (!options || !options.prompt || !options.schema) {
            errorCallback && errorCallback({
                code: this.ERROR_CODES.INVALID_PARAMETERS,
                message: 'Prompt and schema are required'
            });
            return;
        }
        
        exec(successCallback, errorCallback, this.PLUGIN_NAME, 'generateWithSchema', [options]);
    },
    
    // MARK: - Convenience Methods
    
    /**
     * Summarize text
     * @param {Object} options - Summarization options
     * @param {string} options.text - Text to summarize
     * @param {string} [options.length="medium"] - Summary length: "short", "medium", "long"
     * @param {string} [options.style="neutral"] - Summary style
     * @param {Function} successCallback - Success callback with summary
     * @param {Function} errorCallback - Error callback
     */
    summarize: function(options, successCallback, errorCallback) {
        if (!options || !options.text) {
            errorCallback && errorCallback({
                code: this.ERROR_CODES.INVALID_PARAMETERS,
                message: 'Text is required for summarization'
            });
            return;
        }
        
        var generationOptions = {
            contentType: 'summary',
            text: options.text,
            length: options.length || 'medium',
            style: options.style || 'neutral'
        };
        
        exec(successCallback, errorCallback, this.PLUGIN_NAME, 'generateWithSchema', [generationOptions]);
    },
    
    /**
     * Extract entities from text
     * @param {Object} options - Entity extraction options
     * @param {string} options.text - Text to analyze
     * @param {Array<string>} [options.entityTypes] - Types of entities to extract
     * @param {Function} successCallback - Success callback with entities
     * @param {Function} errorCallback - Error callback
     */
    extractEntities: function(options, successCallback, errorCallback) {
        if (!options || !options.text) {
            errorCallback && errorCallback({
                code: this.ERROR_CODES.INVALID_PARAMETERS,
                message: 'Text is required for entity extraction'
            });
            return;
        }
        
        var generationOptions = {
            contentType: 'entityExtraction',
            text: options.text,
            entityTypes: options.entityTypes || ['person', 'organization', 'location', 'date']
        };
        
        exec(successCallback, errorCallback, this.PLUGIN_NAME, 'generateWithSchema', [generationOptions]);
    },
    
    /**
     * Classify text into categories
     * @param {Object} options - Classification options
     * @param {string} options.text - Text to classify
     * @param {Array<string>} options.categories - Available categories
     * @param {Function} successCallback - Success callback with classification
     * @param {Function} errorCallback - Error callback
     */
    classifyText: function(options, successCallback, errorCallback) {
        if (!options || !options.text || !options.categories) {
            errorCallback && errorCallback({
                code: this.ERROR_CODES.INVALID_PARAMETERS,
                message: 'Text and categories are required for classification'
            });
            return;
        }
        
        var generationOptions = {
            contentType: 'classification',
            text: options.text,
            categories: options.categories
        };
        
        exec(successCallback, errorCallback, this.PLUGIN_NAME, 'generateWithSchema', [generationOptions]);
    },
    
    /**
     * Generate tags for text
     * @param {Object} options - Tag generation options
     * @param {string} options.text - Text to tag
     * @param {number} [options.maxTags=5] - Maximum number of tags
     * @param {string} [options.language="english"] - Language for tags
     * @param {Function} successCallback - Success callback with tags
     * @param {Function} errorCallback - Error callback
     */
    generateTags: function(options, successCallback, errorCallback) {
        if (!options || !options.text) {
            errorCallback && errorCallback({
                code: this.ERROR_CODES.INVALID_PARAMETERS,
                message: 'Text is required for tag generation'
            });
            return;
        }
        
        var generationOptions = {
            contentType: 'tags',
            text: options.text,
            maxTags: options.maxTags || 5,
            language: options.language || 'english'
        };
        
        exec(successCallback, errorCallback, this.PLUGIN_NAME, 'generateWithSchema', [generationOptions]);
    },
    
    // MARK: - Utility Methods
    
    /**
     * Create a promise-based wrapper for any callback-based method
     * @param {string} methodName - Name of the method to wrap
     * @param {...any} args - Arguments to pass to the method
     * @returns {Promise} Promise that resolves with the result
     */
    promisify: function(methodName) {
        var self = this;
        var args = Array.prototype.slice.call(arguments, 1);
        
        return new Promise(function(resolve, reject) {
            args.push(resolve, reject);
            self[methodName].apply(self, args);
        });
    },
    
    /**
     * Internal method to handle tool calls from native side
     * @param {string} toolName - Name of the tool to call
     * @param {Object} parameters - Parameters for the tool
     * @returns {Promise} Promise that resolves with tool result
     */
    _handleToolCall: function(toolName, parameters) {
        return new Promise(function(resolve, reject) {
            var tool = this._registeredTools[toolName];
            if (!tool) {
                reject({
                    code: this.ERROR_CODES.TOOL_NOT_REGISTERED,
                    message: 'Tool not registered: ' + toolName
                });
                return;
            }
            
            try {
                var result = tool.implementation(parameters);
                
                // Handle both sync and async results
                if (result && typeof result.then === 'function') {
                    result.then(resolve).catch(reject);
                } else {
                    resolve({ result: result });
                }
            } catch (error) {
                reject({
                    code: this.ERROR_CODES.INTERNAL_ERROR,
                    message: 'Tool execution failed: ' + error.message
                });
            }
        }.bind(this));
    },
    
    /**
     * Get error information by error code
     * @param {number} errorCode - Error code
     * @returns {Object} Error information
     */
    getErrorInfo: function(errorCode) {
        var errorNames = Object.keys(this.ERROR_CODES);
        for (var i = 0; i < errorNames.length; i++) {
            if (this.ERROR_CODES[errorNames[i]] === errorCode) {
                return {
                    code: errorCode,
                    name: errorNames[i],
                    description: this._getErrorDescription(errorCode)
                };
            }
        }
        return {
            code: errorCode,
            name: 'UNKNOWN_ERROR',
            description: 'Unknown error code'
        };
    },
    
    /**
     * Get error description for error code
     * @private
     */
    _getErrorDescription: function(errorCode) {
        var descriptions = {
            1001: 'Foundation Models are not available on this device',
            1002: 'Apple Intelligence is disabled',
            1003: 'Device does not support Foundation Models',
            1004: 'Foundation Models are not available in this region',
            1005: 'The provided prompt is invalid or empty',
            1006: 'Request was blocked due to safety guardrails',
            1007: 'The specified session was not found',
            1008: 'Tool is not registered',
            1009: 'Generated output does not match required schema',
            1010: 'Text generation failed',
            1011: 'Streaming is not supported for this operation',
            1012: 'Invalid parameters provided',
            1013: 'Network error occurred',
            1014: 'Usage quota exceeded',
            1015: 'Internal error occurred'
        };
        return descriptions[errorCode] || 'Unknown error';
    }
};

module.exports = FoundationModels;