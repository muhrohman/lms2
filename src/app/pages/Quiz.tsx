import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router'; // sesuaikan jika menggunakan react-router-dom
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { apiFetch } from '../../utils/api';

export function Quiz() {
  const currentUserId = localStorage.getItem('userId') || 'guest';
  const QUIZ_DURATION = 120; // 120 detik (2 menit)

  const [searchParams] = useSearchParams();
  const moduleId = searchParams.get('moduleId');

  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [timeLeft, setTimeLeft] = useState(QUIZ_DURATION);
  const [timeUp, setTimeUp] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (moduleId) {
      setIsLoading(true);
      apiFetch(`/api/questions?moduleId=${moduleId}`)
        .then((res) => res.json())
        .then((data) => {
          const fetchedQuestions = data.data || [];
          setQuestions(fetchedQuestions);
          setAnswers(new Array(fetchedQuestions.length).fill(null));
        })
        .catch((err) => console.error('Error fetching questions:', err))
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, [moduleId]);

  useEffect(() => {
    if (showResults) return;
    if (timeLeft <= 0) {
      setTimeUp(true);
      setShowResults(true);
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, showResults]);

  const handleAnswer = (optionIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = optionIndex;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = () => {
    const unanswered = answers.filter((a) => a === null).length;
    if (unanswered > 0) {
      alert(`Masih ada ${unanswered} soal yang belum dijawab`);
      return;
    }
    setShowResults(true);
  };

  const correctCount = answers.filter((answer, index) => questions[index] && answer === questions[index].correct_answer_index).length;
  const passed = questions.length > 0 && correctCount === questions.length && !timeUp;

  useEffect(() => {
    if (showResults && passed && moduleId) {
      localStorage.setItem(`quiz_passed_module_${currentUserId}_${moduleId}`, 'true');
    }
  }, [showResults, passed, moduleId]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="page-content flex items-center justify-center min-h-full py-12">
        <p style={{ color: 'var(--text-secondary)' }}>Loading questions...</p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="page-content flex items-center justify-center min-h-[50vh] flex-col space-y-4">
        <AlertCircle className="w-16 h-16 opacity-50" style={{ color: 'var(--text-secondary)' }} />
        <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Kuis Belum Tersedia</h2>
        <p style={{ color: 'var(--text-secondary)' }} className="text-center">Admin belum menambahkan soal untuk modul ini.</p>
        <Link to="/learning" className="px-6 py-2 rounded-lg bg-primary text-primary-foreground font-bold hover:opacity-90">
          Kembali ke Modul
        </Link>
      </div>
    );
  }

  if (showResults) {
    // Mencari detail soal yang salah (Nomor, Pertanyaan, dan Jawaban User)
    const wrongQuestionsDetail = answers
      .map((answer, index) => {
        if (answer === null || answer !== questions[index]?.correct_answer_index) {
          return {
            number: index + 1,
            question: questions[index]?.question,
            userAnswer: answer !== null ? questions[index]?.options[answer] : 'Tidak dijawab',
          };
        }
        return null;
      })
      .filter((item) => item !== null);

    return (
      <div className="page-content flex flex-col items-center justify-center min-h-full py-12">
        <div className="max-w-2xl w-full space-y-6">
          <div className="bg-card p-8 rounded-xl border border-border text-center space-y-6">

            {/* Header Hasil */}
            {passed ? (
              <>
                <div className="w-20 h-20 mx-auto rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--success-light)' }}>
                  <CheckCircle2 className="w-12 h-12" style={{ color: 'var(--success)' }} />
                </div>
                <div>
                  <h1 className="mb-2 text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Selamat! Anda Lulus! 🎉</h1>
                  <p style={{ color: 'var(--text-secondary)' }}>Anda berhasil menjawab semua pertanyaan dengan benar</p>
                </div>
              </>
            ) : (
              <>
                <div className="w-20 h-20 mx-auto rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--error-light)' }}>
                  <XCircle className="w-12 h-12" style={{ color: 'var(--error)' }} />
                </div>
                <div>
                  <h1 className="mb-2 text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{timeUp ? 'Waktu Habis ⏰' : 'Belum Lulus'}</h1>
                  <p style={{ color: 'var(--text-secondary)' }}>Anda menjawab {correctCount} dari {questions.length} pertanyaan dengan benar</p>
                </div>
              </>
            )}

            {/* Kotak Skor */}
            <div className="p-6 rounded-xl" style={{ backgroundColor: 'var(--muted)' }}>
              <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Skor Anda</p>
              <p className="font-bold" style={{ fontSize: '2.5rem', lineHeight: 1, color: 'var(--text-primary)' }}>
                {correctCount}/{questions.length}
              </p>
              <p className="text-sm mt-3 font-medium" style={{ color: 'var(--text-secondary)' }}>
                {passed ? 'Nilai: 100%' : `Nilai: ${((correctCount / questions.length) * 100).toFixed(0)}%`}
              </p>
            </div>

            {/* Area Pemberitahuan Detail Soal Salah */}
            {!passed && wrongQuestionsDetail.length > 0 && (
              <div
                className="p-6 rounded-xl flex flex-col items-start gap-4 text-left border"
                style={{
                  backgroundColor: 'var(--error-light)',
                  borderColor: 'rgba(239, 68, 68, 0.2)' // border tipis kemerahan
                }}
              >
                <div className="flex items-center gap-2" style={{ color: 'var(--error)' }}>
                  <AlertCircle className="w-6 h-6" />
                  <span className="font-bold text-lg">Evaluasi Kuis</span>
                </div>

                <p className="text-sm" style={{ color: 'var(--text-primary)' }}>
                  Kuis hanya dapat dilakukan satu kali. Silakan pelajari kembali materi Anda karena terdapat kesalahan pada pertanyaan berikut:
                </p>

                <div className="w-full space-y-3 mt-2">
                  {wrongQuestionsDetail.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-lg border bg-white dark:bg-gray-800/50"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <p className="font-medium text-sm mb-2" style={{ color: 'var(--text-primary)' }}>
                        <span className="opacity-70 mr-1">Soal {item.number}:</span>
                        {item.question}
                      </p>
                      <div className="flex items-start gap-2 text-sm" style={{ color: 'var(--error)' }}>
                        <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <span>Jawaban Anda: <strong>{item.userAnswer}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tombol Navigasi Akhir (Tanpa Coba Lagi) */}
            <div className="flex flex-wrap gap-3 justify-center pt-4">
              {passed && (
                <Link to="/learning" className="px-6 py-3 rounded-xl font-medium" style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}>
                  Modul Berikutnya
                </Link>
              )}
              <Link to="/learning" className="px-6 py-3 rounded-xl font-medium border border-border transition-colors hover:bg-muted" style={{ color: 'var(--text-primary)' }}>
                Kembali ke Pembelajaran
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content flex items-center justify-center min-h-full py-12">
      <div className="max-w-3xl w-full space-y-6">

        {/* TIMER & HEADER */}
        <div className="bg-card p-4 rounded-xl border border-border">
          <div className="flex items-center justify-between">
            <Link to="/learning" className="w-10 h-10 flex items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors" style={{ color: 'var(--text-primary)' }}>
              ✕
            </Link>
            <div className="text-center">
              <h2 className="font-semibold text-lg" style={{ color: 'var(--text-primary)' }}>Quiz</h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Tools & Environment Setup</p>
            </div>
            <div className="text-right">
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Waktu Tersisa</p>
              <span className="font-bold text-xl" style={{ color: timeLeft <= 10 ? 'var(--error)' : 'var(--primary)' }}>
                {formatTime(timeLeft)}
              </span>
            </div>
          </div>
        </div>

        {/* PROGRESS */}
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span style={{ color: 'var(--text-secondary)' }}>Progress Quiz</span>
            <span style={{ color: 'var(--text-secondary)' }}>{answers.filter((a) => a !== null).length}/{questions.length}</span>
          </div>
          <div className="flex items-center gap-2">
            {questions.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentQuestion(index)}
                className="flex-1 h-3 rounded-full transition-all"
                style={{
                  backgroundColor: answers[index] !== null ? 'var(--success)' : index === currentQuestion ? 'var(--primary)' : 'var(--border)'
                }}
              />
            ))}
          </div>
        </div>

        {/* QUESTION CARD */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="px-6 py-4 border-b border-border" style={{ backgroundColor: 'var(--muted)' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Pertanyaan {currentQuestion + 1} dari {questions.length}</p>
                <h3 className="mt-1 text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>{questions[currentQuestion].question}</h3>
              </div>
              <div
                className="px-3 py-1 rounded-full text-xs font-medium"
                style={{
                  backgroundColor: answers[currentQuestion] !== null ? 'var(--success-light)' : 'var(--warning-light)',
                  color: answers[currentQuestion] !== null ? 'var(--success)' : 'var(--warning)'
                }}
              >
                {answers[currentQuestion] !== null ? '✓ Terjawab' : '○ Belum Dijawab'}
              </div>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {questions[currentQuestion].options.map((option, index) => {
              const isSelected = answers[currentQuestion] === index;
              return (
                <button
                  key={index}
                  onClick={() => handleAnswer(index)}
                  className="w-full p-4 rounded-xl border text-left transition-all"
                  style={{
                    borderWidth: '2px',
                    borderColor: isSelected ? 'var(--primary)' : 'var(--border)',
                    backgroundColor: isSelected ? 'var(--primary-light)' : 'transparent',
                  }}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-6 h-6 rounded-full flex items-center justify-center border-2" style={{ borderColor: isSelected ? 'var(--primary)' : 'var(--border)' }}>
                      {isSelected && <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--primary)' }} />}
                    </div>
                    <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{option}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* NAVIGATION BUTTONS */}
        <div className="grid grid-cols-3 gap-4 items-center">
          <div>
            <button onClick={handlePrevious} disabled={currentQuestion === 0} className="w-full px-6 py-3 rounded-xl font-medium border border-border hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              ← Sebelumnya
            </button>
          </div>

          <div className="flex flex-col items-center gap-3">
            <div className="flex flex-wrap justify-center gap-2">
              {questions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentQuestion(index)}
                  className="w-10 h-10 rounded-lg font-medium transition-colors"
                  style={{
                    backgroundColor: index === currentQuestion ? 'var(--primary)' : answers[index] !== null ? 'var(--success)' : 'var(--muted)',
                    color: index === currentQuestion || answers[index] !== null ? '#fff' : 'var(--text-primary)'
                  }}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            {currentQuestion < questions.length - 1 ? (
              <button onClick={handleNext} className="px-6 py-3 rounded-xl font-medium transition-colors" style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}>
                Selanjutnya →
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={answers.some((a) => a === null)}
                className="px-6 py-3 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: 'var(--success)', color: 'var(--success-foreground)' }}
              >
                Submit Quiz
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
