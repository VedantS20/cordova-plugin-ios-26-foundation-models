/**
 * Basic Example: Text Generation with Foundation Models
 * 
 * This example demonstrates the basic usage of the Foundation Models plugin
 * for simple text generation with error handling and fallback strategies.
 */

document.addEventListener('deviceready', onDeviceReady, false);

function onDeviceReady() {
    console.log('Device ready, initializing Foundation Models...');
    initializeFoundationModels();
}

function initializeFoundationModels() {
    // First, check if Foundation Models are available
    FoundationModels.checkAvailability(
        function(availabilityInfo) {
            console.log('Foundation Models availability:', availabilityInfo);
            
            if (availabilityInfo.available) {
                document.getElementById('status').textContent = '✅ Foundation Models Available';
                document.getElementById('capabilities').textContent = 
                    'Capabilities: ' + availabilityInfo.capabilities.join(', ');
                setupUI();
            } else {
                handleUnavailable(availabilityInfo);
            }
        },
        function(error) {
            console.error('Availability check failed:', error);
            handleError(error);
        }
    );
}

function handleUnavailable(info) {
    const statusEl = document.getElementById('status');
    const requirementsEl = document.getElementById('requirements');
    
    statusEl.textContent = '❌ Foundation Models Not Available';
    statusEl.className = 'error';
    
    requirementsEl.innerHTML = `
        <h3>Requirements:</h3>
        <ul>
            <li>iOS 26.0 or later (Current: ${info.deviceInfo.systemVersion})</li>
            <li>Apple Intelligence enabled in Settings</li>
            <li>Compatible hardware (A17 Pro chip or later, M1 chip or later)</li>
            <li>Supported region</li>
        </ul>
        <p><strong>Note:</strong> This app will use fallback features when Foundation Models are unavailable.</p>
    `;
    
    // Setup fallback UI
    setupFallbackUI();
}

function setupUI() {
    document.getElementById('generate-btn').addEventListener('click', generateText);
    document.getElementById('clear-btn').addEventListener('click', clearOutput);
    document.getElementById('generate-btn').disabled = false;
    
    // Enable the text input
    document.getElementById('prompt-input').disabled = false;
    document.getElementById('prompt-input').placeholder = 'Enter your prompt here...';
}

function setupFallbackUI() {
    document.getElementById('generate-btn').addEventListener('click', generateTextFallback);
    document.getElementById('clear-btn').addEventListener('click', clearOutput);
    document.getElementById('generate-btn').disabled = false;
    document.getElementById('generate-btn').textContent = 'Generate (Fallback)';
    
    document.getElementById('prompt-input').disabled = false;
    document.getElementById('prompt-input').placeholder = 'Enter your prompt (will use fallback)...';
}

function generateText() {
    const prompt = document.getElementById('prompt-input').value.trim();
    
    if (!prompt) {
        alert('Please enter a prompt');
        return;
    }
    
    // Show loading state
    setLoading(true);
    
    const options = {
        prompt: prompt,
        instructions: "Be helpful, creative, and concise. Aim for 1-2 paragraphs unless asked for more.",
        temperature: 0.7,
        maxTokens: 200
    };
    
    console.log('Generating text with options:', options);
    
    FoundationModels.generateText(
        options,
        function(result) {
            console.log('Generation successful:', result);
            displayResult(result.text, result.metadata);
            setLoading(false);
        },
        function(error) {
            console.error('Generation failed:', error);
            handleGenerationError(error);
            setLoading(false);
        }
    );
}

function generateTextFallback() {
    const prompt = document.getElementById('prompt-input').value.trim();
    
    if (!prompt) {
        alert('Please enter a prompt');
        return;
    }
    
    setLoading(true);
    
    // Simulate fallback response (in a real app, this would call your cloud API)
    setTimeout(() => {
        const fallbackResponse = `Fallback response for: "${prompt}"\n\nFoundation Models are not available on this device, so this is a simulated response. In a production app, you would integrate with a cloud-based AI service here.`;
        
        displayResult(fallbackResponse, {
            isFallback: true,
            timestamp: Date.now()
        });
        setLoading(false);
    }, 2000);
}

