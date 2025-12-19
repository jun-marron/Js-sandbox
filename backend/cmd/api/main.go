package main

import (
	"log"
	"net/http"
	"os"
	"todo-backend/internal/db"
	"todo-backend/internal/handler"
	"todo-backend/internal/repository"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "18080"
	}

	// Initialize DB
	dbConn, err := db.Connect()
	if err != nil {
		log.Fatalf("Could not connect to DB: %v", err)
	}
	defer dbConn.Close()

	if err := db.AutoMigrate(dbConn); err != nil {
		log.Fatalf("Could not migrate DB: %v", err)
	}

	repo := repository.NewTodoRepository(dbConn)
	todoHandler := handler.NewTodoHandler(repo)

	// Middleware for CORS
	corsMiddleware := func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("Access-Control-Allow-Origin", "*") // Or specific origin from env
			w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PATCH, PUT, DELETE, OPTIONS")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

			if r.Method == "OPTIONS" {
				w.WriteHeader(http.StatusOK)
				return
			}

			next.ServeHTTP(w, r)
		})
	}

	mux := http.NewServeMux()
	mux.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("OK"))
	})

	mux.HandleFunc("/agent/chat", handler.AgentChatHandler)

	mux.HandleFunc("/todos", func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodGet {
			todoHandler.GetTodos(w, r)
		} else if r.Method == http.MethodPost {
			todoHandler.CreateTodo(w, r)
		} else {
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		}
	})

	mux.HandleFunc("/todos/", func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodGet {
			todoHandler.GetTodo(w, r)
		} else if r.Method == http.MethodPatch || r.Method == http.MethodPut {
			todoHandler.UpdateTodo(w, r)
		} else if r.Method == http.MethodDelete {
			todoHandler.DeleteTodo(w, r)
		} else {
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		}
	})

	log.Printf("Server starting on port %s", port)
	if err := http.ListenAndServe(":"+port, corsMiddleware(mux)); err != nil {
		log.Fatalf("Server failed to start: %v", err)
	}
}
