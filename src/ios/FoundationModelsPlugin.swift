import Foundation
import Cordova
import FoundationModels

@objc(FoundationModelsPlugin)
class FoundationModelsPlugin: CDVPlugin {
    
    private var sessionManager = SessionManager()
    private var toolCallManager = ToolCallManager()
    private var guidedGenerationManager = GuidedGenerationManager()
    
    // MARK: - Plugin Lifecycle
    
    override func pluginInitialize() {
        super.pluginInitialize()
        NSLog("[FoundationModels] Plugin initialized")
    }
    
    // MARK: - Availability Checking
    
    @objc(checkAvailability:)
    func checkAvailability(_ command: CDVInvokedUrlCommand) {
        let pluginResult: CDVPluginResult
        
        Task {
            do {
                let isAvailable = await self.isFoundationModelsAvailable()
                let supportedCapabilities = await self.getSupportedCapabilities()
                
                let result: [String: Any] = [
                    "available": isAvailable,
                    "capabilities": supportedCapabilities,
                    "deviceInfo": await self.getDeviceInfo()
                ]
                
                pluginResult = CDVPluginResult(status: CDVCommandStatus_OK, messageAs: result)
            } catch {
                let error = error as? FoundationModelsError ?? FoundationModelsError.internalError(error.localizedDescription)
                pluginResult = CDVPluginResult(status: CDVCommandStatus_ERROR, messageAs: error.toDictionary)
            }
            
            self.commandDelegate.send(pluginResult, callbackId: command.callbackId)
        }
    }
    
    // MARK: - Text Generation
    
    @objc(generateText:)
    func generateText(_ command: CDVInvokedUrlCommand) {
        guard let options = command.arguments[0] as? [String: Any] else {
            let error = FoundationModelsError.invalidParameters("Missing options parameter")
            let pluginResult = CDVPluginResult(status: CDVCommandStatus_ERROR, messageAs: error.toDictionary)
            commandDelegate.send(pluginResult, callbackId: command.callbackId)
            return
        }
        
        Task {
            do {
                let result = try await performTextGeneration(options: options)
                let pluginResult = CDVPluginResult(status: CDVCommandStatus_OK, messageAs: result)
                self.commandDelegate.send(pluginResult, callbackId: command.callbackId)
            } catch {
                let error = error as? FoundationModelsError ?? FoundationModelsError.generationFailed(error.localizedDescription)
                let pluginResult = CDVPluginResult(status: CDVCommandStatus_ERROR, messageAs: error.toDictionary)
                self.commandDelegate.send(pluginResult, callbackId: command.callbackId)
            }
        }
    }
    
    @objc(generateTextStreaming:)
    func generateTextStreaming(_ command: CDVInvokedUrlCommand) {
        guard let options = command.arguments[0] as? [String: Any] else {
            let error = FoundationModelsError.invalidParameters("Missing options parameter")
            let pluginResult = CDVPluginResult(status: CDVCommandStatus_ERROR, messageAs: error.toDictionary)
            commandDelegate.send(pluginResult, callbackId: command.callbackId)
            return
        }
        
        Task {
            do {
                try await performStreamingTextGeneration(options: options, callbackId: command.callbackId)
            } catch {
                let error = error as? FoundationModelsError ?? FoundationModelsError.generationFailed(error.localizedDescription)
                let pluginResult = CDVPluginResult(status: CDVCommandStatus_ERROR, messageAs: error.toDictionary)
                self.commandDelegate.send(pluginResult, callbackId: command.callbackId)
            }
        }
    }
    
    // MARK: - Session Management
    
