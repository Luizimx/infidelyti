"use client"

import { useEffect } from "react"

const CHUNK_ERROR_PATTERN = /loading chunk|chunkloaderror|dynamically imported module|importing a module script failed/i

// Erros de chunk acontecem quando o navegador ainda usa o HTML/JS de um deploy
// antigo depois de uma publicação nova. Um reload único resolve na maioria dos casos.
function reloadOnceForChunkError(error: Error) {
  if (!CHUNK_ERROR_PATTERN.test(error?.message || "")) return
  try {
    const key = "v0-chunk-reload-attempted"
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, "1")
    window.location.reload()
  } catch {
    // sessionStorage indisponível: segue para a tela de recuperação manual
  }
}

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[v0] Erro capturado pela boundary da aplicação:", error)
    reloadOnceForChunkError(error)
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
    <main className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden bg-background text-foreground font-sans">
      <div className="relative z-10 w-full max-w-md mx-auto text-center glass-card border border-border rounded-2xl p-8 space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 border border-destructive/30">
          <svg className="h-7 w-7 text-destructive" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
            <path d="M12 9v4" />
            <path d="M12 17h.01" />
          </svg>
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-balance">Algo deu errado ao carregar a página</h1>
          <p className="text-base text-muted-foreground leading-relaxed text-pretty">
            Um erro inesperado interrompeu esta tela. Recarregue para continuar de onde parou.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={handleReload}
            className="w-full rounded-xl gradient-premium px-6 py-4 text-base font-bold uppercase text-white shadow-2xl transition-all duration-300 hover:opacity-90"
          >
            Recarregar página
          </button>
          <button
            type="button"
            onClick={() => reset()}
            className="w-full rounded-xl border border-border bg-card px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    </main>
  )
}
