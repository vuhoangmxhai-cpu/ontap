import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { subjects } from '../data/subjects';
import { ArrowLeft, RotateCcw, ChevronLeft, ChevronRight, Star } from 'lucide-react';

export default function FlashcardPage() {
  const { id } = useParams();
  const subject = subjects.find(s => s.id === id);
  
  const [cards, setCards] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCards = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const { geminiService } = await import('../services/gemini');
        const response = await geminiService.chat(`Hãy tạo 10 thẻ ghi nhớ (flashcards) cho học phần "${subject.title}" trong Luật Dân sự Việt Nam.
        Mỗi thẻ gồm: Mặt trước (Khái niệm/Câu hỏi ngắn), Mặt sau (Định nghĩa/Câu trả lời ngắn gọn kèm điều luật).
        Trả về DUY NHẤT định dạng JSON (không kèm văn bản khác):
        [
          {"front": "...", "back": "..."}
        ]`);
        
        const jsonMatch = response.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const parsedCards = JSON.parse(jsonMatch[0]);
          if (Array.isArray(parsedCards) && parsedCards.length > 0) {
            setCards(parsedCards);
          } else {
            throw new Error("Không có dữ liệu thẻ ghi nhớ.");
          }
        } else {
          throw new Error("Định dạng dữ liệu không hợp lệ.");
        }
      } catch (err) {
        console.error(err);
        setError(err.message?.includes('429') 
          ? "Hệ thống đang quá tải (Quota Exceeded). Vui lòng đợi 1 phút và thử lại." 
          : "Không thể tải thẻ ghi nhớ. Vui lòng thử lại.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchCards();
  }, [id, subject?.title]);

  const nextCard = () => {
    if (cards.length === 0) return;
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIdx((prev) => (prev + 1) % cards.length);
    }, 150);
  };

  const prevCard = () => {
    if (cards.length === 0) return;
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIdx((prev) => (prev - 1 + cards.length) % cards.length);
    }, 150);
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
      <div className="w-16 h-16 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
      <p className="text-emerald-700 font-medium">AI đang chuẩn bị thẻ ghi nhớ cho bạn...</p>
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

  if (cards.length === 0) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <p className="text-emerald-700 font-medium mb-4">Không có thẻ ghi nhớ nào được tạo.</p>
      <Link to={`/subject/${id}`} className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold">
        Quay lại
      </Link>
    </div>
  );

  const currentCard = cards[currentIdx];

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <Link to={`/subject/${id}`} className="text-emerald-700 hover:text-emerald-900 font-medium flex items-center">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Quay lại
        </Link>
        <div className="text-emerald-900 font-bold">
          Thẻ {currentIdx + 1} / {cards.length}
        </div>
      </div>

      {/* Flashcard Container */}
      <div className="perspective-1000 h-[400px] w-full cursor-pointer" onClick={() => setIsFlipped(!isFlipped)}>
        <motion.div
          className="relative w-full h-full transition-all duration-500 preserve-3d"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
        >
          {/* Front */}
          <div className="absolute inset-0 backface-hidden bg-white rounded-3xl shadow-xl border-2 border-emerald-100 flex flex-col items-center justify-center p-12 text-center">
            <div className="absolute top-6 left-6 text-emerald-300">
              <Star className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-emerald-900 leading-relaxed">
              {currentCard?.front || "Đang tải..."}
            </h3>
            <p className="mt-8 text-emerald-400 text-sm font-medium uppercase tracking-widest">
              Chạm để xem đáp án
            </p>
          </div>

          {/* Back */}
          <div className="absolute inset-0 backface-hidden bg-emerald-900 rounded-3xl shadow-xl flex flex-col items-center justify-center p-12 text-center rotate-y-180">
            <div className="absolute top-6 left-6 text-emerald-700">
              <Star className="w-6 h-6 fill-emerald-700" />
            </div>
            <p className="text-xl text-emerald-50 leading-relaxed">
              {currentCard?.back || "Đang tải..."}
            </p>
            <p className="mt-8 text-emerald-400 text-sm font-medium uppercase tracking-widest">
              Chạm để quay lại
            </p>
          </div>
        </motion.div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center space-x-6">
        <button
          onClick={(e) => { e.stopPropagation(); prevCard(); }}
          className="p-4 bg-white rounded-full shadow-md hover:bg-emerald-50 text-emerald-600 transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); setIsFlipped(!isFlipped); }}
          className="p-4 bg-emerald-600 rounded-full shadow-lg hover:bg-emerald-700 text-white transition-transform hover:scale-110"
        >
          <RotateCcw className="w-6 h-6" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); nextCard(); }}
          className="p-4 bg-white rounded-full shadow-md hover:bg-emerald-50 text-emerald-600 transition-colors"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      <div className="text-center text-emerald-500 text-sm">
        Mẹo: Sử dụng Flashcards hàng ngày để ghi nhớ các điều luật lâu hơn.
      </div>
    </div>
  );
}
