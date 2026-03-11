import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { subjects } from '../data/subjects';
import { ArrowLeft, Brain, Send, HelpCircle, CheckCircle2, ChevronRight } from 'lucide-react';

export default function CaseStudyPage() {
  const { id } = useParams();
  const subject = subjects.find(s => s.id === id);
  
  const [caseStudy, setCaseStudy] = useState(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCase = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const { geminiService } = await import('../services/gemini');
        const data = await geminiService.generateCaseStudy(subject.title);
        setCaseStudy(data);
      } catch (err) {
        console.error(err);
        setError(err.message?.includes('429') 
          ? "Hệ thống đang quá tải (Quota Exceeded). Vui lòng đợi 1 phút và thử lại." 
          : "Không thể tải tình huống. Vui lòng thử lại.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchCase();
  }, [id, subject?.title]);

  const handleEvaluate = async () => {
    if (!userAnswer.trim()) return;
    setIsEvaluating(true);
    try {
      const { geminiService } = await import('../services/gemini');
      const response = await geminiService.chat(`Đây là câu trả lời của sinh viên cho tình huống pháp lý sau:
      Tình huống: ${caseStudy.scenario}
      Câu hỏi: ${caseStudy.questions.join(', ')}
      Câu trả lời của sinh viên: ${userAnswer}
      
      Hãy đánh giá câu trả lời này. Chỉ ra điểm đúng, điểm sai, các điều luật sinh viên còn thiếu. 
      Hãy chấm điểm trên thang điểm 10.`);
      setFeedback(response);
    } catch (error) {
      setFeedback('Không thể đánh giá lúc này. Vui lòng thử lại.');
    } finally {
      setIsEvaluating(false);
    }
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
      <div className="w-16 h-16 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
      <p className="text-emerald-700 font-medium">AI đang xây dựng tình huống pháp lý...</p>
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

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Link to={`/subject/${id}`} className="text-emerald-700 hover:text-emerald-900 font-medium flex items-center">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Quay lại
      </Link>

      <div className="flex items-center space-x-4">
        <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center">
          <Brain className="w-6 h-6 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-emerald-900">Giải quyết tình huống</h1>
          <p className="text-emerald-600 text-sm">{subject.title}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Scenario Section */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-emerald-100 space-y-6">
            <h2 className="text-xl font-bold text-emerald-900">{caseStudy.title}</h2>
            <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-800 text-sm leading-relaxed italic border-l-4 border-emerald-500">
              {caseStudy.scenario}
            </div>
            <div className="space-y-4">
              <h3 className="font-bold text-emerald-900 flex items-center">
                <HelpCircle className="w-4 h-4 mr-2 text-emerald-600" />
                Yêu cầu giải quyết:
              </h3>
              <ul className="space-y-2">
                {caseStudy.questions.map((q, i) => (
                  <li key={i} className="flex items-start space-x-2 text-emerald-800 text-sm">
                    <span className="font-bold text-emerald-600">{i + 1}.</span>
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <button 
            onClick={() => setShowKey(!showKey)}
            className="w-full py-3 rounded-2xl border-2 border-dashed border-emerald-200 text-emerald-600 font-bold hover:bg-emerald-50 transition-colors flex items-center justify-center"
          >
            {showKey ? 'Ẩn đáp án gợi ý' : 'Xem đáp án gợi ý từ AI'}
          </button>

          {showKey && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-emerald-900 text-white rounded-3xl p-8 shadow-xl"
            >
              <h3 className="font-bold mb-4 flex items-center">
                <CheckCircle2 className="w-5 h-5 mr-2 text-emerald-400" />
                Đáp án gợi ý
              </h3>
              <p className="text-emerald-100 text-sm leading-relaxed whitespace-pre-wrap">
                {caseStudy.suggestedKey}
              </p>
            </motion.div>
          )}
        </div>

        {/* Answer Section */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-emerald-100 flex flex-col h-full">
            <h3 className="text-lg font-bold text-emerald-900 mb-4">Bài làm của bạn</h3>
            <textarea
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Nhập lập luận pháp lý của bạn tại đây..."
              className="flex-1 w-full min-h-[300px] p-4 bg-emerald-50 rounded-2xl border-none focus:ring-2 focus:ring-emerald-500 outline-none text-emerald-900 text-sm resize-none"
            />
            <button
              onClick={handleEvaluate}
              disabled={isEvaluating || !userAnswer.trim()}
              className="mt-6 w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold hover:bg-emerald-700 disabled:opacity-50 flex items-center justify-center shadow-lg"
            >
              {isEvaluating ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
              ) : (
                <Send className="w-5 h-5 mr-2" />
              )}
              Gửi AI đánh giá
            </button>
          </div>

          {feedback && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl p-8 shadow-xl border-2 border-emerald-500 space-y-4"
            >
              <h3 className="font-bold text-emerald-900 flex items-center">
                <Brain className="w-5 h-5 mr-2 text-emerald-600" />
                AI Phản hồi & Chấm điểm
              </h3>
              <div className="prose prose-sm prose-emerald max-w-none text-emerald-800">
                {feedback}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
