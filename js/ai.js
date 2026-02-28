/**
 * AI Diagnosis Module (Google Gemini)
 */
import { showToast } from './utils.js';

const GEMINI_API_KEY = 'YOUR_API_KEY_HERE'; // TODO: Secure this or move to server
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

/**
 * Fetch AI analysis for symptoms
 */
export async function getAISymptomCheck(symptoms, age, gender) {
    const prompt = `
        You are a medical AI assistant supporting a licensed doctor's decision-making. 
        Analyze the following symptoms for a ${age}-year-old ${gender} patient:
        
        Symptoms: ${symptoms}
        
        Provide your analysis in the following strict JSON format only:
        {
          "possibleConditions": [
            { "name": "Condition Name", "probability": "High/Medium/Low", "description": "Brief explanation" }
          ],
          "riskLevel": "Low/Medium/High",
          "riskJustification": "Why this risk level was assigned",
          "recommendedTests": ["Test 1", "Test 2"],
          "redFlags": ["Symptom to watch for"],
          "disclaimer": "This is AI-assisted analysis only. Final diagnosis must be made by a licensed physician."
        }
    `;

    try {
        const response = await fetch(ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        const data = await response.json();
        
        // Gemini returns Markdown-wrapped JSON usually, need to clean it
        let textResponse = data.candidates[0].content.parts[0].text;
        const jsonMatch = textResponse.match(/\{[\s\S]*\}/);
        
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        } else {
            throw new Error("Invalid AI response format");
        }
    } catch (error) {
        console.error("AI Error:", error);
        showToast("AI Service currently unavailable", "error");
        return {
            error: true,
            message: "AI check unavailable. Please consult clinical references.",
            possibleConditions: [],
            riskLevel: "Unknown"
        };
    }
}