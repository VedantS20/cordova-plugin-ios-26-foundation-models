# Cordova Plugin: iOS 26 Foundation Models

A comprehensive Cordova plugin that provides full programmatic access to Apple's Foundation Models framework on iOS 26. This plugin enables on-device large language model capabilities including text generation, summarization, guided generation with type-safe schemas, tool calling, multi-turn conversations, content tagging, entity extraction, and text classification—all with privacy-first, offline support.

## ✨ Features

- **🧠 Text Generation**: Flexible text generation with configurable instructions and parameters
- **🔄 Streaming Support**: Real-time streaming text generation for responsive user experiences
- **💬 Multi-turn Sessions**: Maintain conversation context across multiple interactions
- **🛠️ Tool Calling**: Register custom JavaScript functions that the AI can invoke autonomously
- **🎯 Guided Generation**: Type-safe structured output using schema definitions
- **📊 Content Analysis**: Built-in support for summarization, entity extraction, classification, and tagging
- **🔒 Privacy-First**: All processing happens on-device with no data sent to external servers
- **⚡ Offline Support**: Works completely offline once the model is downloaded
- **🎛️ Flexible Configuration**: Fine-tune temperature, max tokens, and other generation parameters
- **🚨 Robust Error Handling**: Comprehensive error codes and fallback strategies
- **📝 TypeScript Support**: Complete TypeScript definitions for type safety

## 📋 Requirements

### Device Requirements
- **iOS 26.0 or later**
- **Apple Intelligence enabled** (Settings > Apple Intelligence & Siri)
- **Compatible hardware**: A17 Pro chip or later, or M1 chip or later
- **Supported regions**: Apple Intelligence must be available in your region

### Development Requirements
- Cordova CLI 10.0.0 or later
- cordova-ios 7.0.0 or later
- Xcode 16.0 or later (for building)
- iOS Deployment Target: 18.0 minimum (plugin requires 26.0 at runtime)

## 🚀 Installation

```bash
# Install via npm
cordova plugin add cordova-plugin-ios-26-foundation-models

# Or install from GitHub
cordova plugin add https://github.com/your-org/cordova-plugin-ios-26-foundation-models.git

# Or install locally
cordova plugin add /path/to/cordova-plugin-ios-26-foundation-models
```

## 🔧 Basic Usage

### Check Availability

Before using any Foundation Models features, check if they're available on the device:

```javascript
FoundationModels.checkAvailability(
    function(info) {
        console.log('Available:', info.available);
        console.log('Capabilities:', info.capabilities);
        console.log('Device Info:', info.deviceInfo);
        
        if (info.available) {
            // Foundation Models are ready to use
            generateText();
        } else {
            // Show fallback UI or error message
            showUnavailableMessage();
        }
    },
    function(error) {
        console.error('Availability check failed:', error);
        handleAvailabilityError(error);
    }
);
```

### Simple Text Generation

```javascript
const options = {
    prompt: "Write a creative story about a robot learning to paint.",
    instructions: "Keep it family-friendly and under 200 words.",
    temperature: 0.7,
    maxTokens: 200
};

FoundationModels.generateText(options,
    function(result) {
        console.log('Generated text:', result.text);
        console.log('Metadata:', result.metadata);
    },
    function(error) {
        console.error('Generation failed:', error);
    }
);
```

### Streaming Text Generation

```javascript
const options = {
    prompt: "Explain quantum computing in simple terms.",
    temperature: 0.3
};

FoundationModels.generateTextStreaming(options,
    function(chunk, info) {
        // Called for each chunk of text
        console.log('New chunk:', chunk);
        updateUI(chunk);
    },
    function() {
        // Called when generation is complete
        console.log('Generation complete');
        finalizeUI();
    },
    function(error) {
        console.error('Streaming failed:', error);
    }
);
```

## 💬 Multi-turn Conversations

Create persistent conversation sessions that maintain context:

```javascript
// Create a session
const sessionOptions = {
    sessionId: 'chat-session-1',
    instructions: 'You are a helpful coding assistant. Be concise but thorough.'
};

FoundationModels.createSession(sessionOptions,
    function(result) {
        console.log('Session created:', result.sessionId);
        startConversation(result.sessionId);
    },
    function(error) {
        console.error('Session creation failed:', error);
    }
);

// Continue the conversation
function continueChat(sessionId, userMessage) {
    const options = {
        sessionId: sessionId,
        prompt: userMessage,
        temperature: 0.4
    };
    
    FoundationModels.continueSession(options,
        function(result) {
            console.log('AI Response:', result.text);
            displayMessage('ai', result.text);
        },
        function(error) {
            console.error('Conversation failed:', error);
        }
    );
}

// Clean up session when done
FoundationModels.removeSession('chat-session-1');
```

