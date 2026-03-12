import InterviewSession from './interview.model.js';
import InterviewQuestion from './interviewQuestion.model.js';
import InterviewAnalytics from './interviewAnalytics.model.js';

/**
 * Author: Dương Trọng Lực - mssv: HE187000
 * Param: [user, jobData, groqService, etc]
 * Description: Service xử lý logic Interview Practice
 * Tạo phiên phỏng vấn, sinh câu hỏi AI, ghi nhận câu trả lời, tính điểm, phân tích
 */

class InterviewService {
    /**
     * Tạo phiên phỏng vấn mới
     * @param {ObjectId} userId
     * @param {Object} jobData - { jobId, jobTitle, jobCategory, jobDescription, interviewType }
     * @returns {Promise<Object>} - Session details with first question
     */
    async createInterviewSession(userId, jobData) {
        try {
            const session = new InterviewSession({
                userId,
                jobId: jobData.jobId || null,
                jobTitle: jobData.jobTitle,
                jobCategory: jobData.jobCategory,
                jobDescription: jobData.jobDescription || '',
                interviewType: jobData.interviewType || 'Mixed',
                totalQuestions: 10, // Mặc định 10 câu hỏi
            });

            await session.save();
            return session;
        } catch (error) {
            throw new Error(`Failed to create interview session: ${error.message}`);
        }
    }

    /**
     * Tạo câu hỏi tiếp theo (gọi AI Groq)
     * @param {ObjectId} sessionId
     * @param {Object} groqClient - Groq API client
     * @returns {Promise<Object>} - Question details
     */
    async generateNextQuestion(sessionId, groqClient) {
        try {
            const session = await InterviewSession.findById(sessionId);
            if (!session) throw new Error('Interview session not found');

            if (session.answeredQuestions >= session.totalQuestions) {
                throw new Error('All questions in this session have been answered');
            }

            let aiResponse;
            try {
                const prompt = this.buildQuestionPrompt(
                    session.jobTitle,
                    session.jobCategory,
                    session.interviewType,
                    session.jobDescription,
                    session.answeredQuestions + 1,
                    session.totalQuestions
                );
                aiResponse = await groqClient.generateQuestion(prompt);
            } catch (_groqErr) {
                // Fallback: dùng câu hỏi từ ngân hàng câu hỏi tĩnh khi Groq không khả dụng
                aiResponse = this.getFallbackQuestion(
                    session.jobCategory,
                    session.interviewType,
                    session.answeredQuestions
                );
            }

            const question = new InterviewQuestion({
                sessionId,
                questionNumber: session.answeredQuestions + 1,
                questionText: aiResponse.question,
                questionType: aiResponse.type,
                topic: aiResponse.topic,
            });

            await question.save();
            session.questions.push(question._id);
            await session.save();

            return question;
        } catch (error) {
            throw new Error(`Failed to generate question: ${error.message}`);
        }
    }

