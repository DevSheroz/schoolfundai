export type Lang = 'en' | 'ru' | 'uz'

export const LANGS: { code: Lang; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'ru', label: 'RU' },
  { code: 'uz', label: 'UZ' },
]

type Translations = {
  headerSubtitle: string
  newChat: string
  welcomeDesc: string
  placeholder: string
  enterHint: string
  suggestions: [string, string, string, string]
  tableRows: (n: number) => string
  tableColumns: (n: number) => string
  tablePage: (p: number, total: number) => string
  tablePrev: string
  tableNext: string
  sqlLabel: (n: number) => string
  modalGreeting: string
  modalTitle: string
  modalBody: string
  modalCta: string
}

export const translations: Record<Lang, Translations> = {
  en: {
    headerSubtitle: 'Ferghana Region - 787 schools',
    newChat: 'New chat',
    welcomeDesc: 'Ask questions about Ferghana Region school infrastructure',
    placeholder: 'Ask about Ferghana Region schools...',
    enterHint: 'Enter to send · Shift+Enter for new line',
    suggestions: [
      'How many schools are in Ferghana region?',
      'Which district has the most overcrowded schools?',
      'Show schools needing major repairs as a chart',
      'Compare heating types across districts',
    ],
    tableRows: (n) => `${n} row${n !== 1 ? 's' : ''}`,
    tableColumns: (n) => `${n} column${n !== 1 ? 's' : ''}`,
    tablePage: (p, total) => `Page ${p} of ${total}`,
    tablePrev: 'Prev',
    tableNext: 'Next',
    sqlLabel: (n) => `${n} SQL ${n === 1 ? 'query' : 'queries'} used`,
    modalGreeting: 'Welcome',
    modalTitle: 'SchoolFund AI',
    modalBody:
      'Your AI assistant for Ferghana Region school infrastructure. Ask questions in any language - get instant answers, charts, and data tables from 787 schools across 19 districts.',
    modalCta: 'Get Started',
  },

  ru: {
    headerSubtitle: 'Ферганская область - 787 школ',
    newChat: 'Новый чат',
    welcomeDesc: 'Задавайте вопросы об инфраструктуре школ Ферганской области',
    placeholder: 'Задайте вопрос о школах Ферганской области...',
    enterHint: 'Enter - отправить · Shift+Enter - новая строка',
    suggestions: [
      'Сколько школ в Ферганской области?',
      'В каком районе больше всего переполненных школ?',
      'Покажи школы, требующие капремонта, на графике',
      'Сравни типы отопления по районам',
    ],
    tableRows: (n) => {
      if (n % 10 === 1 && n % 100 !== 11) return `${n} строка`
      if ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)) return `${n} строки`
      return `${n} строк`
    },
    tableColumns: (n) => {
      if (n % 10 === 1 && n % 100 !== 11) return `${n} столбец`
      if ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)) return `${n} столбца`
      return `${n} столбцов`
    },
    tablePage: (p, total) => `Стр. ${p} из ${total}`,
    tablePrev: 'Назад',
    tableNext: 'Вперёд',
    sqlLabel: (n) => {
      if (n % 10 === 1 && n % 100 !== 11) return `Использован ${n} SQL-запрос`
      if ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100))
        return `Использовано ${n} SQL-запроса`
      return `Использовано ${n} SQL-запросов`
    },
    modalGreeting: 'Добро пожаловать',
    modalTitle: 'SchoolFund AI',
    modalBody:
      'Ваш ИИ-помощник по инфраструктуре школ Ферганской области. Задавайте вопросы на любом языке - получайте мгновенные ответы, графики и таблицы по 787 школам в 19 районах.',
    modalCta: 'Начать',
  },

  uz: {
    headerSubtitle: "Farg'ona viloyati - 787 maktab",
    newChat: 'Yangi suhbat',
    welcomeDesc: "Farg'ona viloyati maktablarining infratuzilmasi haqida savol bering",
    placeholder: "Farg'ona viloyati maktablari haqida so'rang...",
    enterHint: "Enter - yuborish · Shift+Enter - yangi qator",
    suggestions: [
      "Farg'ona viloyatida nechta maktab bor?",
      "Qaysi tumanda eng ko'p to'lib-toshgan maktablar bor?",
      "Kapital ta'mirga muhtoj maktablarni grafik ko'rinishida ko'rsat",
      "Isitish turlarini tumanlar bo'yicha solishtir",
    ],
    tableRows: (n) => `${n} ta qator`,
    tableColumns: (n) => `${n} ta ustun`,
    tablePage: (p, total) => `${p}/${total} sahifa`,
    tablePrev: 'Oldingi',
    tableNext: 'Keyingi',
    sqlLabel: (n) => `${n} ta SQL so'rov ishlatildi`,
    modalGreeting: 'Xush kelibsiz',
    modalTitle: 'SchoolFund AI',
    modalBody:
      "Farg'ona viloyati maktab infratuzilmasi bo'yicha sun'iy intellekt yordamchingiz. Istalgan tilda savol bering - 19 tumandagi 787 maktab bo'yicha javoblar, grafiklar va jadvallar oling.",
    modalCta: 'Boshlash',
  },
}
