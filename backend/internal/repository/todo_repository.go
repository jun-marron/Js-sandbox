package repository

import (
	"database/sql"
	"todo-backend/internal/model"
)

type TodoRepository struct {
	DB *sql.DB
}

func NewTodoRepository(db *sql.DB) *TodoRepository {
	return &TodoRepository{DB: db}
}

func (r *TodoRepository) Create(todo *model.Todo) error {
	query := `INSERT INTO todos (title, description, status, created_at, updated_at) VALUES ($1, $2, $3, NOW(), NOW()) RETURNING id, created_at, updated_at`
	return r.DB.QueryRow(query, todo.Title, todo.Description, todo.Status).Scan(&todo.ID, &todo.CreatedAt, &todo.UpdatedAt)
}

func (r *TodoRepository) GetAll() ([]model.Todo, error) {
	rows, err := r.DB.Query("SELECT id, title, description, status, created_at, updated_at FROM todos ORDER BY id ASC")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var todos []model.Todo
	for rows.Next() {
		var t model.Todo
		if err := rows.Scan(&t.ID, &t.Title, &t.Description, &t.Status, &t.CreatedAt, &t.UpdatedAt); err != nil {
			return nil, err
		}
		todos = append(todos, t)
	}
	return todos, nil
}

func (r *TodoRepository) GetByID(id int) (*model.Todo, error) {
	var t model.Todo
	query := "SELECT id, title, description, status, created_at, updated_at FROM todos WHERE id = $1"
	err := r.DB.QueryRow(query, id).Scan(&t.ID, &t.Title, &t.Description, &t.Status, &t.CreatedAt, &t.UpdatedAt)
	if err != nil {
		return nil, err
	}
	return &t, nil
}

func (r *TodoRepository) Update(todo *model.Todo) error {
	query := `UPDATE todos SET title = $1, description = $2, status = $3, updated_at = NOW() WHERE id = $4 RETURNING updated_at`
	return r.DB.QueryRow(query, todo.Title, todo.Description, todo.Status, todo.ID).Scan(&todo.UpdatedAt)
}

func (r *TodoRepository) Delete(id int) error {
	result, err := r.DB.Exec("DELETE FROM todos WHERE id = $1", id)
	if err != nil {
		return err
	}
	rows, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		return sql.ErrNoRows
	}
	return nil
}
