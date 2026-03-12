import InterviewService from './interview.service.js';

/**
 * Author: Dương Trọng Lực - mssv: HE187000
 * Param: [req, res]
 * Description: Controller xử lý Interview API requests
 * Endpoint: POST/GET /api/interview/...
 */

class InterviewController {
    /**
     * POST /api/interview/start
     * Tạo phiên phỏng vấn mới và sinh câu hỏi đầu tiên
     * Body: { jobTitle, jobCategory, jobDescription?, jobId?, interviewType? }
     */
    async startInterview(req, res) {
        try {
            const userId = req.user?.userId;
            const { jobTitle, jobCategory, jobDescription, jobId, interviewType } = req.body;

            if (!jobTitle || !jobCategory) {
                return res.status(400).json({ error: 'jobTitle and jobCategory are required' });
            }

            // Tạo session
            const session = await InterviewService.createInterviewSession(userId, {
                jobId,
                jobTitle,
                jobCategory,
                jobDescription,
                interviewType: interviewType || 'Mixed',
            });

            // Sinh câu hỏi đầu tiên
            // const firstQuestion = await InterviewService.generateNextQuestion(session._id, req.groqClient);

            res.status(201).json({
                success: true,
                message: 'Interview session started',
                data: {
                    sessionId: session._id,
                    jobTitle: session.jobTitle,
                    jobCategory: session.jobCategory,
                    totalQuestions: session.totalQuestions,
                    status: session.status,
                    // firstQuestion: firstQuestion
                },
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * GET /api/interview/:sessionId/next-question
     * Lấy câu hỏi tiếp theo
     */
    async getNextQuestion(req, res) {
        try {
            const { sessionId } = req.params;

            const question = await InterviewService.generateNextQuestion(
                sessionId,
                req.groqClient // Giả định groqClient được inject vào req
            );

            res.status(200).json({
                success: true,
                data: question,
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * POST /api/interview/submit-answer
     * Ghi nhận câu trả lời, nhận feedback từ AI
     * Body: { questionId, userAnswer, responseTime }
     */
    async submitAnswer(req, res) {
        try {
            const { questionId, userAnswer, responseTime } = req.body;

            if (!questionId || !userAnswer) {
                return res.status(400).json({ error: 'questionId and userAnswer are required' });
            }

            const evaluatedQuestion = await InterviewService.submitAnswer(
                questionId,
                userAnswer,
                responseTime || 0,
                req.groqClient
            );

            res.status(200).json({
                success: true,
                message: 'Answer submitted and evaluated',
                data: {
                    questionId: evaluatedQuestion._id,
                    aiScore: evaluatedQuestion.aiScore,
                    aiFeedback: evaluatedQuestion.aiFeedback,
                    keyPoints: evaluatedQuestion.keyPoints,
                    missedPoints: evaluatedQuestion.missedPoints,
                    suggestions: evaluatedQuestion.suggestions,
                    followUpQuestion: evaluatedQuestion.followUpQuestion,
                },
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * POST /api/interview/:sessionId/complete
     * Hoàn tất phiên phỏng vấn
     */
    async completeInterview(req, res) {
        try {
            const { sessionId } = req.params;

            const completedSession = await InterviewService.completeInterview(
                sessionId,
                req.groqClient
            );

            res.status(200).json({
                success: true,
                message: 'Interview completed',
                data: {
                    sessionId: completedSession._id,
                    status: completedSession.status,
                    averageScore: completedSession.averageScore,
                    totalScore: completedSession.totalScore,
                    overallFeedback: completedSession.overallFeedback,
                    strengths: completedSession.strengths,
                    improvements: completedSession.improvements,
                    nextSteps: completedSession.nextSteps,
                    duration: completedSession.duration,
                },
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * GET /api/interview/history
     * Lấy lịch sử phỏng vấn
     */
    async getInterviewHistory(req, res) {
        try {
            const userId = req.user?.userId;
            const { limit = 10, skip = 0 } = req.query;

            const { sessions, total } = await InterviewService.getInterviewHistory(
                userId,
                parseInt(limit),
                parseInt(skip)
            );

            res.status(200).json({
                success: true,
                data: sessions,
                pagination: { total, limit: parseInt(limit), skip: parseInt(skip) },
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * GET /api/interview/analytics
     * Lấy thống kê hiệu suất của user
     */
    async getAnalytics(req, res) {
        try {
            const userId = req.user?.userId;

            const analytics = await InterviewService.getUserAnalytics(userId);

            res.status(200).json({
                success: true,
                data: analytics,
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * GET /api/interview/:sessionId/details
     * Lấy chi tiết phiên phỏng vấn (tất cả câu hỏi, câu trả lời, scores)
     */
    async getSessionDetails(req, res) {
        try {
            const { sessionId } = req.params;
            const data = await InterviewService.getSessionDetails(sessionId);

            if (!data) {
                return res.status(404).json({ error: 'Session not found' });
            }

            res.status(200).json({
                success: true,
                data,
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}

export default new InterviewController();
