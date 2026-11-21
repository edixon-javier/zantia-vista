/**
 * ZANTIA PROCEDURAL HD JAR COMPONENT (SVG + CSS 3D Depth)
 * Generates an ultra-crisp, scalable vector procedural render of the Zantia jar
 * with glass refraction, internal gummies, specular highlight, and metallic brushed cap.
 */

export class ProceduralJar {
  /**
   * @param {{
   *   container: HTMLElement,
   *   theme?: 'armonitas' | 'spirubitas' | 'turbomitas' | 'dormitas',
   *   width?: number,
   *   height?: number,
   *   interactiveTilt?: boolean
   * }} options
   */
  constructor(options) {
    this.container = options.container;
    if (!this.container) return;
    this.theme = options.theme || 'armonitas';
    this.width = options.width || 420;
    this.height = options.height || 540;
    this.interactiveTilt = options.interactiveTilt !== false;

    this._render();
    if (this.interactiveTilt) {
      this._bindTilt();
    }
  }

  _getThemeConfig() {
    switch (this.theme) {
      case 'armonitas':
        return {
          title: 'ARMONITAS',
          subtitle: 'BIOTINA · COLÁGENO I · VIT E',
          tag: 'REGENERACIÓN & PIEL',
          glassGrad: ['rgba(244, 114, 182, 0.15)', 'rgba(217, 70, 239, 0.28)', 'rgba(88, 28, 135, 0.45)'],
          liquidGlow: '#f472b6',
          gummyFill: '#d946ef',
          gummyGlow: '#fbcfe8',
          capGrad: ['#3b182a', '#6d284a', '#260b1b'],
          capKnurl: '#f472b6',
          labelBg: '#1e0d19',
          labelBorder: 'rgba(244, 114, 182, 0.35)',
          labelAccent: '#f472b6',
          invima: 'INVIMA NSA-0582-2025'
        };
      case 'spirubitas':
        return {
          title: 'SPIRUBITAS',
          subtitle: 'ESPIRULINA · REMOLACHA · CÚRCUMA',
          tag: 'DESINFLAMACIÓN & ALIVIO',
          tagColor: '#34d399',
          glassGrad: ['rgba(52, 211, 153, 0.14)', 'rgba(16, 185, 129, 0.26)', 'rgba(6, 78, 59, 0.42)'],
          liquidGlow: '#34d399',
          gummyFill: '#059669',
          gummyGlow: '#6ee7b7',
          capGrad: ['#0f291e', '#164e3f', '#071811'],
          capKnurl: '#34d399',
          labelBg: '#081c15',
          labelBorder: 'rgba(52, 211, 153, 0.35)',
          labelAccent: '#34d399',
          invima: 'INVIMA NSA-0582-2025'
        };
      case 'turbomitas':
        return {
          title: 'TURBOMITAS',
          subtitle: 'CAFEÍNA · CÚRCUMA · JENGIBRE',
          tag: 'ENERGÍA & ENFOQUE',
          glassGrad: ['rgba(255, 190, 59, 0.16)', 'rgba(217, 119, 6, 0.30)', 'rgba(120, 53, 15, 0.45)'],
          liquidGlow: '#ffbe3b',
          gummyFill: '#d97706',
          gummyGlow: '#fde68a',
          capGrad: ['#2e1b0c', '#5e3214', '#1f0f05'],
          capKnurl: '#ffbe3b',
          labelBg: '#231206',
          labelBorder: 'rgba(255, 190, 59, 0.35)',
          labelAccent: '#ffbe3b',
          invima: 'INVIMA NSA-0582-2025'
        };
      case 'dormitas':
      default:
        return {
          title: 'DORMITAS',
          subtitle: 'MELATONINA · PASIFLORA · MANZANILLA',
          tag: 'SUEÑO & DESCANSO REM',
          glassGrad: ['rgba(201, 245, 154, 0.14)', 'rgba(30, 58, 138, 0.35)', 'rgba(15, 23, 42, 0.55)'],
          liquidGlow: '#c9f59a',
          gummyFill: '#84cc16',
          gummyGlow: '#d9f99d',
          capGrad: ['#0f172a', '#1e293b', '#090d16'],
          capKnurl: '#c9f59a',
          labelBg: '#0b1329',
          labelBorder: 'rgba(201, 245, 154, 0.35)',
          labelAccent: '#c9f59a',
          invima: 'INVIMA NSA-0582-2025'
        };
    }
  }

