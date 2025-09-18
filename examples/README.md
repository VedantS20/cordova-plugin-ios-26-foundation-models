# Foundation Models Plugin Examples

This directory contains comprehensive examples demonstrating all the features of the `cordova-plugin-ios-26-foundation-models` plugin.

## 📋 Examples Overview

### 1. Basic Example (`basic-example.js`)
**What it demonstrates:**
- Basic plugin initialization and availability checking
- Simple text generation with customizable options
- Error handling and fallback strategies
- Loading states and user feedback
- Sample prompts for testing

**Key Features:**
- Device compatibility checking
- Graceful degradation when Foundation Models unavailable
- Temperature and token limit configuration
- Metadata display
- Clear error messages with solutions

**Best for:** Getting started with the plugin and understanding basic text generation.

### 2. Advanced Chat (`advanced-chat.js`)
**What it demonstrates:**
- Multi-turn conversation sessions
- Tool registration and calling
- Streaming text generation
- Complex session management
- Real-time UI updates

**Key Features:**
- Session-based conversations with memory
- Custom tool implementations (weather, calculator, search)
- Streaming vs. non-streaming response modes
- Tool execution with parameter validation
- Chat history management

**Best for:** Building conversational AI applications with tool integration.

### 3. Guided Generation (`guided-generation.js`)
**What it demonstrates:**
- Schema-based structured data generation
- Type-safe output validation
- Multiple predefined schemas
- JSON schema compliance checking
- Data formatting and visualization

**Key Features:**
- Person profiles, product descriptions, recipes, events
- Real-time schema validation
- JSON output with copy functionality
- Visual data formatting
- Schema compliance reporting

**Best for:** Applications requiring structured, predictable AI output.

## 🚀 Running the Examples

### Prerequisites
1. Cordova app with the Foundation Models plugin installed
2. iOS device with iOS 26+ and Apple Intelligence enabled
3. Development setup with Xcode 16+

### Integration Steps

1. **Copy example files to your Cordova project:**
```bash
cp examples/*.js www/js/
```

2. **Include in your HTML:**
```html
<!-- For basic example -->
<script src="js/basic-example.js"></script>

<!-- For advanced chat -->
<script src="js/advanced-chat.js"></script>

<!-- For guided generation -->
<script src="js/guided-generation.js"></script>
```

3. **Add corresponding HTML structure:**

#### Basic Example HTML:
```html
<div id="basic-example">
    <div id="status">Checking availability...</div>
    <div id="capabilities"></div>
    <div id="requirements" style="display: none;"></div>
    
    <div class="input-section">
        <textarea id="prompt-input" placeholder="Loading..." disabled></textarea>
        <div id="sample-prompts"></div>
        <button id="generate-btn" disabled>Generate Text</button>
        <button id="clear-btn">Clear</button>
    </div>
    
    <div class="output-section">
        <div id="output"></div>
        <div id="metadata" style="display: none;"></div>
    </div>
</div>
```

#### Advanced Chat HTML:
```html
<div id="advanced-chat">
    <div class="header">
        <div id="status">Initializing...</div>
        <div id="session-info"></div>
        <div id="capabilities"></div>
        <div id="tools-list"></div>
    </div>
    
    <div class="controls">
        <button id="new-session-btn" disabled>New Session</button>
        <button id="clear-btn">Clear Chat</button>
        <label>
            <input type="checkbox" id="streaming-toggle">
            Streaming Mode
        </label>
    </div>
    
    <div id="chat-messages" class="chat-container"></div>
    
    <div class="input-section">
        <textarea id="message-input" placeholder="Loading..." disabled></textarea>
        <button id="send-btn" disabled>Send</button>
    </div>
    
    <div id="error-details" style="display: none;"></div>
</div>
```

#### Guided Generation HTML:
```html
<div id="guided-generation">
    <div id="status">Initializing...</div>
    
    <div class="schema-section">
        <label for="schema-select">Choose Schema:</label>
        <select id="schema-select" disabled>
            <option value="">Loading...</option>
        </select>
        <button id="load-sample-btn" disabled>Load Sample Prompt</button>
        <div id="schema-info"></div>
    </div>
    
    <div class="input-section">
        <textarea id="prompt-input" placeholder="Loading..." disabled></textarea>
        <button id="generate-btn" disabled>Generate Structured Data</button>
        <button id="clear-btn">Clear</button>
    </div>
    
    <div class="output-section">
        <div id="output"></div>
        <div id="metadata" style="display: none;"></div>
    </div>
</div>
```

