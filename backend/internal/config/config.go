// Package config читает настройки сервера из окружения.
package config

import (
	"errors"
	"fmt"
	"os"
	"strconv"
	"strings"
)

type Config struct {
	Port          int
	DatabaseURL   string
	Production    bool
	Serverless    bool // Vercel: БД готовит сборка, а не запуск сервера
	StaticDir     string
	ContentDir    string
	AdminEmail    string
	AdminPassword string
	GeminiKey     string // оба ключа необязательны; без них помощник выключен
	GroqKey       string
}

func Load() (Config, error) {
	c := Config{
		Serverless:    os.Getenv("VERCEL") == "1",
		DatabaseURL:   os.Getenv("DATABASE_URL"),
		StaticDir:     env("STATIC_DIR", "../frontend/dist"),
		ContentDir:    env("CONTENT_DIR", "../content"),
		AdminEmail:    os.Getenv("ADMIN_EMAIL"),
		AdminPassword: os.Getenv("ADMIN_PASSWORD"),
		GeminiKey:     strings.TrimSpace(os.Getenv("GEMINI_API_KEY")),
		GroqKey:       strings.TrimSpace(os.Getenv("GROQ_API_KEY")),
	}
	port, err := strconv.Atoi(env("PORT", "8080"))
	if err != nil || port < 1 || port > 65535 {
		return c, errors.New("PORT должен быть числом от 1 до 65535")
	}
	c.Port = port
	mode := "development"
	if c.Serverless {
		mode = "production"
	}
	switch e := env("APP_ENV", mode); e {
	case "development":
	case "production":
		c.Production = true
	default:
		return c, fmt.Errorf("неизвестный APP_ENV %q", e)
	}
	if c.DatabaseURL == "" {
		return c, errors.New("не задан DATABASE_URL")
	}
	if (c.AdminEmail == "") != (c.AdminPassword == "") {
		return c, errors.New("ADMIN_EMAIL и ADMIN_PASSWORD задаются вместе")
	}
	return c, nil
}

func env(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}