    /**
     * Ngân hàng câu hỏi tĩnh dùng khi Groq không khả dụng
     */
    getFallbackQuestion(category, interviewType, index) {
        const banks = {
            IT: [
                { question: 'Hãy mô tả một dự án kỹ thuật khó nhất bạn từng tham gia. Bạn đã giải quyết các thách thức như thế nào?', type: 'Technical', topic: 'Project Experience' },
                { question: 'Bạn hiểu RESTful API là gì? Hãy giải thích sự khác biệt giữa GET, POST, PUT và DELETE.', type: 'Technical', topic: 'API Design' },
                { question: 'Hãy trình bày về cấu trúc dữ liệu mà bạn thường sử dụng và lý do vì sao chọn chúng.', type: 'Technical', topic: 'Data Structures' },
                { question: 'Bạn đã từng làm việc trong môi trường Agile/Scrum chưa? Trải nghiệm của bạn như thế nào?', type: 'Behavioral', topic: 'Teamwork' },
                { question: 'Kể về một lần bạn phải debug một lỗi phức tạp. Quy trình và kết quả như thế nào?', type: 'Technical', topic: 'Problem Solving' },
            ],
            Marketing: [
                { question: 'Hãy mô tả một chiến dịch marketing thành công bạn từng thiết kế hoặc tham gia.', type: 'Behavioral', topic: 'Campaign Management' },
                { question: 'Bạn sử dụng các chỉ số KPI nào để đo lường hiệu quả của một chiến dịch digital marketing?', type: 'Technical', topic: 'Analytics' },
                { question: 'Làm thế nào bạn xác định và phân tích target audience cho một sản phẩm mới?', type: 'Technical', topic: 'Market Research' },
                { question: 'Bạn đã từng xử lý phản hồi tiêu cực từ khách hàng trên mạng xã hội chưa? Kể lại.', type: 'Behavioral', topic: 'Crisis Management' },
                { question: 'Hãy giải thích sự khác biệt giữa SEO và SEM, và khi nào nên dùng cái nào.', type: 'Technical', topic: 'SEO/SEM' },
            ],
            Sales: [
                { question: 'Kể về lần bạn vượt chỉ tiêu doanh số. Bạn đã làm gì khác biệt?', type: 'Behavioral', topic: 'Sales Achievement' },
                { question: 'Bạn xử lý thế nào khi khách hàng từ chối mua hàng? Quy trình follow-up của bạn?', type: 'Behavioral', topic: 'Objection Handling' },
                { question: 'Hãy mô tả quy trình bán hàng B2B mà bạn thấy hiệu quả nhất.', type: 'Technical', topic: 'Sales Process' },
                { question: 'Bạn sử dụng CRM như thế nào để quản lý pipeline và dự báo doanh thu?', type: 'Technical', topic: 'CRM' },
                { question: 'Kể về một khách hàng khó tính nhất và cách bạn xây dựng mối quan hệ với họ.', type: 'Behavioral', topic: 'Relationship Building' },
            ],
            HR: [
                { question: 'Bạn tiếp cận thế nào khi cần tuyển dụng cho một vị trí khó tìm ứng viên phù hợp?', type: 'Technical', topic: 'Recruitment' },
                { question: 'Hãy mô tả cách bạn xử lý xung đột giữa các nhân viên trong tổ chức.', type: 'Behavioral', topic: 'Conflict Resolution' },
                { question: 'Bạn thiết kế chương trình onboarding cho nhân viên mới như thế nào?', type: 'Technical', topic: 'Onboarding' },
                { question: 'Làm thế nào để đo lường mức độ gắn kết (engagement) của nhân viên?', type: 'Technical', topic: 'Employee Engagement' },
                { question: 'Kể về một quyết định khó khăn trong quản lý nhân sự bạn đã phải đưa ra.', type: 'Behavioral', topic: 'Decision Making' },
            ],
            Finance: [
                { question: 'Hãy giải thích sự khác biệt giữa P&L Statement và Balance Sheet.', type: 'Technical', topic: 'Financial Statements' },
                { question: 'Bạn đã từng thực hiện financial modeling chưa? Describe your approach.', type: 'Technical', topic: 'Financial Modeling' },
                { question: 'Kể về một lần bạn phát hiện ra sai sót trong báo cáo tài chính. Bạn xử lý thế nào?', type: 'Behavioral', topic: 'Accuracy' },
                { question: 'Bạn sử dụng công cụ nào để phân tích rủi ro tài chính?', type: 'Technical', topic: 'Risk Analysis' },
                { question: 'Hãy mô tả quy trình lập ngân sách hàng năm bạn đã tham gia.', type: 'Technical', topic: 'Budgeting' },
            ],
            General: [
                { question: 'Hãy giới thiệu về bản thân và lý do bạn ứng tuyển vào vị trí này.', type: 'Behavioral', topic: 'Self Introduction' },
                { question: 'Điểm mạnh lớn nhất của bạn là gì, và bạn đã áp dụng nó như thế nào trong công việc?', type: 'Behavioral', topic: 'Strengths' },
                { question: 'Mô tả một tình huống bạn phải làm việc dưới áp lực cao. Kết quả ra sao?', type: 'Behavioral', topic: 'Pressure Management' },
                { question: 'Bạn có kế hoạch phát triển nghề nghiệp trong 3-5 năm tới như thế nào?', type: 'Behavioral', topic: 'Career Goals' },
                { question: 'Kể về một lần bạn thất bại và bài học bạn rút ra được từ trải nghiệm đó.', type: 'Behavioral', topic: 'Learning from Failure' },
            ],
        };

        const pool = banks[category] || banks['General'];
        const question = pool[index % pool.length];

        if (interviewType === 'Technical') {
            const technical = pool.filter(q => q.type === 'Technical');
            return technical[index % Math.max(technical.length, 1)] || question;
        }
        if (interviewType === 'Behavioral') {
            const behavioral = pool.filter(q => q.type === 'Behavioral');
            return behavioral[index % Math.max(behavioral.length, 1)] || question;
        }
        return question;
    }

