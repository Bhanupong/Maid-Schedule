import type { AreaConfig, ScheduleTask } from '../types';
import {
    ChevronLeft,
    Clock,
    Shirt,
    Coffee,
    FileText,
    Sun,
    SunDim,
    Sunset,
    Moon,
    ChevronRight,
    MapPin,
    CalendarOff
} from 'lucide-react';

interface Props {
    zoneName: string;
    areaName: string;
    config?: AreaConfig;
    schedule: Record<string, ScheduleTask[]>;
    onBack: () => void;
    onSelectShift: (shift: string) => void;
    onOpenViewer: (url: string, title: string) => void;
}

const shifts = [
    {
        id: 'M',
        label: 'กะเช้า (Morning)',
        time: '06:00 - 17:00',
        icon: <Sun size={24} />,
        gradient: 'from-amber-400 to-orange-500',
        textColor: 'text-amber-800'
    },
    {
        id: 'L',
        label: 'กะกลาง (Late Shift)',
        time: '10:00 - 21:00',
        icon: <SunDim size={24} />,
        gradient: 'from-orange-500 to-red-500',
        textColor: 'text-white'
    },
    {
        id: 'A',
        label: 'กะบ่าย (Afternoon)',
        time: '12:00 - 23:00',
        icon: <Sunset size={24} />,
        gradient: 'from-indigo-400 to-purple-600',
        textColor: 'text-white'
    },
    {
        id: 'E',
        label: 'กะดึก (Evening)',
        time: '22:00 - 07:00',
        icon: <Moon size={24} />,
        gradient: 'from-indigo-600 to-slate-900',
        textColor: 'text-white'
    }
];

export function ShiftsScreen({ zoneName, areaName, config, schedule, onBack, onSelectShift, onOpenViewer }: Props) {

    // Filter available shifts
    const availableShifts = shifts.filter(shift => {
        const key = `${zoneName}_${areaName}_${shift.id}`;
        const tasks = schedule[key];
        return tasks && tasks.length > 0;
    });

    return (
        <div className="relative min-h-screen z-10 pt-28 pb-12 px-4">
            {/* Floating Header */}
            <header className="fixed top-6 left-6 right-6 z-30 flex items-center justify-between p-3 px-4 bg-white/70 backdrop-blur-xl border border-white/80 rounded-[2rem] shadow-sm">
                <button
                    onClick={onBack}
                    className="flex items-center justify-center w-10 h-10 bg-white border border-white/90 rounded-full text-slate-600 shadow-sm hover:translate-x-[-2px] hover:bg-slate-50 active:scale-95 transition-all"
                >
                    <ChevronLeft size={24} />
                </button>
                <h1 className="text-lg font-bold text-slate-900">เลือกกะการทำงาน</h1>
                <div className="w-10"></div>
            </header>

            <div className="space-y-6">
                {/* User Card */}
                <div className="flex items-center gap-4 p-4 bg-white/60 backdrop-blur-xl border border-white/60 rounded-[2rem] shadow-sm">
                    <div className="w-12 h-12 flex items-center justify-center bg-gradient-to-br from-violet-300 to-indigo-400 rounded-full shadow-md text-white flex-shrink-0">
                        <MapPin size={24} />
                    </div>
                    <div className="flex flex-col min-w-0">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">พื้นที่รับผิดชอบ</span>
                        <span className="text-lg font-bold text-slate-900 truncate">{areaName}</span>
                        <span className="text-xs text-slate-500 truncate">{zoneName}</span>
                    </div>
                </div>

                {/* Shift Selection */}
                <div className="space-y-4">
                    <h2 className="text-lg font-bold text-slate-800 px-2 flex items-center gap-2">
                        <Clock size={20} className="text-indigo-600" />
                        เลือกรอบเวลา
                    </h2>

                    {availableShifts.length > 0 ? (
                        <div className="flex flex-col gap-3">
                            {availableShifts.map((shift) => (
                                <div
                                    key={shift.id}
                                    className="flex items-center gap-4 p-4 bg-white/60 backdrop-blur-md border border-white/60 rounded-3xl shadow-sm hover:bg-white/80 hover:shadow-md hover:scale-[1.02] active:scale-98 transition-all cursor-pointer group"
                                    onClick={() => onSelectShift(shift.id)}
                                >
                                    <div className={`w-12 h-12 flex items-center justify-center rounded-2xl shadow-lg bg-gradient-to-br ${shift.gradient} ${shift.textColor}`}>
                                        {shift.icon}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-bold text-slate-800 group-hover:text-indigo-900 transition-colors">{shift.label}</h3>
                                        <p className="text-xs font-mono text-slate-500 mt-0.5">{shift.time}</p>
                                    </div>
                                    <ChevronRight size={20} className="text-slate-300 group-hover:text-indigo-400" />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-8 px-4 bg-slate-50 border border-slate-200 border-dashed rounded-3xl text-center">
                            <CalendarOff size={48} className="text-slate-300 mb-3" />
                            <p className="text-slate-400 text-sm">ไม่มีตารางงานสำหรับพื้นที่นี้</p>
                        </div>
                    )}
                </div>

                {/* Info Grid */}
                <div className="space-y-4">
                    <h2 className="text-lg font-bold text-slate-800 px-2 flex items-center gap-2">
                        <FileText size={20} className="text-indigo-600" />
                        ข้อมูลพื้นที่
                    </h2>
                    <div className="grid grid-cols-3 gap-3">
                        <button
                            className="flex flex-col items-center justify-center aspect-square p-3 bg-white/60 backdrop-blur-md border border-white/60 rounded-3xl shadow-sm hover:bg-white hover:shadow-md hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-sm"
                            onClick={() => config?.uniform && onOpenViewer(config.uniform, 'ยูนิฟอร์ม')}
                            disabled={!config?.uniform}
                        >
                            <div className="w-12 h-12 flex items-center justify-center bg-pink-100 text-pink-600 rounded-2xl mb-2">
                                <Shirt size={24} />
                            </div>
                            <span className="text-xs font-bold text-slate-600">ยูนิฟอร์ม</span>
                        </button>

                        <button
                            className="flex flex-col items-center justify-center aspect-square p-3 bg-white/60 backdrop-blur-md border border-white/60 rounded-3xl shadow-sm hover:bg-white hover:shadow-md hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-sm"
                            onClick={() => config?.breakTable && onOpenViewer(config.breakTable, 'ตารางพัก')}
                            disabled={!config?.breakTable}
                        >
                            <div className="w-12 h-12 flex items-center justify-center bg-orange-100 text-orange-600 rounded-2xl mb-2">
                                <Coffee size={24} />
                            </div>
                            <span className="text-xs font-bold text-slate-600">ตารางพัก</span>
                        </button>

                        <button
                            className="flex flex-col items-center justify-center aspect-square p-3 bg-white/60 backdrop-blur-md border border-white/60 rounded-3xl shadow-sm hover:bg-white hover:shadow-md hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-sm"
                            onClick={() => config?.wi && onOpenViewer(config.wi, 'คู่มือ WI')}
                            disabled={!config?.wi}
                        >
                            <div className="w-12 h-12 flex items-center justify-center bg-blue-100 text-blue-600 rounded-2xl mb-2">
                                <FileText size={24} />
                            </div>
                            <span className="text-xs font-bold text-slate-600">WI</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
