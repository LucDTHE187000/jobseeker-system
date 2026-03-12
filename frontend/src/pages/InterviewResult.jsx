import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Download, BarChart3, ArrowRight, Trophy, TrendingUp } from 'lucide-react';
import Header from '../components/ui/Header';
import Footer from '../components/ui/Footer';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function InterviewResult() {
    const { sessionId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');

    const [session, setSession] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSessionDetails();
    }, [sessionId]);

    const fetchSessionDetails = async () => {
        try {
            setLoading(true);
            const response = await axios.get(
                `${API_URL}/api/interview/${sessionId}/details`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                setSession(response.data.data.session);
                setQuestions(response.data.data.questions);
            }
        } catch (error) {
            console.error('Error fetching results:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading || !session) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-50 flex flex-col">
                <Header />
                <div className="flex-1 flex items-center justify-center">
                    <p className="text-gray-600">Đang tải kết quả...</p>
                </div>
                <Footer />
            </div>
        );
    }

    const getScoreColor = (score) => {
        if (score >= 80) return 'text-green-600';
        if (score >= 60) return 'text-blue-600';
        if (score >= 40) return 'text-orange-600';
        return 'text-red-600';
    };

    const getScoreBg = (score) => {
        if (score >= 80) return 'bg-green-50';
        if (score >= 60) return 'bg-blue-50';
        if (score >= 40) return 'bg-orange-50';
        return 'bg-red-50';
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-50 flex flex-col">
            <Header />

            <div className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-10 text-center">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">Kết quả phỏng vấn</h1>
                    <p className="text-gray-600">
                        {new Date(session.completedAt).toLocaleDateString('vi-VN')} •{' '}
                        {Math.floor(session.duration / 60)} phút
                    </p>
                </div>

                {/* Overall Score Card */}
                <div className={`rounded-2xl shadow-lg p-8 border border-gray-200 mb-8 ${getScoreBg(session.averageScore)}`}>
                    <div className="grid md:grid-cols-3 gap-8">
                        {/* Main Score */}
                        <div className="md:col-span-1 flex flex-col items-center justify-center">
                            <p className="text-sm text-gray-600 mb-2">ĐIỂM TRUNG BÌNH</p>
                            <div className="relative w-32 h-32 flex items-center justify-center">
                                <svg className="absolute w-full h-full" viewBox="0 0 120 120">
                                    <circle
                                        cx="60"
                                        cy="60"
                                        r="55"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="4"
                                        className="text-gray-300"
                                    />
                                    <circle
                                        cx="60"
                                        cy="60"
                                        r="55"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="4"
                                        strokeDasharray={`${(session.averageScore / 100) * 345.6} 345.6`}
                                        className={getScoreColor(session.averageScore)}
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <div className="text-center">
                                    <p className={`text-4xl font-bold ${getScoreColor(session.averageScore)}`}>
                                        {session.averageScore}
                                    </p>
                                    <p className="text-xs text-gray-600">/100</p>
                                </div>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="md:col-span-2 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-white rounded-lg p-4 border border-gray-200">
                                    <p className="text-xs text-gray-600 mb-1">Tổng câu hỏi</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {session.answeredQuestions}/{session.totalQuestions}
                                    </p>
                                </div>
                                <div className="bg-white rounded-lg p-4 border border-gray-200">
                                    <p className="text-xs text-gray-600 mb-1">Thời gian</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {Math.floor(session.duration / 60)}m {session.duration % 60}s
                                    </p>
                                </div>
                            </div>

                            {/* Strengths & Improvements */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs font-semibold text-green-700 mb-2">ĐIỂM MẠNH</p>
                                    <ul className="space-y-1">
                                        {session.strengths?.map((s, i) => (
                                            <li key={i} className="text-sm text-gray-700 flex items-start gap-1">
                                                <span className="text-green-600 mt-1">✓</span>
                                                <span>{s}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-orange-700 mb-2">CẦN CẢI THIỆN</p>
                                    <ul className="space-y-1">
                                        {session.improvements?.map((imp, i) => (
                                            <li key={i} className="text-sm text-gray-700 flex items-start gap-1">
                                                <span className="text-orange-600 mt-1">→</span>
                                                <span>{imp}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Overall Feedback */}
                {session.overallFeedback && (
                    <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100 mb-8">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">📝 Nhận xét chung</h2>
                        <p className="text-gray-700 leading-relaxed text-lg">{session.overallFeedback}</p>
                    </div>
                )}

                {/* Next Steps */}
                {session.nextSteps?.length > 0 && (
                    <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-2xl border border-cyan-200 p-8 mb-8">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <TrendingUp className="w-6 h-6 text-cyan-600" />
                            Các bước tiếp theo
                        </h2>
                        <ol className="space-y-3">
                            {session.nextSteps.map((step, i) => (
                                <li key={i} className="flex items-start gap-3">
                                    <span className="flex-shrink-0 w-8 h-8 bg-cyan-500 text-white rounded-full flex items-center justify-center font-semibold text-sm">
                                        {i + 1}
                                    </span>
                                    <span className="text-gray-700 pt-1">{step}</span>
                                </li>
                            ))}
                        </ol>
                    </div>
                )}

                {/* Detailed Answers */}
                <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <BarChart3 className="w-6 h-6 text-cyan-600" />
                        Chi tiết từng câu
                    </h2>

                    <div className="space-y-6">
                        {questions.map((q, index) => (
                            <div key={q._id} className="border border-gray-200 rounded-xl p-6">
                                {/* Question Header */}
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="text-sm font-semibold text-gray-500">
                                                Câu {index + 1}
                                            </span>
                                            <span
                                                className={`px-2 py-1 rounded text-xs font-semibold ${
                                                    q.questionType === 'Technical'
                                                        ? 'bg-blue-100 text-blue-700'
                                                        : 'bg-purple-100 text-purple-700'
                                                }`}
                                            >
                                                {q.questionType}
                                            </span>
                                        </div>
                                        <p className="font-semibold text-gray-900">{q.questionText}</p>
                                    </div>
                                    <div className={`text-3xl font-bold ${getScoreColor(q.aiScore)}`}>
                                        {q.aiScore}
                                    </div>
                                </div>

                                {/* Answer */}
                                <div className="mb-4 bg-gray-50 rounded-lg p-4">
                                    <p className="text-xs text-gray-600 font-semibold mb-2">CÂU TRẢ LỜI</p>
                                    <p className="text-gray-700">{q.userAnswer}</p>
                                </div>

                                {/* Feedback */}
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-xs font-semibold text-gray-900 mb-1">NHẬN XÉT</p>
                                        <p className="text-sm text-gray-700">{q.aiFeedback}</p>
                                    </div>

                                    {q.keyPoints?.length > 0 && (
                                        <div>
                                            <p className="text-xs font-semibold text-green-700 mb-1">✓ Điểm tốt</p>
                                            <ul className="text-sm text-gray-700 space-y-1">
                                                {q.keyPoints.map((p, i) => (
                                                    <li key={i}>• {p}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {q.suggestions?.length > 0 && (
                                        <div>
                                            <p className="text-xs font-semibold text-blue-700 mb-1">💡 Gợi ý</p>
                                            <ul className="text-sm text-gray-700 space-y-1">
                                                {q.suggestions.map((s, i) => (
                                                    <li key={i}>• {s}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Actions */}
                <div className="mt-8 flex gap-4 flex-col sm:flex-row">
                    <button
                        onClick={() => navigate('/interview')}
                        className="flex-1 py-3 bg-cyan-500 text-white font-semibold rounded-lg hover:bg-cyan-600 transition-colors flex items-center justify-center gap-2"
                    >
                        <ArrowRight className="w-5 h-5" />
                        Luyện tập thêm
                    </button>
                    <button
                        onClick={() => {
                            /* Download report */
                        }}
                        className="flex-1 py-3 border-2 border-cyan-500 text-cyan-600 font-semibold rounded-lg hover:bg-cyan-50 transition-colors flex items-center justify-center gap-2"
                    >
                        <Download className="w-5 h-5" />
                        Tải báo cáo
                    </button>
                </div>
            </div>

            <Footer />
        </div>
    );
}
