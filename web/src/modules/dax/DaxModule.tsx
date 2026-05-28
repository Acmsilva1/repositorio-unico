import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { mountDaxApp } from './dax-vanilla.mjs';
import './dax.css';

export default function DaxModule() {
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const unmount = mountDaxApp(container, {
      apiUrl: '/api',
      onBack: () => navigate('/')
    });

    return unmount;
  }, [navigate]);

  return <div className="modulo-dax" ref={containerRef} />;
}
