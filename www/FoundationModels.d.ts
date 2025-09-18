/**
 * TypeScript definitions for Cordova iOS 26 Foundation Models Plugin
 * Provides type-safe access to Apple's on-device large language model capabilities
 */

declare namespace FoundationModels {
    
    // MARK: - Core Interfaces
    
    /**
     * Basic success callback type
     */
    type SuccessCallback<T = any> = (result: T) => void;
    
    /**
     * Error callback type
     */
    type ErrorCallback = (error: FoundationModelsError) => void;
    
    /**
     * Error information returned by the plugin
     */
    interface FoundationModelsError {
        code: number;
        message: string;
        type: string;
    }
    
    /**
     * Device availability information
     */
    interface AvailabilityInfo {
        available: boolean;
        capabilities: string[];
        deviceInfo: DeviceInfo;
    }
    
    /**
     * Device information
     */
    interface DeviceInfo {
        systemVersion: string;
        model: string;
        localizedModel: string;
        appleIntelligenceSupported: boolean;
        requiredVersion: string;
    }
    
    // MARK: - Generation Options
    
    /**
     * Base options for text generation
     */
    interface GenerationOptions {
        /** The text prompt for generation */
        prompt: string;
        /** Optional instructions for the model */
        instructions?: string;
        /** Temperature for generation (0.0-1.0), higher values produce more creative output */
        temperature?: number;
        /** Maximum number of tokens to generate */
        maxTokens?: number;
        /** Specific use case for the generation */
        useCase?: string;
    }
    
    /**
     * Options for streaming text generation
     */
    interface StreamingOptions extends GenerationOptions {
        /** Enable streaming mode */
        streaming?: boolean;
    }
    
    /**
     * Generation result
     */
    interface GenerationResult {
        text: string;
        metadata: GenerationMetadata;
    }
    
    /**
     * Metadata about the generation
     */
    interface GenerationMetadata {
        promptLength: number;
        responseLength: number;
        timestamp: number;
        [key: string]: any;
    }
    
    /**
     * Streaming chunk data
     */
    interface StreamingChunk {
        type: 'chunk' | 'complete';
        text?: string;
        finished: boolean;
    }
    
    // MARK: - Session Management
    
    /**
     * Options for creating a session
     */
    interface SessionOptions {
        /** Unique identifier for the session */
        sessionId: string;
        /** Optional instructions for the session */
        instructions?: string;
    }
    
    /**
     * Options for continuing a session
     */
    interface SessionContinuationOptions {
        /** Session identifier */
        sessionId: string;
        /** The prompt to continue with */
        prompt: string;
        /** Temperature for generation */
        temperature?: number;
        /** Maximum tokens to generate */
        maxTokens?: number;
    }
    
    /**
     * Session result
     */
    interface SessionResult {
        text: string;
        sessionId: string;
        metadata: GenerationMetadata;
    }
    
    /**
     * Session creation result
     */
    interface SessionCreationResult {
        sessionId: string;
        created: boolean;
    }
    
    // MARK: - Tool Management
    
    /**
     * Tool definition for registration
     */
    interface ToolDefinition {
        /** Unique name for the tool */
        name: string;
        /** Description of what the tool does */
        description: string;
        /** Parameter schema for the tool */
        parameters?: ToolParameterSchema;
    }
    
    /**
     * Tool parameter schema
     */
    interface ToolParameterSchema {
        type: 'object';
        properties: Record<string, ParameterProperty>;
        required?: string[];
    }
    
    /**
     * Individual parameter property
     */
    interface ParameterProperty {
        type: 'string' | 'number' | 'boolean' | 'array' | 'object';
        description?: string;
        enum?: any[];
        items?: ParameterProperty;
        properties?: Record<string, ParameterProperty>;
    }
    
    /**
     * Tool implementation function
     */
    type ToolImplementation = (parameters: Record<string, any>) => any | Promise<any>;
    
    /**
     * Tool registration result
     */
    interface ToolRegistrationResult {
        toolName: string;
        registered: boolean;
    }
    
    /**
     * Tool execution result
     */
    interface ToolExecutionResult {
        success: boolean;
        result?: any;
        error?: string;
        executionTime: number;
    }
    
    // MARK: - Guided Generation
    
