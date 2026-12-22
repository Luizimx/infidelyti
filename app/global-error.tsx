"use client"

import { useEffect } from "react"

// Último nível de proteção: captura erros que derrubam o layout raiz.
// Usa estilos inline para não depender do CSS/fontes carregados pelo layout.
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error("[v0] Erro global capturado:", error)
  }, [error])

  const handleReload = () => {
    try {
      sessionStorage.removeItem("v0-chunk-reload-attempted")
    } catch {
      // ignora
    }
    window.location.reload()
  }

  return (
    <html lang="pt-BR" style={{ background: "#09090b" }}>
      <body style={{ margin: 0, minHeight: "100vh", background: "#09090b", color: "#fafafa", fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif" }}>
        <main
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
            textAlign: "center",
          }}
        >
          <div style={{ maxWidth: 420, width: "100%" }}>
            <h1 style={{ fontSize: 24, fontWeight: 700, margin: "0 0 12px" }}>Algo deu errado</h1>
            <p style={{ fontSize: 16, lineHeight: 1.5, color: "#a1a1aa", margin: "0 0 24px" }}>
              Um erro inesperado interrompeu a página. Recarregue para continuar.
            </p>
            <button
              type="button"
              onClick={handleReload}
              style={{
                width: "100%",
                borderRadius: 12,
                border: "none",
                padding: "16px 24px",
                fontSize: 16,
                fontWeight: 700,
                textTransform: "uppercase",
                color: "#fff",
                background: "linear-gradient(90deg, #ec4899, #a855f7, #3b82f6)",
                cursor: "pointer",
              }}
            >
              Recarregar página
            </button>
          </div>
        </main>
      </body>
    </html>
  )
}
