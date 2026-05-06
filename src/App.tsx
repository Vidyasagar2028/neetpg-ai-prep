import { useMemo, useState } from 'react';
import { SUBJECTS, generateSession, unique } from './mockAi';
import type { MCQ, PersonalizationState, SessionStats, Subject, TopicPerformance } from './types';

type Mode = 'mixed' | 'subject' | 'rapid-revision' | 'wrong-review';

export function App() {
  const [mode, setMode] = useState<Mode>('mixed');
  const [subject, setSubject] = useState<Subject>('Medicine');
  const [count, setCount] = useState(50);
  const [questions, setQuestions] = useState<MCQ[]>([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [weakTopics, setWeakTopics] = useState<Set<string>>(new Set());
  const [history, setHistory] = useState<SessionStats[]>([]);
  const [seenSignatures, setSeenSignatures] = useState<string[]>([]);
  const [wrongSignatures, setWrongSignatures] = useState<string[]>([]);
  const [topicPerformance, setTopicPerformance] = useState<Record<string, TopicPerformance>>({});

  const q = questions[current];

  const stats = useMemo<SessionStats>(() => {
    const attempted = Object.keys(selected).length;
    const correct = questions.filter((item) => selected[item.id] === item.answerIndex).length;
    const accuracy = attempted ? Math.round((correct / attempted) * 100) : 0;
    return { attempted, correct, accuracy };
  }, [questions, selected]);

  const strongTopics = useMemo(() => Object.entries(topicPerformance)
    .filter(([, p]) => p.attempts >= 3 && p.correct / p.attempts >= 0.8)
    .map(([topic]) => topic), [topicPerformance]);

  const personalization: PersonalizationState = {
    seenSignatures,
    weakTopics: unique([...Array.from(weakTopics), ...wrongSignatures.map((s) => s.split('|')[1]).filter(Boolean)]),
    strongTopics,
    bookmarkedSignatures: questions.filter((item) => bookmarks.has(item.id)).map((item) => item.signature),
    wrongSignatures,
  };

  const start = () => {
    const generated = generateSession({
      mode,
      subject,
      count: Math.max(50, Math.min(100, count)),
      personalization,
    });
    setQuestions(generated);
    setCurrent(0);
    setSelected({});
    setSeenSignatures((prev) => unique([...prev, ...generated.map((x) => x.signature)]).slice(-600));
  };

  const answer = (index: number) => {
    if (!q || selected[q.id] !== undefined) return;
    setSelected((prev) => ({ ...prev, [q.id]: index }));
    const isCorrect = index === q.answerIndex;
    setTopicPerformance((prev) => {
      const old = prev[q.topic] ?? { attempts: 0, correct: 0 };
      return { ...prev, [q.topic]: { attempts: old.attempts + 1, correct: old.correct + (isCorrect ? 1 : 0) } };
    });
    if (!isCorrect) {
      setWeakTopics((prev) => new Set(prev).add(q.topic));
      setWrongSignatures((prev) => unique([q.signature, ...prev]).slice(0, 300));
    }
  };

  const finishSession = () => {
    setHistory((prev) => [stats, ...prev].slice(0, 15));
  };

  return (
    <main className="container">
      <header>
        <h1>NEET PG AI Active Recall</h1>
        <p>Private, lightweight revision engine with dynamic MCQ drills.</p>
      </header>

      <section className="panel controls">
        <select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
          <option value="mixed">Grand Test (Mixed Subjects)</option>
          <option value="subject">Subject Drill</option>
          <option value="rapid-revision">Rapid Revision</option>
          <option value="wrong-review">Wrong Question Review</option>
        </select>

        <select value={subject} onChange={(e) => setSubject(e.target.value as Subject)}>
          {SUBJECTS.map((subj) => <option key={subj}>{subj}</option>)}
        </select>

        <input type="number" min={50} max={100} value={count} onChange={(e) => setCount(Number(e.target.value))} />
        <button onClick={start}>Generate Session (50–100)</button>
      </section>

      <section className="panel dashboard">
        <div>Attempted: {stats.attempted}</div><div>Correct: {stats.correct}</div><div>Accuracy: {stats.accuracy}%</div>
        <div>Bookmarks: {bookmarks.size}</div><div>Weak topics: {weakTopics.size}</div>
      </section>

      {q && (
        <section className="panel mcq">
          <small>{q.subject} • {q.topic} • {q.style} • Q {current + 1}/{questions.length}</small>
          <h2>{q.stem}</h2>
          <div className="options">
            {q.options.map((opt, idx) => {
              const chosen = selected[q.id] === idx;
              const solved = selected[q.id] !== undefined;
              const isCorrect = idx === q.answerIndex;
              return (
                <button
                  key={opt}
                  onClick={() => answer(idx)}
                  className={solved ? (isCorrect ? 'correct' : chosen ? 'wrong' : '') : ''}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {selected[q.id] !== undefined && (
            <article className="explanation">
              <p><b>Why correct:</b> {q.explanation}</p>
              <ul>{q.wrongOptionRationales.map((r) => <li key={r}>{r}</li>)}</ul>
              <p><b>Exam pearl:</b> {q.examPearl}</p>
            </article>
          )}

          <div className="actions">
            <button onClick={() => setBookmarks((prev) => new Set(prev).add(q.id))}>Bookmark</button>
            <button onClick={() => setCurrent((c) => Math.max(0, c - 1))}>Prev</button>
            <button onClick={() => setCurrent((c) => Math.min(questions.length - 1, c + 1))}>Next</button>
            <button onClick={finishSession}>Save Session</button>
          </div>
        </section>
      )}

      <section className="panel">
        <h3>Session History</h3>
        {history.length === 0 ? <p>No sessions saved yet.</p> : history.map((h, i) => <p key={i}>#{i + 1}: {h.correct}/{h.attempted} ({h.accuracy}%)</p>)}
      </section>
    </main>
  );
}
