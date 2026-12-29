import { useRef, useState } from 'react'
import './App.css'

function App() {
  const [questionValue, setQuestionValue] = useState('')
  const [answerValue, setAnswerValue] = useState('')
  const [items, setItems] = useState([])
  const [isStarted, setIsStarted] = useState(false)
  const [testIndex, setTestIndex] = useState(0)
  const [userAnswer, setUserAnswer] = useState('')
  const [isSubmitted, setIsSubmitted] = useState(false)
  const nextItemId = useRef(0)
  const uploadInputRef = useRef(null)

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
    setTestIndex(0)
    setUserAnswer('')
    setIsSubmitted(false)
    setIsStarted(true)
  }

  function handleToggleTest() {
    if (isStarted) {
      setIsStarted(false)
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
    if (testIndex >= items.length - 1) return
    setTestIndex((currentIndex) => currentIndex + 1)
    setUserAnswer('')
    setIsSubmitted(false)
  }

  return (
    <main className="app-container">
      <h1>ddd</h1>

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
          {items[testIndex] ? (
            <>
              <p>Q. {items[testIndex].question}</p>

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
                  <p>정답: {items[testIndex].answer}</p>
                  {testIndex < items.length - 1 && (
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
        className="counter"
        onClick={handleToggleTest}
        disabled={!isStarted && !items.length}
      >
        {isStarted ? '끝내기' : '시작'}
      </button>
    </main>
  )
}

export default App