    /**
     * Ghi nhận câu trả lời của user, gọi AI để feedback & scoring
     * @param {ObjectId} questionId
     * @param {String} userAnswer
     * @param {Number} responseTime
     * @param {Object} groqClient
     * @returns {Promise<Object>} - Question with feedback
     */
    async submitAnswer(questionId, userAnswer, responseTime, groqClient) {
        try {
            const question = await InterviewQuestion.findById(questionId);
            if (!question) throw new Error('Question not found');

            question.userAnswer = userAnswer;
            question.responseTime = responseTime;
            question.answeredAt = new Date();

            // Gọi AI để đánh giá và feedback
            let aiEvaluation;
            try {
                const evalPrompt = this.buildEvaluationPrompt(
                    question.questionText,
                    question.questionType,
                    userAnswer
                );
                aiEvaluation = await groqClient.evaluateAnswer(evalPrompt);

                if (this.shouldGenerateFollowUp(aiEvaluation.score)) {
                    const followUpPrompt = this.buildFollowUpPrompt(
                        question.questionText,
                        userAnswer,
                        aiEvaluation.missedPoints || []
                    );
                    const followUpData = await groqClient.generateFollowUp(followUpPrompt);
                    question.followUpQuestion = followUpData.question;
                }
            } catch (_groqErr) {
                // Fallback scoring khi Groq không khả dụng
                const wordCount = userAnswer.trim().split(/\s+/).length;
                const baseScore = Math.min(70, 40 + Math.floor(wordCount / 5));
                aiEvaluation = {
                    score: baseScore,
                    feedback: 'Câu trả lời đã được ghi nhận. (AI evaluation không khả dụng - hãy cấu hình GROQ_API_KEY để có phản hồi chi tiết)',
                    keyPoints: ['Hãy trình bày rõ ràng và có cấu trúc'],
                    missedPoints: [],
                    suggestions: ['Thêm GROQ_API_KEY vào .env để nhận đánh giá chi tiết từ AI'],
                    sentiment: 'average',
                };
            }

            question.aiScore = aiEvaluation.score;
            question.aiFeedback = aiEvaluation.feedback;
            question.keyPoints = aiEvaluation.keyPoints || [];
            question.missedPoints = aiEvaluation.missedPoints || [];
            question.suggestions = aiEvaluation.suggestions || [];
            question.answerSentimentAnalysis = aiEvaluation.sentiment;

            await question.save();

            // Update session scores
            await this.updateSessionScore(question.sessionId);

            return question;
        } catch (error) {
            throw new Error(`Failed to submit answer: ${error.message}`);
        }
    }

