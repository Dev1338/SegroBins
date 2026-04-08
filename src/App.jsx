import React, { useEffect, useState } from 'react';
import { Layout } from './components/UI/Layout';
import { TopSelector } from './components/UI/TopSelector';
import { Dashboard } from './components/UI/Dashboard';
import { FullChamberModal } from './components/UI/FullChamberModal';
import { Scene3D } from './components/Scene3D';
import { useSimulation } from './hooks/useSimulation';
import { AnimatePresence, motion } from 'framer-motion';

function App() {
  const { runSimulation } = useSimulation();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Simple load simulation
    const t = setTimeout(() => setLoaded(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="w-screen h-screen overflow-hidden bg-black">
      <AnimatePresence>
        {!loaded && (
          <motion.div 
            exit={{ opacity: 0 }} 
            className="absolute inset-0 z-50 bg-black" 
          />
        )}
      </AnimatePresence>
      
      {/* 3D Scene Layer */}
      <Scene3D />

      {/* 2D UI Overlay Layer */}
      <Layout>
        <TopSelector onSelect={runSimulation} />
        <Dashboard />
      </Layout>

      <FullChamberModal />
    </div>
  );
}

export default App;
