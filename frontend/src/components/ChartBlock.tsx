import Plotly from 'plotly.js-dist-min'
import { useEffect, useRef } from 'react'
import type { PlotlyFigure } from '../types'
import { useTheme } from '../context/ThemeContext'

interface Props {
  figure: PlotlyFigure
}

const DARK_LAYOUT: Partial<Plotly.Layout> = {
  paper_bgcolor: 'rgba(0,0,0,0)',
  plot_bgcolor: 'rgba(33,33,33,0.6)',
  font: { color: '#d4d4d8', family: 'Inter, system-ui, sans-serif', size: 13 },
  xaxis: { gridcolor: '#3f3f46', zerolinecolor: '#52525b', color: '#a1a1aa' },
  yaxis: { gridcolor: '#3f3f46', zerolinecolor: '#52525b', color: '#a1a1aa' },
  legend: { bgcolor: 'rgba(0,0,0,0)', font: { color: '#d4d4d8' } },
  margin: { t: 48, r: 24, b: 56, l: 64 },
}

const LIGHT_LAYOUT: Partial<Plotly.Layout> = {
  paper_bgcolor: 'rgba(0,0,0,0)',
  plot_bgcolor: 'rgba(249,250,251,0.8)',
  font: { color: '#374151', family: 'Inter, system-ui, sans-serif', size: 13 },
  xaxis: { gridcolor: '#e5e7eb', zerolinecolor: '#d1d5db', color: '#6b7280' },
  yaxis: { gridcolor: '#e5e7eb', zerolinecolor: '#d1d5db', color: '#6b7280' },
  legend: { bgcolor: 'rgba(0,0,0,0)', font: { color: '#374151' } },
  margin: { t: 48, r: 24, b: 56, l: 64 },
}

const CONFIG: Partial<Plotly.Config> = {
  responsive: true,
  displaylogo: false,
  modeBarButtonsToRemove: ['select2d', 'lasso2d', 'autoScale2d'],
  toImageButtonOptions: { format: 'png', scale: 2 },
}

function buildLayout(figure: PlotlyFigure, theme: 'light' | 'dark') {
  const themeLayout = theme === 'dark' ? DARK_LAYOUT : LIGHT_LAYOUT
  const base = figure.layout as Record<string, unknown>
  return {
    ...base,
    ...themeLayout,
    title: {
      text: base.title ?? '',
      font: { color: theme === 'dark' ? '#f4f4f5' : '#111827', size: 15 },
    },
    xaxis: { ...(base.xaxis as Record<string, unknown> | undefined), ...themeLayout.xaxis },
    yaxis: { ...(base.yaxis as Record<string, unknown> | undefined), ...themeLayout.yaxis },
  }
}

export function ChartBlock({ figure }: Props) {
  const { theme } = useTheme()
  const ref = useRef<HTMLDivElement>(null)

  // Re-render whenever figure or theme changes — Plotly.react() handles both
  useEffect(() => {
    if (!ref.current) return
    const layout = buildLayout(figure, theme)
    Plotly.react(
      ref.current,
      figure.data as Plotly.Data[],
      layout as Partial<Plotly.Layout>,
      CONFIG,
    )
  }, [figure, theme])

  // Purge only on unmount to free Plotly's internal state
  useEffect(() => {
    const el = ref.current
    return () => {
      if (el) Plotly.purge(el)
    }
  }, [])

  return (
    <div className="rounded-xl overflow-hidden my-3 border bg-gray-50 border-gray-200 dark:bg-zinc-900/40 dark:border-zinc-700/50">
      <div ref={ref} className="w-full" style={{ minHeight: 360 }} />
    </div>
  )
}