    /**
     * Options for schema-based generation
     */
    interface SchemaGenerationOptions {
        /** The text prompt */
        prompt: string;
        /** JSON schema for output validation */
        schema: JSONSchema;
        /** Additional instructions */
        instructions?: string;
        /** Temperature for generation */
        temperature?: number;
        /** Maximum tokens to generate */
        maxTokens?: number;
    }
    
    /**
     * JSON Schema definition
     */
    interface JSONSchema {
        type: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
        properties?: Record<string, JSONSchema>;
        items?: JSONSchema;
        required?: string[];
        enum?: any[];
        description?: string;
        [key: string]: any;
    }
    
    /**
     * Schema generation result
     */
    interface SchemaGenerationResult {
        data: any;
        schema: JSONSchema;
        metadata: GenerationMetadata & {
            schemaType: string;
        };
    }
    
    // MARK: - Convenience Methods Options
    
    /**
     * Options for text summarization
     */
    interface SummarizationOptions {
        /** Text to summarize */
        text: string;
        /** Summary length */
        length?: 'short' | 'medium' | 'long';
        /** Summary style */
        style?: 'neutral' | 'formal' | 'casual' | 'technical';
    }
    
    /**
     * Summarization result
     */
    interface SummarizationResult {
        summary: string;
        originalLength: number;
        summaryLength: number;
        compressionRatio: number;
        style: string;
        length: string;
    }
    
    /**
     * Options for entity extraction
     */
    interface EntityExtractionOptions {
        /** Text to analyze */
        text: string;
        /** Types of entities to extract */
        entityTypes?: string[];
    }
    
    /**
     * Entity extraction result
     */
    interface EntityExtractionResult {
        entities: Record<string, string[]>;
        text: string;
        entityTypes: string[];
    }
    
    /**
     * Options for text classification
     */
    interface ClassificationOptions {
        /** Text to classify */
        text: string;
        /** Available categories */
        categories: string[];
    }
    
    /**
     * Classification result
     */
    interface ClassificationResult {
        category: string;
        confidence: number;
        text: string;
        availableCategories: string[];
    }
    
    /**
     * Options for tag generation
     */
    interface TagGenerationOptions {
        /** Text to tag */
        text: string;
        /** Maximum number of tags */
        maxTags?: number;
        /** Language for tags */
        language?: string;
    }
    
    /**
     * Tag generation result
     */
    interface TagGenerationResult {
        tags: string[];
        text: string;
        maxTags: number;
        language: string;
    }
    
    // MARK: - Error Codes
    
    /**
     * Error codes used by the plugin
     */
    enum ErrorCodes {
        MODEL_UNAVAILABLE = 1001,
        APPLE_INTELLIGENCE_DISABLED = 1002,
        UNSUPPORTED_DEVICE = 1003,
        UNSUPPORTED_REGION = 1004,
        INVALID_PROMPT = 1005,
        GUARDRAIL_VIOLATION = 1006,
        SESSION_NOT_FOUND = 1007,
        TOOL_NOT_REGISTERED = 1008,
        SCHEMA_VALIDATION_FAILED = 1009,
        GENERATION_FAILED = 1010,
        STREAMING_NOT_SUPPORTED = 1011,
        INVALID_PARAMETERS = 1012,
        NETWORK_ERROR = 1013,
        QUOTA_EXCEEDED = 1014,
        INTERNAL_ERROR = 1015
    }
    
    /**
     * Error information
     */
    interface ErrorInfo {
        code: number;
        name: string;
        description: string;
    }
}

/**
 * Main Foundation Models plugin interface
 */
interface FoundationModelsPlugin {
    
    /** Plugin name constant */
    readonly PLUGIN_NAME: 'FoundationModelsPlugin';
    
    /** Error codes enumeration */
    readonly ERROR_CODES: typeof FoundationModels.ErrorCodes;
    
    // MARK: - Core Methods
    
    /**
     * Check if Foundation Models are available on this device
     */
    checkAvailability(
        successCallback: FoundationModels.SuccessCallback<FoundationModels.AvailabilityInfo>,
        errorCallback?: FoundationModels.ErrorCallback
    ): void;
    
    /**
     * Generate text using the Foundation Models
     */
    generateText(
        options: FoundationModels.GenerationOptions,
        successCallback: FoundationModels.SuccessCallback<FoundationModels.GenerationResult>,
        errorCallback?: FoundationModels.ErrorCallback
    ): void;
    
