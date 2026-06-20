# AI Usage & Prompt Engineering Policy

This policy governs the use of Artificial Intelligence (Gemini, OpenAI, Anthropic) within the News Dashboard ecosystem to ensure consistency, quality, and cost-efficiency.

## 1. Prompt Engineering Standards

### 1.1 Structure
All AI prompts must follow a consistent structure:
1.  **Role**: Define the AI's role (e.g., "You are a professional Arabic news editor").
2.  **Context**: Provide specific data (e.g., article content, current trends).
3.  **Task**: Clearly state the objective (e.g., "Generate 3 SEO keywords").
4.  **Constraints**: Define limits (e.g., "Max 5 words per keyword", "Use English numerals").
5.  **Output Format**: Specify the desired format (e.g., JSON, pure text).

### 1.2 Arabic Language Specifics
- **Modern Standard Arabic (MSA)**: All outputs must be in MSA unless specified otherwise.
- **RTL Awareness**: Ensure that prompts account for RTL directionality to avoid character corruption.
- **English Numerals**: Explicitly instruct the AI to use English numerals (1, 2, 3) in all Arabic responses.

## 2. Integration & Error Handling

### 2.1 Fallback Mechanisms
- If an AI service fails, the system must fallback gracefully:
    - **SEO**: Use a simple keyword extractor or leave empty for manual entry.
    - **Sentiment**: Default to "Neutral" or "Unknown".
    - **Trends**: Log the error but do not crash the dashboard.

### 2.2 Validation
- **JSON Parsing**: Always use `try-catch` when parsing AI responses.
- **Human-in-the-loop**: AI outputs (especially article hooks) should be editable by human editors before publication.

## 3. Resource Management

### 3.1 Token Optimization
- **Conciseness**: Keep system prompts concise to reduce input tokens.
- **Batching**: Where possible, batch multiple small tasks into a single AI call.
- **Model Selection**: Use smaller/faster models (e.g., Gemini Flash) for simple tasks like tagging and larger models (e.g., Gemini Pro) for content generation.

### 3.2 Key Management
- Never hardcode API keys. Use the `Global System Settings` dashboard to manage keys dynamically.
