// devdb запускает локальный PostgreSQL с данными в backend/tmp/devdb и печатает DATABASE_URL.
package main

import (
	"errors"
	"flag"
	"fmt"
	"log"
	"os"
	"os/signal"
	"path/filepath"
	"syscall"
	"time"

	embeddedpostgres "github.com/fergusstrange/embedded-postgres"
)

func main() {
	port := flag.Uint("port", 54329, "порт PostgreSQL")
	dir := flag.String("dir", "tmp/devdb", "каталог данных (относительно backend/)")
	flag.Parse()
	if err := run(uint32(*port), *dir); err != nil {
		log.Fatal(err)
	}
}

func run(port uint32, dir string) error {
	dir, err := filepath.Abs(dir)
	if err != nil {
		return err
	}
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return err
	}
	pg := embeddedpostgres.NewDatabase(embeddedpostgres.DefaultConfig().
		Port(port).Username("stackstep").Password("stackstep").Database("stackstep").
		DataPath(filepath.Join(dir, "data")).RuntimePath(filepath.Join(dir, "run")).
		Logger(os.Stderr).StartTimeout(2 * time.Minute))
	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt, syscall.SIGTERM)
	if err := pg.Start(); err != nil {
		return errors.Join(errors.New("PostgreSQL не запустился"), err)
	}
	fmt.Printf("DATABASE_URL=postgres://stackstep:stackstep@127.0.0.1:%d/stackstep?sslmode=disable\n", port)
	<-stop
	return pg.Stop()
}
