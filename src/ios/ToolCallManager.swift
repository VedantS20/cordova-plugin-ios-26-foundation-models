import Foundation
import FoundationModels

/// Manager for handling tool registration and invocation
public class ToolCallManager {
    private var registeredTools: [String: CordovaTool] = [:]
    private let queue = DispatchQueue(label: "foundation-models.tool-manager", qos: .userInitiated)
    
    /// Register a tool with the manager
    public func registerTool(definition: [String: Any], plugin: FoundationModelsPlugin) throws -> String {
        guard let name = definition["name"] as? String else {
            throw FoundationModelsError.invalidParameters("Tool name is required")
        }
        
        guard let description = definition["description"] as? String else {
            throw FoundationModelsError.invalidParameters("Tool description is required")
        }
        
        let parameters = definition["parameters"] as? [String: Any] ?? [:]
        
        let tool = CordovaTool(
            name: name,
            description: description,
            parameters: parameters,
            plugin: plugin
        )
        
        return queue.sync {
            registeredTools[name] = tool
            return name
        }
    }
    
    /// Unregister a tool
    public func unregisterTool(name: String) {
        queue.async { [weak self] in
            self?.registeredTools.removeValue(forKey: name)
        }
    }
    
    /// Get all registered tools for Foundation Models
    public func getAllTools() -> [Tool] {
        return queue.sync {
            return Array(registeredTools.values)
        }
    }
    
    /// Get specific tool by name
    public func getTool(name: String) -> CordovaTool? {
        return queue.sync {
            return registeredTools[name]
        }
    }
    
    /// Check if tool is registered
    public func isToolRegistered(name: String) -> Bool {
        return queue.sync {
            return registeredTools[name] != nil
        }
    }
    
    /// Get all registered tool names
    public func getRegisteredToolNames() -> [String] {
        return queue.sync {
            return Array(registeredTools.keys)
        }
    }
    
    /// Clear all registered tools
    public func clearAllTools() {
        queue.async { [weak self] in
            self?.registeredTools.removeAll()
        }
    }
}

/// Cordova-specific implementation of Foundation Models Tool protocol
public class CordovaTool: Tool {
    public let name: String
    public let description: String
    public let parameters: [String: Any]
    private weak var plugin: FoundationModelsPlugin?
    
    public init(name: String, description: String, parameters: [String: Any], plugin: FoundationModelsPlugin) {
        self.name = name
        self.description = description
        self.parameters = parameters
        self.plugin = plugin
    }
    
    /// Tool execution implementation
    public func invoke(with arguments: [String: Any]) async throws -> String {
        return try await withCheckedThrowingContinuation { continuation in
            guard let plugin = self.plugin else {
                continuation.resume(throwing: FoundationModelsError.internalError("Plugin reference lost"))
                return
            }
            
            plugin.handleToolCallback(toolName: name, parameters: arguments) { result in
                switch result {
                case .success(let data):
                    // Convert result to string representation
                    if let resultString = data["result"] as? String {
                        continuation.resume(returning: resultString)
                    } else if let resultData = try? JSONSerialization.data(withJSONObject: data),
                              let resultString = String(data: resultData, encoding: .utf8) {
                        continuation.resume(returning: resultString)
                    } else {
                        continuation.resume(returning: "")
                    }
                case .failure(let error):
                    continuation.resume(throwing: error)
                }
            }
        }
    }
}

/// Extension to provide tool definition conversion
extension CordovaTool {
    /// Convert to Foundation Models tool definition format
    public var toolDefinition: [String: Any] {
        return [
            "name": name,
            "description": description,
            "parameters": parameters
        ]
    }
    
    /// Validate tool parameters against schema
    public func validateParameters(_ arguments: [String: Any]) throws {
        // Basic validation - can be extended based on parameter schema
        guard let requiredParams = parameters["required"] as? [String] else {
            return // No required parameters specified
        }
        
        for requiredParam in requiredParams {
            if arguments[requiredParam] == nil {
                throw FoundationModelsError.invalidParameters("Missing required parameter: \(requiredParam)")
            }
        }
    }
    
    /// Get parameter schema for documentation
    public var parameterSchema: [String: Any] {
        return parameters
    }
}

/// Tool execution result wrapper
public struct ToolExecutionResult {
    public let success: Bool
    public let result: Any?
    public let error: String?
    public let executionTime: TimeInterval
    
    public init(success: Bool, result: Any? = nil, error: String? = nil, executionTime: TimeInterval = 0) {
        self.success = success
        self.result = result
        self.error = error
        self.executionTime = executionTime
    }
    
    /// Convert to dictionary for Cordova callback
    public var toDictionary: [String: Any] {
        var dict: [String: Any] = [
            "success": success,
            "executionTime": executionTime
        ]
        
        if let result = result {
            dict["result"] = result
        }
        
        if let error = error {
            dict["error"] = error
        }
        
        return dict
    }
}