    /**
     * Hoàn tất phiên phỏng vấn, tạo overall feedback
     * @param {ObjectId} sessionId
     * @param {Object} groqClient
     * @returns {Promise<Object>} - Completed session with analytics
     */
    async completeInterview(sessionId, groqClient) {
        try {
            const session = await InterviewSession.findById(sessionId).populate('questions');
            if (!session) throw new Error('Session not found');

            session.status = 'completed';
            session.completedAt = new Date();
            session.duration = Math.floor(
                (session.completedAt - session.startedAt) / 1000 // Seconds
            );

            // Tính toán điểm số tổng
            const scores = session.questions.map((q) => q.aiScore).filter((s) => s !== null);
            if (scores.length > 0) {
                session.totalScore = Math.max(...scores);
                session.averageScore = Math.round(
                    scores.reduce((a, b) => a + b, 0) / scores.length
                );
            }
            session.answeredQuestions = session.questions.length;

            // Tạo overall feedback từ AI
            const feedbackPrompt = this.buildOverallFeedbackPrompt(session, session.questions);
            const overallFeedback = await groqClient.generateOverallFeedback(feedbackPrompt);

            session.overallFeedback = overallFeedback.feedback;
            session.strengths = overallFeedback.strengths || [];
            session.improvements = overallFeedback.improvements || [];
            session.nextSteps = overallFeedback.nextSteps || [];

            await session.save();

            // Update analytics
            await this.updateUserAnalytics(session.userId, session);

            return session;
        } catch (error) {
            throw new Error(`Failed to complete interview: ${error.message}`);
        }
    }

    /**
     * Cập nhật điểm số phiên hiện tại
     */
    async updateSessionScore(sessionId) {
        const session = await InterviewSession.findById(sessionId).populate('questions');
        const answeredQuestions = session.questions.filter((q) => q.aiScore !== null);

        if (answeredQuestions.length > 0) {
            const scores = answeredQuestions.map((q) => q.aiScore);
            session.averageScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
            session.answeredQuestions = answeredQuestions.length;
            await session.save();
        }
    }

    /**
     * Cập nhật analytics toàn bộ cho user
     */
    async updateUserAnalytics(userId, completedSession) {
        try {
            let analytics = await InterviewAnalytics.findOne({ userId });

            if (!analytics) {
                analytics = new InterviewAnalytics({ userId });
            }

            analytics.totalInterviews += 1;
            analytics.completedInterviews += 1;
            analytics.totalQuestionsAnswered += completedSession.answeredQuestions;
            analytics.lastInterviewDate = new Date();

            if (!analytics.firstInterviewDate) {
                analytics.firstInterviewDate = new Date();
            }

            // Update scores
            const allScores = [analytics.averageScore * (analytics.totalInterviews - 1), completedSession.averageScore];
            analytics.averageScore = Math.round(
                allScores.reduce((a, b) => a + b, 0) / analytics.totalInterviews
            );

            if (completedSession.averageScore > analytics.highestScore) {
                analytics.highestScore = completedSession.averageScore;
            }

            // Update category scores
            const category = completedSession.jobCategory;
            if (analytics.categoryScores[category] !== undefined) {
                analytics.categoryScores[category] = completedSession.averageScore;
            }

            // Update technical vs behavioral
            const questions = await InterviewQuestion.find({ sessionId: completedSession._id });
            const technicalQs = questions.filter((q) => q.questionType === 'Technical');
            const behavioralQs = questions.filter((q) => q.questionType === 'Behavioral');

            if (technicalQs.length > 0) {
                const techScores = technicalQs.map((q) => q.aiScore).filter((s) => s !== null);
                if (techScores.length > 0) {
                    analytics.technicalScore =
                        (analytics.technicalScore + techScores.reduce((a, b) => a + b, 0) / techScores.length) / 2;
                }
            }

            if (behavioralQs.length > 0) {
                const behScores = behavioralQs.map((q) => q.aiScore).filter((s) => s !== null);
                if (behScores.length > 0) {
                    analytics.behavioralScore =
                        (analytics.behavioralScore + behScores.reduce((a, b) => a + b, 0) / behScores.length) / 2;
                }
            }

            analytics.lastUpdatedAt = new Date();
            await analytics.save();

            return analytics;
        } catch (error) {
            console.error('Error updating analytics:', error);
        }
    }

