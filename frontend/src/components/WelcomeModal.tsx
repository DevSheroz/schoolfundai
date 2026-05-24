import { useEffect, useState } from 'react'
import { School, X, BarChart3, Table2, Languages } from 'lucide-react'
import { useLang } from '../context/LangContext'

const STORAGE_KEY = 'schoolfund_welcomed'

const FEATURES = [
  { icon: BarChart3, labelKey: 'feat_charts' as const },
  { icon: Table2,    labelKey: 'feat_tables' as const },
  { icon: Languages, labelKey: 'feat_langs'  as const },
]

const FEATURE_LABELS: Record<'feat_charts' | 'feat_tables' | 'feat_langs', Record<'en' | 'ru' | 'uz', string>> = {
  feat_charts: { en: 'Interactive charts', ru: 'Интерактивные графики', uz: 'Interaktiv grafiklar' },
  feat_tables: { en: 'Data tables',        ru: 'Таблицы данных',       uz: 'Ma\'lumotlar jadvallari' },
  feat_langs:  { en: 'EN · RU · UZ',      ru: 'EN · RU · UZ',         uz: 'EN · RU · UZ' },
}

export function WelcomeModal() {
  const { lang, t } = useLang()
  const [visible, setVisible] = useState(false)
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      setVisible(true)
    }
  }, [])

  const close = () => {
    setClosing(true)
    setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, '1')
      setVisible(false)
    }, 200)
  }

  if (!visible) return null

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-200 ${
        closing ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={close}
      />

      {/* Card */}
      <div
        className={`relative w-full max-w-2xl rounded-2xl shadow-2xl border transition-all duration-200 ${
          closing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        }
        bg-white border-gray-200
        dark:bg-zinc-900 dark:border-zinc-700`}
      >
        {/* Close button */}
        <button
          onClick={close}
          className="absolute top-3.5 right-3.5 w-7 h-7 rounded-lg flex items-center justify-center transition-colors
                    text-gray-400 hover:text-gray-600 hover:bg-gray-100
                    dark:text-zinc-500 dark:hover:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <X size={15} />
        </button>

        <div className="p-5 sm:p-7 flex flex-col items-center text-center">
          {/* Logo */}
          <div className="w-13 h-13 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-accent to-violet-700 flex items-center justify-center mb-4 shadow-lg shadow-violet-200 dark:shadow-violet-900/40">
            <School size={26} className="sm:hidden text-white" />
            <School size={30} className="hidden sm:block text-white" />
          </div>

          {/* Greeting + title */}
          <p className="text-xs font-medium uppercase tracking-widest text-accent mb-1">
            {t.modalGreeting}
          </p>
          <h2 className="text-xl sm:text-2xl font-bold mb-3 text-gray-900 dark:text-white">
            {t.modalTitle}
          </h2>

          {/* Body */}
          <p className="text-sm leading-relaxed mb-6 text-gray-500 dark:text-zinc-400">
            {t.modalBody}
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap justify-center gap-2 mb-5 sm:mb-7">
            {FEATURES.map(({ icon: Icon, labelKey }) => (
              <span
                key={labelKey}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium
                          bg-gray-100 text-gray-600
                          dark:bg-zinc-800 dark:text-zinc-300"
              >
                <Icon size={12} className="text-accent" />
                {FEATURE_LABELS[labelKey][lang]}
              </span>
            ))}
          </div>

          {/* CTA */}
          <button
            onClick={close}
            className="w-full py-2.5 rounded-xl font-semibold text-sm text-white bg-accent hover:bg-violet-500 transition-colors shadow-md shadow-violet-200 dark:shadow-violet-900/30"
          >
            {t.modalCta}
          </button>
        </div>
      </div>
    </div>
  )
}
