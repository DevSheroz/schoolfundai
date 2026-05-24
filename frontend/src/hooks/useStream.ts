import { useCallback, useState } from 'react'
import type { ChatMessage, MessagePart, PlotlyFigure, TableData } from '../types'
import { useLang } from '../context/LangContext'

export function useStream() {
  const { lang } = useLang()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const sendMessage = useCallback(
    async (question: string) => {
      // Build history from completed messages (text only), capped at last 10 turns
      const history = messages
        .filter((m) => !m.isStreaming)
        .map((m) => ({
          role: m.role,
          content: m.parts
            .filter((p): p is { kind: 'text'; content: string } => p.kind === 'text')
            .map((p) => p.content)
            .join(''),
        }))
        .filter((m) => m.content.length > 0)
        .slice(-10)

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'user',
        parts: [{ kind: 'text', content: question }],
        isStreaming: false,
      }

      const assistantId = crypto.randomUUID()
      const assistantMsg: ChatMessage = {
        id: assistantId,
        role: 'assistant',
        parts: [],
        status: 'Analyzing your question...',
        isStreaming: true,
      }

      setMessages((prev) => [...prev, userMsg, assistantMsg])
      setIsLoading(true)

      try {
        const base = import.meta.env.VITE_API_URL ?? ''
        const response = await fetch(`${base}/api/ask`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question, history, lang }),
        })

        if (!response.ok || !response.body) {
          throw new Error(`HTTP ${response.status}`)
        }

        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''

        const updateAssistant = (updater: (msg: ChatMessage) => ChatMessage) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? updater(m) : m)),
          )
        }

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const chunks = buffer.split('\n\n')
          buffer = chunks.pop() ?? ''

          for (const chunk of chunks) {
            const line = chunk.trim()
            if (!line.startsWith('data: ')) continue

            let event: Record<string, unknown>
            try {
              event = JSON.parse(line.slice(6)) as Record<string, unknown>
            } catch {
              continue
            }

            const type = event.type as string

            if (type === 'status') {
              updateAssistant((m) => ({ ...m, status: event.text as string }))
            } else if (type === 'delta') {
              const token = event.text as string
              updateAssistant((m) => {
                const last = m.parts[m.parts.length - 1]
                let parts: MessagePart[]
                if (last?.kind === 'text') {
                  parts = [
                    ...m.parts.slice(0, -1),
                    { kind: 'text', content: last.content + token },
                  ]
                } else {
                  parts = [...m.parts, { kind: 'text', content: token }]
                }
                return { ...m, status: undefined, parts }
              })
            } else if (type === 'table') {
              const data = event as unknown as TableData & { type: string }
              updateAssistant((m) => ({
                ...m,
                parts: [...m.parts, { kind: 'table', data }],
              }))
            } else if (type === 'chart') {
              const figure = event.figure as PlotlyFigure
              updateAssistant((m) => ({
                ...m,
                parts: [...m.parts, { kind: 'chart', figure }],
              }))
            } else if (type === 'done') {
              updateAssistant((m) => ({
                ...m,
                isStreaming: false,
                status: undefined,
                sqlUsed: event.sql_used as string[],
              }))
            } else if (type === 'error') {
              updateAssistant((m) => ({
                ...m,
                isStreaming: false,
                status: undefined,
                parts: [
                  ...m.parts,
                  { kind: 'text', content: `**Error:** ${event.text as string}` },
                ],
              }))
            }
          }
        }
      } catch (err) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  isStreaming: false,
                  status: undefined,
                  parts: [
                    ...m.parts,
                    { kind: 'text', content: `**Error:** ${String(err)}` },
                  ],
                }
              : m,
          ),
        )
      } finally {
        setIsLoading(false)
      }
    },
    [messages, lang],
  )

  const clearMessages = useCallback(() => setMessages([]), [])

  return { messages, isLoading, sendMessage, clearMessages }
}
