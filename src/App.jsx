import { useRef, useState } from 'react'
import './App.css'

function App() {
  const [firstValue, setFirstValue] = useState('')
  const [secondValue, setSecondValue] = useState('')
  const [items, setItems] = useState([])
  const [isStarted, setIsStarted] = useState(false)
  const nextItemId = useRef(0)

  function handleAdd(event) {
    event.preventDefault()

    const first = firstValue.trim()
    const second = secondValue.trim()
    if (!first || !second) return

    const newItem = { id: nextItemId.current++, first, second }
    setItems((currentItems) => [...currentItems, newItem])
    setFirstValue('')
    setSecondValue('')
  }

  function handleRemove(itemId) {
    setItems((currentItems) =>
      currentItems.filter((item) => item.id !== itemId),
    )
  }

  return (
    <main className="app-container">
      <h1>ddd</h1>

      {!isStarted && (
        <div className="setting">
          <form className="item-form" onSubmit={handleAdd}>
            <label className="form-field">
              <span>첫 번째 내용</span>
              <input
                type="text"
                value={firstValue}
                onChange={(event) => setFirstValue(event.target.value)}
                required
              />
            </label>

            <label className="form-field">
              <span>두 번째 내용</span>
              <input
                type="text"
                value={secondValue}
                onChange={(event) => setSecondValue(event.target.value)}
                required
              />
            </label>

            <div className="button-group">
              <button
                type="submit"
                className="counter"
                disabled={!firstValue.trim() || !secondValue.trim()}
              >
                추가
              </button>
              <button type="button" className="counter secondary">
                업로드
              </button>
              <button type="button" className="counter secondary">
                다운로드
              </button>
            </div>
          </form>

          <ul className="tag-list">
            {items.map((item) => (
              <li className="tag" key={item.id}>
                <span>{item.first} | {item.second}</span>
                <button
                  type="button"
                  className="tag-remove"
                  aria-label={`${item.first} | ${item.second} 태그 삭제`}
                  onClick={() => handleRemove(item.id)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {isStarted && (
        <div className="test">
          <form onSubmit={(event) => event.preventDefault()}>
            <input type="text" />
            <button type="submit">제출</button>
          </form>
        </div>
      )}

      <button type="button" onClick={() => setIsStarted((started) => !started)}>
        {isStarted ? '끝내기' : '시작'}
      </button>
    </main>
  )
}

export default App
