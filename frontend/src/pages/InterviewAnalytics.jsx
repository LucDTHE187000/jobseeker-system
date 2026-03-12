import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    BarChart3,
    TrendingUp,
    Target,
    Zap,
    Award,
    AlertCircle,
    Loader2,
} from 'lucide-react';
import Header from '../components/ui/Header';
import Footer from '../components/ui/Footer';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function InterviewAnalytics() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');

    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            const response = await axios.get(
                `${API_URL}/api/interview/analytics`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                setAnalytics(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading || !analytics) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-50 flex flex-col">
                <Header />
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                        <Loader2 className="w-12 h-12 animate-spin text-cyan-500 mx-auto mb-4" />
                        <p className="text-gray-600">Đang tải dữ liệu phân tích...</p>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    const getCategoryColor = (category) => {
        const colors = {
            IT: 'bg-blue-100 text-blue-700',
            Marketing: 'bg-pink-100 text-pink-700',
            Sales: 'bg-green-100 text-green-700',
            HR: 'bg-purple-100 text-purple-700',
            Finance: 'bg-yellow-100 text-yellow-700',
            Design: 'bg-orange-100 text-orange-700',
            Business: 'bg-indigo-100 text-indigo-700',
        };
        return colors[category] || 'bg-gray-100 text-gray-700';
    };

    const ScoreCard = ({ label, score, icon: Icon, color }) => (
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-semibold text-gray-600">{label}</p>
                <Icon className={`w-6 h-6 ${color}`} />
            </div>
            <div className="flex items-baseline gap-2">
                <p className={`text-4xl font-bold ${color}`}>{score}</p>
                <p className="text-gray-400">/100</p>
            </div>
            <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
                <div
                    className={`h-2 rounded-full transition-all ${
                        color === 'text-cyan-600' ? 'bg-cyan-600' : color === 'text-blue-600' ? 'bg-blue-600' : 'bg-purple-600'
                    }`}
                    style={{ width: `${score}%` }}
                ></div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-50 flex flex-col">
            <Header />

            <div className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-10">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">Phân tích hiệu suất</h1>
                    <p className="text-gray-600">Theo dõi tiến độ luyện tập phỏng vấn của bạn</p>
                </div>

                {/* Stats Overview */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    {[
                        { label: 'Tổng phỏng vấn', value: analytics.totalInterviews, icon: BarChart3 },
                        { label: 'Hoàn tất', value: analytics.completedInterviews, icon: Award },
                        { label: 'Câu hỏi làm', value: analytics.totalQuestionsAnswered, icon: Zap },
                        {
                            label: 'Cải thiện',
                            value: `+${analytics.scoreImprovement.toFixed(1)}`,
                            icon: TrendingUp,
                        },
                    ].map((stat, i) => (
                        <div key={i} className="bg-white rounded-xl shadow-md p-4 border border-gray-100">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-xs font-semibold text-gray-600">{stat.label}</p>
                                <stat.icon className="w-4 h-4 text-cyan-600" />
                            </div>
                            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                        </div>
                    ))}
                </div>

                {/* Main Scores */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                    <ScoreCard
                        label="Điểm trung bình"
                        score={Math.round(analytics.averageScore)}
                        icon={Award}
                        color="text-cyan-600"
                    />
                    <ScoreCard
                        label="Câu hỏi kỹ thuật"
                        score={Math.round(analytics.technicalScore)}
                        icon={Zap}
                        color="text-blue-600"
                    />
                    <ScoreCard
                        label="Câu hỏi hành vi"
                        score={Math.round(analytics.behavioralScore)}
                        icon={Target}
                        color="text-purple-600"
                    />
                </div>

                {/* Category Breakdown */}
                <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100 mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <BarChart3 className="w-6 h-6 text-cyan-600" />
                        Điểm theo lĩnh vực
                    </h2>

                    <div className="grid md:grid-cols-2 gap-6">
                        {Object.entries(analytics.categoryScores).map(([category, score]) => (
                            <div key={category} className="flex items-center gap-4">
                                <div className="flex-1">
                                    <div className="flex justify-between mb-2">
                                        <p className="font-semibold text-gray-900">{category}</p>
                                        <p className="font-bold text-gray-900">{score.toFixed(0)}</p>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-3">
                                        <div
                                            className="bg-gradient-to-r from-cyan-500 to-blue-500 h-3 rounded-full transition-all"
                                            style={{ width: `${score}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Strengths & Weaknesses */}
                <div className="grid md:grid-cols-2 gap-6 mb-8">
                    {/* Strengths */}
                    {analytics.strongestCategories?.length > 0 && (
                        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border border-green-200 p-8">
                            <h3 className="text-xl font-bold text-green-900 mb-4 flex items-center gap-2">
                                <Award className="w-6 h-6" />
                                Điểm mạnh
                            </h3>
                            <ul className="space-y-3">
                                {analytics.strongestCategories.map((cat, i) => (
                                    <li key={i} className="flex items-center gap-2 text-green-900">
                                        <span className="text-lg">✓</span>
                                        <span className="font-medium">{cat}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Weaknesses */}
                    {analytics.weakestCategories?.length > 0 && (
                        <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl border border-orange-200 p-8">
                            <h3 className="text-xl font-bold text-orange-900 mb-4 flex items-center gap-2">
                                <AlertCircle className="w-6 h-6" />
                                Cần cải thiện
                            </h3>
                            <ul className="space-y-3">
                                {analytics.weakestCategories.map((cat, i) => (
                                    <li key={i} className="flex items-center gap-2 text-orange-900">
                                        <span className="text-lg">→</span>
                                        <span className="font-medium">{cat}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                {/* AI Recommendations */}
                {analytics.aiRecommendations?.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100 mb-8">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">💡 Gợi ý từ AI</h2>

                        <div className="space-y-4">
                            {analytics.aiRecommendations.map((rec, i) => (
                                <div
                                    key={i}
                                    className={`p-4 rounded-lg border-2 ${
                                        rec.priority === 'high'
                                            ? 'bg-red-50 border-red-200'
                                            : rec.priority === 'medium'
                                            ? 'bg-yellow-50 border-yellow-200'
                                            : 'bg-blue-50 border-blue-200'
                                    }`}
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <p className="font-semibold text-gray-900">{rec.category}</p>
                                        <span
                                            className={`px-2 py-1 rounded text-xs font-semibold ${
                                                rec.priority === 'high'
                                                    ? 'bg-red-100 text-red-700'
                                                    : rec.priority === 'medium'
                                                    ? 'bg-yellow-100 text-yellow-700'
                                                    : 'bg-blue-100 text-blue-700'
                                            }`}
                                        >
                                            {rec.priority === 'high'
                                                ? 'Cao'
                                                : rec.priority === 'medium'
                                                ? 'Trung bình'
                                                : 'Thấp'}
                                        </span>
                                    </div>
                                    <p className="text-gray-700">{rec.recommendation}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Timeline */}
                {analytics.firstInterviewDate && (
                    <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-2xl border border-cyan-200 p-8">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">📊 Thống kê thời gian</h2>
                        <div className="grid md:grid-cols-3 gap-6">
                            <div>
                                <p className="text-sm text-gray-600 mb-1">Lần đầu</p>
                                <p className="text-lg font-bold text-gray-900">
                                    {new Date(analytics.firstInterviewDate).toLocaleDateString('vi-VN')}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 mb-1">Lần cuối</p>
                                <p className="text-lg font-bold text-gray-900">
                                    {analytics.lastInterviewDate
                                        ? new Date(analytics.lastInterviewDate).toLocaleDateString('vi-VN')
                                        : 'N/A'}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 mb-1">Thời gian trung bình</p>
                                <p className="text-lg font-bold text-gray-900">
                                    {Math.round(analytics.averageResponseTime)}s
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Action */}
                <div className="mt-12 text-center">
                    <button
                        onClick={() => navigate('/interview')}
                        className="px-8 py-3 bg-cyan-500 text-white font-semibold rounded-lg hover:bg-cyan-600 transition-colors"
                    >
                        Luyện tập thêm
                    </button>
                </div>
            </div>

            <Footer />
        </div>
    );
}
