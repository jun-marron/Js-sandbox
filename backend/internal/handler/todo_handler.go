package handler

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
	"todo-backend/internal/model"
	"todo-backend/internal/repository"
)

type TodoHandler struct {
	Repo *repository.TodoRepository
}

func NewTodoHandler(repo *repository.TodoRepository) *TodoHandler {
	return &TodoHandler{Repo: repo}
}

func (h *TodoHandler) CreateTodo(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var todo model.Todo
	if err := json.NewDecoder(r.Body).Decode(&todo); err != nil {
		http.Error(w, "無効なリクエスト形式です", http.StatusBadRequest)
		return
	}

	if strings.TrimSpace(todo.Title) == "" {
		http.Error(w, "タイトルは必須です", http.StatusBadRequest)
		return
	}
	if todo.Status == "" {
		todo.Status = "未着手"
	}

	if err := h.Repo.Create(&todo); err != nil {
		http.Error(w, "作成に失敗しました: "+err.Error(), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(todo)
}

func (h *TodoHandler) GetTodos(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	todos, err := h.Repo.GetAll()
	if err != nil {
		http.Error(w, "取得に失敗しました", http.StatusInternalServerError)
		return
	}
	if todos == nil {
		todos = []model.Todo{}
	}

	json.NewEncoder(w).Encode(todos)
}

func (h *TodoHandler) GetTodo(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	idStr := strings.TrimPrefix(r.URL.Path, "/todos/")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, "無効なIDです", http.StatusBadRequest)
		return
	}

	todo, err := h.Repo.GetByID(id)
	if err != nil {
		if err == sql.ErrNoRows {
			http.Error(w, "タスクが見つかりません", http.StatusNotFound)
			return
		}
		http.Error(w, "取得に失敗しました", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(todo)
}

func (h *TodoHandler) UpdateTodo(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPatch && r.Method != http.MethodPut {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	idStr := strings.TrimPrefix(r.URL.Path, "/todos/")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, "無効なIDです", http.StatusBadRequest)
		return
	}

	var todo model.Todo
	if err := json.NewDecoder(r.Body).Decode(&todo); err != nil {
		http.Error(w, "無効なリクエスト形式です", http.StatusBadRequest)
		return
	}
	todo.ID = id

	if strings.TrimSpace(todo.Title) == "" {
		http.Error(w, "タイトルは必須です", http.StatusBadRequest)
		return
	}
	if todo.Status == "" {
		http.Error(w, "ステータスは必須です", http.StatusBadRequest)
		return
	}

	if err := h.Repo.Update(&todo); err != nil {
		if err == sql.ErrNoRows {
			http.Error(w, "タスクが見つかりません", http.StatusNotFound)
			return
		}
		http.Error(w, "更新に失敗しました: "+err.Error(), http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(todo)
}

func (h *TodoHandler) DeleteTodo(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodDelete {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	idStr := strings.TrimPrefix(r.URL.Path, "/todos/")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, "無効なIDです", http.StatusBadRequest)
		return
	}

	if err := h.Repo.Delete(id); err != nil {
		if err == sql.ErrNoRows {
			http.Error(w, "タスクが見つかりません", http.StatusNotFound)
			return
		}
		http.Error(w, "削除に失敗しました", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{"message": "削除しました"})
}
