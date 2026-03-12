import { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Mail, RefreshCw, CheckCircle } from 'lucide-react';

/**
 * Author: Dương Trọng Lực - mssv: HE187000
 * Param: none
 * Description: Trang xác thực OTP sau khi đăng ký. Nhận email từ query param,
 * cho phép user nhập 6 số OTP, gửi verify lên backend. Có chức năng resend OTP.
 */
export default function VerifyOTP() {
    const [searchParams] = useSearchParams();
    const emailFromQuery = searchParams.get('email') || '';

    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [countdown, setCountdown] = useState(0);

    const inputRefs = useRef([]);
    const navigate = useNavigate();
    const { verifyOTP, resendOTP } = useAuth();

    useEffect(() => {
        if (!emailFromQuery) {
            navigate('/register');
        }
    }, [emailFromQuery, navigate]);

    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [countdown]);

    useEffect(() => {
        inputRefs.current[0]?.focus();
    }, []);

    const handleChange = (index, value) => {
        if (!/^\d*$/.test(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value.slice(-1);
        setOtp(newOtp);

        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
        if (pastedData.length === 6) {
            const newOtp = pastedData.split('');
            setOtp(newOtp);
            inputRefs.current[5]?.focus();
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        const otpCode = otp.join('');
        if (otpCode.length !== 6) {
            setError('Vui lòng nhập đủ 6 số OTP');
            return;
        }

        setLoading(true);
        const result = await verifyOTP(emailFromQuery, otpCode);

        if (result.error) {
            setError(result.error.message);
            setLoading(false);
        } else {
            setSuccess('Xác thực email thành công! Đang chuyển hướng...');
            setLoading(false);
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        }
    };

    const handleResend = async () => {
        if (countdown > 0) return;
        setError('');
        setSuccess('');
        setResending(true);

        const result = await resendOTP(emailFromQuery);

        if (result.error) {
            setError(result.error.message);
        } else {
            setSuccess('Mã OTP mới đã được gửi. Vui lòng kiểm tra email.');
            setCountdown(60);
            setOtp(['', '', '', '', '', '']);
            inputRefs.current[0]?.focus();
        }
        setResending(false);
    };

    return (
        <div className="min-h-screen flex flex-col md:flex-row">
            <div className="w-full md:w-1/2 bg-gradient-to-br from-cyan-100 via-cyan-50 to-white hidden md:flex flex-col items-center justify-center p-12 relative overflow-hidden">
                <div className="absolute top-20 right-20 w-64 h-64 bg-cyan-200 rounded-full opacity-20"></div>
                <div className="absolute bottom-20 left-10 w-48 h-48 bg-cyan-300 rounded-full opacity-15"></div>

                <div className="bg-teal-700 p-8 rounded-2xl shadow-2xl mb-8 relative z-10 w-80 h-80 flex items-center justify-center">
                    <Mail size={120} className="text-white" />
                </div>

                <div className="text-center max-w-md relative z-10">
                    <h2 className="text-2xl font-bold text-gray-800 mb-3">
                        Xác thực email của bạn
                    </h2>
                    <p className="text-gray-600">
                        Chúng tôi đã gửi mã OTP gồm 6 chữ số đến email của bạn.
                        Vui lòng kiểm tra hộp thư đến (và cả thư rác) để lấy mã.
                    </p>
                </div>
            </div>

            <div className="w-full md:w-1/2 bg-white flex items-center justify-center p-8 md:p-12">
                <div className="w-full max-w-md">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Xác thực OTP</h1>
                    <p className="text-gray-600 mb-2">
                        Nhập mã 6 chữ số đã gửi đến
                    </p>
                    <p className="text-cyan-600 font-medium mb-8">{emailFromQuery}</p>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm flex items-center gap-2">
                            <CheckCircle size={16} />
                            {success}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="flex justify-center gap-3">
                            {otp.map((digit, index) => (
                                <input
                                    key={index}
                                    ref={(el) => (inputRefs.current[index] = el)}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => handleChange(index, e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(index, e)}
                                    onPaste={handlePaste}
                                    className="w-12 h-14 text-center text-xl font-bold bg-gray-50 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all"
                                />
                            ))}
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-cyan-500 text-white py-3 rounded-lg hover:bg-cyan-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Đang xác thực...' : 'Xác thực'}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-gray-600 mb-2">Không nhận được mã?</p>
                        <button
                            type="button"
                            onClick={handleResend}
                            disabled={resending || countdown > 0}
                            className="text-cyan-500 hover:text-cyan-600 font-medium text-sm inline-flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <RefreshCw size={14} className={resending ? 'animate-spin' : ''} />
                            {countdown > 0
                                ? `Gửi lại sau ${countdown}s`
                                : resending
                                    ? 'Đang gửi...'
                                    : 'Gửi lại mã OTP'}
                        </button>
                    </div>

                    <div className="mt-8 text-center">
                        <button
                            type="button"
                            onClick={() => navigate('/login')}
                            className="text-sm text-gray-500 hover:text-gray-700"
                        >
                            Quay lại đăng nhập
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