    /**
     * Generate text with streaming support
     */
    generateTextStreaming(
        options: FoundationModels.StreamingOptions,
        chunkCallback: (text: string, chunk: FoundationModels.StreamingChunk) => void,
        completeCallback: () => void,
        errorCallback?: FoundationModels.ErrorCallback
    ): void;
    
    // MARK: - Session Management
    
    /**
     * Create a new conversation session
     */
    createSession(
        options: FoundationModels.SessionOptions,
        successCallback: FoundationModels.SuccessCallback<FoundationModels.SessionCreationResult>,
        errorCallback?: FoundationModels.ErrorCallback
    ): void;
    
    /**
     * Continue a conversation in an existing session
     */
    continueSession(
        options: FoundationModels.SessionContinuationOptions,
        successCallback: FoundationModels.SuccessCallback<FoundationModels.SessionResult>,
        errorCallback?: FoundationModels.ErrorCallback
    ): void;
    
    /**
     * Remove a session
     */
    removeSession(
        sessionId: string,
        successCallback?: FoundationModels.SuccessCallback<{ sessionId: string; removed: boolean }>,
        errorCallback?: FoundationModels.ErrorCallback
    ): void;
    
    /**
     * Get all active session IDs
     */
    getActiveSessions(): string[];
    
    // MARK: - Tool Management
    
    /**
     * Register a tool that the model can call
     */
    registerTool(
        toolDefinition: FoundationModels.ToolDefinition,
        implementation: FoundationModels.ToolImplementation,
        successCallback: FoundationModels.SuccessCallback<FoundationModels.ToolRegistrationResult>,
        errorCallback?: FoundationModels.ErrorCallback
    ): void;
    
    /**
     * Unregister a tool
     */
    unregisterTool(
        toolName: string,
        successCallback?: FoundationModels.SuccessCallback<{ toolName: string; unregistered: boolean }>,
        errorCallback?: FoundationModels.ErrorCallback
    ): void;
    
    /**
     * Get all registered tool names
     */
    getRegisteredTools(): string[];
    
    // MARK: - Guided Generation
    
    /**
     * Generate content with schema validation
     */
    generateWithSchema(
        options: FoundationModels.SchemaGenerationOptions,
        successCallback: FoundationModels.SuccessCallback<FoundationModels.SchemaGenerationResult>,
        errorCallback?: FoundationModels.ErrorCallback
    ): void;
    
    // MARK: - Convenience Methods
    
    /**
     * Summarize text
     */
    summarize(
        options: FoundationModels.SummarizationOptions,
        successCallback: FoundationModels.SuccessCallback<FoundationModels.SummarizationResult>,
        errorCallback?: FoundationModels.ErrorCallback
    ): void;
    
    /**
     * Extract entities from text
     */
    extractEntities(
        options: FoundationModels.EntityExtractionOptions,
        successCallback: FoundationModels.SuccessCallback<FoundationModels.EntityExtractionResult>,
        errorCallback?: FoundationModels.ErrorCallback
    ): void;
    
    /**
     * Classify text into categories
     */
    classifyText(
        options: FoundationModels.ClassificationOptions,
        successCallback: FoundationModels.SuccessCallback<FoundationModels.ClassificationResult>,
        errorCallback?: FoundationModels.ErrorCallback
    ): void;
    
    /**
     * Generate tags for text
     */
    generateTags(
        options: FoundationModels.TagGenerationOptions,
        successCallback: FoundationModels.SuccessCallback<FoundationModels.TagGenerationResult>,
        errorCallback?: FoundationModels.ErrorCallback
    ): void;
    
    // MARK: - Utility Methods
    
    /**
     * Create a promise-based wrapper for any callback-based method
     */
    promisify<T = any>(methodName: string, ...args: any[]): Promise<T>;
    
    /**
     * Get error information by error code
     */
    getErrorInfo(errorCode: number): FoundationModels.ErrorInfo;
}

/**
 * Global declaration for the Foundation Models plugin
 */
declare var FoundationModels: FoundationModelsPlugin;

/**
 * Module declaration for TypeScript imports
 */
declare module 'cordova-plugin-ios-26-foundation-models' {
    export = FoundationModels;
}

/**
 * Window interface extension for Cordova
 */
interface Window {
    FoundationModels: FoundationModelsPlugin;
}