  _render() {
    const cfg = this._getThemeConfig();
    const id = `zt-jar-${this.theme}-${Math.random().toString(36).substring(2, 7)}`;

    this.wrapper = document.createElement('div');
    this.wrapper.className = 'zt-procedural-jar-wrapper';
    this.wrapper.style.cssText = `
      position: relative; width: 100%; max-width: ${this.width}px;
      margin: 0 auto; perspective: 1000px; will-change: transform;
    `;

    this.wrapper.innerHTML = `
      <svg class="zt-procedural-jar-svg" viewBox="0 0 420 540" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg" style="display:block; overflow:visible; filter: drop-shadow(0 35px 50px rgba(0,0,0,0.65));">
        <defs>
          <!-- Brillo de fondo atmosférico -->
          <radialGradient id="${id}-ambientGlow" cx="50%" cy="55%" r="50%">
            <stop offset="0%" stop-color="${cfg.liquidGlow}" stop-opacity="0.32" />
            <stop offset="60%" stop-color="${cfg.liquidGlow}" stop-opacity="0.08" />
            <stop offset="100%" stop-color="${cfg.liquidGlow}" stop-opacity="0" />
          </radialGradient>

          <!-- Gradiente del cuerpo de vidrio -->
          <linearGradient id="${id}-glassBody" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.38" />
            <stop offset="8%" stop-color="${cfg.glassGrad[0]}" stop-opacity="0.6" />
            <stop offset="28%" stop-color="${cfg.glassGrad[1]}" stop-opacity="0.35" />
            <stop offset="72%" stop-color="${cfg.glassGrad[2]}" stop-opacity="0.45" />
            <stop offset="92%" stop-color="${cfg.glassGrad[0]}" stop-opacity="0.6" />
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0.25" />
          </linearGradient>

          <!-- Tapa metálica con moleteado -->
          <linearGradient id="${id}-capGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="${cfg.capGrad[2]}" />
            <stop offset="25%" stop-color="${cfg.capGrad[1]}" />
            <stop offset="45%" stop-color="#ffffff" stop-opacity="0.4" />
            <stop offset="60%" stop-color="${cfg.capGrad[1]}" />
            <stop offset="100%" stop-color="${cfg.capGrad[0]}" />
          </linearGradient>

          <!-- Especular de curva de vidrio (reflejo vertical) -->
          <linearGradient id="${id}-specular" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.75" />
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
          </linearGradient>

          <!-- Gomita procedural interna -->
          <radialGradient id="${id}-gummy" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stop-color="${cfg.gummyGlow}" />
            <stop offset="45%" stop-color="${cfg.gummyFill}" />
            <stop offset="100%" stop-color="${cfg.glassGrad[2]}" />
          </radialGradient>

          <clipPath id="${id}-jarClip">
            <rect x="70" y="110" width="280" height="375" rx="36" />
          </clipPath>
        </defs>

        <!-- Resplandor esférico posterior -->
        <circle cx="210" cy="300" r="180" fill="url(#${id}-ambientGlow)" />

        <!-- Sombra base en piso -->
        <ellipse cx="210" cy="505" rx="140" ry="22" fill="#000000" opacity="0.6" />

        <!-- TAPA METÁLICA ROSCADA -->
        <g id="cap-assembly">
          <!-- Relieve superior de la tapa -->
          <ellipse cx="210" cy="85" rx="115" ry="16" fill="${cfg.capGrad[1]}" stroke="rgba(255,255,255,0.2)" stroke-width="1.5" />
          <ellipse cx="210" cy="84" rx="105" ry="12" fill="url(#${id}-capGrad)" />

          <!-- Cilindro de la tapa -->
          <path d="M95 85 h230 v34 c0 8 -8 14 -16 14 h-198 c-8 0 -16 -6 -16 -14 Z" fill="url(#${id}-capGrad)" />

          <!-- Líneas de moleteado / agarre táctil de la tapa -->
          <g stroke="${cfg.capKnurl}" stroke-width="1.2" opacity="0.32">
            <line x1="120" y1="88" x2="120" y2="128" />
            <line x1="145" y1="91" x2="145" y2="131" />
            <line x1="170" y1="93" x2="170" y2="133" />
            <line x1="195" y1="94" x2="195" y2="134" />
            <line x1="225" y1="94" x2="225" y2="134" />
            <line x1="250" y1="93" x2="250" y2="133" />
            <line x1="275" y1="91" x2="275" y2="131" />
            <line x1="300" y1="88" x2="300" y2="128" />
          </g>

          <!-- Borde inferior biselado de la tapa -->
          <ellipse cx="210" cy="132" rx="114" ry="10" fill="${cfg.capGrad[0]}" opacity="0.8" />
        </g>

        <!-- CUELLO DEL FRASCO -->
        <rect x="105" y="126" width="210" height="18" rx="6" fill="#1e293b" opacity="0.4" />

        <!-- CUERPO DEL FRASCO (VIDRIO TRANSLÚCIDO) -->
        <rect x="70" y="136" width="280" height="354" rx="42" fill="url(#${id}-glassBody)" stroke="rgba(255,255,255,0.24)" stroke-width="2" />

        <!-- GOMITAS FLOTANDO EN EL INTERIOR (Render Procedural Dentro del Frasco) -->
        <g clip-path="url(#${id}-jarClip)">
          <!-- Capa 1: Gomitas de fondo -->
          <rect x="100" y="380" width="58" height="58" rx="16" fill="url(#${id}-gummy)" opacity="0.85" transform="rotate(12 129 409)" />
          <rect x="160" y="395" width="56" height="56" rx="16" fill="url(#${id}-gummy)" opacity="0.9" transform="rotate(-8 188 423)" />
          <rect x="225" y="385" width="58" height="58" rx="16" fill="url(#${id}-gummy)" opacity="0.85" transform="rotate(18 254 414)" />
          <rect x="268" y="375" width="54" height="54" rx="15" fill="url(#${id}-gummy)" opacity="0.75" transform="rotate(-15 295 402)" />

          <!-- Capa 2: Gomitas intermedias apiladas -->
          <rect x="120" y="335" width="58" height="58" rx="16" fill="url(#${id}-gummy)" opacity="0.92" transform="rotate(-14 149 364)" />
          <rect x="182" y="340" width="60" height="60" rx="16" fill="url(#${id}-gummy)" opacity="0.95" transform="rotate(6 212 370)" />
          <rect x="245" y="330" width="56" height="56" rx="15" fill="url(#${id}-gummy)" opacity="0.9" transform="rotate(-18 273 358)" />

          <!-- Capa 3: Gomitas superiores visibles -->
          <rect x="145" y="290" width="60" height="60" rx="16" fill="url(#${id}-gummy)" opacity="0.96" transform="rotate(22 175 320)" />
          <rect x="210" y="285" width="62" height="62" rx="16" fill="url(#${id}-gummy)" opacity="0.98" transform="rotate(-9 241 316)" />
        </g>

        <!-- ETIQUETA EDITORIAL PREMIUM ZANTIA -->
        <g id="label-group">
          <!-- Fondo de la etiqueta con textura satinada -->
          <rect x="86" y="165" width="248" height="135" rx="14" fill="${cfg.labelBg}" stroke="${cfg.labelBorder}" stroke-width="1.5" />

          <!-- Marca y Logo Zantia -->
          <text x="210" y="196" font-family="'Fraunces', Georgia, serif" font-size="15" font-weight="600" fill="#ffffff" letter-spacing="0.25em" text-anchor="middle">ZANTIA</text>
          <line x1="165" y1="205" x2="255" y2="205" stroke="${cfg.labelAccent}" stroke-width="1" opacity="0.7" />

          <!-- Título del producto -->
          <text x="210" y="235" font-family="'Fraunces', Georgia, serif" font-size="27" font-weight="700" fill="${cfg.labelAccent}" letter-spacing="0.04em" text-anchor="middle">${cfg.title}</text>

          <!-- Ingredientes activos / Subtítulo -->
          <text x="210" y="258" font-family="'DM Mono', monospace" font-size="9" font-weight="500" fill="#cbd5e1" letter-spacing="0.12em" text-anchor="middle">${cfg.subtitle}</text>

          <!-- Tag Funcional y Contenido -->
          <rect x="108" y="272" width="204" height="18" rx="9" fill="rgba(255,255,255,0.06)" />
          <text x="210" y="284" font-family="'DM Mono', monospace" font-size="8.5" font-weight="600" fill="${cfg.labelAccent}" letter-spacing="0.1em" text-anchor="middle">30 GOMAS FUNCIONALES · 100% VEGANO</text>

          <!-- Sello INVIMA inferior en etiqueta -->
          <text x="210" y="296" font-family="'DM Mono', monospace" font-size="6.5" fill="#64748b" letter-spacing="0.05em" text-anchor="middle">${cfg.invima}</text>
        </g>

        <!-- REFLEJO ESPECULAR DE CRISTAL (Franja vertical curva) -->
        <path d="M85 145 C82 220 82 410 88 475 C94 482 105 480 102 468 C96 400 96 230 100 152 Z" fill="url(#${id}-specular)" opacity="0.65" />
        <ellipse cx="210" cy="144" rx="120" ry="10" fill="#ffffff" opacity="0.2" />

        <!-- Reflejo curvo secundario derecho -->
        <path d="M332 165 C336 240 336 390 332 460" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.25" />
      </svg>
    `;

    this.container.appendChild(this.wrapper);
  }

  _bindTilt() {
    let ticking = false;
    const el = this.wrapper;

    const onMove = (e) => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / (rect.width / 2);
        const dy = (e.clientY - cy) / (rect.height / 2);
        const rotY = Math.max(-12, Math.min(12, dx * 10));
        const rotX = Math.max(-10, Math.min(10, -dy * 8));

        el.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
        ticking = false;
      });
    };

    const onLeave = () => {
      el.style.transition = 'transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1)';
      el.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0px)';
      setTimeout(() => { el.style.transition = ''; }, 600);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    this.container.addEventListener('pointerleave', onLeave);
  }
}
