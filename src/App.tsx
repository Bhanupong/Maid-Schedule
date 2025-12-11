import { useState } from 'react';
import { useScheduleData } from './hooks/useScheduleData';
import { ZonesScreen } from './components/ZonesScreen';
import { ShiftsScreen } from './components/ShiftsScreen';
import { ScheduleScreen } from './components/ScheduleScreen';
import { ImageViewer } from './components/ImageViewer';
import type { Zone, Screen } from './types';
import './App.css';

function App() {
  const { data, loading, error, refetch } = useScheduleData();

  // Navigation state
  const [screen, setScreen] = useState<Screen>('zones');
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const [selectedShift, setSelectedShift] = useState<string | null>(null);

  // Viewer state
  const [viewerUrl, setViewerUrl] = useState<string | null>(null);
  const [viewerTitle, setViewerTitle] = useState<string>('');
  const [isViewerClosing, setIsViewerClosing] = useState(false);

  const [direction, setDirection] = useState<'forward' | 'back'>('forward');
  const [isAnimating, setIsAnimating] = useState(false);
  const [isLoaded] = useState(true);

  const navigateTo = (newScreen: Screen, dir: 'forward' | 'back') => {
    setDirection(dir);
    setIsAnimating(true);
    setTimeout(() => {
      setScreen(newScreen);
      setIsAnimating(false);
    }, 300);
  };

  // Handlers

  const handleSelectArea = (zone: Zone, area: string) => {
    setSelectedZone(zone);
    setSelectedArea(area);
    navigateTo('shifts', 'forward');
  };

  const handleSelectShift = (shift: string) => {
    setSelectedShift(shift);
    navigateTo('schedule', 'forward');
  };

  const handleBackFromShifts = () => {
    navigateTo('zones', 'back');
    setTimeout(() => setSelectedArea(null), 300);
  };

  const handleBackFromSchedule = () => {
    navigateTo('shifts', 'back');
    setTimeout(() => setSelectedShift(null), 300);
  };

  const handleOpenViewer = (url: string, title: string) => {
    setViewerUrl(url);
    setViewerTitle(title);
    setIsViewerClosing(false);
  };

  const handleCloseViewer = () => {
    setIsViewerClosing(true);
    setTimeout(() => {
      setViewerUrl(null);
      setViewerTitle('');
      setIsViewerClosing(false);
    }, 300);
  };

  // Get current schedule key
  const getScheduleKey = () => {
    if (!selectedZone || !selectedArea || !selectedShift) return '';
    return `${selectedZone.name}_${selectedArea}_${selectedShift}`;
  };

  const currentTasks = data?.schedule[getScheduleKey()] ?? [];
  const currentConfig = selectedArea ? data?.config[selectedArea] : undefined;

  if (loading) {
    return (
      <div className="app">
        <div className="app-background">
          <div className="blob blob-1"></div>
          <div className="blob blob-2"></div>
          <div className="blob blob-3"></div>
          <div className="noise-overlay"></div>
        </div>
        <div className="loading-screen">
          <div className="loading-dots">
            <div className="dot"></div>
            <div className="dot"></div>
            <div className="dot"></div>
          </div>
          <p>กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="app">
        <div className="app-background">
          <div className="blob blob-1"></div>
          <div className="blob blob-2"></div>
          <div className="blob blob-3"></div>
          <div className="noise-overlay"></div>
        </div>
        <div className="error-screen">
          <div className="error-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h2>เกิดข้อผิดพลาด</h2>
          <p>{error}</p>
          <button onClick={refetch}>ลองใหม่</button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Animated Background */}
      <div className="app-background">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
        <div className="noise-overlay"></div>
      </div>

      {/* Main Content */}
      <main className={`main-content ${isLoaded ? 'loaded' : ''}`}>
        <div
          key={screen}
          className={`page-transition ${isAnimating
            ? `slide-${direction}-exit`
            : `slide-${direction}-enter`
            }`}
        >
          {screen === 'zones' && (
            <ZonesScreen
              zones={data.zones}
              onSelectArea={handleSelectArea}
            />
          )}

          {screen === 'shifts' && selectedZone && selectedArea && (
            <ShiftsScreen
              zoneName={selectedZone.name}
              areaName={selectedArea}
              config={currentConfig}
              schedule={data.schedule} // Pass schedule data for filtering
              onBack={handleBackFromShifts}
              onSelectShift={handleSelectShift}
              onOpenViewer={handleOpenViewer}
            />
          )}

          {screen === 'schedule' && selectedZone && selectedArea && selectedShift && (
            <ScheduleScreen
              zoneName={selectedZone.name}
              areaName={selectedArea}
              shift={selectedShift as any}
              tasks={currentTasks}
              onBack={handleBackFromSchedule}
              onOpenViewer={handleOpenViewer}
            />
          )}
        </div>
      </main>

      {/* Image/PDF Viewer */}
      {viewerUrl && (
        <ImageViewer
          url={viewerUrl}
          title={viewerTitle}
          onClose={handleCloseViewer}
          isClosing={isViewerClosing}
        />
      )}
    </div>
  );
}

export default App;
