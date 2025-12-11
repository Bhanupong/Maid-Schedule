export interface Zone {
    id: string;
    name: string;
    icon: string;
    style: string;
    desc: string;
    areas: string[];
}

export interface ScheduleTask {
    start: string;
    end: string;
    title: string;
    note: string;
    owner: string;
    specialLink: string;
    sopLink: string;
}

export interface AreaConfig {
    uniform: string;
    breakTable: string;
    wi: string;
}

export interface ScheduleData {
    success: boolean;
    zones: Zone[];
    schedule: Record<string, ScheduleTask[]>;
    config: Record<string, AreaConfig>;
}

export type Screen = 'zones' | 'areas' | 'shifts' | 'schedule' | 'viewer';

export interface AppState {
    selectedZone: Zone | null;
    selectedArea: string | null;
    selectedShift: 'M' | 'A' | null;
    currentScreen: Screen;
    viewerUrl: string | null;
    viewerTitle: string;
}
