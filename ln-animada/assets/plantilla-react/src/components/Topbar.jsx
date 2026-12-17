import { useEffect, useRef, useState } from 'react';
import { MARCA } from '../content.js';

// Encabezado: marca, botoncito de animaciones, "Trabajos" y "Reservar turno"
export default function Topbar({ go, openReserva, motionOn, onToggleMotion }) {
  const [toast, setToast] = useState('');
  const [toastOn, setToastOn] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const toggle = () => {
    const nowOn = onToggleMotion();
    setToast(nowOn ? 'Animaciones activadas' : 'Animaciones desactivadas');
    setToastOn(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToastOn(false), 1800);
  };

  return (
    <header className="topbar" id="topbar">
      <a className="wordmark" href="#" data-go="inicio" onClick={(e) => { e.preventDefault(); go('inicio'); }}>
        {MARCA.nombre} <em>{MARCA.resaltado}</em>
      </a>
      <nav className="topnav">
        <button
          className="motion-toggle"
          id="motion-toggle"
          type="button"
          aria-label="Animaciones"
          aria-pressed={motionOn}
          title={motionOn ? 'Desactivar animaciones' : 'Activar animaciones'}
          onClick={toggle}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path className="mt-star" d="M12 3.5c.5 3.9 2.3 6 5.9 6.6-3.6.6-5.4 2.7-5.9 6.6-.5-3.9-2.3-6-5.9-6.6 3.6-.6 5.4-2.7 5.9-6.6Z" />
            <path className="mt-star mt-small" d="M18.6 15.2c.2 1.5.9 2.3 2.3 2.5-1.4.2-2.1 1-2.3 2.5-.2-1.5-.9-2.3-2.3-2.5 1.4-.2 2.1-1 2.3-2.5Z" />
            <path className="mt-slash" d="M4.5 19.5 19.5 4.5" />
          </svg>
        </button>
        <button className="btn ghost" type="button" data-go="trabajos" onClick={() => go('trabajos')}>Trabajos</button>
        <button className="btn" type="button" data-open="reserva" onClick={openReserva}>Reservar turno</button>
      </nav>
      <p className={`motion-toast${toastOn ? ' on' : ''}`} id="motion-toast" role="status" aria-live="polite">{toast}</p>
    </header>
  );
}
