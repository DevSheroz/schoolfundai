import { useState } from 'react'
import { ChevronDown, ChevronUp, Table2 } from 'lucide-react'
import type { TableData } from '../types'
import { useLang } from '../context/LangContext'

const PAGE_SIZE = 20

interface Props {
  data: TableData
}

export function TableBlock({ data }: Props) {
  const { t } = useLang()
  const [page, setPage] = useState(0)
  const [collapsed, setCollapsed] = useState(false)

  const totalPages = Math.ceil(data.rows.length / PAGE_SIZE)
  const pageRows = data.rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  return (
    <div className="rounded-xl overflow-hidden my-3 border border-gray-200 dark:border-zinc-700/50">
      {/* Header bar */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        className="w-full flex items-center justify-between px-4 py-2.5 text-left transition-colors
                  bg-gray-100 hover:bg-gray-200
                  dark:bg-zinc-800/60 dark:hover:bg-zinc-800"
      >
        <span className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-zinc-300">
          <Table2 size={15} className="text-accent" />
          {t.tableRows(data.count)} · {t.tableColumns(data.columns.length)}
        </span>
        {collapsed ? (
          <ChevronDown size={15} className="text-gray-400 dark:text-zinc-500" />
        ) : (
          <ChevronUp size={15} className="text-gray-400 dark:text-zinc-500" />
        )}
      </button>

      {!collapsed && (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  {data.columns.map((col) => (
                    <th
                      key={col}
                      className="text-left px-4 py-2.5 text-xs font-medium uppercase tracking-wide whitespace-nowrap border-b
                                bg-gray-50 text-gray-500 border-gray-200
                                dark:bg-zinc-800/40 dark:text-zinc-400 dark:border-zinc-700/50"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.map((row, ri) => (
                  <tr
                    key={ri}
                    className="border-b transition-colors
                              border-gray-100 hover:bg-gray-50
                              dark:border-zinc-800/60 dark:hover:bg-zinc-800/30"
                  >
                    {row.map((cell, ci) => (
                      <td
                        key={ci}
                        className="px-4 py-2 whitespace-nowrap max-w-[260px] truncate
                                  text-gray-700 dark:text-zinc-300"
                        title={cell !== null ? String(cell) : '-'}
                      >
                        {cell !== null ? (
                          String(cell)
                        ) : (
                          <span className="text-gray-300 dark:text-zinc-600">-</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-2.5 border-t
                            border-gray-200 bg-gray-50
                            dark:border-zinc-700/50 dark:bg-zinc-800/20">
              <span className="text-xs text-gray-400 dark:text-zinc-500">
                {t.tablePage(page + 1, totalPages)}
              </span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => setPage((p) => p - 1)}
                  disabled={page === 0}
                  className="px-3 py-1 text-xs rounded-md transition-colors
                            bg-gray-200 hover:bg-gray-300 text-gray-600
                            dark:bg-zinc-700 dark:hover:bg-zinc-600 dark:text-zinc-300
                            disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  {t.tablePrev}
                </button>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={page >= totalPages - 1}
                  className="px-3 py-1 text-xs rounded-md transition-colors
                            bg-gray-200 hover:bg-gray-300 text-gray-600
                            dark:bg-zinc-700 dark:hover:bg-zinc-600 dark:text-zinc-300
                            disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  {t.tableNext}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
