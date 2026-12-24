// Package argon cifra claves con Argon2id.
package argon

import (
	"crypto/rand"
	"crypto/subtle"
	"encoding/base64"
	"fmt"
	"strings"

	"golang.org/x/crypto/argon2"
)

// Parámetros recomendados por OWASP. Van dentro de cada hash, así que pueden subir sin invalidar los anteriores.
const (
	memoria = 19 * 1024
	pasadas = 2
	hilos   = 1
)

type Cifrador struct{}

func (Cifrador) Cifrar(clave string) (string, error) {
	sal := make([]byte, 16)
	rand.Read(sal)
	h := argon2.IDKey([]byte(clave), sal, pasadas, memoria, hilos, 32)
	b := base64.RawStdEncoding
	return fmt.Sprintf("$argon2id$v=%d$m=%d,t=%d,p=%d$%s$%s", argon2.Version, memoria, pasadas, hilos, b.EncodeToString(sal), b.EncodeToString(h)), nil
}

func (Cifrador) Coincide(clave, cifrada string) bool {
	p := strings.Split(cifrada, "$")
	if len(p) != 6 || p[1] != "argon2id" {
		return false
	}
	var m, t uint32
	var h uint8
	if _, err := fmt.Sscanf(p[3], "m=%d,t=%d,p=%d", &m, &t, &h); err != nil {
		return false
	}
	sal, err1 := base64.RawStdEncoding.DecodeString(p[4])
	quiero, err2 := base64.RawStdEncoding.DecodeString(p[5])
	if err1 != nil || err2 != nil {
		return false
	}
	return subtle.ConstantTimeCompare(argon2.IDKey([]byte(clave), sal, t, m, h, uint32(len(quiero))), quiero) == 1
}
