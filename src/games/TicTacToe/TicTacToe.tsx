import { useState, useRef } from 'react'

type Player = 'X' | 'O'
type Board = (Player | null)[]

const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
]

const CELL_SIZE = 96
const GAP = 12
const PAD = 16
const SVG_SIZE = PAD * 2 + CELL_SIZE * 3 + GAP * 2 // 344

function cellCenter(index: number): [number, number] {
  const col = index % 3
  const row = Math.floor(index / 3)
  return [
    PAD + col * (CELL_SIZE + GAP) + CELL_SIZE / 2,
    PAD + row * (CELL_SIZE + GAP) + CELL_SIZE / 2,
  ]
}

function getWinnerLine(board: Board): number[] | null {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return line
  }
  return null
}

// ── Audio ─────────────────────────────────────────────────────────────────────
function createAudioCtx(): AudioContext {
  return new (window.AudioContext || (window as any).webkitAudioContext)()
}

// X: mid-range pluck
function playClickX() {
  const ctx = createAudioCtx()
  const osc = ctx.createOscillator(); const gain = ctx.createGain()
  osc.connect(gain); gain.connect(ctx.destination)
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(180, ctx.currentTime)
  osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.15)
  gain.gain.setValueAtTime(0.25, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18)
  osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.18)
}

// O: deeper warm thud
function playClickO() {
  const ctx = createAudioCtx()
  const osc = ctx.createOscillator(); const gain = ctx.createGain()
  osc.connect(gain); gain.connect(ctx.destination)
  osc.type = 'sine'
  osc.frequency.setValueAtTime(90, ctx.currentTime)
  osc.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + 0.18)
  gain.gain.setValueAtTime(0.3, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22)
  osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.22)
}

function playWin() {
  const ctx = createAudioCtx()
  ;[523, 659, 784, 1047].forEach((freq, i) => {
    const osc = ctx.createOscillator(); const gain = ctx.createGain()
    osc.connect(gain); gain.connect(ctx.destination)
    osc.type = 'sine'
    const t = ctx.currentTime + i * 0.13
    osc.frequency.setValueAtTime(freq, t)
    gain.gain.setValueAtTime(0.3, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25)
    osc.start(t); osc.stop(t + 0.25)
  })
}

function playDraw() {
  const ctx = createAudioCtx()
  ;[400, 350, 300].forEach((freq, i) => {
    const osc = ctx.createOscillator(); const gain = ctx.createGain()
    osc.connect(gain); gain.connect(ctx.destination)
    osc.type = 'sine'
    const t = ctx.currentTime + i * 0.12
    osc.frequency.setValueAtTime(freq, t)
    gain.gain.setValueAtTime(0.2, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2)
    osc.start(t); osc.stop(t + 0.2)
  })
}

// ── Component ─────────────────────────────────────────────────────────────────
interface TicTacToeProps {
  onBack: () => void
}

