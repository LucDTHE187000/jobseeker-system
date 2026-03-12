import Groq from 'groq-sdk';

/**
 * Author: Dương Trọng Lực - mssv: HE187000
 * Param: None
 * Description: Groq API configuration - Initialize Groq client for AI-powered interview features
 * Using Groq for faster and cheaper AI generation compared to OpenAI
 */

let _groqClient = null;

/**
 * Lazily create Groq client so missing key only errors on first actual AI call,
 * not at server startup — allows the server to boot without a key set.
 */
function getGroqClient() {
    if (!_groqClient) {
        const apiKey = process.env.GROQ_API_KEY;
        if (!apiKey) {
            throw new Error('GROQ_API_KEY is not set. Please add it to your .env file.');
        }
        _groqClient = new Groq({ apiKey });
    }
    return _groqClient;
}

class GroqService {
    /**
     * Generate interview question using Groq
     * @param {String} prompt - The prompt to send to Groq
     * @returns {Promise<Object>} - Parsed question object
     */
    async generateQuestion(prompt) {
        try {
            const completion = await getGroqClient().chat.completions.create({
                messages: [
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                model: 'llama-3.3-70b-versatile', // Groq's fast model
                temperature: 0.7,
                max_tokens: 500,
            });

            const responseText = completion.choices[0]?.message?.content;
            const parsed = this.parseJsonResponse(responseText);

            return parsed || { question: responseText, type: 'Technical', topic: 'General' };
        } catch (error) {
            console.error('Groq generateQuestion error:', error);
            throw new Error(`Failed to generate question: ${error.message}`);
        }
    }

    /**
     * Evaluate user answer and provide feedback
     * @param {String} prompt - The evaluation prompt
     * @returns {Promise<Object>} - Score, feedback, suggestions
     */
    async evaluateAnswer(prompt) {
        try {
            const completion = await getGroqClient().chat.completions.create({
                messages: [
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                model: 'llama-3.3-70b-versatile',
                temperature: 0.5, // Lower temp for more consistent scoring
                max_tokens: 800,
            });

            const responseText = completion.choices[0]?.message?.content;
            const parsed = this.parseJsonResponse(responseText);

            // Ensure score is between 0-100
            if (parsed && parsed.score) {
                parsed.score = Math.min(100, Math.max(0, parseInt(parsed.score)));
            }

            return (
                parsed || {
                    score: 70,
                    feedback: responseText,
                    keyPoints: [],
                    missedPoints: [],
                    suggestions: [],
                    sentiment: 'good',
                }
            );
        } catch (error) {
            console.error('Groq evaluateAnswer error:', error);
            throw new Error(`Failed to evaluate answer: ${error.message}`);
        }
    }

    /**
     * Generate follow-up question based on user's answer
     * @param {String} prompt - Follow-up prompt
     * @returns {Promise<Object>} - Follow-up question
     */
    async generateFollowUp(prompt) {
        try {
            const completion = await getGroqClient().chat.completions.create({
                messages: [
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                model: 'llama-3.3-70b-versatile',
                temperature: 0.6,
                max_tokens: 300,
            });

            const responseText = completion.choices[0]?.message?.content;
            const parsed = this.parseJsonResponse(responseText);

            return parsed || { question: responseText };
        } catch (error) {
            console.error('Groq generateFollowUp error:', error);
            throw new Error(`Failed to generate follow-up: ${error.message}`);
        }
    }

    /**
     * Generate overall feedback for completed interview
     * @param {String} prompt - Overall feedback prompt
     * @returns {Promise<Object>} - Feedback, strengths, improvements
     */
    async generateOverallFeedback(prompt) {
        try {
            const completion = await getGroqClient().chat.completions.create({
                messages: [
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                model: 'llama-3.3-70b-versatile',
                temperature: 0.5,
                max_tokens: 1000,
            });

            const responseText = completion.choices[0]?.message?.content;
            const parsed = this.parseJsonResponse(responseText);

            return (
                parsed || {
                    feedback: responseText,
                    strengths: [],
                    improvements: [],
                    nextSteps: [],
                }
            );
        } catch (error) {
            console.error('Groq generateOverallFeedback error:', error);
            throw new Error(`Failed to generate overall feedback: ${error.message}`);
        }
    }

    /**
     * Generic method for custom prompts
     * @param {String} prompt - Custom prompt
     * @returns {Promise<String>} - Raw response
     */
    async generateWithPrompt(prompt) {
        try {
            const completion = await getGroqClient().chat.completions.create({
                messages: [
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                model: 'llama-3.3-70b-versatile',
                temperature: 0.7,
                max_tokens: 1000,
            });

            return completion.choices[0]?.message?.content;
        } catch (error) {
            console.error('Groq generateWithPrompt error:', error);
            throw new Error(`Failed to generate response: ${error.message}`);
        }
    }

    /**
     * Helper: Parse JSON from response text
     * @param {String} text - Response text
     * @returns {Object|null} - Parsed JSON or null
     */
    parseJsonResponse(text) {
        try {
            // Try to extract JSON from markdown code blocks
            const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[1]);
            }

            // Try direct JSON parse
            return JSON.parse(text);
        } catch {
            return null;
        }
    }
}

export default new GroqService();