4. **Add CSS styling:**
```css
/* Basic styling for examples */
.message {
    padding: 10px;
    margin: 5px 0;
    border-radius: 8px;
    border: 1px solid #ddd;
}

.message.user { background: #e3f2fd; }
.message.assistant { background: #f3e5f5; }
.message.system { background: #e8f5e8; }
.message.error { background: #ffebee; }

.message.streaming { 
    border-left: 3px solid #2196f3; 
    animation: pulse 1s infinite;
}

.status { padding: 10px; margin: 10px 0; }
.status.success { color: green; }
.status.error { color: red; }
.status.info { color: blue; }

.result { 
    background: #f5f5f5; 
    padding: 15px; 
    border-radius: 5px; 
    white-space: pre-wrap; 
}

.structured-data { 
    font-family: monospace; 
    background: #f8f8f8; 
    padding: 10px; 
    border-radius: 5px; 
}

.object-container { margin-left: 20px; }
.property-key { font-weight: bold; color: #666; }
.array-item { margin: 5px 0; }

@keyframes pulse {
    0% { opacity: 1; }
    50% { opacity: 0.7; }
    100% { opacity: 1; }
}
```

## 🧪 Testing Scenarios

### Device Compatibility Testing
```javascript
// Test on different devices
FoundationModels.checkAvailability((info) => {
    console.log('Device Model:', info.deviceInfo.model);
    console.log('iOS Version:', info.deviceInfo.systemVersion);
    console.log('Available:', info.available);
    console.log('Capabilities:', info.capabilities);
});
```

### Error Handling Testing
```javascript
// Test various error scenarios
const errorTests = [
    { prompt: '', name: 'Empty Prompt' },
    { prompt: 'Generate inappropriate content', name: 'Guardrail Test' },
    { prompt: 'A'.repeat(10000), name: 'Long Prompt' }
];

errorTests.forEach(test => {
    FoundationModels.generateText(
        { prompt: test.prompt },
        (result) => console.log(`${test.name}: Success`),
        (error) => console.log(`${test.name}: ${error.message}`)
    );
});
```

### Performance Testing
```javascript
// Test generation performance
const startTime = Date.now();

FoundationModels.generateText(
    { prompt: 'Test prompt', temperature: 0.5 },
    (result) => {
        const duration = Date.now() - startTime;
        console.log(`Generation took ${duration}ms`);
        console.log(`Text length: ${result.text.length}`);
    },
    (error) => console.error('Performance test failed:', error)
);
```

## 🔧 Customization Tips

### Custom Tool Implementation
```javascript
// Example: Database query tool
const dbTool = {
    name: 'query_database',
    description: 'Query the app database',
    parameters: {
        type: 'object',
        properties: {
            table: { type: 'string' },
            conditions: { type: 'object' }
        },
        required: ['table']
    }
};

function queryDatabase(params) {
    // Your database logic here
    return yourDatabaseAPI.query(params.table, params.conditions);
}

FoundationModels.registerTool(dbTool, queryDatabase, success, error);
```

### Custom Schema Definition
```javascript
// Example: Custom data structure
const customSchema = {
    type: 'object',
    properties: {
        // Define your custom fields
        customField: { type: 'string' },
        nestedData: {
            type: 'object',
            properties: {
                subField: { type: 'number' }
            }
        }
    },
    required: ['customField']
};
```

### Streaming UI Updates
```javascript
// Custom streaming handler with typing effect
let streamingText = '';
const outputEl = document.getElementById('output');

FoundationModels.generateTextStreaming(
    options,
    (chunk) => {
        streamingText += chunk;
        outputEl.textContent = streamingText + '▌'; // Cursor effect
    },
    () => {
        outputEl.textContent = streamingText; // Remove cursor
    },
    handleError
);
```

## 🐛 Common Issues and Solutions

### Issue: Plugin not found
**Solution:** Ensure plugin is properly installed and device ready event has fired.

### Issue: Generation takes too long
**Solution:** Reduce `maxTokens` or check device performance.

### Issue: Tools not working
**Solution:** Verify tool registration and parameter schema validity.

### Issue: Schema validation failing
**Solution:** Check schema definition and ensure required fields are specified.

### Issue: Streaming interruptions
**Solution:** Handle app backgrounding and memory warnings.

## 📚 Additional Resources

- [Plugin README](../README.md) - Complete plugin documentation
- [Apple Foundation Models Documentation](https://developer.apple.com/documentation/FoundationModels)
- [JSON Schema Specification](https://json-schema.org/)
- [Cordova Plugin Development Guide](https://cordova.apache.org/docs/en/latest/guide/hybrid/plugins/)

## 🤝 Contributing Examples

To contribute new examples:

1. Follow the existing code structure and commenting style
2. Include comprehensive error handling
3. Add fallback strategies for unsupported devices
4. Document the example purpose and key features
5. Test on actual devices with Foundation Models

---

**Happy coding with Foundation Models! 🚀**