## 🛠️ Tool Calling

Register custom functions that the AI can call autonomously:

```javascript
// Register a weather tool
const weatherTool = {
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
};

function weatherImplementation(params) {
    // Your weather API logic here
    return new Promise((resolve) => {
        // Simulate API call
        setTimeout(() => {
            resolve({
                temperature: 22,
                condition: 'sunny',
                location: params.location,
                units: params.units || 'celsius'
            });
        }, 1000);
    });
}

FoundationModels.registerTool(weatherTool, weatherImplementation,
    function(result) {
        console.log('Tool registered:', result.toolName);
        
        // Now the AI can use this tool
        generateWithTools();
    },
    function(error) {
        console.error('Tool registration failed:', error);
    }
);

function generateWithTools() {
    const options = {
        prompt: "What's the weather like in San Francisco? Should I wear a jacket?",
        instructions: "Use the available tools to get accurate information."
    };
    
    FoundationModels.generateText(options,
        function(result) {
            console.log('AI used tools and responded:', result.text);
        },
        function(error) {
            console.error('Generation with tools failed:', error);
        }
    );
}
```

## 🎯 Guided Generation with Schemas

Generate structured data with type-safe validation:

```javascript
// Define a schema for structured output
const personSchema = {
    type: 'object',
    properties: {
        name: { type: 'string' },
        age: { type: 'number' },
        occupation: { type: 'string' },
        skills: {
            type: 'array',
            items: { type: 'string' }
        }
    },
    required: ['name', 'age', 'occupation']
};

const options = {
    prompt: "Create a character profile for a software engineer named Sarah who loves hiking.",
    schema: personSchema,
    instructions: "Generate realistic and detailed information."
};

FoundationModels.generateWithSchema(options,
    function(result) {
        console.log('Structured data:', result.data);
        // result.data will be validated against the schema
        // e.g., { name: "Sarah", age: 28, occupation: "Software Engineer", skills: ["JavaScript", "Hiking", "Rock Climbing"] }
    },
    function(error) {
        console.error('Schema generation failed:', error);
    }
);
```

## 📊 Content Analysis

### Text Summarization

```javascript
const options = {
    text: "Long article text here...",
    length: 'medium', // 'short', 'medium', 'long'
    style: 'neutral'  // 'neutral', 'formal', 'casual', 'technical'
};

FoundationModels.summarize(options,
    function(result) {
        console.log('Summary:', result.summary);
        console.log('Compression ratio:', result.compressionRatio);
    },
    function(error) {
        console.error('Summarization failed:', error);
    }
);
```

### Entity Extraction

```javascript
const options = {
    text: "Apple Inc. was founded by Steve Jobs in Cupertino, California on April 1, 1976.",
    entityTypes: ['person', 'organization', 'location', 'date']
};

FoundationModels.extractEntities(options,
    function(result) {
        console.log('Entities:', result.entities);
        // e.g., { 
        //   person: ["Steve Jobs"], 
        //   organization: ["Apple Inc."], 
        //   location: ["Cupertino, California"],
        //   date: ["April 1, 1976"]
        // }
    },
    function(error) {
        console.error('Entity extraction failed:', error);
    }
);
```

### Text Classification

```javascript
const options = {
    text: "I'm really disappointed with this product. It stopped working after just one week.",
    categories: ['positive', 'negative', 'neutral']
};

FoundationModels.classifyText(options,
    function(result) {
        console.log('Category:', result.category);
        console.log('Confidence:', result.confidence);
    },
    function(error) {
        console.error('Classification failed:', error);
    }
);
```

### Tag Generation

```javascript
const options = {
    text: "This comprehensive guide covers JavaScript fundamentals, React development, and modern web technologies.",
    maxTags: 5,
    language: 'english'
};

FoundationModels.generateTags(options,
    function(result) {
        console.log('Tags:', result.tags);
        // e.g., ["JavaScript", "React", "Web Development", "Programming", "Frontend"]
    },
    function(error) {
        console.error('Tag generation failed:', error);
    }
);
```

