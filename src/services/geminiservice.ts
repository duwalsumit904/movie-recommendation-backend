import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

interface MovieAnalysis {
  synopsis: string;
  themes: string[];
  mood: string;
  targetAudience: string;
  recommendations: string;
}

export async function analyzeMovie(movieData: {
  title: string;
  overview: string;
  genres: string[];
  releaseDate: string;
  rating: number;
}): Promise<MovieAnalysis> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `Analyze this movie in JSON format:
Title: ${movieData.title}
Overview: ${movieData.overview}
Genres: ${movieData.genres.join(", ")}
Release Date: ${movieData.releaseDate}
Rating: ${movieData.rating}/10

Provide: synopsis, themes (array), mood, targetAudience, recommendations
Respond ONLY with JSON, no markdown, no code blocks.`;

    const result = await model.generateContent(prompt);
    let responseText = result.response.text();
    
    // Remove markdown code blocks if present
    responseText = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    
    const analysis = JSON.parse(responseText) as MovieAnalysis;
    return analysis;
  } catch (error) {
    console.error("Gemini error:", error);
    throw error;
  }
}

export async function getRecommendations(favoriteMovies: any[]): Promise<any> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const moviesJson = favoriteMovies
      .map((m) => `- ${m.title}`)
      .join("\n");

    const prompt = `Based on these movies:\n${moviesJson}\n\nProvide JSON with "recommendations of similiar movies ,movies of same director or actors" string and "reasons" array. Respond ONLY with JSON, no markdown.`;

    const result = await model.generateContent(prompt);
    let responseText = result.response.text();
    
    // Remove markdown code blocks if present
    responseText = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    
    const analysis = JSON.parse(responseText);
    return analysis;
  } catch (error) {
    console.error("Gemini error:", error);
    throw error;
  }
}