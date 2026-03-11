import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Gavel, BookOpen, LayoutDashboard, MessageSquare, Menu, X, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Layout({ children }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Trang chủ', icon: BookOpen },
    { path: '/library', label: 'Thư viện luật', icon: FileText },
    { path: '/dashboard', label: 'Tiến độ', icon: LayoutDashboard },
  ];

  return (
    <div className="min-h-screen bg-emerald-50 text-emerald-950 font-sans">
      {/* Navigation */}
      <nav className="bg-emerald-900 text-white sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link to="/" className="flex items-center space-x-2">
              <Gavel className="w-8 h-8 text-emerald-400" />
              <span className="font-bold text-xl tracking-tight hidden sm:block">
                DThU - Ôn tập luật dân sự 2026
              </span>
              <span className="font-bold text-xl tracking-tight sm:hidden">
                DThU Law
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex space-x-8">
              {[
                { path: '/', label: 'Trang chủ', icon: BookOpen },
                { path: '/library', label: 'Thư viện luật', icon: FileText },
                { path: '/dashboard', label: 'Tiến độ', icon: LayoutDashboard },
              ].map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === item.path
                      ? 'bg-emerald-800 text-emerald-400'
                      : 'hover:bg-emerald-800 hover:text-emerald-300'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 rounded-md hover:bg-emerald-800 focus:outline-none"
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-emerald-800 border-t border-emerald-700"
            >
              <div className="px-2 pt-2 pb-3 space-y-1">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center space-x-2 px-3 py-2 rounded-md text-base font-medium hover:bg-emerald-700"
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* AI Tutor Floating Button */}
      <AITutorPanel />
    </div>
  );
}

function AITutorPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Chào bạn! Tôi là Trợ lý Luật Dân sự DThU. Bạn cần tôi giải đáp điều luật nào hôm nay?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const { geminiService } = await import('../services/gemini');
      const response = await geminiService.chat(input, messages.slice(-5).map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      })));
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Xin lỗi, tôi gặp sự cố khi kết nối. Vui lòng thử lại sau.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-emerald-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:bg-emerald-700 transition-transform hover:scale-110 z-40"
      >
        <MessageSquare className="w-6 h-6" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed bottom-24 right-6 w-full max-w-md bg-white rounded-2xl shadow-2xl z-50 overflow-hidden border border-emerald-100 flex flex-col h-[600px]"
          >
            <div className="bg-emerald-900 p-4 text-white flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                  <Gavel className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">AI Legal Tutor</h3>
                  <p className="text-[10px] text-emerald-300">Đại học Đồng Tháp</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="hover:bg-emerald-800 p-1 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-emerald-50/30">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                    msg.role === 'user' 
                      ? 'bg-emerald-600 text-white rounded-tr-none' 
                      : 'bg-white text-emerald-950 shadow-sm border border-emerald-100 rounded-tl-none'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white p-3 rounded-2xl shadow-sm border border-emerald-100 animate-pulse flex space-x-1">
                    <div className="w-2 h-2 bg-emerald-300 rounded-full"></div>
                    <div className="w-2 h-2 bg-emerald-300 rounded-full"></div>
                    <div className="w-2 h-2 bg-emerald-300 rounded-full"></div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-white border-t border-emerald-100">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Hỏi về Điều luật, tình huống..."
                  className="flex-1 bg-emerald-50 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
                <button
                  onClick={handleSend}
                  disabled={isLoading}
                  className="bg-emerald-600 text-white p-2 rounded-xl hover:bg-emerald-700 disabled:opacity-50"
                >
                  <MessageSquare className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
