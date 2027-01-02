package httpapi

import (
	"net/http"
	"net/netip"
	"strings"
)

// Сети Cloudflare, через который Render принимает трафик: https://www.cloudflare.com/ips/
var cloudflare = mustPrefixes(
	"173.245.48.0/20", "103.21.244.0/22", "103.22.200.0/22", "103.31.4.0/22", "141.101.64.0/18",
	"108.162.192.0/18", "190.93.240.0/20", "188.114.96.0/20", "197.234.240.0/22", "198.41.128.0/17",
	"162.158.0.0/15", "104.16.0.0/13", "104.24.0.0/14", "172.64.0.0/13", "131.0.72.0/22",
	"2400:cb00::/32", "2606:4700::/32", "2803:f800::/32", "2405:b500::/32", "2405:8100::/32",
	"2a06:98c0::/29", "2c0f:f248::/32",
)

func mustPrefixes(list ...string) []netip.Prefix {
	out := make([]netip.Prefix, len(list))
	for i, s := range list {
		out[i] = netip.MustParsePrefix(s)
	}
	return out
}

func trustedHop(a netip.Addr) bool {
	if a.IsPrivate() || a.IsLoopback() || a.IsLinkLocalUnicast() {
		return true
	}
	for _, p := range cloudflare {
		if p.Contains(a) {
			return true
		}
	}
	return false
}

// clientIP на Vercel берёт X-Vercel-Forwarded-For: платформа перезаписывает его сама, клиент подменить
// его не может. В остальных случаях идёт по X-Forwarded-For справа налево и берёт первый адрес, который не принадлежит
// прокси: всё, что левее, мог подставить сам клиент.
func (s *Server) clientIP(r *http.Request) string {
	peer := parseHop(r.RemoteAddr)
	if s.serverless {
		if a := parseHop(strings.TrimSpace(r.Header.Get("X-Vercel-Forwarded-For"))); a.IsValid() {
			return a.String()
		}
		return peer.String()
	}
	if !s.production || !peer.IsValid() || !trustedHop(peer) {
		return peer.String()
	}
	hops := strings.Split(strings.Join(r.Header.Values("X-Forwarded-For"), ","), ",")
	last := peer
	for i := len(hops) - 1; i >= 0; i-- {
		a := parseHop(strings.TrimSpace(hops[i]))
		if !a.IsValid() {
			break
		}
		last = a
		if !trustedHop(a) {
			break
		}
	}
	return last.String()
}

func parseHop(s string) netip.Addr {
	if ap, err := netip.ParseAddrPort(s); err == nil {
		return ap.Addr().Unmap().WithZone("")
	}
	a, _ := netip.ParseAddr(s)
	return a.Unmap().WithZone("")
}

// ipKey объединяет IPv6-адреса одной сети /64: столько обычно есть у одного клиента.
func ipKey(ip string) string {
	a, err := netip.ParseAddr(ip)
	if err != nil || a.Is4() {
		return ip
	}
	p, _ := a.Prefix(64)
	return p.String()
}
