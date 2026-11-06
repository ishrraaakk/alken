import { useEffect, useRef } from 'react';
import { initCursorGrid } from '../utils/cursor-grid-loader';

export default function CursorGridBackgroundComponent() {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const bg = initCursorGrid(containerRef.current, {
      cellSize: 22,
      color: '#1bbbc5',
      gridColor: '#1bbbc5',
      radius: 90,
      gridStyle: 'crosses',
      holdTime: 180,
      fadeDuration: 400,
      fillOpacity: 0.12,
      gridOpacity: 0.25,
      spotlight: 0.9,
      clickPulse: true,
      pulseSpeed: 800,
    });
    return () => {
      if (bg._raf) cancelAnimationFrame(bg._raf);
    };
  }, []);

  return <div className="cursor-grid-bg" id="cursor-grid-bg" ref={containerRef} aria-hidden="true" />;
}
