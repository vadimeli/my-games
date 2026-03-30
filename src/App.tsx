import { useState } from 'react'
import TicTacToe from './games/TicTacToe/TicTacToe'
import './App.css'

type GameId = 'tictactoe' | null

const GAMES = [
  { id: 'tictactoe' as GameId, label: 'Tic Tac Toe' },
]

export default function App() {
  const [activeGame, setActiveGame] = useState<GameId>(null)

  if (activeGame === 'tictactoe') {
    return <TicTacToe onBack={() => setActiveGame(null)} />
  }

  return (
    <div className="min-h-screen p-10">
      <h1 className="text-5xl font-bold underline mb-10">GAMES!</h1>

      <ul className="flex flex-col gap-3 max-w-xs">
        {GAMES.map((game) => (
          <li key={game.id}>
            <button
              onClick={() => setActiveGame(game.id)}
              className="w-full text-left px-5 py-3 text-lg bg-white border-2 border-gray-300 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-colors cursor-pointer"
            >
              {game.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
