/**
 * Google Gemini SDK client for embeddings (RAG indexing and query embedding)
 * and AI SDK provider for chat, artifact, and summary generation.
 *
 * Requires `GEMINI_API_KEY` in the environment.
 */

import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { GoogleGenAI } from "@google/genai";
import type { LanguageModel } from "ai";
import {
    CHAT_MODEL,
    EMBEDDING_DIMENSIONS,
    EMBEDDING_MODEL,
} from "./ai-config.js";

export { CHAT_MODEL, EMBEDDING_DIMENSIONS, EMBEDDING_MODEL };

let genAIClient: GoogleGenAI | null = null;
let googleProvider: ReturnType<typeof createGoogleGenerativeAI> | null = null;

function getGeminiApiKey(): string {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not configured");
    }
    return apiKey;
}

function getGenAIClient(): GoogleGenAI {
    const apiKey = getGeminiApiKey();
    if (!genAIClient) {
        genAIClient = new GoogleGenAI({ apiKey });
    }
    return genAIClient;
}

/**
 * Returns an AI SDK Google Generative AI language model configured with `GEMINI_API_KEY`.
 */
export function geminiModel(modelId: string = CHAT_MODEL): LanguageModel {
    const apiKey = getGeminiApiKey();
    if (!googleProvider) {
        googleProvider = createGoogleGenerativeAI({ apiKey });
    }
    return googleProvider(modelId) as unknown as LanguageModel;
}

/**
 * Creates embedding vectors for one or more text strings using `gemini-embedding-001`.
 *
 * Used during source indexing (`embedAndIndexSource`) and RAG query embedding
 * (`retrieveWorkspaceContext`).
 *
 * @param texts - Strings to embed (empty array returns immediately)
 * @returns Embedding vectors in the same order as input texts (1536 dimensions each)
 * @throws When `GEMINI_API_KEY` is not configured
 */
export async function embedTexts(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) {
        return [];
    }

    const client = getGenAIClient();
    const response = await client.models.embedContent({
        model: EMBEDDING_MODEL,
        contents: texts,
        config: {
            outputDimensionality: EMBEDDING_DIMENSIONS,
        },
    });

    const embeddings = response.embeddings ?? [];
    if (embeddings.length !== texts.length) {
        throw new Error(
            `Expected ${texts.length} embeddings from Gemini, received ${embeddings.length}`,
        );
    }

    return embeddings.map((item) => {
        if (!item.values) {
            throw new Error("Gemini returned an empty embedding vector");
        }
        return item.values;
    });
}
