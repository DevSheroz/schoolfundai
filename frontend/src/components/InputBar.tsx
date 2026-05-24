import { useEffect, useRef, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { useLang } from '../context/LangContext'

interface Props {
  onSend: (text: string) => void
  disabled: boolean
}

export function InputBar({ onSend, disabled }: Props) {
  const { t } = useLang()
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`
  }, [value])

  const submit = () => {
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setValue('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  return (
    <div className="px-3 sm:px-4 pb-4 sm:pb-5 pt-3">
      <div className="max-w-3xl mx-auto">
        <div className="relative flex items-center gap-2 rounded-2xl px-4 py-3 transition-colors
                        bg-gray-100 border border-gray-200 focus-within:border-gray-400
                        dark:bg-zinc-800 dark:border-zinc-700 dark:focus-within:border-zinc-500">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder={t.placeholder}
            rows={1}
            className="flex-1 bg-transparent text-[15px] resize-none outline-none leading-relaxed max-h-[200px] overflow-y-auto disabled:opacity-50
                      text-gray-900 placeholder-gray-400
                      dark:text-zinc-100 dark:placeholder-zinc-500"
          />
          <button
            onClick={submit}
            disabled={disabled || !value.trim()}
            className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-colors
                      bg-accent hover:bg-violet-500 disabled:cursor-not-allowed
                      disabled:bg-gray-300 dark:disabled:bg-zinc-700"
          >
            <ArrowUp size={16} className="text-white" />
          </button>
        </div>
        <p className="hidden sm:block text-center text-xs mt-2 text-gray-400 dark:text-zinc-600">{t.enterHint}</p>
      </div>
    </div>
  )
}