export default function TicTacToe({ onBack }: TicTacToeProps) {
  const [board, setBoard] = useState<Board>(Array(9).fill(null))
  const [current, setCurrent] = useState<Player>('X')
  const [animating, setAnimating] = useState<number | null>(null)
  const [drawLine, setDrawLine] = useState(false)
  const prevWinnerLine = useRef<number[] | null>(null)

  const winnerLine = getWinnerLine(board)
  const winner = winnerLine ? (board[winnerLine[0]] as Player) : null
  const isDraw = !winner && board.every(Boolean)

  if (winnerLine && !prevWinnerLine.current) {
    prevWinnerLine.current = winnerLine
    setTimeout(() => setDrawLine(true), 50)
  }

  function handleClick(index: number) {
    if (board[index] || winner) return
    current === 'X' ? playClickX() : playClickO()
    setAnimating(index)
    setTimeout(() => setAnimating(null), 300)
    const next = board.slice()
    next[index] = current
    const nextWinner = getWinnerLine(next)
    const nextIsDraw = !nextWinner && next.every(Boolean)
    if (nextWinner) setTimeout(playWin, 200)
    else if (nextIsDraw) setTimeout(playDraw, 100)
    setBoard(next)
    setCurrent(current === 'X' ? 'O' : 'X')
  }

  function reset() {
    setBoard(Array(9).fill(null))
    setCurrent('X')
    setAnimating(null)
    setDrawLine(false)
    prevWinnerLine.current = null
  }

  const status = winner
    ? `Player ${winner} wins!`
    : isDraw
    ? "It's a draw!"
    : `Player ${current}'s turn`

  function cellClasses(index: number, cell: Player | null): string {
    const isWinning = winnerLine?.includes(index)
    const isAnimating = animating === index
    let base = 'w-24 h-24 text-4xl font-bold border-2 rounded-xl transition-all duration-200 cursor-pointer select-none '
    if (isWinning) {
      base += 'border-yellow-400 bg-yellow-100 shadow-lg shadow-yellow-300 '
    } else if (cell === 'X') {
      base += 'border-blue-400 bg-blue-50 text-blue-600 '
    } else if (cell === 'O') {
      base += 'border-rose-400 bg-rose-50 text-rose-500 '
    } else {
      base += 'border-gray-300 bg-white hover:bg-gray-50 hover:border-gray-400 '
    }
    if (isAnimating) base += 'scale-110 '
    return base
  }

  let lineStart: [number, number] | null = null
  let lineEnd: [number, number] | null = null
  let lineColor = '#facc15'
  if (winnerLine) {
    lineStart = cellCenter(winnerLine[0])
    lineEnd = cellCenter(winnerLine[2])
    lineColor = winner === 'X' ? '#3b82f6' : '#f43f5e'
  }

  return (
    <div className="flex flex-col items-center gap-8 py-10">
      <h2 className="text-4xl font-bold tracking-tight">Tic Tac Toe</h2>

      <div className="flex gap-6 items-center">
        <div className={`px-4 py-2 rounded-full font-bold text-lg transition-all duration-300 ${
          current === 'X' && !winner && !isDraw
            ? 'bg-blue-600 text-white scale-110 shadow-md shadow-blue-300'
            : 'bg-blue-100 text-blue-400'
        }`}>X</div>
        <span className="text-gray-400 text-sm">vs</span>
        <div className={`px-4 py-2 rounded-full font-bold text-lg transition-all duration-300 ${
          current === 'O' && !winner && !isDraw
            ? 'bg-rose-500 text-white scale-110 shadow-md shadow-rose-300'
            : 'bg-rose-100 text-rose-400'
        }`}>O</div>
      </div>

      <p className={`text-xl font-semibold transition-all duration-300 ${
        winner === 'X' ? 'text-blue-600' :
        winner === 'O' ? 'text-rose-500' :
        isDraw ? 'text-gray-500' : 'text-gray-700'
      }`}>
        {status}
      </p>

      <div className="relative">
        <div className="grid grid-cols-3 gap-3 p-4 bg-gray-100 rounded-2xl shadow-inner">
          {board.map((cell, i) => (
            <button key={i} onClick={() => handleClick(i)} className={cellClasses(i, cell)}>
              {cell}
            </button>
          ))}
        </div>

        {lineStart && lineEnd && (
          <svg
            className="absolute inset-0 pointer-events-none"
            width={SVG_SIZE}
            height={SVG_SIZE}
            viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
          >
            <line
              x1={lineStart[0]} y1={lineStart[1]}
              x2={lineEnd[0]}   y2={lineEnd[1]}
              stroke={lineColor}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="400"
              strokeDashoffset={drawLine ? '0' : '400'}
              style={{ transition: 'stroke-dashoffset 0.4s ease-out' }}
            />
          </svg>
        )}
      </div>

      <div className="flex gap-4">
        <button
          onClick={reset}
          className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 active:scale-95 transition-all duration-150 cursor-pointer shadow"
        >
          Restart
        </button>
        <button
          onClick={onBack}
          className="px-6 py-2 bg-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-300 active:scale-95 transition-all duration-150 cursor-pointer"
        >
          Back
        </button>
      </div>
    </div>
  )
}
