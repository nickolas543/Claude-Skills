import { CONTACTO, ESCENAS, IMAGENES, MARCA, TRABAJOS } from '../content.js';
import { img } from '../img.js';

// Capa diferida: el motor le pone el src cuando toca (carga escalonada)
const Layer = ({ id, file, alt = '' }) => (
  <img className="layer" id={id} decoding="async" data-src={img(file)} alt={alt} />
);

const Copy = ({ id, pos, eyebrow, titulo, resaltado, children }) => (
  <div className={`copy ${pos}`} id={id}>
    <p className="eyebrow">{eyebrow}</p>
    <h2>{titulo} <em>{resaltado}</em></h2>
    {children}
  </div>
);

const waHref = CONTACTO.whatsapp ? `https://wa.me/${CONTACTO.whatsapp}` : '#';
const igHref = CONTACTO.instagram ? `https://instagram.com/${CONTACTO.instagram}` : '#';

// Todo el escenario: escenas, galería, partículas y cortinas
export default function Stage({ openReserva, openTrabajo }) {
  const E = ESCENAS;
  // Sin número o usuario cargado, los botones abren la reserva en lugar de un enlace vacío
  const orReserva = (has) => (e) => { if (!has) { e.preventDefault(); openReserva(); } };

  return (
    <main className="stage" id="stage">
      {/* Escena 1: la calle */}
      <section className="scene" id="s1" aria-label="Portada">
        <img className="layer" id="s1-bg" src={img(IMAGENES.s1.bg)} alt={E.s1.alt} fetchPriority="high" />
        <div className="layer glow" id="s1-glow" aria-hidden="true" />
        <div className="shade shade-top" />
        <div className="hero" id="hero">
          <p className="eyebrow">{E.s1.eyebrow}</p>
          <h1 className="hero-title">{MARCA.nombre} <em>{MARCA.resaltado}</em></h1>
          <p className="hero-sub">{E.s1.sub}</p>
        </div>
        <div className="layer fitw" id="s1-near" aria-hidden="true">
          <img className="bunch left" fetchPriority="high" src={img(IMAGENES.s1.near)} alt="" />
          <img className="bunch right" src={img(IMAGENES.s1.near)} alt="" />
        </div>
      </section>

      {/* Escena 2: el estudio */}
      <section className="scene" id="s2" aria-label="El estudio">
        <Layer id="s2-bg" file={IMAGENES.s2.bg} alt={E.s2.alt} />
        <Layer id="s2-mid" file={IMAGENES.s2.mid} />
        <div className="shade shade-left" />
        <Copy id="s2-copy" pos="pos-left" {...E.s2}><p>{E.s2.texto}</p></Copy>
        <Layer id="s2-near" file={IMAGENES.s2.near} />
      </section>

      {/* Escena 3: el diseño */}
      <section className="scene" id="s3" aria-label="El diseño">
        <Layer id="s3-bg" file={IMAGENES.s3.bg} alt={E.s3.alt} />
        <div className="shade shade-right" />
        <Copy id="s3-copy" pos="pos-right" {...E.s3}><p>{E.s3.texto}</p></Copy>
        <Layer id="s3-near" file={IMAGENES.s3.near} />
      </section>

      {/* Escena 4: la máquina */}
      <section className="scene" id="s4" aria-label="La técnica">
        <Layer id="s4-bg" file={IMAGENES.s4.bg} alt={E.s4.alt} />
        <div className="shade shade-top" />
        <Copy id="s4-copy" pos="pos-topleft" {...E.s4}><p>{E.s4.texto}</p></Copy>
        <Layer id="s4-near" file={IMAGENES.s4.near} />
      </section>

      {/* Galería */}
      <section className="scene gallery" id="gal" aria-label="Trabajos">
        <div className="strip" id="strip">
          <div className="gal-intro">
            <p className="eyebrow">{E.galeria.eyebrow}</p>
            <h2>{E.galeria.titulo}</h2>
            <p>{E.galeria.texto}</p>
          </div>
          {TRABAJOS.map((t) => (
            <figure className="card" key={t.id}>
              <button type="button" className="card-btn" onClick={() => openTrabajo(t)}>
                <img data-src={img(t.mini)} data-full={img(t.full)} decoding="async" alt={t.alt} />
              </button>
              <figcaption>{t.cap}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Agenda */}
      <section className="scene" id="s5" aria-label="Cómo reservar">
        <Layer id="s5-bg" file={IMAGENES.s5.bg} alt={E.s5.alt} />
        <div className="shade shade-right strong" />
        <Layer id="s5-near" file={IMAGENES.s5.near} />
        <Copy id="s5-copy" pos="pos-right" {...E.s5}>
          <ul className="steps">
            {E.s5.pasos.map(([b, rest]) => <li key={b}><strong>{b}</strong>{rest}</li>)}
          </ul>
          <button className="btn" type="button" data-open="reserva" onClick={openReserva}>Reservar turno</button>
        </Copy>
      </section>

      {/* Final */}
      <section className="scene" id="s6" aria-label="Contacto">
        <Layer id="s6-bg" file={IMAGENES.s6.bg} alt={E.s6.alt} />
        <div className="shade shade-center" />
        <Layer id="s6-near" file={IMAGENES.s6.near} />
        <div className="copy pos-center" id="s6-copy">
          <p className="eyebrow">{E.s6.eyebrow}</p>
          <h2>{E.s6.titulo} <em>{E.s6.resaltado}</em></h2>
          <div className="actions">
            <button className="btn big" type="button" data-open="reserva" onClick={openReserva}>Reservar turno</button>
            <a className="btn ghost big" data-wa="" href={waHref} target="_blank" rel="noopener" onClick={orReserva(CONTACTO.whatsapp)}>WhatsApp</a>
            <a className="btn ghost big" data-ig="" href={igHref} target="_blank" rel="noopener" onClick={orReserva(CONTACTO.instagram)}>Instagram</a>
          </div>
        </div>
        <footer className="foot" id="foot">
          {E.s6.pie.map((t, i) => (
            t === null
              ? <span key={i} data-dir="">{CONTACTO.direccion || 'Turnos con cita previa'}</span>
              : <span key={i}>{t}</span>
          ))}
        </footer>
      </section>

      {/* Partículas ambientales: llovizna en la calle, polvo en la luz */}
      <canvas className="ambient" id="ambient" aria-hidden="true" />

      {/* Transición: cortinas (los paños los arma el motor según el tamaño de pantalla) */}
      <div className="curtains" id="cur" aria-hidden="true">
        <div className="curtain left" id="cur-l" />
        <div className="curtain right" id="cur-r" />
        <p className="curtain-line" id="cur-line">{E.cortinas}</p>
      </div>
    </main>
  );
}
