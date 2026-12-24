// Comando piso88: servidor de la plataforma.
package main

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"syscall"
	"time"

	"piso88/internal/plataforma/base"
	"piso88/internal/servidor"
)

const direccion = ":8080"

func main() {
	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stdout, nil)))
	accion := servir
	if len(os.Args) > 1 && os.Args[1] == "salud" {
		accion = salud
	}
	if err := accion(); err != nil {
		slog.Error("piso88 se detuvo", "error", err)
		os.Exit(1)
	}
}

func servir() error {
	ctx, parar := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer parar()

	url := os.Getenv("DATABASE_URL")
	if url == "" {
		return errors.New("falta DATABASE_URL")
	}
	db, err := base.Abrir(ctx, url)
	if err != nil {
		return err
	}
	defer db.Close()

	intentos := 10
	if v := os.Getenv("INTENTOS_POR_MINUTO"); v != "" {
		if intentos, err = strconv.Atoi(v); err != nil || intentos < 1 {
			return fmt.Errorf("INTENTOS_POR_MINUTO no es un número válido: %q", v)
		}
	}
	h, err := servidor.Nuevo(db, servidor.Opciones{
		Interfaz:          os.Getenv("INTERFAZ"),
		CookieSegura:      os.Getenv("COOKIE_SECURE") == "true",
		Proxy:             os.Getenv("TRUST_PROXY") == "true",
		IntentosPorMinuto: intentos,
	})
	if err != nil {
		return err
	}
	s := &http.Server{Addr: direccion, Handler: h, ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 30 * time.Second, IdleTimeout: 2 * time.Minute}
	fin := make(chan error, 1)
	go func() { fin <- s.ListenAndServe() }()
	slog.Info("piso88 escucha", "direccion", direccion)

	select {
	case err := <-fin:
		return err
	case <-ctx.Done():
		plazo, cancelar := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancelar()
		return s.Shutdown(plazo)
	}
}

// salud es la comprobación del contenedor, que no trae curl.
func salud() error {
	c := http.Client{Timeout: 2 * time.Second}
	r, err := c.Get("http://127.0.0.1" + direccion + "/api/salud")
	if err != nil {
		return err
	}
	defer r.Body.Close()
	if r.StatusCode != http.StatusOK {
		return fmt.Errorf("estado %d", r.StatusCode)
	}
	return nil
}
