import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Briefcase, Users, Target, Zap } from 'lucide-react';
import Header from '../components/ui/Header';
import Footer from '../components/ui/Footer';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const JOB_CATEGORIES = ['IT', 'Marketing', 'Sales', 'HR', 'Finance', 'Design', 'Business', 'Other'];
const INTERVIEW_TYPES = [
    { value: 'Technical', label: 'Kỹ thuật', icon: Zap, desc: 'Câu hỏi chuyên môn, lập trình, system design' },
    { value: 'Behavioral', label: 'Hành vi', icon: Users, desc: 'Kỹ năng mềm, teamwork, conflict resolution' },
    { value: 'Mixed', label: 'Hỗn hợp', icon: Target, desc: 'Kết hợp cả Technical lẫn Behavioral' },
];

export default function InterviewPractice() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        jobTitle: '',
        jobCategory: 'IT',
        interviewType: 'Mixed',
        jobDescription: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');

    if (!user) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-50 flex flex-col">
                <Header />
                <div className="flex-1 flex items-center justify-center px-4">
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">Vui lòng đăng nhập</h2>
                        <p className="text-gray-600 mb-6">Bạn cần đăng nhập để sử dụng tính năng Interview Practice</p>
                        <button
                            onClick={() => navigate('/login')}
                            className="px-6 py-3 bg-cyan-500 text-white font-medium rounded-lg hover:bg-cyan-600 transition-colors"
                        >
                            Đăng nhập
                        </button>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await axios.post(
                `${API_URL}/api/interview/start`,
                formData,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                // Redirect to interview session
                navigate(`/interview/${response.data.data.sessionId}`);
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Lỗi khi tạo phiên phỏng vấn');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-50 flex flex-col">
            <Header />

            <div className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
                {/* Page Header */}
                <div className="mb-10">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">AI Interview Practice</h1>
                    <p className="text-lg text-gray-600">Luyện tập phỏng vấn với AI, nhận feedback realtime</p>
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Main Form */}
                    <div className="lg:col-span-2">
                        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
                            {error && (
                                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                                    {error}
                                </div>
                            )}

                            {/* Job Title */}
                            <div className="mb-6">
                                <label className="block text-sm font-semibold text-gray-900 mb-2">
                                    Vị trí tuyển dụng
                                </label>
                                <input
                                    type="text"
                                    value={formData.jobTitle}
                                    onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                                    placeholder="VD: Senior Software Engineer, Product Manager..."
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition"
                                    required
                                />
                            </div>

                            {/* Job Category */}
                            <div className="mb-6">
                                <label className="block text-sm font-semibold text-gray-900 mb-2">
                                    Lĩnh vực công việc
                                </label>
                                <select
                                    value={formData.jobCategory}
                                    onChange={(e) => setFormData({ ...formData, jobCategory: e.target.value })}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition"
                                >
                                    {JOB_CATEGORIES.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {cat}
                                        </option>
                                    ))}
                                </select>
                                <p className="text-xs text-gray-500 mt-2">
                                    Chọn đúng lĩnh vực để AI tạo câu hỏi phù hợp
                                </p>
                            </div>

                            {/* Job Description (Optional) */}
                            <div className="mb-6">
                                <label className="block text-sm font-semibold text-gray-900 mb-2">
                                    Mô tả công việc (Tùy chọn)
                                </label>
                                <textarea
                                    value={formData.jobDescription}
                                    onChange={(e) => setFormData({ ...formData, jobDescription: e.target.value })}
                                    placeholder="Dán job description để AI tạo câu hỏi customize..."
                                    rows={4}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition resize-none"
                                />
                                <p className="text-xs text-gray-500 mt-2">
                                    Sẽ giúp AI hiểu rõ hơn về yêu cầu công việc
                                </p>
                            </div>

                            {/* Interview Type Selection */}
                            <div className="mb-8">
                                <label className="block text-sm font-semibold text-gray-900 mb-3">
                                    Loại phỏng vấn
                                </label>
                                <div className="space-y-3">
                                    {INTERVIEW_TYPES.map(({ value, label, icon: Icon, desc }) => (
                                        <div
                                            key={value}
                                            className={`p-4 rounded-lg border-2 cursor-pointer transition ${
                                                formData.interviewType === value
                                                    ? 'border-cyan-500 bg-cyan-50'
                                                    : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                            onClick={() => setFormData({ ...formData, interviewType: value })}
                                        >
                                            <div className="flex items-start gap-3">
                                                <Icon
                                                    className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                                                        formData.interviewType === value ? 'text-cyan-600' : 'text-gray-400'
                                                    }`}
                                                />
                                                <div>
                                                    <p className="font-semibold text-gray-900">{label}</p>
                                                    <p className="text-sm text-gray-600">{desc}</p>
                                                </div>
                                                <input
                                                    type="radio"
                                                    name="interviewType"
                                                    value={value}
                                                    checked={formData.interviewType === value}
                                                    onChange={(e) =>
                                                        setFormData({ ...formData, interviewType: e.target.value })
                                                    }
                                                    className="ml-auto accent-cyan-500"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 bg-cyan-500 text-white font-semibold rounded-lg hover:bg-cyan-600 disabled:bg-gray-400 transition-colors flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                        Đang tạo phiên...
                                    </>
                                ) : (
                                    <>
                                        <Zap className="w-5 h-5" />
                                        Bắt đầu phỏng vấn
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Sidebar - Features */}
                    <div className="space-y-6">
                        {/* Features Card */}
                        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-4">Tính năng</h3>
                            <div className="space-y-3">
                                {[
                                    { icon: '🤖', text: 'AI sinh câu hỏi theo ngành' },
                                    { icon: '⚡', text: 'Feedback realtime' },
                                    { icon: '📊', text: 'Scoring & Analytics' },
                                    { icon: '🎯', text: 'Follow-up questions' },
                                ].map((feature, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <span className="text-lg">{feature.icon}</span>
                                        <p className="text-sm text-gray-700">{feature.text}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Tips Card */}
                        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl border border-cyan-200 p-6">
                            <h3 className="font-bold text-gray-900 mb-3">💡 Mẹo hay</h3>
                            <ul className="text-sm text-gray-700 space-y-2">
                                <li>• Dán job description để câu hỏi chính xác hơn</li>
                                <li>• Nói rõ ràng và cạn lời để AI đánh giá tốt</li>
                                <li>• Xem lịch sử để track tiến độ</li>
                                <li>• Kiểm tra analytics để cải thiện</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
}
