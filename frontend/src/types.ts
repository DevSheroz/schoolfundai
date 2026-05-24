export interface PlotlyFigure {
  data: object[]
  layout: Record<string, unknown>
}

export interface TableData {
  columns: string[]
  rows: (string | number | null)[][]
  count: number
}

export type MessagePart =
  | { kind: 'text'; content: string }
  | { kind: 'chart'; figure: PlotlyFigure }
  | { kind: 'table'; data: TableData }

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  parts: MessagePart[]
  status?: string
  isStreaming: boolean
  sqlUsed?: string[]
}
