import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { ChevronDown, ChevronUp, Database, Sparkles } from 'lucide-react'
import type { ChatMessage } from '../types'
import { ChartBlock } from './ChartBlock'
import { TableBlock } from './TableBlock'
import { useLang } from '../context/LangContext'

interface Props {
  message: ChatMessage
}

function ThinkingDots({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-zinc-400">
      <span className="flex gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-blink" />
        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-blink-delay-1" />
        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-blink-delay-2" />
      </span>
      <span>{text}</span>
    </div>
  )
}

function SqlDetails({ sqls }: { sqls: string[] }) {
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-3 rounded-lg overflow-hidden border border-gray-200 dark:border-zinc-700/50">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left transition-colors
                  bg-gray-50 hover:bg-gray-100
                  dark:bg-zinc-800/40 dark:hover:bg-zinc-800/70"
      >
        <span className="flex items-center gap-2 text-xs text-gray-400 dark:text-zinc-500">
          <Database size={12} />
          {t.sqlLabel(sqls.length)}
        </span>
        {open ? (
          <ChevronUp size={12} className="text-gray-400 dark:text-zinc-600" />
        ) : (
          <ChevronDown size={12} className="text-gray-400 dark:text-zinc-600" />
        )}
      </button>
      {open && (
        <div className="divide-y divide-gray-100 dark:divide-zinc-800">
          {sqls.map((sql, i) => (
            <pre
              key={i}
              className="px-3 py-2.5 text-xs font-mono overflow-x-auto whitespace-pre-wrap
                        bg-gray-50 text-violet-700
                        dark:bg-zinc-900/60 dark:text-emerald-400"
            >
              {sql}
            </pre>
          ))}
        </div>
      )}
    </div>
  )
}

export function Message({ message }: Props) {
  if (message.role === 'user') {
    const text = message.parts
      .filter((p): p is { kind: 'text'; content: string } => p.kind === 'text')
      .map((p) => p.content)
      .join('')

    return (
      <div className="flex justify-end animate-fade-up">
        <div className="max-w-[75%] px-4 py-3 rounded-2xl rounded-br-sm text-[15px] leading-relaxed whitespace-pre-wrap
                        bg-gray-100 text-gray-900
                        dark:bg-zinc-800 dark:text-zinc-100">
          {text}
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-3 animate-fade-up">
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-accent to-violet-700 flex items-center justify-center mt-0.5">
        <Sparkles size={14} className="text-white" />
      </div>

      <div className="flex-1 min-w-0 pt-0.5">
        {message.isStreaming && message.status && message.parts.length === 0 && (
          <div className="h-8 flex items-center">
            <ThinkingDots text={message.status} />
          </div>
        )}

        {message.parts.map((part, i) => {
          if (part.kind === 'table') {
            return <TableBlock key={i} data={part.data} />
          }
          if (part.kind === 'chart') {
            return <ChartBlock key={i} figure={part.figure} />
          }
          if (part.kind === 'text') {
            return (
              <div key={i} className="prose-chat">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    img: () => null,
                    table: ({ children }) => (
                      <div className="overflow-x-auto">{<table>{children}</table>}</div>
                    ),
                  }}
                >
                  {part.content}
                </ReactMarkdown>
                {message.isStreaming && i === message.parts.length - 1 && (
                  <span className="inline-block w-0.5 h-4 bg-accent ml-0.5 animate-blink align-middle" />
                )}
              </div>
            )
          }
          return null
        })}

        {message.isStreaming && message.status && message.parts.length > 0 && (
          <ThinkingDots text={message.status} />
        )}

        {!message.isStreaming && message.sqlUsed && message.sqlUsed.length > 0 && (
          <SqlDetails sqls={message.sqlUsed} />
        )}
      </div>
    </div>
  )
}