    @objc(createSession:)
    func createSession(_ command: CDVInvokedUrlCommand) {
        guard let options = command.arguments[0] as? [String: Any],
              let sessionId = options["sessionId"] as? String else {
            let error = FoundationModelsError.invalidParameters("Missing sessionId")
            let pluginResult = CDVPluginResult(status: CDVCommandStatus_ERROR, messageAs: error.toDictionary)
            commandDelegate.send(pluginResult, callbackId: command.callbackId)
            return
        }
        
        Task {
            do {
                let instructions = try parseInstructions(from: options)
                try await sessionManager.createSession(sessionId: sessionId, instructions: instructions)
                
                let result = ["sessionId": sessionId, "created": true]
                let pluginResult = CDVPluginResult(status: CDVCommandStatus_OK, messageAs: result)
                self.commandDelegate.send(pluginResult, callbackId: command.callbackId)
            } catch {
                let error = error as? FoundationModelsError ?? FoundationModelsError.generationFailed(error.localizedDescription)
                let pluginResult = CDVPluginResult(status: CDVCommandStatus_ERROR, messageAs: error.toDictionary)
                self.commandDelegate.send(pluginResult, callbackId: command.callbackId)
            }
        }
    }
    
    @objc(continueSession:)
    func continueSession(_ command: CDVInvokedUrlCommand) {
        guard let options = command.arguments[0] as? [String: Any],
              let sessionId = options["sessionId"] as? String else {
            let error = FoundationModelsError.invalidParameters("Missing sessionId")
            let pluginResult = CDVPluginResult(status: CDVCommandStatus_ERROR, messageAs: error.toDictionary)
            commandDelegate.send(pluginResult, callbackId: command.callbackId)
            return
        }
        
        Task {
            do {
                let result = try await performSessionContinuation(sessionId: sessionId, options: options)
                let pluginResult = CDVPluginResult(status: CDVCommandStatus_OK, messageAs: result)
                self.commandDelegate.send(pluginResult, callbackId: command.callbackId)
            } catch {
                let error = error as? FoundationModelsError ?? FoundationModelsError.generationFailed(error.localizedDescription)
                let pluginResult = CDVPluginResult(status: CDVCommandStatus_ERROR, messageAs: error.toDictionary)
                self.commandDelegate.send(pluginResult, callbackId: command.callbackId)
            }
        }
    }
    
    @objc(removeSession:)
    func removeSession(_ command: CDVInvokedUrlCommand) {
        guard let sessionId = command.arguments[0] as? String else {
            let error = FoundationModelsError.invalidParameters("Missing sessionId")
            let pluginResult = CDVPluginResult(status: CDVCommandStatus_ERROR, messageAs: error.toDictionary)
            commandDelegate.send(pluginResult, callbackId: command.callbackId)
            return
        }
        
        sessionManager.removeSession(sessionId: sessionId)
        let result = ["sessionId": sessionId, "removed": true]
        let pluginResult = CDVPluginResult(status: CDVCommandStatus_OK, messageAs: result)
        commandDelegate.send(pluginResult, callbackId: command.callbackId)
    }
    
    // MARK: - Tool Management
    
    @objc(registerTool:)
    func registerTool(_ command: CDVInvokedUrlCommand) {
        guard let toolDefinition = command.arguments[0] as? [String: Any] else {
            let error = FoundationModelsError.invalidParameters("Missing tool definition")
            let pluginResult = CDVPluginResult(status: CDVCommandStatus_ERROR, messageAs: error.toDictionary)
            commandDelegate.send(pluginResult, callbackId: command.callbackId)
            return
        }
        
        do {
            let toolName = try toolCallManager.registerTool(definition: toolDefinition, plugin: self)
            let result = ["toolName": toolName, "registered": true]
            let pluginResult = CDVPluginResult(status: CDVCommandStatus_OK, messageAs: result)
            commandDelegate.send(pluginResult, callbackId: command.callbackId)
        } catch {
            let error = error as? FoundationModelsError ?? FoundationModelsError.internalError(error.localizedDescription)
            let pluginResult = CDVPluginResult(status: CDVCommandStatus_ERROR, messageAs: error.toDictionary)
            commandDelegate.send(pluginResult, callbackId: command.callbackId)
        }
    }
    
