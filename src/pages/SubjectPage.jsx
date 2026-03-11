import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { subjects } from '../data/subjects';
import { BookOpen, HelpCircle, FileText, Brain, ArrowLeft, ChevronRight, Star } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function SubjectPage() {
  const { id } = useParams();
  const subject = subjects.find(s => s.id === id);
  const [theory, setTheory] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTheory = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const { geminiService } = await import('../services/gemini');
        const response = await geminiService.chat(`Hãy tóm tắt các kiến thức trọng tâm của học phần "${subject.title}" trong Luật Dân sự Việt Nam. 
        Yêu cầu:
        - Sử dụng Markdown.
        - Trích dẫn các điều luật quan trọng.
        - Chia thành các mục: Khái niệm, Đặc điểm, Nội dung chính.`);
        setTheory(response);
      } catch (err) {
        console.error(err);
        setError(err.message?.includes('429') 
          ? "Hệ thống đang quá tải (Quota Exceeded). Vui lòng đợi 1 phút và thử lại." 
          : "Không thể tải nội dung lý thuyết. Vui lòng thử lại.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchTheory();
  }, [id, subject?.title]);

  if (!subject) return <div>Không tìm thấy học phần.</div>;

  return (
    <div className="space-y-8">
      <Link to="/" className="inline-flex items-center text-emerald-700 hover:text-emerald-900 font-medium">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Quay lại
      </Link>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-emerald-900">{subject.title}</h1>
          <p className="text-emerald-600">{subject.description}</p>
        </div>
        <div className="flex space-x-2">
          <Link to={`/quiz/${id}`} className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-emerald-700 shadow-md flex items-center">
            <HelpCircle className="w-4 h-4 mr-2" />
            Làm bài tập
          </Link>
          <Link to={`/case-study/${id}`} className="bg-white text-emerald-900 border border-emerald-200 px-6 py-2 rounded-xl font-bold hover:bg-emerald-50 shadow-sm flex items-center">
            <Brain className="w-4 h-4 mr-2" />
            Giải tình huống
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Theory Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-emerald-100">
            <div className="flex items-center space-x-2 mb-6">
              <BookOpen className="w-6 h-6 text-emerald-600" />
              <h2 className="text-xl font-bold text-emerald-900">Tóm tắt lý thuyết</h2>
            </div>
            
            {isLoading ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-4 bg-emerald-50 rounded w-3/4"></div>
                <div className="h-4 bg-emerald-50 rounded w-full"></div>
                <div className="h-4 bg-emerald-50 rounded w-5/6"></div>
                <div className="h-4 bg-emerald-50 rounded w-full"></div>
              </div>
            ) : error ? (
              <div className="p-6 bg-rose-50 rounded-2xl border border-rose-100 text-center">
                <p className="text-rose-800 text-sm mb-4">{error}</p>
                <button 
                  onClick={() => window.location.reload()}
                  className="bg-rose-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-rose-700"
                >
                  Thử lại
                </button>
              </div>
            ) : (
              <div className="prose prose-emerald max-w-none prose-headings:text-emerald-900 prose-p:text-emerald-800 prose-strong:text-emerald-900 prose-li:text-emerald-800">
                <ReactMarkdown>{theory}</ReactMarkdown>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Flashcards Preview */}
          <div className="bg-emerald-900 text-white rounded-3xl p-6 shadow-lg">
            <h3 className="text-lg font-bold mb-4 flex items-center">
              <Star className="w-5 h-5 mr-2 text-yellow-400" />
              Flashcards
            </h3>
            <p className="text-emerald-300 text-sm mb-6">
              Ôn tập nhanh các khái niệm bằng thẻ ghi nhớ.
            </p>
            <Link to={`/flashcards/${id}`} className="block w-full text-center bg-emerald-700 hover:bg-emerald-600 py-3 rounded-xl font-bold transition-colors">
              Bắt đầu Flashcards
            </Link>
          </div>

          {/* Quick Links */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-emerald-100">
            <h3 className="text-lg font-bold text-emerald-900 mb-4">Tài liệu liên quan</h3>
            <div className="space-y-3">
              {[
                'Bộ luật Dân sự 2015',
                'Nghị quyết hướng dẫn thi hành',
                'Án lệ tiêu biểu',
                'Đề thi các năm trước'
              ].map((item, i) => (
                <button key={i} className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-emerald-50 text-emerald-800 text-sm transition-colors group">
                  <div className="flex items-center">
                    <FileText className="w-4 h-4 mr-3 text-emerald-500" />
                    <span>{item}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
