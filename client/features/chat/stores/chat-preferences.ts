"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export const CHAT_MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash"] as const;
export type ChatModelId = (typeof CHAT_MODELS)[number];

export const CHAT_MODEL_LABELS: Record<ChatModelId, string> = {
    "gemini-3.5-flash-lite": "Gemini 3.5 Flash Lite",
    "gemini-3.5-flash": "Gemini 3.5 Flash",
};

const LEGACY_MODEL_MAP: Record<string, ChatModelId> = {
    "gpt-4o-mini": "gemini-3.5-flash-lite",
    "gpt-4o": "gemini-3.5-flash",
    "gemini-2.5-flash": "gemini-3.5-flash-lite",
    "gemini-2.5-pro": "gemini-3.5-flash",
};

type WorkspaceChatPrefs = {
    model: ChatModelId;
    webSearch: boolean;
};

type ChatPreferencesState = {
    byWorkspace: Record<string, WorkspaceChatPrefs>;
    getPrefs: (
        workspaceId: string,
        defaultModel?: string,
    ) => WorkspaceChatPrefs;
    setModel: (workspaceId: string, model: ChatModelId) => void;
    setWebSearch: (workspaceId: string, enabled: boolean) => void;
};

export function resolveModel(model?: string): ChatModelId {
    if (model && CHAT_MODELS.includes(model as ChatModelId)) {
        return model as ChatModelId;
    }

    if (model && model in LEGACY_MODEL_MAP) {
        return LEGACY_MODEL_MAP[model];
    }

    return "gemini-3.5-flash-lite";
}

export const useChatPreferences = create<ChatPreferencesState>()(
    persist(
        (set, get) => ({
            byWorkspace: {},
            getPrefs: (workspaceId, defaultModel) => {
                const existing = get().byWorkspace[workspaceId];
                if (existing) {
                    return {
                        ...existing,
                        model: resolveModel(existing.model),
                    };
                }

                return {
                    model: resolveModel(defaultModel),
                    webSearch: false,
                };
            },
            setModel: (workspaceId, model) =>
                set((state) => ({
                    byWorkspace: {
                        ...state.byWorkspace,
                        [workspaceId]: {
                            ...state.getPrefs(workspaceId),
                            model,
                        },
                    },
                })),
            setWebSearch: (workspaceId, webSearch) =>
                set((state) => ({
                    byWorkspace: {
                        ...state.byWorkspace,
                        [workspaceId]: {
                            ...state.getPrefs(workspaceId),
                            webSearch,
                        },
                    },
                })),
        }),
        { name: "chaibook-chat-preferences" },
    ),
);
