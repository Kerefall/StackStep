// Склеивает архивы пакетов в один файл, сжимает ассеты и пишет manifest.json.
package main

import (
	"bytes"
	"compress/gzip"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"flag"
	"fmt"
	"log"
	"os"
	"path/filepath"
	"sort"
	"strings"
)

type asset struct {
	File   string `json:"file"`
	Size   int    `json:"size"`
	GzSize int    `json:"gzSize"`
}

type manifest struct {
	Hash      string            `json:"hash"`
	GoVersion string            `json:"goVersion"`
	WasmExec  string            `json:"wasmExec"`
	Compile   asset             `json:"compile"`
	Link      asset             `json:"link"`
	Packages  asset             `json:"packages"`
	Index     map[string][2]int `json:"index"`  // путь пакета: смещение и длина в packages
	Public    []string          `json:"public"` // пакеты, которые можно импортировать
}

func main() {
	log.SetFlags(0)
	in := flag.String("in", "", "")
	out := flag.String("out", "", "")
	version := flag.String("version", "", "")
	flag.Parse()

	m := manifest{GoVersion: *version, WasmExec: "wasm_exec.js", Index: map[string][2]int{}, Public: flag.Args()}

	lines := strings.Split(strings.TrimSpace(string(read(filepath.Join(*in, "exports.txt")))), "\n")
	sort.Strings(lines)
	var pkgs bytes.Buffer
	for _, line := range lines {
		path, file, ok := strings.Cut(line, " ")
		if !ok {
			log.Fatalf("непонятная строка: %q", line)
		}
		data := read(file)
		m.Index[path] = [2]int{pkgs.Len(), len(data)}
		pkgs.Write(data)
	}
	for _, p := range m.Public {
		if _, ok := m.Index[p]; !ok {
			log.Fatalf("нет архива пакета %s", p)
		}
	}

	files := map[string][]byte{
		"compile.wasm": read(filepath.Join(*in, "compile.wasm")),
		"link.wasm":    read(filepath.Join(*in, "link.wasm")),
		"packages.bin": pkgs.Bytes(),
		"wasm_exec.js": read(filepath.Join(*in, "wasm_exec.js")),
	}
	index, err := json.Marshal(m)
	check(err)
	h := sha256.New()
	h.Write(index)
	for _, name := range []string{"compile.wasm", "link.wasm", "packages.bin", "wasm_exec.js"} {
		h.Write(files[name])
	}
	m.Hash = hex.EncodeToString(h.Sum(nil))[:16]

	old, err := filepath.Glob(filepath.Join(*out, strings.Repeat("[0-9a-f]", 16)))
	check(err)
	for _, p := range old {
		check(os.RemoveAll(p))
	}
	dir := filepath.Join(*out, m.Hash)
	check(os.MkdirAll(dir, 0o755))
	total := 0
	for name, data := range files {
		var gz bytes.Buffer
		w, err := gzip.NewWriterLevel(&gz, gzip.BestCompression)
		check(err)
		_, err = w.Write(data)
		check(err)
		check(w.Close())
		check(os.WriteFile(filepath.Join(dir, name), data, 0o644))
		check(os.WriteFile(filepath.Join(dir, name+".gz"), gz.Bytes(), 0o644))
		total += gz.Len()
		a := asset{File: name, Size: len(data), GzSize: gz.Len()}
		switch name {
		case "compile.wasm":
			m.Compile = a
		case "link.wasm":
			m.Link = a
		case "packages.bin":
			m.Packages = a
		}
	}
	data, err := json.MarshalIndent(m, "", " ")
	check(err)
	check(os.WriteFile(filepath.Join(*out, "manifest.json"), data, 0o644))
	fmt.Printf("%s: %s, пакетов %d, сжатыми %.1f МБ\n", m.Hash, m.GoVersion, len(m.Index), float64(total)/1e6)
}

func read(path string) []byte {
	data, err := os.ReadFile(path)
	check(err)
	return data
}

func check(err error) {
	if err != nil {
		log.Fatal(err)
	}
}
