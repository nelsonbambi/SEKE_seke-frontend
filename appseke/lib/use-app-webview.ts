"use client"

import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

/** O wrapper nativo da Seke acrescenta SEKEWebView ao User-Agent. */
function isSekeWebViewClient(): boolean {
  return typeof navigator !== "undefined" && /SEKEWebView/i.test(navigator.userAgent)
}

/**
 * true apenas depois de hidratar, dentro do WebView da app.
 * Evita diferença entre o HTML do servidor e o primeiro render no cliente.
 */
export function useIsSekeWebView(): boolean {
  return useSyncExternalStore(subscribe, isSekeWebViewClient, () => false)
}
