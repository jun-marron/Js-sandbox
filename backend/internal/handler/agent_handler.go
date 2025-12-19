package handler

import (
	"encoding/json"
	"math/rand"
	"net/http"
	"os"
	"strings"
	"time"
)

type AgentRequest struct {
	Messages    []Message `json:"messages"`
	PageContext Context   `json:"page_context"`
}

type Message struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

type Context struct {
	Route            string      `json:"route"`
	UITitle          string      `json:"ui_title"`
	Entity           interface{} `json:"entity"`
	AvailableActions []string    `json:"available_actions"`
}

type AgentResponse struct {
	AssistantMessage string   `json:"assistant_message"`
	ProposedActions  []Action `json:"proposed_actions"`
}

type Action struct {
	Type        string      `json:"type"`
	Description string      `json:"description"`
	Payload     interface{} `json:"payload"`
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

	apiKey := os.Getenv("LLM_API_KEY")

	if apiKey == "" {
		// MOCK RESPONSE
		handleMockResponse(w, req)
		return
	}

	// TODO: Real LLM Call
	http.Error(w, "Real LLM not implemented yet", http.StatusNotImplemented)
}

func handleMockResponse(w http.ResponseWriter, req AgentRequest) {
	// Simple keyword matching for mock
	lastMsg := ""
	if len(req.Messages) > 0 {
		lastMsg = strings.ToLower(req.Messages[len(req.Messages)-1].Content)
	}

	resp := AgentResponse{
		ProposedActions: []Action{},
	}

	if strings.Contains(lastMsg, "要約") || strings.Contains(lastMsg, "summary") {
		resp.AssistantMessage = "現在のページは「" + req.PageContext.UITitle + "」です。文脈情報に基づき要約しました。"
	} else if strings.Contains(lastMsg, "作って") || strings.Contains(lastMsg, "作成") || strings.Contains(lastMsg, "create") {
		resp.AssistantMessage = "新しいタスクの作成を提案します。"
		resp.ProposedActions = append(resp.ProposedActions, Action{
			Type:        "create_task",
			Description: "タスク「AIからの提案」を作成",
			Payload: map[string]interface{}{
				"title":       "AIからの提案タスク",
				"status":      "未着手",
				"description": "# 自動生成\nこれはAIが提案したタスクです。",
			},
		})
	} else if strings.Contains(lastMsg, "進行中") {
		resp.AssistantMessage = "ステータスを進行中に変更しますか？"
		// Assuming we are in edit mode or have an ID in context
		resp.ProposedActions = append(resp.ProposedActions, Action{
			Type:        "update_task",
			Description: "ステータスを進行中に変更",
			Payload: map[string]interface{}{
				"status": "進行中",
			},
		})
	} else {
		resp.AssistantMessage = "すみません、よくわかりませんでした。「要約」や「タスク作成」と話しかけてください。" +
			"\n(Current Context: " + req.PageContext.Route + ")"
	}

	// Simulate network delay
	time.Sleep(time.Duration(500+rand.Intn(1000)) * time.Millisecond)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(resp)
}
