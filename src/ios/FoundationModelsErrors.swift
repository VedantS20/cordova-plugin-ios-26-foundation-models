import Foundation

/// Error types specific to Foundation Models plugin operations
public enum FoundationModelsError: Error, LocalizedError {
    case modelUnavailable
    case appleIntelligenceDisabled
    case unsupportedDevice
    case unsupportedRegion
    case invalidPrompt
    case guardrailViolation
    case sessionNotFound
    case toolNotRegistered(String)
    case schemaValidationFailed
    case generationFailed(String)
    case streamingNotSupported
    case invalidParameters(String)
    case networkError
    case quotaExceeded
    case internalError(String)
    
    public var errorDescription: String? {
        switch self {
        case .modelUnavailable:
            return "Foundation Models are not available on this device. Requires iOS 26+ with Apple Intelligence enabled."
        case .appleIntelligenceDisabled:
            return "Apple Intelligence is disabled. Please enable it in Settings > Apple Intelligence & Siri."
        case .unsupportedDevice:
            return "This device does not support Foundation Models. Requires A17 Pro chip or later, or M1 chip or later."
        case .unsupportedRegion:
            return "Foundation Models are not available in this region."
        case .invalidPrompt:
            return "The provided prompt is invalid or empty."
        case .guardrailViolation:
            return "The request was blocked due to safety guardrails."
        case .sessionNotFound:
            return "The specified session was not found."
        case .toolNotRegistered(let toolName):
            return "Tool '\(toolName)' is not registered."
        case .schemaValidationFailed:
            return "Generated output does not match the required schema."
        case .generationFailed(let reason):
            return "Text generation failed: \(reason)"
        case .streamingNotSupported:
            return "Streaming is not supported for this operation."
        case .invalidParameters(let details):
            return "Invalid parameters: \(details)"
        case .networkError:
            return "Network error occurred during operation."
        case .quotaExceeded:
            return "Usage quota exceeded. Please try again later."
        case .internalError(let details):
            return "Internal error: \(details)"
        }
    }
    
    public var errorCode: Int {
        switch self {
        case .modelUnavailable: return 1001
        case .appleIntelligenceDisabled: return 1002
        case .unsupportedDevice: return 1003
        case .unsupportedRegion: return 1004
        case .invalidPrompt: return 1005
        case .guardrailViolation: return 1006
        case .sessionNotFound: return 1007
        case .toolNotRegistered: return 1008
        case .schemaValidationFailed: return 1009
        case .generationFailed: return 1010
        case .streamingNotSupported: return 1011
        case .invalidParameters: return 1012
        case .networkError: return 1013
        case .quotaExceeded: return 1014
        case .internalError: return 1015
        }
    }
    
    /// Convert to dictionary for Cordova callback
    public var toDictionary: [String: Any] {
        return [
            "code": errorCode,
            "message": errorDescription ?? "Unknown error",
            "type": String(describing: self).components(separatedBy: "(").first ?? "unknownError"
        ]
    }
}