    @objc(unregisterTool:)
    func unregisterTool(_ command: CDVInvokedUrlCommand) {
        guard let toolName = command.arguments[0] as? String else {
            let error = FoundationModelsError.invalidParameters("Missing tool name")
            let pluginResult = CDVPluginResult(status: CDVCommandStatus_ERROR, messageAs: error.toDictionary)
            commandDelegate.send(pluginResult, callbackId: command.callbackId)
            return
        }
        
        toolCallManager.unregisterTool(name: toolName)
        let result = ["toolName": toolName, "unregistered": true]
        let pluginResult = CDVPluginResult(status: CDVCommandStatus_OK, messageAs: result)
        commandDelegate.send(pluginResult, callbackId: command.callbackId)
    }
    
    // MARK: - Guided Generation
    
    @objc(generateWithSchema:)
    func generateWithSchema(_ command: CDVInvokedUrlCommand) {
        guard let options = command.arguments[0] as? [String: Any] else {
            let error = FoundationModelsError.invalidParameters("Missing options parameter")
            let pluginResult = CDVPluginResult(status: CDVCommandStatus_ERROR, messageAs: error.toDictionary)
            commandDelegate.send(pluginResult, callbackId: command.callbackId)
            return
        }
        
        Task {
            do {
                let result = try await guidedGenerationManager.generateWithSchema(options: options)
                let pluginResult = CDVPluginResult(status: CDVCommandStatus_OK, messageAs: result)
                self.commandDelegate.send(pluginResult, callbackId: command.callbackId)
            } catch {
                let error = error as? FoundationModelsError ?? FoundationModelsError.generationFailed(error.localizedDescription)
                let pluginResult = CDVPluginResult(status: CDVCommandStatus_ERROR, messageAs: error.toDictionary)
                self.commandDelegate.send(pluginResult, callbackId: command.callbackId)
            }
        }
    }
    
    // MARK: - Private Helper Methods
    
    private func isFoundationModelsAvailable() async -> Bool {
        // Check if FoundationModels framework is available and device supports it
        guard #available(iOS 26.0, *) else { return false }
        
        do {
            let _ = try await SystemLanguageModel.shared
            return true
        } catch {
            return false
        }
    }
    
    private func getSupportedCapabilities() async -> [String] {
        var capabilities: [String] = []
        
        if await isFoundationModelsAvailable() {
            capabilities.append("textGeneration")
            capabilities.append("streaming")
            capabilities.append("multiTurn")
            capabilities.append("guidedGeneration")
            capabilities.append("toolCalling")
            capabilities.append("summarization")
            capabilities.append("entityExtraction")
            capabilities.append("textClassification")
            capabilities.append("contentTagging")
        }
        
        return capabilities
    }
    
    private func getDeviceInfo() async -> [String: Any] {
        return [
            "systemVersion": UIDevice.current.systemVersion,
            "model": UIDevice.current.model,
            "localizedModel": UIDevice.current.localizedModel,
            "appleIntelligenceSupported": await isFoundationModelsAvailable(),
            "requiredVersion": "18.0+"
        ]
    }
    
    private func parseInstructions(from options: [String: Any]) throws -> Instructions? {
        guard let instructionsText = options["instructions"] as? String else {
            return nil
        }
        return Instructions(instructionsText)
    }
    
    private func performTextGeneration(options: [String: Any]) async throws -> [String: Any] {
        guard #available(iOS 26.0, *) else {
            throw FoundationModelsError.modelUnavailable
        }
        
        guard let promptText = options["prompt"] as? String, !promptText.isEmpty else {
            throw FoundationModelsError.invalidPrompt
        }
        
        let model = try await SystemLanguageModel.shared
        let prompt = Prompt(promptText)
        
        // Parse generation options
        let generationOptions = try parseGenerationOptions(from: options)
        
        let response = try await model.generate(prompt: prompt, options: generationOptions)
        