## 🔄 Promise-based Usage

Convert any method to use Promises:

```javascript
// Convert to promise
const generatePromise = FoundationModels.promisify('generateText', {
    prompt: "Hello, world!",
    temperature: 0.5
});

generatePromise
    .then(result => console.log('Generated:', result.text))
    .catch(error => console.error('Error:', error));

// Or use async/await
async function generateAsync() {
    try {
        const result = await FoundationModels.promisify('generateText', {
            prompt: "Explain machine learning in one paragraph.",
            temperature: 0.3
        });
        console.log('Generated:', result.text);
    } catch (error) {
        console.error('Generation failed:', error);
    }
}
```

## 🚨 Error Handling

The plugin provides comprehensive error handling with specific error codes:

```javascript
function handleFoundationModelsError(error) {
    const errorInfo = FoundationModels.getErrorInfo(error.code);
    
    switch (error.code) {
        case FoundationModels.ERROR_CODES.MODEL_UNAVAILABLE:
            showUpgradeMessage("Please upgrade to iOS 26 to use AI features");
            break;
            
        case FoundationModels.ERROR_CODES.APPLE_INTELLIGENCE_DISABLED:
            showSettingsMessage("Please enable Apple Intelligence in Settings");
            break;
            
        case FoundationModels.ERROR_CODES.UNSUPPORTED_DEVICE:
            showUnsupportedDeviceMessage();
            break;
            
        case FoundationModels.ERROR_CODES.GUARDRAIL_VIOLATION:
            showGuardrailMessage("Request was blocked for safety reasons");
            break;
            
        case FoundationModels.ERROR_CODES.QUOTA_EXCEEDED:
            showQuotaExceededMessage("Usage limit reached. Please try again later");
            break;
            
        default:
            showGenericError(`AI feature unavailable: ${error.message}`);
    }
}
```

### Error Codes Reference

| Code | Name | Description |
|------|------|-------------|
| 1001 | MODEL_UNAVAILABLE | Foundation Models not available on device |
| 1002 | APPLE_INTELLIGENCE_DISABLED | Apple Intelligence is disabled |
| 1003 | UNSUPPORTED_DEVICE | Device doesn't support Foundation Models |
| 1004 | UNSUPPORTED_REGION | Not available in this region |
| 1005 | INVALID_PROMPT | Invalid or empty prompt |
| 1006 | GUARDRAIL_VIOLATION | Request blocked by safety guardrails |
| 1007 | SESSION_NOT_FOUND | Session doesn't exist |
| 1008 | TOOL_NOT_REGISTERED | Tool is not registered |
| 1009 | SCHEMA_VALIDATION_FAILED | Output doesn't match schema |
| 1010 | GENERATION_FAILED | Text generation failed |
| 1011 | STREAMING_NOT_SUPPORTED | Streaming not supported |
| 1012 | INVALID_PARAMETERS | Invalid parameters provided |
| 1013 | NETWORK_ERROR | Network error occurred |
| 1014 | QUOTA_EXCEEDED | Usage quota exceeded |
| 1015 | INTERNAL_ERROR | Internal plugin error |

## 🛡️ Fallback Strategies

Implement robust fallback strategies for when Foundation Models are unavailable:

```javascript
async function generateTextWithFallback(prompt) {
    return new Promise((resolve, reject) => {
        // First, check availability
        FoundationModels.checkAvailability(
            function(info) {
                if (info.available) {
                    // Use Foundation Models
                    FoundationModels.generateText(
                        { prompt: prompt },
                        resolve,
                        function(error) {
                            // Fall back to cloud API
                            fallbackToCloudAPI(prompt).then(resolve).catch(reject);
                        }
                    );
                } else {
                    // Immediate fallback
                    fallbackToCloudAPI(prompt).then(resolve).catch(reject);
                }
            },
            function(error) {
                // Availability check failed, use fallback
                fallbackToCloudAPI(prompt).then(resolve).catch(reject);
            }
        );
    });
}

async function fallbackToCloudAPI(prompt) {
    // Implement your cloud API fallback here
    // e.g., OpenAI, Anthropic, or other AI services
    const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
    });
    
    if (!response.ok) {
        throw new Error('Cloud API unavailable');
    }
    
    const data = await response.json();
    return { text: data.generated_text };
}
```

## 🧪 Testing

Test Foundation Models availability in your development environment:

