import { convertDriveUrl, isPdfUrl } from '../utils/driveUrl';
import { X, ExternalLink } from 'lucide-react';

interface Props {
    url: string;
    title: string;
    onClose: () => void;
    isClosing?: boolean;
}

export function ImageViewer({ url, title, onClose, isClosing }: Props) {
    const convertedUrl = convertDriveUrl(url);
    // Treat Google Drive preview URLs as "like PDF" (using iframe) because they are viewer pages
    const isDrivePreview = convertedUrl.includes('drive.google.com') && convertedUrl.includes('preview');
    const isPdf = isPdfUrl(url) || isDrivePreview;

    return (
        <div className={`fixed inset-0 z-50 flex flex-col bg-slate-900/60 backdrop-blur-sm ${isClosing ? 'backdrop-exit' : 'backdrop-enter'}`}>
            <div className={`flex-1 flex flex-col m-4 md:m-8 bg-white rounded-[2rem] shadow-2xl overflow-hidden ${isClosing ? 'modal-exit' : 'modal-enter'}`}>
                {/* Header - Light Theme */}
                <header className="flex items-center justify-between p-4 bg-white/90 backdrop-blur-md border-b border-slate-100 z-10">
                    <button
                        className="p-2 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
                        onClick={onClose}
                    >
                        <X size={24} />
                    </button>

                    <h1 className="text-lg font-bold text-slate-800 truncate px-4">{title}</h1>

                    <button
                        className="p-2 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
                        onClick={() => window.open(url, '_blank')}
                    >
                        <ExternalLink size={24} />
                    </button>
                </header>

                {/* Content */}
                <div className="flex-1 overflow-hidden bg-slate-50 relative flex items-center justify-center">
                    {isPdf ? (
                        <iframe
                            src={convertedUrl}
                            className="w-full h-full border-0"
                            title={title}
                            allow="autoplay"
                        />
                    ) : (
                        <img
                            src={convertedUrl}
                            alt={title}
                            className="max-w-full max-h-full object-contain p-4"
                            onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                const iframe = document.createElement('iframe');
                                iframe.src = convertedUrl;
                                iframe.className = 'w-full h-full border-0';
                                e.currentTarget.parentElement?.appendChild(iframe);
                            }}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
