import Foundation
import FoundationModels

/// Manager for handling guided generation with schemas
public class GuidedGenerationManager {
    private let queue = DispatchQueue(label: "foundation-models.guided-generation", qos: .userInitiated)
    
    /// Generate content with schema-based validation
    public func generateWithSchema(options: [String: Any]) async throws -> [String: Any] {
        guard #available(iOS 26.0, *) else {
            throw FoundationModelsError.modelUnavailable
        }
        
        guard let promptText = options["prompt"] as? String, !promptText.isEmpty else {
            throw FoundationModelsError.invalidPrompt
        }
        
        guard let schema = options["schema"] as? [String: Any] else {
            throw FoundationModelsError.invalidParameters("Schema is required for guided generation")
        }
        
        let model = try await SystemLanguageModel.shared
        let prompt = Prompt(promptText)
        
        // Parse generation options
        let generationOptions = try parseGenerationOptions(from: options)
        
        // Create a generable type based on the schema
        let generableType = try createGenerableType(from: schema)
        
        // Generate with schema guidance
        let result = try await generateWithGenerableType(
            model: model,
            prompt: prompt,
            generableType: generableType,
            options: generationOptions
        )
        
        return [
            "data": result,
            "schema": schema,
            "metadata": [
                "promptLength": promptText.count,
                "timestamp": Date().timeIntervalSince1970,
                "schemaType": schema["type"] as? String ?? "unknown"
            ]
        ]
    }
    
    /// Generate with predefined structured types
    public func generateStructuredContent(options: [String: Any]) async throws -> [String: Any] {
        guard let contentType = options["contentType"] as? String else {
            throw FoundationModelsError.invalidParameters("Content type is required")
        }
        
        switch contentType {
        case "summary":
            return try await generateSummary(options: options)
        case "entityExtraction":
            return try await extractEntities(options: options)
        case "classification":
            return try await classifyText(options: options)
        case "tags":
            return try await generateTags(options: options)
        default:
            throw FoundationModelsError.invalidParameters("Unsupported content type: \(contentType)")
        }
    }
    
    // MARK: - Private Implementation Methods
    
    private func createGenerableType(from schema: [String: Any]) throws -> Any.Type {
        // This is a simplified implementation. In a real scenario, you would need to
        // dynamically create types based on the schema or use predefined types
        
        guard let schemaType = schema["type"] as? String else {
            throw FoundationModelsError.schemaValidationFailed
        }
        
        switch schemaType {
        case "object":
            return [String: Any].self
        case "array":
            return [Any].self
        case "string":
            return String.self
        case "number":
            return Double.self
        case "boolean":
            return Bool.self
        default:
            throw FoundationModelsError.schemaValidationFailed
        }
    }
    
    private func generateWithGenerableType(
        model: SystemLanguageModel,
        prompt: Prompt,
        generableType: Any.Type,
        options: GenerationOptions
    ) async throws -> Any {
        // This would use the actual Foundation Models guided generation API
        // For now, we'll simulate structured generation
        
        let response = try await model.generate(prompt: prompt, options: options)
        
        // Parse the response based on the expected type
        return try parseResponseToType(response: response, expectedType: generableType)
    }
    
    private func parseResponseToType(response: String, expectedType: Any.Type) throws -> Any {
        // Attempt to parse JSON if expecting structured data
        if expectedType == [String: Any].self || expectedType == [Any].self {
            guard let data = response.data(using: .utf8),
                  let parsed = try? JSONSerialization.jsonObject(with: data) else {
                throw FoundationModelsError.schemaValidationFailed
            }
            return parsed
        }
        
        // Return string response for simple types
        return response
    }
    
    private func parseGenerationOptions(from options: [String: Any]) throws -> GenerationOptions {
        var generationOptions = GenerationOptions()
        
        if let temperature = options["temperature"] as? Double {
            // Set temperature when API supports it
        }
        
        if let maxTokens = options["maxTokens"] as? Int {
            // Set max tokens when API supports it
        }
        
        return generationOptions
    }
    
    // MARK: - Specialized Generation Methods
    
    private func generateSummary(options: [String: Any]) async throws -> [String: Any] {
        guard let text = options["text"] as? String else {
            throw FoundationModelsError.invalidParameters("Text is required for summarization")
        }
        
        let length = options["length"] as? String ?? "medium"
        let style = options["style"] as? String ?? "neutral"
        
        let prompt = "Summarize the following text in a \(length) length with a \(style) tone:\n\n\(text)"
        
        let model = try await SystemLanguageModel.shared
        let response = try await model.generate(prompt: Prompt(prompt), options: GenerationOptions())
        
        return [
            "summary": response,
            "originalLength": text.count,
            "summaryLength": response.count,
            "compressionRatio": Double(response.count) / Double(text.count),
            "style": style,
            "length": length
        ]
    }
    
    private func extractEntities(options: [String: Any]) async throws -> [String: Any] {
        guard let text = options["text"] as? String else {
            throw FoundationModelsError.invalidParameters("Text is required for entity extraction")
        }
        
        let entityTypes = options["entityTypes"] as? [String] ?? ["person", "organization", "location", "date"]
        let entityTypesString = entityTypes.joined(separator: ", ")
        
        let prompt = """
        Extract the following types of entities from the text: \(entityTypesString)
        
        Text: \(text)
        
        Return the result as JSON with entity type as key and array of found entities as value.
        """
        
        let model = try await SystemLanguageModel.shared
        let response = try await model.generate(prompt: Prompt(prompt), options: GenerationOptions())
        
        // Parse JSON response
        guard let data = response.data(using: .utf8),
              let entities = try? JSONSerialization.jsonObject(with: data) as? [String: [String]] else {
            // Fallback to simple parsing if JSON parsing fails
            return [
                "entities": [:],
                "text": text,
                "rawResponse": response
            ]
        }
        
        return [
            "entities": entities,
            "text": text,
            "entityTypes": entityTypes
        ]
    }
    
    private func classifyText(options: [String: Any]) async throws -> [String: Any] {
        guard let text = options["text"] as? String else {
            throw FoundationModelsError.invalidParameters("Text is required for classification")
        }
        
        guard let categories = options["categories"] as? [String] else {
            throw FoundationModelsError.invalidParameters("Categories are required for classification")
        }
        
        let categoriesString = categories.joined(separator: ", ")
        
        let prompt = """
        Classify the following text into one of these categories: \(categoriesString)
        
        Text: \(text)
        
        Return only the category name and confidence score (0-1) as JSON: {"category": "category_name", "confidence": 0.95}
        """
        
        let model = try await SystemLanguageModel.shared
        let response = try await model.generate(prompt: Prompt(prompt), options: GenerationOptions())
        
        // Parse JSON response
        guard let data = response.data(using: .utf8),
              let classification = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else {
            return [
                "category": categories.first ?? "unknown",
                "confidence": 0.0,
                "text": text,
                "availableCategories": categories,
                "rawResponse": response
            ]
        }
        
        return [
            "category": classification["category"] ?? "unknown",
            "confidence": classification["confidence"] ?? 0.0,
            "text": text,
            "availableCategories": categories
        ]
    }
    
    private func generateTags(options: [String: Any]) async throws -> [String: Any] {
        guard let text = options["text"] as? String else {
            throw FoundationModelsError.invalidParameters("Text is required for tag generation")
        }
        
        let maxTags = options["maxTags"] as? Int ?? 5
        let language = options["language"] as? String ?? "english"
        
        let prompt = """
        Generate up to \(maxTags) relevant tags for the following text in \(language). 
        Return only the tags as a JSON array: ["tag1", "tag2", "tag3"]
        
        Text: \(text)
        """
        
        let model = try await SystemLanguageModel.shared
        let response = try await model.generate(prompt: Prompt(prompt), options: GenerationOptions())
        
        // Parse JSON response
        guard let data = response.data(using: .utf8),
              let tags = try? JSONSerialization.jsonObject(with: data) as? [String] else {
            // Fallback to simple tag extraction
            let fallbackTags = extractSimpleTags(from: text, maxCount: maxTags)
            return [
                "tags": fallbackTags,
                "text": text,
                "maxTags": maxTags,
                "language": language,
                "rawResponse": response
            ]
        }
        
        return [
            "tags": tags,
            "text": text,
            "maxTags": maxTags,
            "language": language
        ]
    }
    
    private func extractSimpleTags(from text: String, maxCount: Int) -> [String] {
        // Simple fallback tag extraction based on word frequency
        let words = text.lowercased()
            .components(separatedBy: .whitespacesAndNewlines)
            .filter { $0.count > 3 }
            .filter { !["this", "that", "with", "from", "they", "were", "been", "have", "will"].contains($0) }
        
        let wordFrequency = Dictionary(grouping: words, by: { $0 }).mapValues { $0.count }
        let sortedWords = wordFrequency.sorted { $0.value > $1.value }
        
        return Array(sortedWords.prefix(maxCount).map { $0.key })
    }
}

// MARK: - Schema Definition Helpers

extension GuidedGenerationManager {
    /// Create a basic schema for common data types
    public static func createSchema(for type: String, properties: [String: Any] = [:]) -> [String: Any] {
        switch type {
        case "summary":
            return [
                "type": "object",
                "properties": [
                    "summary": ["type": "string"],
                    "keyPoints": ["type": "array", "items": ["type": "string"]],
                    "length": ["type": "string", "enum": ["short", "medium", "long"]]
                ],
                "required": ["summary"]
            ]
            
        case "entities":
            return [
                "type": "object",
                "properties": [
                    "persons": ["type": "array", "items": ["type": "string"]],
                    "organizations": ["type": "array", "items": ["type": "string"]],
                    "locations": ["type": "array", "items": ["type": "string"]],
                    "dates": ["type": "array", "items": ["type": "string"]]
                ]
            ]
            
        case "classification":
            return [
                "type": "object",
                "properties": [
                    "category": ["type": "string"],
                    "confidence": ["type": "number", "minimum": 0, "maximum": 1],
                    "reasoning": ["type": "string"]
                ],
                "required": ["category", "confidence"]
            ]
            
        default:
            return [
                "type": "object",
                "properties": properties
            ]
        }
    }
}