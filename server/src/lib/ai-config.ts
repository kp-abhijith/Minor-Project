
/** Default chat model when the client or workspace does not specify one. */
export const CHAT_MODEL = "gemini-3.5-flash-lite";

/** Allowed chat models exposed to the client and workspace settings. */
export const CHAT_MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash"] as const;

export type ChatModelId = (typeof CHAT_MODELS)[number];

/** Maps legacy/deprecated model IDs (e.g. from older clients or DB rows) to Gemini models. */
const LEGACY_MODEL_MAP: Record<string, ChatModelId> = {
    "gpt-4o-mini": "gemini-3.5-flash-lite",
    "gpt-4o": "gemini-3.5-flash",
    "gemini-2.5-flash": "gemini-3.5-flash-lite",
    "gemini-2.5-pro": "gemini-3.5-flash",
};

/**
 * Resolves a requested or persisted model ID to a supported Gemini chat model.
 * Legacy model names (e.g. `gpt-4o`, `gpt-4o-mini`) and unknown values fall back safely.
 */
export function resolveChatModel(model?: string | null): ChatModelId {
    if (model && CHAT_MODELS.includes(model as ChatModelId)) {
        return model as ChatModelId;
    }

    if (model && model in LEGACY_MODEL_MAP) {
        return LEGACY_MODEL_MAP[model]!;
    }

    return CHAT_MODEL;
}

/** Gemini embedding model used for RAG vector indexing and query embedding. */
export const EMBEDDING_MODEL = "gemini-embedding-001";

/** Vector dimension count — must match Pinecone index configuration. */
export const EMBEDDING_DIMENSIONS = 1536;

/** Target max characters per text chunk during source processing. */
export const CHUNK_SIZE = 1000;

/** Character overlap between consecutive chunks at split boundaries. */
export const CHUNK_OVERLAP = 100;

/** Number of Pinecone chunks to retrieve per chat query. */
export const RAG_TOP_K = 6;

/** Minimum cosine similarity score for a retrieved chunk to be included in context. */
export const RAG_MIN_SCORE = 0.35;

/** Enqueue a conversation summary job every N persisted messages. */
export const CONVERSATION_SUMMARY_INTERVAL = 8;

/** Max recent UI messages sent to the model when a rolling summary exists. */
export const RECENT_MESSAGE_WINDOW = 12;
