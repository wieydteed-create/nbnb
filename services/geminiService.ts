import { GoogleGenAI } from "@google/genai";

export const getFormulaExplanation = async (grade: string, formula: string): Promise<string> => {
  // Per documentation, create a new instance for each call to use the latest API key.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const prompt = `
      You are a friendly and expert math tutor AI specializing in Korean curriculum.
      A student in grade '${grade}' has asked about the following formula or concept: "${formula}".

      Your tasks are:
      1.  **Identify the Formula/Concept:** Start by clearly stating the name of the formula or concept in Korean.
      2.  **Provide a Clear Explanation:** Explain what it is and what it's used for, using language and examples appropriate for a '${grade}' student in Korea. Be encouraging and easy to understand.
      3.  **Give a Simple Example:** Provide a concrete, step-by-step example problem and its solution.
      4.  **Mention Related Concepts (Optional):** If relevant, briefly mention related concepts they might have learned or will learn soon.

      Format your entire response in well-structured Markdown in Korean. Use headings (#, ##), bold text (**), and lists (*) for maximum readability.
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error("Error fetching from Gemini API:", error);
    // Re-throw the error to be handled by the component.
    throw error;
  }
};
