import { useState } from 'react';
import type { ScheduleTask } from '../types';
import {
    ChevronLeft,
    User,
    Star,
    Clock,
    ChevronRight,
    BookOpen,
    CalendarOff
} from 'lucide-react';

interface Props {
    zoneName: string;
    areaName: string;
    shift: 'M' | 'A';
    tasks: ScheduleTask[];
    onBack: () => void;
    onOpenViewer: (url: string, title: string) => void;
}

export function ScheduleScreen({
    shift,
    tasks,
    onBack,
    onOpenViewer
}: Props) {
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const owners = [...new Set(tasks.map(t => t.owner).filter(Boolean))];
    const specialLink = shift === 'A' ? tasks.find(t => t.specialLink)?.specialLink : null;
    const shiftLabel = shift === 'M' ? 'กะเช้า' : 'กะบ่าย';

    const handleItemClick = (id: number) => {
        if (expandedId === id) {
            setExpandedId(null);
        } else {
            setExpandedId(id);
            setTimeout(() => {
                const element = document.getElementById(`schedule-item-${id}`);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }, 300);
        }
    };

    return (
        <div className="relative min-h-screen z-10 pt-28 pb-12 px-4">
            {/* Sticky Header */}
            <header className="fixed top-6 left-6 right-6 z-30 flex items-center justify-between p-3 px-4 bg-white/70 backdrop-blur-xl border border-white/80 rounded-[2rem] shadow-sm">
                <button
                    onClick={onBack}
                    className="flex items-center justify-center w-10 h-10 bg-white border border-white/90 rounded-full text-slate-600 shadow-sm hover:translate-x-[-2px] hover:bg-slate-50 active:scale-95 transition-all"
                >
                    <ChevronLeft size={24} />
                </button>
                <h1 className="text-lg font-bold text-slate-900">ตารางการทำงาน</h1>
                <div className="w-10"></div>
            </header>

            <div className="space-y-6">
                {/* Info Card */}
                <div className="flex items-center justify-between gap-4 p-4 bg-white/60 backdrop-blur-xl border border-white/60 rounded-[2rem] shadow-sm">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-12 h-12 flex items-center justify-center bg-gradient-to-br from-indigo-300 to-indigo-400 rounded-full shadow-md text-indigo-700 flex-shrink-0">
                            <User size={24} className="text-white" />
                        </div>
                        <div className="flex flex-col min-w-0">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ผู้รับผิดชอบ</span>
                            <span className="text-base font-bold text-slate-800 truncate">
                                {owners.length > 0 ? owners.join(', ') : 'ไม่ระบุ'}
                            </span>
                        </div>
                    </div>

                    {specialLink && (
                        <button
                            className="flex items-center gap-2 py-2 px-3 bg-gradient-to-br from-purple-600 to-indigo-600 text-white rounded-xl shadow-md font-bold text-xs hover:scale-[1.02] active:scale-95 transition-all flex-shrink-0"
                            onClick={() => onOpenViewer(specialLink, 'ตารางพิเศษ')}
                        >
                            <Star size={14} />
                            ตารางพิเศษ
                        </button>
                    )}
                </div>

                {/* Schedule List */}
                <div className="flex flex-col gap-4">
                    {tasks.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 px-4 bg-white/60 backdrop-blur-xl border border-white/60 rounded-[2rem] text-center">
                            <CalendarOff size={64} className="text-slate-300 mb-4" />
                            <p className="text-slate-400">ไม่มีงานในช่วงเวลานี้</p>
                        </div>
                    ) : (
                        tasks.map((task, index) => {
                            const isExpanded = expandedId === index;

                            // Truncate logic
                            const displayTitle = !isExpanded && task.title.length > 15
                                ? task.title.substring(0, 15) + '...'
                                : task.title;

                            return (
                                <div
                                    key={index}
                                    id={`schedule-item-${index}`}
                                    className={`relative overflow-hidden transition-all duration-300 ease-out cursor-pointer border border-white/60 backdrop-blur-xl
                                        ${isExpanded
                                            ? 'bg-white/90 rounded-[2rem] shadow-xl scale-[1.02] my-2 z-10 ring-1 ring-indigo-50'
                                            : 'bg-white/60 rounded-3xl shadow-sm hover:bg-white/80'
                                        }`}
                                    onClick={() => handleItemClick(index)}
                                >
                                    {/* Background Blob decoration for expanded state */}
                                    <div className={`absolute -right-10 -top-10 w-40 h-40 rounded-full bg-gradient-to-br from-indigo-500/10 to-purple-500/10 blur-3xl transition-opacity duration-500 pointer-events-none ${isExpanded ? 'opacity-100' : 'opacity-0'}`}></div>

                                    <div className="relative z-10 p-4">
                                        {/* Header Row */}
                                        <div className="flex items-start gap-4">
                                            {/* Time Box */}
                                            <div className={`flex flex-col items-center justify-center w-[72px] h-[72px] rounded-2xl border transition-all duration-500 flex-shrink-0
                                                ${isExpanded
                                                    ? 'bg-slate-800 border-transparent text-white shadow-lg'
                                                    : 'bg-white/50 border-white/50 text-slate-700 shadow-sm'
                                                }`}
                                            >
                                                <span className="text-lg font-bold font-mono tracking-tighter">{task.start}</span>
                                                <div className={`w-6 h-[1px] my-1 ${isExpanded ? 'bg-white/30' : 'bg-slate-300'}`}></div>
                                                <span className={`text-[10px] font-medium ${isExpanded ? 'text-white/70' : 'text-slate-400'}`}>{task.end}</span>
                                            </div>

                                            {/* Content */}
                                            <div className="flex-1 min-w-0 flex flex-col justify-center min-h-[72px]">
                                                <div className="flex items-start justify-between mb-1">
                                                    <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-colors
                                                        ${isExpanded ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-500'}`}>
                                                        {shiftLabel}
                                                    </span>
                                                    {!isExpanded && (
                                                        <ChevronRight size={20} className="text-slate-400" />
                                                    )}
                                                </div>

                                                <h4 className={`font-bold transition-all duration-300 leading-tight
                                                    ${isExpanded ? 'text-xl text-slate-900 mb-1' : 'text-base text-slate-800'}`}>
                                                    {displayTitle}
                                                </h4>

                                                {/* Preview Note */}
                                                {!isExpanded && task.note && (
                                                    <p className="text-xs text-slate-500 truncate mt-1">
                                                        {task.note}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Expanded Content Section */}
                                        <div className={`grid transition-[grid-template-rows,opacity,padding,margin] duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]
                                            ${isExpanded
                                                ? 'grid-rows-[1fr] opacity-100 pt-4 mt-4 border-t border-slate-100'
                                                : 'grid-rows-[0fr] opacity-0 pt-0 mt-0 pointer-events-none'
                                            }`}
                                        >
                                            <div className="overflow-hidden min-h-0 flex flex-col gap-4">
                                                {/* Description */}
                                                {task.note && (
                                                    <div className="p-4 bg-slate-50/50 rounded-xl border border-white/60 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                                                        {task.note}
                                                    </div>
                                                )}

                                                <div className="flex items-center gap-2 text-xs text-slate-500">
                                                    <Clock size={16} className="text-slate-400" />
                                                    <span>{task.start} — {task.end}</span>
                                                </div>

                                                {/* SOP Button */}
                                                {task.sopLink ? (
                                                    <button
                                                        className="flex items-center justify-center gap-3 w-full p-3.5 bg-gradient-to-br from-blue-600 to-cyan-500 text-white rounded-xl shadow-lg shadow-blue-500/30 hover:shadow-blue-500/40 hover:scale-[1.02] active:scale-98 transition-all font-semibold text-sm"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onOpenViewer(task.sopLink, 'SOP ขั้นตอนการทำงาน');
                                                        }}
                                                    >
                                                        <div className="w-7 h-7 flex items-center justify-center bg-white/20 rounded-lg">
                                                            <BookOpen size={18} />
                                                        </div>
                                                        ดู SOP ขั้นตอนการทำงาน
                                                    </button>
                                                ) : (
                                                    <div className="w-full p-3 bg-slate-50 border border-dashed border-slate-300 rounded-xl text-center text-sm text-slate-400">
                                                        ไม่มีเอกสาร SOP สำหรับกิจกรรมนี้
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}
