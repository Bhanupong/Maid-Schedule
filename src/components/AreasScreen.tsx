import type { Zone } from '../types';
import { ChevronLeft, MapPin, Grid, ChevronRight } from 'lucide-react';

interface Props {
    zone: Zone;
    onSelectArea: (area: string) => void;
    onBack: () => void;
}

export function AreasScreen({ zone, onSelectArea, onBack }: Props) {
    return (
        <div className="relative min-h-screen z-10 pt-24 pb-12 px-4">
            {/* Header */}
            <header className="fixed top-6 left-6 right-6 z-30 flex items-center gap-4 p-3 px-4 bg-white/70 backdrop-blur-xl border border-white/80 rounded-[2rem] shadow-sm">
                <button
                    onClick={onBack}
                    className="flex items-center justify-center w-10 h-10 bg-white border border-white/90 rounded-full text-slate-600 shadow-sm hover:translate-x-[-2px] hover:bg-slate-50 active:scale-95 transition-all flex-shrink-0"
                >
                    <ChevronLeft size={24} />
                </button>
                <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-10 h-10 flex items-center justify-center bg-blue-100 text-blue-600 rounded-full flex-shrink-0">
                        <MapPin size={20} />
                    </div>
                    <div className="min-w-0">
                        <h1 className="text-base font-bold text-slate-900 truncate">{zone.name}</h1>
                        <p className="text-xs text-slate-500 truncate">{zone.desc}</p>
                    </div>
                </div>
            </header>

            <div className="space-y-6">
                <div className="flex items-center justify-between px-2">
                    <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <Grid size={20} className="text-indigo-600" />
                        เลือกพื้นที่
                    </h2>
                    <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-full border border-indigo-100">
                        {zone.areas.length} พื้นที่
                    </span>
                </div>

                <div className="flex flex-col gap-3">
                    {zone.areas.map((area, index) => (
                        <button
                            key={area}
                            className="flex items-center gap-4 p-4 bg-white/60 backdrop-blur-md border border-white/60 rounded-2xl shadow-sm hover:bg-white hover:shadow-md hover:scale-[1.01] active:scale-98 transition-all group text-left"
                            onClick={() => onSelectArea(area)}
                            style={{ animationDelay: `${index * 0.05}s` }}
                        >
                            <div className="w-10 h-10 flex items-center justify-center bg-slate-100 text-slate-400 rounded-xl group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                                <Grid size={20} />
                            </div>
                            <span className="flex-1 font-medium text-slate-700 group-hover:text-indigo-900 transition-colors">{area}</span>
                            <ChevronRight size={20} className="text-slate-300 group-hover:text-indigo-400" />
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
