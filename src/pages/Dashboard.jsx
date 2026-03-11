import React from 'react';
import { motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { subjects } from '../data/subjects';
import { Trophy, Target, Flame, BookOpen, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export default function Dashboard() {
  const { userProgress } = useApp();

  const chartData = {
    labels: subjects.map(s => s.title.replace('Luật Dân sự ', '')),
    datasets: [
      {
        label: 'Điểm cao nhất (%)',
        data: subjects.map(s => userProgress.quizScores[s.id] || 0),
        backgroundColor: 'rgba(16, 185, 129, 0.6)',
        borderColor: 'rgb(16, 185, 129)',
        borderWidth: 1,
        borderRadius: 8,
      },
    ],
  };

  const doughnutData = {
    labels: ['Hoàn thành', 'Đang học'],
    datasets: [
      {
        data: [userProgress.completedModules.length, subjects.length - userProgress.completedModules.length],
        backgroundColor: ['#10b981', '#ecfdf5'],
        borderColor: ['#059669', '#d1fae5'],
        borderWidth: 1,
      },
    ],
  };

  const stats = [
    { label: 'Học phần đã xong', value: userProgress.completedModules.length, icon: CheckCircle2, color: 'emerald' },
    { label: 'Điểm trung bình', value: `${Math.round(Object.values(userProgress.quizScores).reduce((a, b) => a + b, 0) / (Object.keys(userProgress.quizScores).length || 1))}%`, icon: Trophy, color: 'yellow' },
    { label: 'Chuỗi ngày học', value: userProgress.studyStreak, icon: Flame, color: 'orange' },
    { label: 'Tổng số học phần', value: subjects.length, icon: BookOpen, color: 'blue' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-emerald-900">Bảng điều khiển học tập</h1>
          <p className="text-emerald-600">Theo dõi sự tiến bộ của bạn tại DThU Civil Law Review.</p>
        </div>
        <div className="bg-white px-6 py-3 rounded-2xl shadow-sm border border-emerald-100 flex items-center space-x-3">
          <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
            <Target className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <div className="text-xs text-emerald-500 uppercase font-bold tracking-wider">Mục tiêu tuần</div>
            <div className="text-sm font-bold text-emerald-900">Hoàn thành 3 học phần</div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-emerald-100"
          >
            <div className={`w-10 h-10 rounded-xl bg-${stat.color}-50 flex items-center justify-center mb-4`}>
              <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
            </div>
            <div className="text-2xl font-black text-emerald-900">{stat.value}</div>
            <div className="text-xs text-emerald-500 font-medium">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Charts */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-emerald-100">
            <h3 className="text-lg font-bold text-emerald-900 mb-6">Kết quả theo học phần</h3>
            <div className="h-[300px]">
              <Bar 
                data={chartData} 
                options={{ 
                  responsive: true, 
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: { y: { beginAtZero: true, max: 100 } }
                }} 
              />
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border border-emerald-100">
            <h3 className="text-lg font-bold text-emerald-900 mb-6">Lịch sử hoạt động</h3>
            <div className="space-y-4">
              {Object.keys(userProgress.quizScores).length > 0 ? (
                Object.entries(userProgress.quizScores).map(([id, score]) => {
                  const s = subjects.find(sub => sub.id === id);
                  return (
                    <div key={id} className="flex items-center justify-between p-4 bg-emerald-50 rounded-2xl">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm">
                          <BookOpen className="w-4 h-4 text-emerald-600" />
                        </div>
                        <span className="font-bold text-emerald-900 text-sm">{s?.title}</span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <span className={`text-sm font-bold ${score >= 80 ? 'text-emerald-600' : 'text-orange-600'}`}>
                          {score}%
                        </span>
                        <div className="w-24 h-2 bg-white rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500" style={{ width: `${score}%` }}></div>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12 text-emerald-400">
                  <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>Chưa có hoạt động nào được ghi lại.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-emerald-100 text-center">
            <h3 className="text-lg font-bold text-emerald-900 mb-6">Tổng quan tiến độ</h3>
            <div className="h-[200px] flex justify-center">
              <Doughnut data={doughnutData} options={{ cutout: '70%' }} />
            </div>
            <div className="mt-6 text-sm text-emerald-600">
              Bạn đã hoàn thành <span className="font-bold text-emerald-900">{userProgress.completedModules.length}/{subjects.length}</span> học phần.
            </div>
          </div>

          <div className="bg-emerald-900 text-white p-8 rounded-3xl shadow-xl relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-lg font-bold mb-4">Lời khuyên từ AI</h3>
              <p className="text-emerald-300 text-sm leading-relaxed italic">
                "Dựa trên kết quả của bạn, bạn nên tập trung ôn tập thêm về 'Luật Thừa kế'. Đây là phần bạn có điểm số thấp nhất hiện tại."
              </p>
              <button className="mt-6 w-full bg-emerald-700 hover:bg-emerald-600 py-3 rounded-xl font-bold transition-colors text-sm">
                Ôn tập ngay
              </button>
            </div>
            <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
