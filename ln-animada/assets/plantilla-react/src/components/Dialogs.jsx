import { forwardRef, useRef, useState } from 'react';
import { CONTACTO, IMAGENES, RESERVA } from '../content.js';
import { img } from '../img.js';

// Cierra al tocar la "×" o el fondo oscuro de afuera
const closeOnBackdrop = (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); };
const closeParent = (e) => e.currentTarget.closest('dialog').close();

const WaIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.55-3.7 8.24-8.24 8.24Zm4.52-6.16c-.25-.12-1.47-.72-1.7-.8-.22-.09-.39-.13-.55.12-.17.25-.64.8-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" /></svg>
);

// ===== Reservar turno =====
export const BookingDialog = forwardRef(function BookingDialog(_, ref) {
  const nombre = useRef(null);
  const idea = useRef(null);
  const [invalid, setInvalid] = useState({});
  const [note, setNote] = useState('');

  const onSubmit = (e) => {
    e.preventDefault();
    // Marca en rojo lo que falta y lleva el foco al primero
    const missing = [nombre.current, idea.current].filter((f) => !f.value.trim());
    setInvalid(Object.fromEntries(missing.map((f) => [f.name, true])));
    if (missing.length) { missing[0].focus(); return; }
    const d = Object.fromEntries(new FormData(e.currentTarget));
    const msg = RESERVA.mensaje(d);
    if (CONTACTO.whatsapp) {
      window.open(`https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    } else {
      setNote(msg);
    }
  };
  const onInput = (e) => { if (invalid[e.target.name]) setInvalid((v) => ({ ...v, [e.target.name]: false })); };

  return (
    <dialog className="dlg booking" id="reserva" aria-labelledby="reserva-title" ref={ref} onClick={closeOnBackdrop}>
      <div className="bk">
        <aside className="bk-art" aria-hidden="true">
          <img data-src={img(IMAGENES.reserva)} decoding="async" alt="" />
          <div className="bk-art-copy">
            <p className="bk-quote">{RESERVA.cita[0]} <em>{RESERVA.cita[1]}</em></p>
            <ul className="bk-perks">
              {RESERVA.beneficios.map((b) => <li key={b}>{b}</li>)}
            </ul>
          </div>
        </aside>

        <form className="bk-form" id="reserva-form" noValidate onSubmit={onSubmit} onInput={onInput}>
          <button className="dlg-close" type="button" data-close="" aria-label="Cerrar" onClick={closeParent}>×</button>
          <p className="eyebrow">Reservar turno</p>
          <h3 id="reserva-title">Contanos qué <em>te querés hacer</em></h3>

          <div className="bk-fields">
            <label className="field">
              <span>Tu nombre</span>
              <input ref={nombre} className={invalid.nombre ? 'invalid' : undefined} name="nombre" type="text" autoComplete="given-name" placeholder="¿Cómo te llamás?" required />
            </label>
            <label className="field">
              <span>Tu idea</span>
              <textarea ref={idea} className={invalid.idea ? 'invalid' : undefined} name="idea" rows="2" placeholder="Por ejemplo: una golondrina en línea fina, con una rosa" required />
            </label>

            <fieldset className="field">
              <legend>Zona del cuerpo</legend>
              <div className="chips">
                {RESERVA.zonas.map((z, i) => (
                  <label className="chip" key={z}><input type="radio" name="zona" value={z} defaultChecked={i === 0} /><span>{z}</span></label>
                ))}
              </div>
            </fieldset>

            <fieldset className="field">
              <legend>Tamaño aproximado</legend>
              <div className="sizes">
                {RESERVA.tamanos.map((t, i) => (
                  <label className="size" key={t.value}>
                    <input type="radio" name="tamano" value={t.value} defaultChecked={i === 0} />
                    <span><i className={`dot ${t.dot}`}>{t.mark}</i><b>{t.b}</b><small>{t.small}</small></span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <button className="btn big full wa" type="submit"><WaIcon /> Enviar por WhatsApp</button>
          <p className="bk-hint">Se abre WhatsApp con tu mensaje listo. No se envía nada hasta que lo confirmes.</p>

          <div className="dlg-note" id="reserva-note" hidden={!note}>
            <p>Todavía falta cargar el número de WhatsApp del estudio. Este es el mensaje que se va a enviar:</p>
            <textarea id="reserva-msg" rows="4" readOnly value={note} />
          </div>
        </form>
      </div>
    </dialog>
  );
});

// ===== Ver un trabajo en grande (usa la imagen original, no la miniatura) =====
export const Lightbox = forwardRef(function Lightbox({ item }, ref) {
  return (
    <dialog className="dlg lightbox" id="lightbox" aria-label="Trabajo" ref={ref} onClick={closeOnBackdrop}>
      <div className="lb-body">
        <button className="dlg-close" type="button" data-close="" aria-label="Cerrar" onClick={closeParent}>×</button>
        <img id="lb-img" src={item ? img(item.full) : undefined} alt={item ? item.alt : ''} />
        <p id="lb-cap">{item ? item.cap : ''}</p>
      </div>
    </dialog>
  );
});
