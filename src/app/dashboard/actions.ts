"use server";

import { analyzeEyeImage, AnalyzeEyeImageInput, AnalyzeEyeImageOutput } from "@/ai/flows/analyze-eye-image";
import { hasAiApiKey } from "@/ai/gemini";
import { checkRateLimit } from "@/lib/rate-limit";
import { headers } from "next/headers";

async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

export async function performEyeAnalysis(input: AnalyzeEyeImageInput): Promise<AnalyzeEyeImageOutput | { error: string }> {
  if (!hasAiApiKey()) {
    console.error("Neither GOOGLE_GENAI_API_KEY nor GROQ_API_KEY is set; AI triage is unavailable.");
    return { error: "AI triage is not configured on the server. Please contact the EyeTriage team." };
  }
  if (input.consent !== true) {
    return { error: "Confirm that the patient agreed to send the photo for AI review before running the triage." };
  }
  const waitSeconds = checkRateLimit(await clientIp());
  if (waitSeconds > 0) {
    const minutes = Math.ceil(waitSeconds / 60);
    return { error: `Too many triage requests from this connection. Try again in about ${minutes} minute${minutes === 1 ? "" : "s"}.` };
  }
  try {
    // Basic validation for data URI
    if (!input.photoDataUri || !input.photoDataUri.startsWith('data:image/') || !input.photoDataUri.includes(';base64,')) {
      return { error: "Invalid image data format. Ensure it's a valid data URI (e.g., 'data:image/jpeg;base64,...')." };
    }
    const result = await analyzeEyeImage(input);
    return result;
  } catch (error) {
    console.error("Error in performEyeAnalysis (server action):", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    let clientErrorMessage = `Failed to analyze eye image.`;
    
    if (errorMessage.includes('API key not valid') || errorMessage.includes('API_KEY_INVALID')) {
      clientErrorMessage = "Failed to analyze eye image: The API key may be invalid or not properly configured for the required services. Please verify your API key and its permissions.";
    } else if (errorMessage.toLowerCase().includes('model not found') || errorMessage.toLowerCase().includes('not found')) {
      clientErrorMessage = `Failed to analyze eye image: The configured AI model could not be accessed. This might be due to an incorrect model name in the AI flow, or the API key not having permissions for this model. Please check your Google Cloud project and API key settings. Details: ${errorMessage}`;
    } else if (errorMessage.toLowerCase().includes('quota') || errorMessage.toLowerCase().includes('limit exceeded')) {
      clientErrorMessage = `Failed to analyze eye image: AI service quota may have been exceeded. Details: ${errorMessage}`;
    } else if (errorMessage.includes('503') || errorMessage.toLowerCase().includes('high demand') || errorMessage.toLowerCase().includes('model is overloaded')) {
      clientErrorMessage = `Failed to analyze eye image: The AI service is temporarily busy or overloaded. Please try again in a few moments. Details: ${errorMessage}`;
    } else if (errorMessage) {
      clientErrorMessage += ` Details: ${errorMessage}`;
    }
    
    clientErrorMessage += " Please check server logs for the full error details if the problem persists."

    return { error: clientErrorMessage };
  }
}
