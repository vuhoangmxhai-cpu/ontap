import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { subjects } from '../data/subjects';
import { useApp } from '../context/AppContext';
import { ArrowLeft, CheckCircle2, XCircle, HelpCircle, ChevronRight, Trophy, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function QuizPage() {
  const { id } = useParams();
  const subject = subjects.find(s => s.id === id);
  const { updateProgress } = useApp();

  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchQuiz = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const { geminiService } = await import('../services/gemini');
        const data = await geminiService.generateQuiz(subject.title);
        if (Array.isArray(data) && data.length > 0) {
          setQuestions(data);
        } else {
          throw new Error("Không thể tạo câu hỏi trắc nghiệm.");
        }
      } catch (err) {
        console.error(err);
        setError(err.message?.includes('429') 
          ? "Hệ thống đang quá tải (Quota Exceeded). Vui lòng đợi 1 phút và thử lại." 
          : "Không thể tải đề thi. Vui lòng thử lại.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchQuiz();
  }, [id, subject?.title]);

  const handleOptionSelect = (idx) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);
    
    if (idx === questions[currentIdx].answer) {
      setScore(prev => prev + 1);
    }
  };

  const nextQuestion = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsFinished(true);
      const finalScore = Math.round((score / questions.length) * 100);
      updateProgress(id, finalScore);
      if (finalScore >= 80) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    }
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
      <div className="w-16 h-16 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
      <p className="text-emerald-700 font-medium">AI đang soạn đề thi cho bạn...</p>
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center px-4">
      <div className="bg-rose-50 p-6 rounded-3xl border border-rose-100 max-w-md">
        <p className="text-rose-800 font-medium mb-4">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="bg-rose-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-rose-700 transition-colors"
        >
          Thử lại
        </button>
      </div>
      <Link to={`/subject/${id}`} className="text-emerald-700 font-medium hover:underline">
        Quay lại học phần
      </Link>
    </div>
  );

  if (isFinished) return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-2xl mx-auto bg-white rounded-3xl p-12 shadow-xl text-center space-y-8"
    >
      <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
        <Trophy className="w-12 h-12 text-emerald-600" />
      </div>
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-emerald-900">Kết quả bài tập</h2>
        <p className="text-emerald-600">{subject.title}</p>
      </div>
      
      <div className="text-6xl font-black text-emerald-900">
        {Math.round((score / questions.length) * 100)}%
      </div>
      
      <p className="text-emerald-700">
        Bạn đã trả lời đúng {score}/{questions.length} câu hỏi.
        {score === questions.length ? ' Tuyệt vời! Bạn đã nắm vững kiến thức.' : ' Hãy tiếp tục ôn tập để đạt kết quả tốt hơn.'}
      </p>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button 
          onClick={() => window.location.reload()}
          className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 flex items-center justify-center"
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          Làm lại đề mới
        </button>
        <Link 
          to={`/subject/${id}`}
          className="bg-emerald-50 text-emerald-900 px-8 py-3 rounded-xl font-bold hover:bg-emerald-100 flex items-center justify-center"
        >
          Quay lại học phần
        </Link>
      </div>
    </motion.div>
  );

  const currentQ = questions[currentIdx];

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <Link to={`/subject/${id}`} className="text-emerald-700 hover:text-emerald-900 font-medium flex items-center">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Thoát
        </Link>
        <div className="text-emerald-900 font-bold">
          Câu {currentIdx + 1} / {questions.length}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 bg-emerald-100 rounded-full overflow-hidden">
        <motion.div 
          className="h-full bg-emerald-600"
          initial={{ width: 0 }}
          animate={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
        />
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-sm border border-emerald-100 space-y-8">
        <h3 className="text-xl font-bold text-emerald-900 leading-relaxed">
          {currentQ.question}
        </h3>

        <div className="grid gap-4">
          {currentQ.options.map((option, i) => {
            let statusClass = "border-emerald-100 hover:bg-emerald-50 hover:border-emerald-300";
            if (isAnswered) {
              if (i === currentQ.answer) statusClass = "bg-emerald-100 border-emerald-500 text-emerald-900 ring-2 ring-emerald-500";
              else if (i === selectedOption) statusClass = "bg-rose-50 border-rose-500 text-rose-900 ring-2 ring-rose-500";
              else statusClass = "opacity-50 border-emerald-100";
            }

            return (
              <button
                key={i}
                onClick={() => handleOptionSelect(i)}
                disabled={isAnswered}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between group ${statusClass}`}
              >
                <span className="font-medium">{option}</span>
                {isAnswered && i === currentQ.answer && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                {isAnswered && i === selectedOption && i !== currentQ.answer && <XCircle className="w-5 h-5 text-rose-600" />}
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {isAnswered && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-100">
                <div className="flex items-center text-emerald-900 font-bold mb-2">
                  <HelpCircle className="w-4 h-4 mr-2" />
                  Giải thích
                </div>
                <p className="text-emerald-800 text-sm leading-relaxed">
                  {currentQ.explanation}
                </p>
              </div>
              
              <button
                onClick={nextQuestion}
                className="w-full bg-emerald-900 text-white py-4 rounded-2xl font-bold hover:bg-emerald-800 transition-all flex items-center justify-center"
              >
                {currentIdx === questions.length - 1 ? 'Hoàn thành' : 'Tiếp tục'}
                <ChevronRight className="w-5 h-5 ml-2" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
