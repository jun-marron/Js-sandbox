package db

import (
	"database/sql"
	"fmt"
	"log"
	"os"
	"time"

	_ "github.com/lib/pq"
)

func Connect() (*sql.DB, error) {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		return nil, fmt.Errorf("DATABASE_URL is not set")
	}

	var db *sql.DB
	var err error

	// Retry loop for DB connection (waiting for container)
	for i := 0; i < 10; i++ {
		db, err = sql.Open("postgres", dsn)
		if err == nil {
			err = db.Ping()
			if err == nil {
				log.Println("Successfully connected to database")
				return db, nil
			}
		}
		log.Printf("Failed to connect to DB, retrying... (%v)", err)
		time.Sleep(2 * time.Second)
	}

	return nil, fmt.Errorf("could not connect to database after retries: %v", err)
}

func AutoMigrate(db *sql.DB) error {
	// For dev sandbox, we drop table to ensure schema match
	// In production, we would use proper migrations (ALTER TABLE, etc.)
	_, err := db.Exec("DROP TABLE IF EXISTS todos")
	if err != nil {
		return fmt.Errorf("failed to drop table: %v", err)
	}

	query := `
	CREATE TABLE todos (
		id SERIAL PRIMARY KEY,
		title TEXT NOT NULL,
		description TEXT NOT NULL DEFAULT '',
		status VARCHAR(50) NOT NULL DEFAULT '未着手',
		created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
		updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
	);`

	_, err = db.Exec(query)
	if err != nil {
		return fmt.Errorf("failed to migrate: %v", err)
	}
	log.Println("Database migration completed (Schema v2)")
	return nil
}
