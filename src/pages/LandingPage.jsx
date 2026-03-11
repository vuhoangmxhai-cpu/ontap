import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { subjects } from '../data/subjects';
import * as LucideIcons from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center space-y-6 py-12">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-6xl font-extrabold text-emerald-900 tracking-tight"
        >
          DThU - Ôn tập luật dân sự <br /> 
          <span className="text-emerald-600 font-medium text-2xl md:text-3xl block mt-2">Thông minh & Hiệu quả</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-lg text-emerald-700 max-w-2xl mx-auto"
        >
          Nền tảng hỗ trợ sinh viên Luật Đại học Đồng Tháp chinh phục các học phần Luật Dân sự với sự hỗ trợ của Trí tuệ nhân tạo.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center space-x-4"
        >
          <Link to="/dashboard" className="bg-emerald-900 text-white px-8 py-3 rounded-full font-bold hover:bg-emerald-800 transition-all shadow-lg">
            Xem tiến độ
          </Link>
          <a href="#subjects" className="bg-white text-emerald-900 border-2 border-emerald-900 px-8 py-3 rounded-full font-bold hover:bg-emerald-50 transition-all">
            Bắt đầu học
          </a>
        </motion.div>
      </section>

      {/* Subjects Grid */}
      <section id="subjects" className="space-y-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-emerald-900">Danh mục học phần</h2>
          <div className="h-1 flex-1 mx-4 bg-emerald-100 rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((subject, index) => {
            const Icon = LucideIcons[subject.icon] || LucideIcons.Book;
            return (
              <motion.div
                key={subject.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link
                  to={`/subject/${subject.id}`}
                  className="group block bg-white p-6 rounded-2xl shadow-sm border border-emerald-100 hover:shadow-xl hover:border-emerald-300 transition-all h-full"
                >
                  <div className={`w-12 h-12 rounded-xl bg-${subject.color}-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className={`w-6 h-6 text-${subject.color}-600`} />
                  </div>
                  <h3 className="text-xl font-bold text-emerald-900 mb-2">{subject.title}</h3>
                  <p className="text-emerald-600 text-sm leading-relaxed">
                    {subject.description}
                  </p>
                  <div className="mt-6 flex items-center text-emerald-900 font-bold text-sm">
                    <span>Khám phá ngay</span>
                    <LucideIcons.ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-emerald-900 rounded-3xl p-8 md:p-12 text-white overflow-hidden relative">
        <div className="relative z-10 grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl font-bold">Tại sao chọn Smart Review?</h2>
            <ul className="space-y-4">
              {[
                'AI Legal Tutor hỗ trợ giải đáp 24/7',
                'Ngân hàng câu hỏi trắc nghiệm đa dạng',
                'Mô phỏng tình huống thực tế (Case Study)',
                'Theo dõi tiến độ học tập cá nhân hóa'
              ].map((text, i) => (
                <li key={i} className="flex items-center space-x-3">
                  <LucideIcons.CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-emerald-800/50 p-6 rounded-2xl backdrop-blur-sm border border-emerald-700">
              <LucideIcons.Zap className="w-8 h-8 text-emerald-400 mb-2" />
              <div className="text-2xl font-bold">1000+</div>
              <div className="text-xs text-emerald-300 uppercase tracking-wider">Câu hỏi</div>
            </div>
            <div className="bg-emerald-800/50 p-6 rounded-2xl backdrop-blur-sm border border-emerald-700">
              <LucideIcons.Brain className="w-8 h-8 text-emerald-400 mb-2" />
              <div className="text-2xl font-bold">AI</div>
              <div className="text-xs text-emerald-300 uppercase tracking-wider">Cá nhân hóa</div>
            </div>
            <div className="bg-emerald-800/50 p-6 rounded-2xl backdrop-blur-sm border border-emerald-700">
              <LucideIcons.ShieldCheck className="w-8 h-8 text-emerald-400 mb-2" />
              <div className="text-2xl font-bold">100%</div>
              <div className="text-xs text-emerald-300 uppercase tracking-wider">Chuẩn BLDS 2015</div>
            </div>
            <div className="bg-emerald-800/50 p-6 rounded-2xl backdrop-blur-sm border border-emerald-700">
              <LucideIcons.Award className="w-8 h-8 text-emerald-400 mb-2" />
              <div className="text-2xl font-bold">DThU</div>
              <div className="text-xs text-emerald-300 uppercase tracking-wider">Đồng hành</div>
            </div>
          </div>
        </div>
        {/* Decorative elements */}
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl"></div>
      </section>
    </div>
  );
}
