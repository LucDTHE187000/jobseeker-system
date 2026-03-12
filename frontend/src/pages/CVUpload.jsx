import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import {
    Upload, FileText, Trash2, Eye, Download,
    CheckCircle, AlertCircle, Loader2, ChevronRight,
    Shield, Zap, Clock, RefreshCw, FilePlus2
} from 'lucide-react';
import Header from '../components/ui/Header';
import Footer from '../components/ui/Footer';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function CVUpload() {

    const { user } = useAuth();
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    const inputRef = useRef(null);

    const [cvInfo, setCvInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState(null);
    const [dragActive, setDragActive] = useState(false);

    useEffect(() => {
        fetchCVInfo();
    }, []);

    const fetchCVInfo = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${API_URL}/api/cv/my-cv`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCvInfo(res.data);
        } catch {
            setCvInfo({ hasCV: false });
        } finally {
            setLoading(false);
        }
    };

    const handleUpload = async (file) => {

        if (!file) return;

        if (file.type !== 'application/pdf') {
            setMessage({ type: 'error', text: 'Chỉ chấp nhận file PDF.' });
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setMessage({ type: 'error', text: 'File quá lớn. Tối đa 5MB.' });
            return;
        }

        try {

            setUploading(true);
            setMessage(null);

            const formData = new FormData();
            formData.append('cv', file);

            await axios.post(`${API_URL}/api/cv/upload`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });

            setMessage({ type: 'success', text: 'Upload CV thành công!' });

            await fetchCVInfo();

        } catch (error) {

            setMessage({
                type: 'error',
                text: error.response?.data?.message || 'Lỗi khi upload CV.'
            });

        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async () => {

        if (!window.confirm('Bạn có chắc muốn xóa CV?')) return;

        try {

            await axios.delete(`${API_URL}/api/cv`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setMessage({ type: 'success', text: 'Đã xóa CV.' });

            setCvInfo({ hasCV: false });

        } catch (error) {

            setMessage({
                type: 'error',
                text: error.response?.data?.message || 'Lỗi khi xóa CV.'
            });

        }
    };

    const handleView = () => window.open(`${API_URL}/api/cv/${user.id}`, '_blank');

    const handleDownload = () => window.open(`${API_URL}/api/cv/${user.id}/download`, '_blank');

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {

        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleUpload(e.dataTransfer.files[0]);
        }
    };

    const formatFileSize = (bytes) => {

        if (!bytes) return '0 KB';

        if (bytes < 1024 * 1024) {
            return (bytes / 1024).toFixed(1) + ' KB';
        }

        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    return (

        <div className="min-h-screen bg-gray-50 flex flex-col">

            <Header />

            {/* Breadcrumb */}
            <div className="bg-white border-b py-3 px-4">

                <div className="max-w-5xl mx-auto flex items-center gap-1 text-xs text-gray-500">

                    <Link to="/" className="hover:text-cyan-600">Trang chủ</Link>

                    <ChevronRight className="w-3 h-3" />

                    <Link to="/dashboard" className="hover:text-cyan-600">Dashboard</Link>

                    <ChevronRight className="w-3 h-3" />

                    <span className="text-gray-700 font-medium">Quản lý CV</span>

                </div>

            </div>

            <div className="flex-1 max-w-5xl mx-auto w-full px-4 py-8">

                {/* title */}

                <div className="mb-8">

                    <h1 className="text-2xl font-bold text-gray-900">
                        Quản lý CV của bạn
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        Upload CV để ứng tuyển nhanh hơn.
                    </p>

                </div>

                {/* message */}

                {message && (

                    <div className={`mb-6 flex items-center gap-3 p-4 rounded-lg ${
                        message.type === 'success'
                        ? 'bg-green-50 text-green-700 border border-green-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>

                        {message.type === 'success'
                            ? <CheckCircle className="w-5 h-5"/>
                            : <AlertCircle className="w-5 h-5"/>
                        }

                        <span className="text-sm flex-1">{message.text}</span>

                        <button onClick={() => setMessage(null)}>×</button>

                    </div>

                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* LEFT */}

                    <div className="lg:col-span-2 space-y-5">

                        {/* CV hiện tại */}

                        {loading ? (

                            <div className="bg-white p-8 flex justify-center rounded-xl border">

                                <Loader2 className="animate-spin w-6 h-6 text-cyan-500"/>

                            </div>

                        ) : cvInfo?.hasCV && (

                            <div className="bg-white border rounded-xl p-6">

                                <h2 className="font-bold mb-4">CV hiện tại</h2>

                                <div className="flex items-center gap-4">

                                    <FileText className="text-red-500"/>

                                    <div className="flex-1">

                                        <p className="font-semibold">{cvInfo.fileName}</p>

                                        <p className="text-xs text-gray-500">
                                            {formatFileSize(cvInfo.fileSize)}
                                        </p>

                                    </div>

                                </div>

                                <div className="flex gap-2 mt-4">

                                    <button onClick={handleView} className="btn">Xem</button>

                                    <button onClick={handleDownload} className="btn">Tải</button>

                                    <button onClick={handleDelete} className="btn text-red-600">Xóa</button>

                                </div>

                            </div>

                        )}

                        {/* Upload zone */}

                        <div className="bg-white border rounded-xl p-6">

                            <h2 className="font-bold mb-4">
                                {cvInfo?.hasCV ? "Thay CV" : "Upload CV"}
                            </h2>

                            <div

                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}

                                className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer ${
                                    dragActive
                                    ? 'border-cyan-400 bg-cyan-50'
                                    : 'border-gray-300'
                                }`}

                                onClick={() => inputRef.current?.click()}
                            >

                                <input
                                    ref={inputRef}
                                    type="file"
                                    accept=".pdf"
                                    className="hidden"
                                    onChange={(e) =>
                                        e.target.files?.[0] && handleUpload(e.target.files[0])
                                    }
                                />

                                {uploading ? (

                                    <Loader2 className="animate-spin mx-auto text-cyan-500"/>

                                ) : (

                                    <div>

                                        <Upload className="mx-auto text-cyan-500 mb-2"/>

                                        <p className="font-semibold">
                                            Kéo thả hoặc chọn file
                                        </p>

                                        <p className="text-sm text-gray-400">
                                            PDF tối đa 5MB
                                        </p>

                                    </div>

                                )}

                            </div>

                        </div>

                    </div>

                    {/* RIGHT */}

                    <div className="space-y-5">

                        <div className={`p-5 rounded-xl border ${
                            cvInfo?.hasCV
                            ? 'bg-green-50 border-green-200'
                            : 'bg-yellow-50 border-yellow-200'
                        }`}>

                            <p className="font-semibold text-sm">

                                {cvInfo?.hasCV
                                    ? "CV đã sẵn sàng"
                                    : "Bạn chưa có CV"
                                }

                            </p>

                        </div>

                        {/* tips */}

                        <div className="bg-white border rounded-xl p-5">

                            <h3 className="font-bold mb-3 text-sm">
                                Lưu ý
                            </h3>

                            <ul className="text-xs space-y-2 text-gray-600">

                                <li>CV nên ở dạng PDF</li>

                                <li>Thông tin rõ ràng, súc tích</li>

                                <li>Cập nhật CV thường xuyên</li>

                            </ul>

                        </div>

                    </div>

                </div>

            </div>

            <Footer />

        </div>

    );

}