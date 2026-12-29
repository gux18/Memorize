import { useEffect, useRef, useState } from 'react'
import './App.css'

const ITEMS_STORAGE_KEY = 'memorize-items'

function App() {
  const [questionValue, setQuestionValue] = useState('')
  const [answerValue, setAnswerValue] = useState('')
  const [items, setItems] = useState(() => {
    const savedItems = window.localStorage.getItem(ITEMS_STORAGE_KEY)
    return savedItems ? JSON.parse(savedItems) : []
  })
  const [isStarted, setIsStarted] = useState(false)
  const [testItems, setTestItems] = useState([])
  const [testIndex, setTestIndex] = useState(0)
  const [userAnswer, setUserAnswer] = useState('')
  const [isSubmitted, setIsSubmitted] = useState(false)
  const nextItemId = useRef(
    items.reduce((nextId, item) => Math.max(nextId, item.id + 1), 0),
  )
  const uploadInputRef = useRef(null)

  useEffect(() => {
    window.localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(items))
  }, [items])

  function handleAdd(event) {
    event.preventDefault()

    const question = questionValue.trim()
    const answer = answerValue.trim()
    if (!question || !answer) return

    const newItem = { id: nextItemId.current++, question, answer }
    setItems((currentItems) => [...currentItems, newItem])
    setQuestionValue('')
    setAnswerValue('')
  }

  function handleRemove(itemId) {
    setItems((currentItems) =>
      currentItems.filter((item) => item.id !== itemId),
    )
  }

  function handleClear() {
    if (isStarted) return
    setItems([])
  }

  function handleCreateWithAI() {
    const prompt = [
      '암기 학습용 문제와 답을 20개 만들어줘. 주제: [원하는 주제를 입력하세요]',
      '결과는 아래 형식의 JSON 배열만 출력해줘. 설명이나 마크다운은 포함하지 마.',
      '[{"question":"질문","answer":"답"}]',
      '각 항목은 question과 answer 문자열을 포함해야 해.',
    ].join('\n')
    const url = new URL('https://chatgpt.com/')
    url.searchParams.set('q', prompt)
    window.open(url.toString(), '_blank', 'noopener,noreferrer')
  }

  function handleDownload() {
    const questionAnswerList = items.map(({ question, answer }) => ({
      question,
      answer,
    }))
    const json = JSON.stringify(questionAnswerList, null, 2)
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
    const downloadUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = downloadUrl
    link.download = 'questions.json'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(downloadUrl)
  }

  async function handleUpload(event) {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const json = await file.text()
      const parsed = JSON.parse(json)

      const isValid =
        Array.isArray(parsed) &&
        parsed.every(
          (item) =>
            item !== null &&
            typeof item === 'object' &&
            typeof item.question === 'string' &&
            item.question.trim() !== '' &&
            typeof item.answer === 'string' &&
            item.answer.trim() !== '',
        )

      if (!isValid) {
        throw new Error('invalid-format')
      }

      const uploadedItems = parsed.map((item) => ({
        id: nextItemId.current++,
        question: item.question.trim(),
        answer: item.answer.trim(),
      }))

      setItems(uploadedItems)
      setTestItems([])
      setTestIndex(0)
      setUserAnswer('')
      setIsSubmitted(false)
      setIsStarted(false)
    } catch {
      window.alert(
        '업로드에 실패했습니다. JSON 배열 형식의 질문과 답 파일을 선택해 주세요.',
      )
    } finally {
      event.target.value = ''
    }
  }

  function handleStart() {
    if (!items.length) return
    const shuffledItems = [...items]
    for (let index = shuffledItems.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1))
      ;[shuffledItems[index], shuffledItems[randomIndex]] = [
        shuffledItems[randomIndex],
        shuffledItems[index],
      ]
    }

    setTestItems(shuffledItems)
    setTestIndex(0)
    setUserAnswer('')
    setIsSubmitted(false)
    setIsStarted(true)
  }

  function handleToggleTest() {
    if (isStarted) {
      setIsStarted(false)
      setTestItems([])
      setTestIndex(0)
      setUserAnswer('')
      setIsSubmitted(false)
      return
    }

    handleStart()
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!userAnswer.trim()) return
    setIsSubmitted(true)
  }

  function handleNext() {
    if (testIndex >= testItems.length - 1) return
    setTestIndex((currentIndex) => currentIndex + 1)
    setUserAnswer('')
    setIsSubmitted(false)
  }

  return (
    <main className="app-container">
      <h1>암기</h1>

      {!isStarted && (
        <div className="setting">
          <form className="item-form" onSubmit={handleAdd}>
            <label className="form-field">
              <span>문제</span>
              <input
                type="text"
                value={questionValue}
                onChange={(event) => setQuestionValue(event.target.value)}
                required
              />
            </label>

            <label className="form-field">
              <span>답</span>
              <input
                type="text"
                value={answerValue}
                onChange={(event) => setAnswerValue(event.target.value)}
                required
              />
            </label>

            <div className="button-group">
              <button
                type="submit"
                className="counter"
                disabled={!questionValue.trim() || !answerValue.trim()}
              >
                추가
              </button>
              <input
                ref={uploadInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleUpload}
                hidden
              />
              <button
                type="button"
                className="counter secondary"
                onClick={() => uploadInputRef.current?.click()}
              >
                업로드
              </button>
              <button
                type="button"
                className="counter secondary"
                onClick={handleDownload}
                disabled={!items.length}
              >
                다운로드
              </button>

            </div>
            <div className='button-group'>
              <button
                type="button"
                className="counter secondary"
                onClick={handleClear}
                disabled={!items.length || isStarted}
              >
                초기화
              </button>
              <button
                type="button"
                className="counter secondary"
                onClick={handleCreateWithAI}
                disabled={isStarted}
              >
                AI로 리스트 만들기
              </button>
            </div>
          </form> 

          <ul className="tag-list">
            {items.map((item) => (
              <li className="tag" key={item.id}>
                <span>{item.question} | {item.answer}</span>
                <button
                  type="button"
                  className="tag-remove"
                  aria-label={`${item.question} | ${item.answer} 태그 삭제`}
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
          {testItems[testIndex] ? (
            <>
              <p>Q. {testItems[testIndex].question}</p>

              {!isSubmitted ? (
                <form className="test-form" onSubmit={handleSubmit}>
                  <input
                    type="text"
                    value={userAnswer}
                    onChange={(event) => setUserAnswer(event.target.value)}
                    placeholder="답변을 입력하세요"
                    required
                  />
                  <button
                    type="submit"
                    className="counter"
                    disabled={!userAnswer.trim()}
                  >
                    제출
                  </button>
                </form>
              ) : (
                <>
                  <p>A. {userAnswer.trim()}</p>
                  <p>정답: {testItems[testIndex].answer}</p>
                  {testIndex < testItems.length - 1 && (
                    <button type="button" className="counter" onClick={handleNext}>
                      다음 문제
                    </button>
                  )}
                </>
              )}
            </>
          ) : (
            <p>등록된 문제가 없습니다.</p>
          )}
        </div>
      )}
      <button
        type="button"
        className="counter test-toggle"
        onClick={handleToggleTest}
        disabled={!isStarted && !items.length}
      >
        {isStarted ? '테스트 끝내기' : '테스트 시작'}
      </button>
    </main>
  )
}

export default App
