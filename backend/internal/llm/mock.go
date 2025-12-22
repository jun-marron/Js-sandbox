package llm

import (
	"context"
	"math/rand"
	"strings"
	"time"
)

type MockProvider struct{}

func NewMockProvider() *MockProvider {
	return &MockProvider{}
}

func (p *MockProvider) GenerateResponse(ctx context.Context, messages []Message, pageContext Context) (*AgentResponse, error) {
	// Simulate network delay
	time.Sleep(time.Duration(500+rand.Intn(1000)) * time.Millisecond)

	lastMsg := ""
	if len(messages) > 0 {
		lastMsg = strings.ToLower(messages[len(messages)-1].Content)
	}

	resp := &AgentResponse{
		ProposedActions: []Action{},
	}

	if strings.Contains(lastMsg, "要約") || strings.Contains(lastMsg, "summary") {
		resp.AssistantMessage = "（Mock）現在のページは「" + pageContext.UITitle + "」です。文脈情報に基づき要約しました。"
	} else if strings.Contains(lastMsg, "作って") || strings.Contains(lastMsg, "作成") || strings.Contains(lastMsg, "create") {
		resp.AssistantMessage = "（Mock）新しいタスクの作成を提案します。"
		resp.ProposedActions = append(resp.ProposedActions, Action{
			Type:        "create_task",
			Description: "タスク「Mock提案タスク」を作成",
			Payload: map[string]interface{}{
				"title":       "Mock提案タスク",
				"status":      "未着手",
				"description": "# 自動生成\nこれはMockが提案したタスクです。",
			},
		})
	} else if strings.Contains(lastMsg, "進行中") {
		resp.AssistantMessage = "（Mock）ステータスを進行中に変更しますか？"
		resp.ProposedActions = append(resp.ProposedActions, Action{
			Type:        "update_task",
			Description: "ステータスを進行中に変更",
			Payload: map[string]interface{}{
				"status": "進行中",
			},
		})
	} else {
		resp.AssistantMessage = "（Mock）すみません、よくわかりませんでした。「要約」や「タスク作成」と話しかけてください。\n" +
			"(Current Context: " + pageContext.Route + ")"
	}

	return resp, nil
}
