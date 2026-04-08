import { Leaf, RefreshCcw } from 'lucide-react';
import { useStore } from '../../store/useStore';

export const Layout = ({ children }) => {
  const resetBin = useStore(state => state.resetBin);

  return (
    <div className="absolute inset-0 z-10 pointer-events-none select-none overflow-hidden flex flex-col justify-between">
      {/* Top Navbar */}
      <header className="p-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-500/20 border border-blue-500/50 flex items-center justify-center">
            <Leaf className="w-5 h-5 text-blue-500" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white drop-shadow-md">
            Segro<span className="text-blue-500">Bin</span>
          </h1>
        </div>
        <div className="flex items-center gap-4 pointer-events-auto">
          <button 
            onClick={resetBin}
            className="flex items-center gap-2 px-4 py-2 rounded border border-white/10 hover:bg-white/5 transition-colors cursor-pointer"
          >
            <RefreshCcw className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-300">Reset Bin</span>
          </button>
          <div className="px-3 py-1 rounded bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-semibold tracking-wider">
            PITCH DEMO v1.0
          </div>
        </div>
      </header>

      {/* Main Content Area (Absolute positioned items can go here via children) */}
      <main className="flex-1 relative pointer-events-none">
        {children}
      </main>

      {/* Bottom Bar */}
      <footer className="p-4 w-full text-center z-10 glass-panel opacity-80 border-t border-white/5 backdrop-blur-md">
        <p className="text-xs text-gray-500 font-medium">
          Powered by Arduino R4 WiFi · TCS3200 · HC-SR04 · SG90 Servo · ThingSpeak Cloud
        </p>
      </footer>
    </div>
  );
};
