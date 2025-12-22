package handler

import (
	"context"
	"encoding/json"
	"net/http"
	"os"

	"todo-backend/internal/llm"
)

type AgentRequest struct {
	Messages    []llm.Message `json:"messages"`
	PageContext llm.Context   `json:"page_context"`
}

func AgentChatHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req AgentRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request", http.StatusBadRequest)
		return
	}

	// Determine Provider
	// In a real app, this might be initialized once at startup and injected.
	// For simplicity here, we select it per request or rely on lightweight initialization.
	var provider llm.Provider

	llmProvider := os.Getenv("LLM_PROVIDER")
	geminiKey := os.Getenv("GEMINI_API_KEY")

	// Logic: If provider is 'gemini' AND key is present, use Gemini. Otherwise Mock.
	if llmProvider == "gemini" && geminiKey != "" {
		model := os.Getenv("GEMINI_MODEL")
		provider = llm.NewGeminiProvider(geminiKey, model)
	} else {
		provider = llm.NewMockProvider()
	}

	// Generate Response
	ctx := context.Background()
	resp, err := provider.GenerateResponse(ctx, req.Messages, req.PageContext)
	if err != nil {
		// Log error internally in a real app
		http.Error(w, "Agent generation failed: "+err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(resp)
}