        return [
            "text": response,
            "metadata": [
                "promptLength": promptText.count,
                "responseLength": response.count,
                "timestamp": Date().timeIntervalSince1970
            ]
        ]
    }
    
    private func performStreamingTextGeneration(options: [String: Any], callbackId: String) async throws {
        guard #available(iOS 26.0, *) else {
            throw FoundationModelsError.modelUnavailable
        }
        
        guard let promptText = options["prompt"] as? String, !promptText.isEmpty else {
            throw FoundationModelsError.invalidPrompt
        }
        
        let model = try await SystemLanguageModel.shared
        let prompt = Prompt(promptText)
        let generationOptions = try parseGenerationOptions(from: options)
        
        let stream = try await model.generateStreaming(prompt: prompt, options: generationOptions)
        
        // Send streaming chunks
        for try await chunk in stream {
            let chunkResult = [
                "type": "chunk",
                "text": chunk,
                "finished": false
            ] as [String: Any]
            
            let pluginResult = CDVPluginResult(status: CDVCommandStatus_OK, messageAs: chunkResult)
            pluginResult?.setKeepCallbackAs(true)
            commandDelegate.send(pluginResult, callbackId: callbackId)
        }
        
        // Send completion
        let completionResult = [
            "type": "complete",
            "finished": true
        ] as [String: Any]
        
        let pluginResult = CDVPluginResult(status: CDVCommandStatus_OK, messageAs: completionResult)
        commandDelegate.send(pluginResult, callbackId: callbackId)
    }
    
    private func performSessionContinuation(sessionId: String, options: [String: Any]) async throws -> [String: Any] {
        guard let session = sessionManager.getSession(sessionId: sessionId) else {
            throw FoundationModelsError.sessionNotFound
        }
        
        guard let promptText = options["prompt"] as? String, !promptText.isEmpty else {
            throw FoundationModelsError.invalidPrompt
        }
        
        let prompt = Prompt(promptText)
        let generationOptions = try parseGenerationOptions(from: options)
        
        let response = try await session.generate(prompt: prompt, options: generationOptions)
        
        return [
            "text": response,
            "sessionId": sessionId,
            "metadata": [
                "promptLength": promptText.count,
                "responseLength": response.count,
                "timestamp": Date().timeIntervalSince1970
            ]
        ]
    }
    
    private func parseGenerationOptions(from options: [String: Any]) throws -> GenerationOptions {
        var generationOptions = GenerationOptions()
        
        if let temperature = options["temperature"] as? Double {
            // Note: Temperature setting would depend on actual Foundation Models API
            // This is a placeholder for when the API supports it
        }
        
        if let maxTokens = options["maxTokens"] as? Int {
            // Note: Max tokens setting would depend on actual Foundation Models API
            // This is a placeholder for when the API supports it
        }
        
        return generationOptions
    }
}

// MARK: - Tool Callback Handler

extension FoundationModelsPlugin {
    func handleToolCallback(toolName: String, parameters: [String: Any], completion: @escaping (Result<[String: Any], Error>) -> Void) {
        // This method will be called by ToolCallManager when a tool needs to be executed
        // It sends a callback to JavaScript to execute the tool
        
        let toolCallbackData = [
            "type": "toolCall",
            "toolName": toolName,
            "parameters": parameters
        ] as [String: Any]
        
        // Send tool call to JavaScript
        let jsCallback = "window.FoundationModels._handleToolCall('\(toolName)', \(jsonString(from: parameters) ?? "{}"));"
        
        commandDelegate.evalJs(jsCallback) { [weak self] result in
            // Parse the result and call completion
            if let resultData = result as? [String: Any] {
                completion(.success(resultData))
            } else {
                completion(.failure(FoundationModelsError.internalError("Tool execution failed")))
            }
        }
    }
    
    private func jsonString(from object: Any) -> String? {
        guard let data = try? JSONSerialization.data(withJSONObject: object),
              let string = String(data: data, encoding: .utf8) else {
            return nil
        }
        return string
    }
}