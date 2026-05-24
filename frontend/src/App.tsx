import { useEffect, useRef } from 'react'
import { Moon, RotateCcw, School, Sun } from 'lucide-react'
import { useStream } from './hooks/useStream'
import { Message } from './components/Message'
import { InputBar } from './components/InputBar'
import { WelcomeModal } from './components/WelcomeModal'
import { useLang } from './context/LangContext'
import { useTheme } from './context/ThemeContext'
import { LANGS } from './i18n'

function LanguageSwitcher() {
  const { lang, setLang } = useLang()
  return (
    <div className="flex gap-0.5 rounded-lg bg-gray-100 dark:bg-zinc-800 p-0.5">
      {LANGS.map(({ code, label }) => (
        <button
          key={code}
          onClick={() => setLang(code)}
          className={`px-2 sm:px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
            lang === code
              ? 'bg-white dark:bg-zinc-600 text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-500 dark:text-zinc-400 hover:text-gray-700 dark:hover:text-zinc-200'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  return (
    <button
      onClick={toggleTheme}
      className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors
                text-gray-500 hover:text-gray-700 hover:bg-gray-100
                dark:text-zinc-400 dark:hover:text-zinc-200 dark:hover:bg-zinc-800"
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}

export default function App() {
  const { messages, isLoading, sendMessage, clearMessages } = useStream()
  const { t } = useLang()
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const isEmpty = messages.length === 0

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#0f0f0f]">
      <WelcomeModal />

      {/* Header */}
      <header className="flex-shrink-0 flex items-center justify-between px-3 sm:px-6 py-3 sm:py-3.5 border-b border-gray-200 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-violet-700 flex items-center justify-center flex-shrink-0">
            <School size={16} className="text-white" />
          </div>
          <div className="min-w-0">
            <span className="font-semibold text-gray-900 dark:text-white text-sm">SchoolFund AI</span>
            <span className="hidden sm:inline text-gray-400 dark:text-zinc-500 text-xs ml-2">{t.headerSubtitle}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
          {!isEmpty && (
            <button
              onClick={clearMessages}
              className="flex items-center gap-1 sm:gap-1.5 text-xs transition-colors px-1.5 sm:px-2 py-1.5 rounded-lg
                        text-gray-500 hover:text-gray-700 hover:bg-gray-100
                        dark:text-zinc-500 dark:hover:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <RotateCcw size={13} />
              <span className="hidden sm:inline">{t.newChat}</span>
            </button>
          )}
        </div>
      </header>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center h-full px-4 text-center">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-accent to-violet-700 flex items-center justify-center mb-4 sm:mb-5 shadow-lg shadow-violet-200 dark:shadow-violet-900/30">
              <School size={24} className="sm:hidden text-white" />
              <School size={28} className="hidden sm:block text-white" />
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-2">SchoolFund AI</h1>
            <p className="text-gray-500 dark:text-zinc-400 text-sm sm:text-[15px] mb-6 sm:mb-8 max-w-md px-2">{t.welcomeDesc}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-xl">
              {t.suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="text-left px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-sm transition-all
                            border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-700
                            dark:border-zinc-700 dark:bg-zinc-800/50 dark:hover:bg-zinc-800 dark:hover:border-zinc-600 dark:text-zinc-300"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-5 sm:space-y-6">
            {messages.map((msg) => (
              <Message key={msg.id} message={msg} />
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="flex-shrink-0 border-t border-gray-200 dark:border-zinc-800">
        <InputBar onSend={sendMessage} disabled={isLoading} />
      </div>
    </div>
  )
}