function displayResult(text, metadata) {
    const outputEl = document.getElementById('output');
    const metadataEl = document.getElementById('metadata');
    
    outputEl.textContent = text;
    outputEl.className = 'result';
    
    if (metadata) {
        const metadataInfo = [];
        
        if (metadata.isFallback) {
            metadataInfo.push('Source: Fallback');
        } else {
            metadataInfo.push('Source: Foundation Models');
            if (metadata.promptLength) metadataInfo.push(`Prompt: ${metadata.promptLength} chars`);
            if (metadata.responseLength) metadataInfo.push(`Response: ${metadata.responseLength} chars`);
        }
        
        if (metadata.timestamp) {
            metadataInfo.push(`Generated: ${new Date(metadata.timestamp).toLocaleTimeString()}`);
        }
        
        metadataEl.textContent = metadataInfo.join(' | ');
        metadataEl.style.display = 'block';
    }
}

function handleGenerationError(error) {
    const outputEl = document.getElementById('output');
    const errorInfo = FoundationModels.getErrorInfo(error.code);
    
    outputEl.textContent = `Error: ${error.message}`;
    outputEl.className = 'error';
    
    // Handle specific error cases
    switch (error.code) {
        case FoundationModels.ERROR_CODES.GUARDRAIL_VIOLATION:
            outputEl.textContent += '\n\nTip: Try rephrasing your prompt to be more appropriate.';
            break;
            
        case FoundationModels.ERROR_CODES.QUOTA_EXCEEDED:
            outputEl.textContent += '\n\nTip: Please wait a few minutes before trying again.';
            break;
            
        case FoundationModels.ERROR_CODES.INVALID_PROMPT:
            outputEl.textContent += '\n\nTip: Make sure your prompt is not empty and contains valid text.';
            break;
            
        default:
            outputEl.textContent += '\n\nTip: You can try again or check your device settings.';
    }
    
    console.error('Detailed error info:', errorInfo);
}

function handleError(error) {
    const statusEl = document.getElementById('status');
    statusEl.textContent = `❌ Error: ${error.message}`;
    statusEl.className = 'error';
    
    // Show generic fallback UI
    setupFallbackUI();
}

function setLoading(isLoading) {
    const generateBtn = document.getElementById('generate-btn');
    const promptInput = document.getElementById('prompt-input');
    
    generateBtn.disabled = isLoading;
    promptInput.disabled = isLoading;
    
    if (isLoading) {
        generateBtn.textContent = 'Generating...';
        document.getElementById('output').textContent = 'Generating response...';
        document.getElementById('output').className = 'loading';
    } else {
        generateBtn.textContent = generateBtn.textContent.includes('Fallback') ? 'Generate (Fallback)' : 'Generate Text';
    }
}

function clearOutput() {
    document.getElementById('output').textContent = '';
    document.getElementById('output').className = '';
    document.getElementById('metadata').style.display = 'none';
    document.getElementById('prompt-input').value = '';
}

// Add some sample prompts for easy testing
function loadSamplePrompt(prompt) {
    document.getElementById('prompt-input').value = prompt;
}

// Sample prompts
const samplePrompts = [
    "Write a short poem about technology and nature.",
    "Explain quantum computing in simple terms.",
    "Create a character description for a mystery novel.",
    "Write a product description for an innovative app.",
    "Summarize the benefits of renewable energy."
];

// Add sample prompt buttons when page loads
document.addEventListener('DOMContentLoaded', function() {
    const samplesContainer = document.getElementById('sample-prompts');
    if (samplesContainer) {
        samplePrompts.forEach((prompt, index) => {
            const button = document.createElement('button');
            button.textContent = `Sample ${index + 1}`;
            button.className = 'sample-btn';
            button.onclick = () => loadSamplePrompt(prompt);
            samplesContainer.appendChild(button);
        });
    }
});