```javascript
// Add this to your device ready handler
document.addEventListener('deviceready', function() {
    testFoundationModels();
});

function testFoundationModels() {
    console.log('Testing Foundation Models...');
    
    FoundationModels.checkAvailability(
        function(info) {
            console.log('✅ Foundation Models Available:', info.available);
            console.log('📱 Device Info:', info.deviceInfo);
            console.log('🔧 Capabilities:', info.capabilities);
            
            if (info.available) {
                runBasicTest();
            } else {
                console.log('❌ Foundation Models not available');
                console.log('Requirements:');
                console.log('- iOS 26.0 or later');
                console.log('- Apple Intelligence enabled');
                console.log('- Compatible hardware (A17 Pro/M1 or later)');
            }
        },
        function(error) {
            console.error('❌ Availability check failed:', error);
        }
    );
}

function runBasicTest() {
    const testPrompt = "Say hello and confirm that Foundation Models are working.";
    
    FoundationModels.generateText(
        { prompt: testPrompt, temperature: 0.1 },
        function(result) {
            console.log('✅ Basic test passed!');
            console.log('Response:', result.text);
        },
        function(error) {
            console.error('❌ Basic test failed:', error);
        }
    );
}
```

## 📚 TypeScript Support

The plugin includes complete TypeScript definitions. Import and use with full type safety:

```typescript
import FoundationModels from 'cordova-plugin-ios-26-foundation-models';

// All methods are fully typed
const options: FoundationModels.GenerationOptions = {
    prompt: "Hello, TypeScript!",
    temperature: 0.7,
    maxTokens: 100
};

FoundationModels.generateText(
    options,
    (result: FoundationModels.GenerationResult) => {
        console.log('Generated:', result.text);
    },
    (error: FoundationModels.FoundationModelsError) => {
        console.error('Error:', error.message);
    }
);
```

## 🔧 Advanced Configuration

### Custom Build Settings

The plugin automatically configures required iOS build settings, but you can customize them in your `config.xml`:

```xml
<platform name="ios">
    <!-- Minimum deployment target (required) -->
    <preference name="deployment-target" value="18.0" />
    
    <!-- Enable Swift standard libraries -->
    <preference name="SwiftVersion" value="5.0" />
    <preference name="EmbedSwiftStandardLibraries" value="true" />
    
    <!-- Foundation Models usage description -->
    <edit-config target="*-Info.plist" mode="merge">
        <dict>
            <key>NSAppleEventsUsageDescription</key>
            <string>This app uses Foundation Models for on-device AI text generation and processing.</string>
        </dict>
    </edit-config>
</platform>
```

## 🐛 Troubleshooting

### Common Issues

1. **"Foundation Models not available"**
   - Ensure device is running iOS 26.0 or later
   - Verify Apple Intelligence is enabled in Settings
   - Check that device has compatible hardware

2. **Build errors with FoundationModels framework**
   - Ensure Xcode 16.0 or later is installed
   - Verify iOS SDK 26.0 is available
   - Check deployment target is set correctly

3. **Tool calling not working**
   - Verify tool is registered before use
   - Check tool implementation returns expected format
   - Ensure tool parameter schema is valid

4. **Streaming interruptions**
   - Check for device memory constraints
   - Verify network connectivity for model downloads
   - Monitor for app backgrounding events

### Debug Logging

Enable debug logging to troubleshoot issues:

```javascript
// Enable verbose logging (development only)
window.localStorage.setItem('FoundationModelsDebug', 'true');

// Check plugin state
console.log('Active sessions:', FoundationModels.getActiveSessions());
console.log('Registered tools:', FoundationModels.getRegisteredTools());
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔗 Links

- [Apple Foundation Models Documentation](https://developer.apple.com/documentation/FoundationModels)
- [Apple Intelligence Requirements](https://www.apple.com/apple-intelligence/)
- [Cordova Plugin Development Guide](https://cordova.apache.org/docs/en/latest/guide/hybrid/plugins/)

## ⚠️ Important Notes

- Foundation Models require iOS 26.0+ and specific hardware requirements
- All processing happens on-device for privacy
- Model downloads may require WiFi and significant storage space
- Some features may be region-restricted based on Apple Intelligence availability
- Always implement fallback strategies for unsupported devices
- Test thoroughly on actual devices with Apple Intelligence enabled

---

**Made with ❤️ for the Cordova community**