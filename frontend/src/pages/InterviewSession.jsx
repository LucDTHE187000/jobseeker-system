import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { ChevronRight, Loader2, Send, Volume2, BookOpen } from 'lucide-react';
import Header from '../components/ui/Header';
import Footer from '../components/ui/Footer';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function InterviewSession() {
    const { sessionId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');

    const [session, setSession] = useState(null);
    const [currentQuestion, setCurrentQuestion] = useState(null);
    const [userAnswer, setUserAnswer] = useState('');
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [feedback, setFeedback] = useState(null);
    const [showFeedback, setShowFeedback] = useState(false);
    const [questionIndex, setQuestionIndex] = useState(0);
    const [startTime, setStartTime] = useState(Date.now());

    useEffect(() => {
        fetchSessionAndQuestion();
    }, [sessionId]);

    const fetchSessionAndQuestion = async () => {
        try {
            setLoading(true);
            // In practice, we'd fetch session from backend
            // For now, simulate getting first question
            await generateNextQuestion();
        } catch (error) {
            console.error('Error fetching session:', error);
        } finally {
            setLoading(false);
        }
    };

    const generateNextQuestion = async () => {
        try {
            setLoadError(null);
            const response = await axios.get(
                `${API_URL}/api/interview/${sessionId}/next-question`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                setCurrentQuestion(response.data.data);
                setUserAnswer('');
                setFeedback(null);
                setShowFeedback(false);
                setQuestionIndex((prev) => prev + 1);
                setStartTime(Date.now());
            }
        } catch (error) {
            const msg = error.response?.data?.error || error.message || 'Không thể tải câu hỏi';
            setLoadError(msg);
            console.error('Error generating question:', error);
        }
    };

    const handleSubmitAnswer = async (e) => {
        e.preventDefault();
        if (!userAnswer.trim()) return;

        try {
            setSubmitting(true);
            const responseTime = Math.floor((Date.now() - startTime) / 1000);

            const response = await axios.post(
                `${API_URL}/api/interview/submit-answer`,
                {
                    questionId: currentQuestion._id,
                    userAnswer,
                    responseTime,
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                setFeedback(response.data.data);
                setShowFeedback(true);
            }
        } catch (error) {
            console.error('Error submitting answer:', error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleNextQuestion = async () => {
        if (questionIndex < 10) {
            // Assume 5 questions total
            await generateNextQuestion();
        } else {
            // Complete interview
            try {
                const response = await axios.post(
                    `${API_URL}/api/interview/${sessionId}/complete`,
                    {},
                    { headers: { Authorization: `Bearer ${token}` } }
                );

                if (response.data.success) {
                    navigate(`/interview/${sessionId}/result`);
                }
            } catch (error) {
                console.error('Error completing interview:', error);
            }
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-50 flex flex-col">
                <Header />
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                        <Loader2 className="w-12 h-12 animate-spin text-cyan-500 mx-auto mb-4" />
                        <p className="text-gray-600">Đang tải phiên phỏng vấn...</p>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-50 flex flex-col">
            <Header />

            <div className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
                {/* Progress Bar */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-2">
                        <h1 className="text-2xl font-bold text-gray-900">
                            Câu hỏi {questionIndex} / 10
                        </h1>
                        <span className="text-sm text-gray-600">
                            {Math.floor((Date.now() - startTime) / 1000)}s
                        </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                            className="bg-cyan-500 h-2 rounded-full transition-all"
                            style={{ width: `${(questionIndex / 10) * 100}%` }}
                        ></div>
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Main Question Area */}
                    <div className="lg:col-span-2">
                        {loadError && (
                            <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
                                <p className="text-red-700 font-medium mb-2">Không thể tải câu hỏi</p>
                                <p className="text-red-600 text-sm mb-4">{loadError}</p>
                                <button
                                    onClick={generateNextQuestion}
                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
                                >
                                    Thử lại
                                </button>
                            </div>
                        )}
                        {currentQuestion && !showFeedback && (
                            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
                                {/* Question Type Badge */}
                                <div className="flex items-center gap-2 mb-6">
                                    <span
                                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                            currentQuestion.questionType === 'Technical'
                                                ? 'bg-blue-100 text-blue-700'
                                                : 'bg-purple-100 text-purple-700'
                                        }`}
                                    >
                                        {currentQuestion.questionType}
                                    </span>
                                    {currentQuestion.topic && (
                                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                                            {currentQuestion.topic}
                                        </span>
                                    )}
                                </div>

                                {/* Question */}
                                <div className="mb-8">
                                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                        {currentQuestion.questionText}
                                    </h2>
                                    <p className="text-sm text-gray-600 flex items-center gap-2">
                                        <BookOpen className="w-4 h-4" />
                                        Suy nghĩ kỹ nhiều và nói rõ ràng, dài gọn
                                    </p>
                                </div>

                                {/* Answer Input */}
                                <form onSubmit={handleSubmitAnswer} className="space-y-4">
                                    <textarea
                                        value={userAnswer}
                                        onChange={(e) => setUserAnswer(e.target.value)}
                                        placeholder="Nhập câu trả lời của bạn ở đây..."
                                        rows={6}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none resize-none"
                                    />

                                    <div className="flex gap-3">
                                        <button
                                            type="submit"
                                            disabled={submitting || !userAnswer.trim()}
                                            className="flex-1 py-3 bg-cyan-500 text-white font-semibold rounded-lg hover:bg-cyan-600 disabled:bg-gray-400 transition-colors flex items-center justify-center gap-2"
                                        >
                                            {submitting ? (
                                                <>
                                                    <Loader2 className="w-5 h-5 animate-spin" />
                                                    AI đang đánh giá...
                                                </>
                                            ) : (
                                                <>
                                                    <Send className="w-5 h-5" />
                                                    Gửi câu trả lời
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {/* Feedback Section */}
                        {showFeedback && feedback && (
                            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
                                {/* Score */}
                                <div className="mb-8 p-6 rounded-xl bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-200">
                                    <p className="text-sm text-gray-600 mb-2">Điểm số</p>
                                    <div className="flex items-end gap-3">
                                        <span className="text-5xl font-bold text-cyan-600">
                                            {feedback.aiScore}
                                        </span>
                                        <span className="text-gray-600 mb-1">/100</span>
                                    </div>
                                </div>

                                {/* Feedback */}
                                <div className="mb-6">
                                    <h3 className="font-bold text-gray-900 mb-2">📝 Nhận xét chi tiết</h3>
                                    <p className="text-gray-700 leading-relaxed">{feedback.aiFeedback}</p>
                                </div>

                                {/* Key Points */}
                                {feedback.keyPoints?.length > 0 && (
                                    <div className="mb-6">
                                        <h3 className="font-bold text-gray-900 mb-2 text-green-700">
                                            ✓ Những điểm tốt
                                        </h3>
                                        <ul className="space-y-2">
                                            {feedback.keyPoints.map((point, i) => (
                                                <li key={i} className="flex items-start gap-2 text-gray-700">
                                                    <span className="text-green-600 font-bold mt-0.5">•</span>
                                                    <span>{point}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {/* Missed Points */}
                                {feedback.missedPoints?.length > 0 && (
                                    <div className="mb-6">
                                        <h3 className="font-bold text-gray-900 mb-2 text-orange-700">
                                            ⚠ Các điểm bị bỏ qua
                                        </h3>
                                        <ul className="space-y-2">
                                            {feedback.missedPoints.map((point, i) => (
                                                <li key={i} className="flex items-start gap-2 text-gray-700">
                                                    <span className="text-orange-600 font-bold mt-0.5">•</span>
                                                    <span>{point}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {/* Suggestions */}
                                {feedback.suggestions?.length > 0 && (
                                    <div className="mb-8">
                                        <h3 className="font-bold text-gray-900 mb-2 text-blue-700">
                                            💡 Gợi ý cải thiện
                                        </h3>
                                        <ul className="space-y-2">
                                            {feedback.suggestions.map((suggestion, i) => (
                                                <li key={i} className="flex items-start gap-2 text-gray-700">
                                                    <span className="text-blue-600 font-bold mt-0.5">•</span>
                                                    <span>{suggestion}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {/* Follow-up */}
                                {feedback.followUpQuestion && (
                                    <div className="mb-8 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                                        <p className="text-sm text-purple-700 font-semibold mb-2">
                                            📌 Câu hỏi follow-up:
                                        </p>
                                        <p className="text-purple-900">{feedback.followUpQuestion}</p>
                                    </div>
                                )}

                                {/* Next Button */}
                                <button
                                    onClick={handleNextQuestion}
                                    className="w-full py-3 bg-cyan-500 text-white font-semibold rounded-lg hover:bg-cyan-600 transition-colors flex items-center justify-center gap-2"
                                >
                                    {questionIndex < 5 ? 'Câu hỏi tiếp theo' : 'Hoàn thành phỏng vấn'}
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Hint Box */}
                        <div className="bg-blue-50 rounded-2xl border border-blue-200 p-6">
                            <h3 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
                                <Volume2 className="w-5 h-5" />
                                💬 Lời khuyên
                            </h3>
                            <ul className="text-sm text-blue-900 space-y-2">
                                <li>• Nói rõ ràng, tự tin</li>
                                <li>• Cấu trúc câu trả lời logic</li>
                                <li>• Kể chi tiết ví dụ thực tế</li>
                                <li>• Chủ động đề cập vào công việc</li>
                            </ul>
                        </div>

                        {/* Question Info */}
                        {currentQuestion && (
                            <div className="bg-gray-50 rounded-2xl p-6">
                                <p className="text-xs text-gray-500 mb-2">LOẠI CÂU HỎI</p>
                                <p className="font-semibold text-gray-900 mb-4">
                                    {currentQuestion.questionType}
                                </p>
                                <p className="text-xs text-gray-500 mb-2">MỤC TIÊU CÂU HỎI</p>
                                <p className="font-semibold text-gray-900">
                                    {currentQuestion.topic || 'Chung'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
}
