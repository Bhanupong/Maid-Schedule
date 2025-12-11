import React, { useState, useEffect } from 'react';
import type { Zone } from '../types';
import {
    Store,
    ShoppingBag,
    Utensils,
    Trees,
    Car,
    ShoppingCart,
    WashingMachine,
    Soup,
    Beef,
    Bath,
    MapPin,
    ChevronRight
} from 'lucide-react';
// Note: Some icons might need fallback if not available in the installed version, but these are standard.

const zoneConfig: Record<string, {
    thaiName: string;
    subtitle: string;
    icon: React.ReactNode;
    gradient: string;
    iconColor?: string;
    accentColor: string;
}> = {
    "Sale Floor": {
        thaiName: "พื้นที่ขาย",
        subtitle: "Sale Floor",
        gradient: "linear-gradient(135deg, #f97316, #fbbf24)",
        accentColor: "#f97316",
        icon: <Store size={24} />
    },
    "Mall": {
        thaiName: "พื้นที่มอลล์",
        subtitle: "Mall",
        gradient: "linear-gradient(135deg, #10b981, #06b6d4)",
        accentColor: "#06b6d4",
        icon: <ShoppingBag size={24} />
    },
    "Food Court": {
        thaiName: "ศูนย์อาหาร",
        subtitle: "Food Court",
        gradient: "linear-gradient(135deg, #fef3c7, #fde68a)",
        iconColor: "#b45309",
        accentColor: "#d97706",
        icon: <Soup size={24} />
    },
    "Garden & Parking": {
        thaiName: "สวนและลานจอดรถ",
        subtitle: "Garden & Parking",
        gradient: "linear-gradient(135deg, #14b8a6, #22c55e)",
        accentColor: "#14b8a6",
        icon: <Trees size={24} />
    }
};

const getAreaIcon = (areaName: string) => {
    // 1. Fresh Food = Beef
    if (areaName.includes('อาหารสด') || areaName.includes('Fresh')) {
        return <Beef size={24} strokeWidth={1.5} />;
    }
    // 2. Consumer Goods = Shopping Cart
    if (areaName.includes('อุปโภค') || areaName.includes('Consumer')) {
        return <ShoppingCart size={24} strokeWidth={1.5} />;
    }
    // 3. Toilet = Bath/Toilet
    if (areaName.includes('ห้องน้ำ') || areaName.includes('Restroom')) {
        return <Bath size={24} strokeWidth={1.5} />;
    }
    // 4. Food Court = Soup or Utensils
    if (areaName.includes('ศูนย์อาหาร') || areaName.includes('Food')) {
        return <Utensils size={24} strokeWidth={1.5} />;
    }
    // 5. Dishwashing = Washing Machine
    if (areaName.includes('ล้างจาน') || areaName.includes('Dish')) {
        return <WashingMachine size={24} strokeWidth={1.5} />;
    }
    // 6. Garden = Tree
    if (areaName.includes('สวน') || areaName.includes('Garden')) {
        return <Trees size={24} strokeWidth={1.5} />;
    }
    // 7. Parking = Car
    if (areaName.includes('จอด') || areaName.includes('Parking')) {
        return <Car size={24} strokeWidth={1.5} />;
    }

    // Default
    return <Store size={24} strokeWidth={1.5} />;
};

interface LocationData {
    coords: string;
    name: string;
    address: string;
    loading: boolean;
}

interface Props {
    zones: Zone[];
    onSelectArea: (zone: Zone, area: string) => void;
}

