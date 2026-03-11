import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { FileText, Search, RefreshCw, ExternalLink, Book, ShieldAlert } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function LegalLibrary() {
  const [searchQuery, setSearchQuery] = useState('');
  const [updates, setUpdates] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const legalCodes = [
    { title: 'Bộ luật Dân sự 2015', id: 'blds-2015', status: 'Đang có hiệu lực' },
    { title: 'Bộ luật Tố tụng Dân sự 2015', id: 'blttds-2015', status: 'Đang có hiệu lực' },
    { title: 'Luật Đất đai 2024', id: 'ldd-2024', status: 'Mới cập nhật' },
    { title: 'Luật Nhà ở 2023', id: 'lno-2023', status: 'Đang có hiệu lực' },
    { title: 'Luật Kinh doanh Bất động sản 2023', id: 'lkdbds-2023', status: 'Đang có hiệu lực' },
  ];

  const fetchUpdates = async () => {
    setIsLoading(true);
    try {
      const { geminiService } = await import('../services/gemini');
      const response = await geminiService.chat(`Hãy cập nhật các thay đổi mới nhất hoặc các văn bản hướng dẫn mới liên quan đến Luật Dân sự Việt Nam trong năm 2024 và 2025. 
      Tập trung vào:
      - Các Nghị quyết của Hội đồng Thẩm phán.
      - Các Thông tư liên tịch mới.
      - Các điểm mới của Luật Đất đai 2024 ảnh hưởng đến giao dịch dân sự.
      Yêu cầu trình bày bằng Markdown, có tiêu đề rõ ràng.`);
      setUpdates(response);
    } catch (error) {
      setUpdates('Không thể tải thông tin cập nhật. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUpdates();
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-emerald-900">Thư viện & Cập nhật Pháp luật</h1>
          <p className="text-emerald-600">Tra cứu các bộ luật và cập nhật các quy định mới nhất.</p>
        </div>
        <button 
          onClick={fetchUpdates}
          disabled={isLoading}
          className="flex items-center space-x-2 bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Cập nhật mới</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Legal Codes List */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-emerald-100">
            <h3 className="text-lg font-bold text-emerald-900 mb-4 flex items-center">
              <Book className="w-5 h-5 mr-2 text-emerald-600" />
              Văn bản quy phạm pháp luật
            </h3>
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
              <input 
                type="text" 
                placeholder="Tìm kiếm bộ luật..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-emerald-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              {legalCodes.filter(c => c.title.toLowerCase().includes(searchQuery.toLowerCase())).map((code) => (
                <div key={code.id} className="p-3 rounded-xl hover:bg-emerald-50 border border-transparent hover:border-emerald-100 transition-all group">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-bold text-emerald-900">{code.title}</span>
                    <ExternalLink className="w-3 h-3 text-emerald-300 group-hover:text-emerald-600 transition-colors" />
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    code.status === 'Mới cập nhật' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {code.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100">
            <div className="flex items-center space-x-2 text-amber-800 font-bold mb-2">
              <ShieldAlert className="w-5 h-5" />
              <span>Lưu ý quan trọng</span>
            </div>
            <p className="text-xs text-amber-700 leading-relaxed">
              Luôn đối chiếu với văn bản gốc trên Cổng thông tin điện tử Chính phủ hoặc Công báo để đảm bảo tính chính xác tuyệt đối trong nghiên cứu và áp dụng pháp luật.
            </p>
          </div>
        </div>

        {/* AI Updates Section */}
        <div className="lg:col-span-2">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-emerald-100 min-h-[600px]">
            <div className="flex items-center space-x-2 mb-6">
              <RefreshCw className="w-6 h-6 text-emerald-600" />
              <h2 className="text-xl font-bold text-emerald-900">Điểm mới & Hướng dẫn mới nhất</h2>
            </div>

            {isLoading ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-4 bg-emerald-50 rounded w-3/4"></div>
                <div className="h-4 bg-emerald-50 rounded w-full"></div>
                <div className="h-4 bg-emerald-50 rounded w-5/6"></div>
                <div className="h-4 bg-emerald-50 rounded w-full"></div>
                <div className="h-4 bg-emerald-50 rounded w-2/3"></div>
              </div>
            ) : (
              <div className="prose prose-emerald max-w-none">
                <ReactMarkdown>{updates}</ReactMarkdown>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
