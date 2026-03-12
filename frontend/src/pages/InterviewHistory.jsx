import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Calendar, Briefcase, TrendingUp, BarChart3, ChevronRight, Loader2 } from 'lucide-react';
import Header from '../components/ui/Header';
import Footer from '../components/ui/Footer';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function InterviewHistory() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');

    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchInterviewHistory();
    }, [filter]);

    const fetchInterviewHistory = async () => {
        try {
            setLoading(true);
            const response = await axios.get(
                `${API_URL}/api/interview/history?limit=20`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                let filtered = response.data.data;

                if (filter !== 'all') {
                    filtered = filtered.filter((s) => s.status === filter);
                }

                setSessions(filtered);
            }
        } catch (error) {
            console.error('Error fetching history:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed':
                return 'bg-green-100 text-green-700';
            case 'ongoing':
                return 'bg-blue-100 text-blue-700';
            case 'paused':
                return 'bg-yellow-100 text-yellow-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'completed':
                return 'Hoàn tất';
            case 'ongoing':
                return 'Đang làm';
            case 'paused':
                return 'Tạm dừng';
            default:
                return 'Không xác định';
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-50 flex flex-col">
            <Header />

            <div className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-10">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">Lịch sử phỏng vấn</h1>
                    <p className="text-gray-600">Xem các phiên phỏng vấn trước đây của bạn</p>
                </div>

                {/* Filters */}
                <div className="flex gap-2 mb-8 overflow-x-auto">
                    {['all', 'completed', 'ongoing', 'paused'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                                filter === status
                                    ? 'bg-cyan-500 text-white'
                                    : 'bg-white text-gray-700 border border-gray-200 hover:border-cyan-500'
                            }`}
                        >
                            {status === 'all'
                                ? 'Tất cả'
                                : status === 'completed'
                                ? 'Hoàn tất'
                                : status === 'ongoing'
                                ? 'Đang làm'
                                : 'Tạm dừng'}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="text-center py-12">
                        <Loader2 className="w-12 h-12 animate-spin text-cyan-500 mx-auto mb-4" />
                        <p className="text-gray-600">Đang tải lịch sử...</p>
                    </div>
                ) : sessions.length === 0 ? (
                    <div className="text-center py-12">
                        <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600 mb-4">Chưa có phiên phỏng vấn nào</p>
                        <button
                            onClick={() => navigate('/interview')}
                            className="px-6 py-3 bg-cyan-500 text-white font-medium rounded-lg hover:bg-cyan-600 transition-colors"
                        >
                            Bắt đầu phỏng vấn đầu tiên
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {sessions.map((session) => (
                            <button
                                key={session._id}
                                onClick={() =>
                                    session.status === 'completed'
                                        ? navigate(`/interview/${session._id}/result`)
                                        : navigate(`/interview/${session._id}`)
                                }
                                className="w-full bg-white rounded-2xl shadow-md hover:shadow-lg transition-all border border-gray-100 p-6 text-left hover:border-cyan-300"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    {/* Left Side */}
                                    <div className="flex-1 min-w-0">
                                        {/* Job Info */}
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="w-10 h-10 bg-cyan-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                                <Briefcase className="w-6 h-6 text-cyan-600" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900">{session.jobTitle}</p>
                                                <p className="text-sm text-gray-600">{session.jobCategory}</p>
                                            </div>
                                        </div>

                                        {/* Stats */}
                                        <div className="flex gap-4 flex-wrap">
                                            <div className="text-sm">
                                                <p className="text-gray-600">Thời gian làm</p>
                                                <p className="font-semibold text-gray-900">
                                                    {Math.floor(session.duration / 60)}m {session.duration % 60}s
                                                </p>
                                            </div>
                                            <div className="text-sm">
                                                <p className="text-gray-600">Câu hỏi</p>
                                                <p className="font-semibold text-gray-900">
                                                    {session.answeredQuestions}/{session.totalQuestions}
                                                </p>
                                            </div>
                                            {session.status === 'completed' && (
                                                <div className="text-sm">
                                                    <p className="text-gray-600">Điểm</p>
                                                    <p className="font-semibold text-cyan-600">
                                                        {session.averageScore}/100
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Date */}
                                        <div className="text-sm text-gray-500 mt-3 flex items-center gap-1">
                                            <Calendar className="w-4 h-4" />
                                            {new Date(session.createdAt).toLocaleDateString('vi-VN')}
                                        </div>
                                    </div>

                                    {/* Right Side */}
                                    <div className="flex flex-col items-end gap-3 flex-shrink-0">
                                        {/* Status Badge */}
                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                                                session.status
                                            )}`}
                                        >
                                            {getStatusLabel(session.status)}
                                        </span>

                                        {/* Score Circle */}
                                        {session.status === 'completed' && (
                                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-100 to-blue-100 flex items-center justify-center">
                                                <div className="text-center">
                                                    <p className="text-xl font-bold text-cyan-600">
                                                        {session.averageScore}
                                                    </p>
                                                    <p className="text-xs text-cyan-600">/100</p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Arrow */}
                                        <ChevronRight className="w-5 h-5 text-gray-400" />
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                )}

                {/* Action Button */}
                <div className="mt-12 text-center">
                    <button
                        onClick={() => navigate('/interview')}
                        className="px-8 py-3 bg-cyan-500 text-white font-semibold rounded-lg hover:bg-cyan-600 transition-colors inline-flex items-center gap-2"
                    >
                        <TrendingUp className="w-5 h-5" />
                        Luyện tập thêm
                    </button>
                </div>
            </div>

            <Footer />
        </div>
    );
}