export function ZonesScreen({ zones, onSelectArea }: Props) {
    const [expandedZoneId, setExpandedZoneId] = useState<string | null>(null);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [location, setLocation] = useState<LocationData>({
        coords: '—',
        name: 'กำลังหาตำแหน่ง...',
        address: '',
        loading: true
    });

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (!navigator.geolocation) {
            setLocation(prev => ({ ...prev, loading: false, name: 'ไม่รองรับ GPS' }));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                const formatCoord = (coord: number, isLat: boolean) => {
                    const deg = Math.floor(Math.abs(coord));
                    const minFloat = (Math.abs(coord) - deg) * 60;
                    return `${deg}°${Math.floor(minFloat)}'${(minFloat % 1 * 60).toFixed(1)}"${isLat ? (coord >= 0 ? 'N' : 'S') : (coord >= 0 ? 'E' : 'W')}`;
                };
                const coordsStr = `${formatCoord(latitude, true)} ${formatCoord(longitude, false)}`;

                try {
                    const response = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=th`
                    );
                    const data = await response.json();
                    setLocation({
                        coords: coordsStr,
                        name: data.name || data.display_name?.split(',')[0] || 'ตำแหน่งปัจจุบัน',
                        address: data.address?.state || 'ประเทศไทย',
                        loading: false
                    });
                } catch {
                    setLocation({ coords: coordsStr, name: 'ตำแหน่งปัจจุบัน', address: '', loading: false });
                }
            },
            () => setLocation({ coords: '—', name: 'หาตำแหน่งไม่ได้', address: '', loading: false }),
            { enableHighAccuracy: true, timeout: 5000 }
        );
    }, []);

    const handleZoneClick = (zone: Zone) => {
        if (expandedZoneId === zone.id) {
            setExpandedZoneId(null);
        } else {
            setExpandedZoneId(zone.id);
            setTimeout(() => {
                const element = document.getElementById(`zone-item-${zone.id}`);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }, 300);
        }
    };

    const thaiDate = {
        full: `${['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'][currentTime.getDay()]}, ${currentTime.getDate()} ${['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'][currentTime.getMonth()]}`,
        month: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'][currentTime.getMonth()],
        day: currentTime.getDate()
    };

    return (
        <div className="relative min-h-screen z-10 pt-36 pb-12 px-4">
            {/* Header */}
            <header className="fixed top-6 left-6 right-6 z-30 flex items-center justify-between p-4 bg-white/70 backdrop-blur-xl border border-white/80 rounded-[2rem] shadow-sm">
                <div className="flex flex-col">

                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">ยินดีต้อนรับทีมงาน</span>
                    <h1 className="text-lg font-bold text-slate-900 leading-tight">
                        <span style={{ color: '#000000ff' }}>IMPACT CLEANING SERVICES</span><br />
                        <span style={{ color: '#00c1b8' }}>Lotus</span>
                        <span style={{ color: '#fbc300' }}>'s</span>
                        <span > สระบุรี</span>
                    </h1>
                </div>

                <div className="flex flex-col items-center justify-center w-12 h-12 bg-white rounded-2xl shadow-sm border border-slate-100">
                    <span className="text-[10px] font-bold text-red-500 uppercase">{thaiDate.month}</span>
                    <span className="text-xl font-bold text-slate-800 leading-none">{thaiDate.day}</span>
                </div>
            </header>

            {/* Location Bar */}
            <div className="flex items-center justify-between p-2 mb-6 bg-white/50 backdrop-blur-md rounded-2xl border border-white/60 shadow-sm mx-2">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 flex items-center justify-center bg-blue-100 text-blue-600 rounded-full shadow-inner flex-shrink-0">
                        <MapPin size={20} />
                    </div>
                    <div className="flex flex-col min-w-0">
                        <span className="text-sm font-bold text-slate-700 truncate">{location.name}</span>
                        <span className="text-xs text-slate-500 truncate">{location.address}</span>
                        <span className="text-[10px] font-mono font-bold text-slate-400">{location.coords}</span>
                    </div>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-600 rounded-full border border-green-100 flex-shrink-0">
                    <div className={`w-2 h-2 rounded-full ${location.loading ? 'bg-gray-400 animate-pulse' : 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]'}`}></div>
                    <span className="text-xs font-bold">{location.loading ? '...' : 'ออนไลน์'}</span>
                </div>
            </div>

            {/* Menu Section */}
            <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-800 px-2 flex items-center gap-2">
                    เมนูหลัก
                </h2>
                <div className="flex flex-col gap-4">
                    {zones.map((zone) => {
                        const isExpanded = expandedZoneId === zone.id;
                        const isHidden = expandedZoneId !== null && !isExpanded;
                        const config = zoneConfig[zone.name] || zoneConfig["Mall"];

                        return (
                            <div
                                key={zone.id}
                                id={`zone-item-${zone.id}`}
                                className={`group relative flex flex-col overflow-hidden transition-all duration-300 ease-out cursor-pointer
                                    ${isExpanded
                                        ? 'bg-white/80 border-white shadow-2xl shadow-indigo-200/50 rounded-[2.5rem] z-10 ring-1 ring-indigo-50 scale-[1.02] my-2'
                                        : isHidden
                                            ? 'h-0 opacity-0 border-0 m-0 p-0 scale-95 pointer-events-none overflow-hidden'
                                            : 'bg-white/40 border-white/60 hover:bg-white/60 shadow-sm rounded-[2rem] z-0 hover:shadow-md'
                                    }
                                    ${isHidden ? 'border-0' : 'border backdrop-blur-xl'}
                                `}
                                onClick={() => handleZoneClick(zone)}
                            >
                                {/* Background Gradient Blob */}
                                <div
                                    className={`absolute -right-4 -top-4 h-32 w-32 rounded-full opacity-20 blur-xl transition-all duration-500 ${isExpanded ? 'opacity-30 scale-150' : ''}`}
                                    style={{ background: config.gradient }}
                                ></div>

                                <div className="p-4 flex-1 flex flex-col relative z-10">
                                    {/* Header Row */}
                                    <div className="flex items-center gap-4 h-16">
                                        <div
                                            className={`h-14 w-14 rounded-2xl flex items-center justify-center text-white shadow-md flex-shrink-0 transition-all duration-500 ${isExpanded ? 'scale-110' : ''}`}
                                            style={{ background: config.gradient, color: config.iconColor || 'white' }}
                                        >
                                            {config.icon}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-lg font-bold text-slate-800 leading-tight">{config.thaiName}</h3>
                                            <p className="text-xs text-slate-500 mt-0.5">{config.subtitle}</p>
                                        </div>

                                        <div className={`transition-transform duration-500 flex h-10 w-10 items-center justify-center rounded-full border border-white/50 bg-white/30 ${isExpanded ? 'rotate-90 bg-white/60' : 'rotate-0'}`}>
                                            <ChevronRight size={20} className="text-slate-500" />
                                        </div>
                                    </div>

                                    {/* Submenu */}
                                    <div className={`grid transition-[grid-template-rows,opacity,padding,margin] duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]
                                        ${isExpanded
                                            ? 'grid-rows-[1fr] opacity-100 pt-4 mt-4 border-t border-white/30'
                                            : 'grid-rows-[0fr] opacity-0 pt-0 mt-0 pointer-events-none border-t-0'
                                        }`}
                                    >
                                        <div className="overflow-hidden min-h-0">
                                            <div className="space-y-2 pb-2">
                                                {zone.areas.map((area, i) => (
                                                    <div
                                                        key={i}
                                                        className="flex items-center justify-between p-4 rounded-2xl bg-white/50 hover:bg-white/90 border border-white/30 transition-all hover:scale-[1.01] active:scale-95 group cursor-pointer shadow-sm"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onSelectArea(zone, area);
                                                        }}
                                                    >
                                                        <div className="flex items-center gap-4">
                                                            <div className="p-2.5 rounded-xl bg-white text-slate-600 shadow-sm group-hover:text-indigo-600 transition-colors">
                                                                {getAreaIcon(area)}
                                                            </div>
                                                            <span className="text-base font-semibold text-slate-700 group-hover:text-slate-900">{area}</span>
                                                        </div>
                                                        <ChevronRight size={20} className="text-slate-400 group-hover:text-slate-600 transition-colors" />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