    /**
     * Lấy chi tiết phiên phỏng vấn kèm tất cả câu hỏi
     */
    async getSessionDetails(sessionId) {
        try {
            const session = await InterviewSession.findById(sessionId).lean();
            if (!session) return null;
            const questions = await InterviewQuestion.find({ sessionId }).sort({ questionNumber: 1 }).lean();
            return { session, questions };
        } catch (error) {
            throw new Error(`Failed to fetch session details: ${error.message}`);
        }
    }

    /**
     * Lấy lịch sử phỏng vấn của user
     */
    async getInterviewHistory(userId, limit = 10, skip = 0) {
        try {
            const sessions = await InterviewSession.find({ userId })
                .sort({ createdAt: -1 })
                .limit(limit)
                .skip(skip);

            const total = await InterviewSession.countDocuments({ userId });

            return { sessions, total };
        } catch (error) {
            throw new Error(`Failed to fetch history: ${error.message}`);
        }
    }

    /**
     * Lấy analytics của user
     */
    async getUserAnalytics(userId) {
        try {
            let analytics = await InterviewAnalytics.findOne({ userId });

            if (!analytics) {
                analytics = new InterviewAnalytics({ userId });
                await analytics.save();
            }

            return analytics;
        } catch (error) {
            throw new Error(`Failed to fetch analytics: ${error.message}`);
        }
    }

    /**
     * Private helper methods - Build prompts
     */
    buildQuestionPrompt(jobTitle, jobCategory, interviewType, jobDescription, questionNum, totalQuestions) {
        return `
You are an expert interviewer for the role: "${jobTitle}" in the ${jobCategory} field.
Generate question ${questionNum} of ${totalQuestions} for a ${interviewType} interview.

Job Description: ${jobDescription || 'Not provided'}

Requirements:
- Generate one clear, specific interview question
- Mix between Technical and Behavioral questions
- Return JSON format: { "question": "...", "type": "Technical|Behavioral", "topic": "..." }
- Make it challenging but fair
- Relevant to the job description and role`;
    }

    buildEvaluationPrompt(question, questionType, userAnswer) {
        return `
Evaluate this interview answer:
Question (${questionType}): "${question}"
User Answer: "${userAnswer}"

Provide JSON response with:
{
  "score": <0-100>,
  "feedback": "detailed feedback",
  "keyPoints": ["expected point 1", "expected point 2"],
  "missedPoints": ["what was missing"],
  "suggestions": ["how to improve"],
  "sentiment": "excellent|good|average|poor"
}`;
    }

    buildFollowUpPrompt(originalQuestion, userAnswer, missedPoints) {
        return `
Generate a follow-up question based on:
Original Question: "${originalQuestion}"
User Answer: "${userAnswer}"
Missed Points: ${JSON.stringify(missedPoints)}

Return JSON: { "question": "..." }`;
    }

    buildOverallFeedbackPrompt(session, questions) {
        const questionsData = questions
            .map((q) => `Q${q.questionNumber} (${q.questionType}, Score: ${q.aiScore}): ${q.aiFeedback}`)
            .join('\n');

        return `
Summarize interview performance:
Job: ${session.jobTitle} (${session.jobCategory})
Average Score: ${session.averageScore}/100
Questions Answered: ${session.answeredQuestions}/${session.totalQuestions}

Individual Feedbacks:
${questionsData}

Provide JSON:
{
  "feedback": "overall assessment",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["area 1", "area 2"],
  "nextSteps": ["recommended action 1", "action 2"]
}`;
    }

    shouldGenerateFollowUp(score) {
        // Tạo follow-up nếu score từ 40-75 (cần cải thiện)
        return score >= 40 && score <= 75;
    }
}

export default new InterviewService();
