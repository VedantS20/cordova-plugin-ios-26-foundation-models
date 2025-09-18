import Foundation
import FoundationModels

/// Session manager to handle multi-turn conversations
public class SessionManager {
    private var sessions: [String: LanguageModelSession] = [:]
    private let queue = DispatchQueue(label: "foundation-models.session-manager", qos: .userInitiated)
    
    /// Create a new session with optional instructions
    public func createSession(sessionId: String, instructions: Instructions? = nil) async throws {
        return try await withCheckedThrowingContinuation { continuation in
            queue.async { [weak self] in
                guard let self = self else {
                    continuation.resume(throwing: FoundationModelsError.internalError("Session manager deallocated"))
                    return
                }
                
                Task {
                    do {
                        let session = try await LanguageModelSession()
                        self.sessions[sessionId] = session
                        continuation.resume()
                    } catch {
                        continuation.resume(throwing: FoundationModelsError.generationFailed(error.localizedDescription))
                    }
                }
            }
        }
    }
    
    /// Get existing session
    public func getSession(sessionId: String) -> LanguageModelSession? {
        return queue.sync {
            return sessions[sessionId]
        }
    }
    
    /// Remove session
    public func removeSession(sessionId: String) {
        queue.async { [weak self] in
            self?.sessions.removeValue(forKey: sessionId)
        }
    }
    
    /// Get all session IDs
    public func getAllSessionIds() -> [String] {
        return queue.sync {
            return Array(sessions.keys)
        }
    }
    
    /// Clear all sessions
    public func clearAllSessions() {
        queue.async { [weak self] in
            self?.sessions.removeAll()
        }
    }
    
    /// Check if session exists
    public func hasSession(sessionId: String) -> Bool {
        return queue.sync {
            return sessions[sessionId] != nil
        }
    }
}