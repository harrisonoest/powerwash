export const ART_W = 800;
export const ART_H = 560;

/** The clean van, as a self-contained SVG so it can be rasterized and used as a dirt mask. */
export const VAN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="560" viewBox="0 0 800 560">
  <defs>
    <linearGradient id="pwCream" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff7e2"/>
      <stop offset="0.6" stop-color="#f5e5c4"/>
      <stop offset="1" stop-color="#e7d1a6"/>
    </linearGradient>
    <linearGradient id="pwTeal" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#37b6a4"/>
      <stop offset="0.55" stop-color="#259487"/>
      <stop offset="1" stop-color="#177068"/>
    </linearGradient>
    <linearGradient id="pwGlass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#c0e8f4"/>
      <stop offset="0.45" stop-color="#5e9fbe"/>
      <stop offset="1" stop-color="#22475f"/>
    </linearGradient>
    <linearGradient id="pwChrome" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f6f8fa"/>
      <stop offset="0.45" stop-color="#c4ccd5"/>
      <stop offset="0.55" stop-color="#98a2ad"/>
      <stop offset="1" stop-color="#6c7682"/>
    </linearGradient>
    <radialGradient id="pwLamp" cx="0.4" cy="0.35" r="0.8">
      <stop offset="0" stop-color="#fffce0"/>
      <stop offset="0.5" stop-color="#ffe27a"/>
      <stop offset="1" stop-color="#e0a82e"/>
    </radialGradient>
    <linearGradient id="pwOrange" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ff8a63"/>
      <stop offset="1" stop-color="#e85c3a"/>
    </linearGradient>
    <clipPath id="pwWinA"><rect x="180" y="182" width="122" height="86" rx="16"/></clipPath>
    <clipPath id="pwWinB"><rect x="326" y="182" width="122" height="86" rx="16"/></clipPath>
    <clipPath id="pwWinC"><rect x="472" y="182" width="142" height="86" rx="16"/></clipPath>
  </defs>

  <!-- roof rack -->
  <rect x="292" y="126" width="10" height="38" rx="4" fill="#8f99a4"/>
  <rect x="498" y="126" width="10" height="38" rx="4" fill="#8f99a4"/>
  <rect x="272" y="130" width="256" height="6" rx="3" fill="#7b8693"/>

  <!-- surfboard -->
  <path d="M250 107 Q254 86 290 86 L510 86 Q546 86 550 107 Q546 128 510 128 L290 128 Q254 128 250 107 Z" fill="url(#pwOrange)"/>
  <rect x="280" y="101" width="240" height="12" rx="6" fill="#ffe7c2"/>
  <rect x="392" y="86" width="8" height="42" fill="#1c7f76"/>

  <!-- exhaust -->
  <rect x="656" y="412" width="50" height="13" rx="6.5" fill="#4a5866"/>
  <rect x="660" y="413" width="38" height="4" rx="2" fill="#7a8a99" opacity="0.8"/>
  <ellipse cx="705" cy="418.5" rx="4.5" ry="6.5" fill="#0e151b"/>

  <!-- body -->
  <path d="M126 430 L126 246 Q126 154 218 152 L590 152 Q674 154 674 246 L674 430 Q674 446 658 446 L142 446 Q126 446 126 430 Z" fill="url(#pwCream)"/>
  <path d="M148 200 Q150 168 218 164 L590 164 Q654 166 660 200" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="6" stroke-linecap="round"/>

  <!-- side mirror -->
  <rect x="104" y="236" width="38" height="9" rx="4.5" fill="#3a4a56"/>
  <rect x="92" y="214" width="28" height="42" rx="12" fill="#2b3d4a" stroke="#56707f" stroke-width="2"/>
  <rect x="97" y="220" width="8" height="18" rx="4" fill="#8aa2b2" opacity="0.8"/>

  <!-- lower teal panel -->
  <path d="M126 306 L674 306 L674 430 Q674 446 658 446 L142 446 Q126 446 126 430 Z" fill="url(#pwTeal)"/>
  <rect x="126" y="288" width="548" height="16" fill="url(#pwOrange)"/>
  <rect x="126" y="320" width="548" height="6" fill="#ffe7c2" opacity="0.85"/>
  <path d="M126 430 Q126 446 142 446 L658 446 Q674 446 674 430 L674 438 Q674 452 658 452 L142 452 Q126 452 126 438 Z" fill="#0c2a2a" opacity="0.25"/>

  <!-- door seams -->
  <path d="M322 168 L322 440" stroke="#8a6d3c" stroke-opacity="0.3" stroke-width="3"/>
  <path d="M466 168 L466 440" stroke="#8a6d3c" stroke-opacity="0.3" stroke-width="3"/>

  <!-- handles -->
  <rect x="276" y="274" width="36" height="9" rx="4.5" fill="url(#pwChrome)"/>
  <rect x="420" y="274" width="36" height="9" rx="4.5" fill="url(#pwChrome)"/>

  <!-- emblem -->
  <circle cx="400" cy="366" r="29" fill="#fbf1da"/>
  <circle cx="400" cy="366" r="29" fill="none" stroke="#e2c88e" stroke-width="3"/>
  <path d="M384 357 q8 -7 16 0 t16 0" fill="none" stroke="#1f8a7e" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M384 368 q8 -7 16 0 t16 0" fill="none" stroke="#1f8a7e" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M384 379 q8 -7 16 0 t16 0" fill="none" stroke="#1f8a7e" stroke-width="4.5" stroke-linecap="round"/>

  <!-- windows -->
  <rect x="180" y="182" width="122" height="86" rx="16" fill="url(#pwGlass)" stroke="#12303c" stroke-opacity="0.45" stroke-width="4"/>
  <g clip-path="url(#pwWinA)">
    <path d="M170 236 L236 170 L262 170 L196 236 Z" fill="#ffffff" opacity="0.3"/>
    <path d="M214 272 L290 196 L302 214 L236 290 Z" fill="#ffffff" opacity="0.16"/>
  </g>
  <rect x="326" y="182" width="122" height="86" rx="16" fill="url(#pwGlass)" stroke="#12303c" stroke-opacity="0.45" stroke-width="4"/>
  <g clip-path="url(#pwWinB)">
    <path d="M316 236 L382 170 L408 170 L342 236 Z" fill="#ffffff" opacity="0.3"/>
    <path d="M360 272 L436 196 L448 214 L382 290 Z" fill="#ffffff" opacity="0.16"/>
  </g>
  <rect x="472" y="182" width="142" height="86" rx="16" fill="url(#pwGlass)" stroke="#12303c" stroke-opacity="0.45" stroke-width="4"/>
  <g clip-path="url(#pwWinC)">
    <path d="M462 236 L528 170 L554 170 L488 236 Z" fill="#ffffff" opacity="0.3"/>
    <path d="M506 272 L582 196 L594 214 L528 290 Z" fill="#ffffff" opacity="0.16"/>
  </g>

  <!-- headlight and indicator -->
  <circle cx="158" cy="334" r="25" fill="url(#pwChrome)"/>
  <circle cx="158" cy="334" r="18" fill="url(#pwLamp)"/>
  <circle cx="152" cy="327" r="6" fill="#ffffff" opacity="0.85"/>
  <circle cx="158" cy="368" r="7" fill="#f6a83c"/>

  <!-- wheel arches -->
  <circle cx="240" cy="446" r="76" fill="#0b151d"/>
  <circle cx="584" cy="446" r="76" fill="#0b151d"/>

  <!-- wheels -->
  <g>
    <circle cx="240" cy="446" r="58" fill="#232e3a"/>
    <circle cx="240" cy="446" r="44" fill="none" stroke="#f4efe2" stroke-width="7" opacity="0.95"/>
    <circle cx="240" cy="446" r="31" fill="url(#pwChrome)"/>
    <circle cx="240" cy="446" r="19" fill="#e8edf2"/>
    <circle cx="240" cy="446" r="8" fill="#7d8792"/>
    <path d="M196 424 A50 50 0 0 1 222 398" fill="none" stroke="#56697a" stroke-width="5" stroke-linecap="round" opacity="0.85"/>
  </g>
  <g>
    <circle cx="584" cy="446" r="58" fill="#232e3a"/>
    <circle cx="584" cy="446" r="44" fill="none" stroke="#f4efe2" stroke-width="7" opacity="0.95"/>
    <circle cx="584" cy="446" r="31" fill="url(#pwChrome)"/>
    <circle cx="584" cy="446" r="19" fill="#e8edf2"/>
    <circle cx="584" cy="446" r="8" fill="#7d8792"/>
    <path d="M540 424 A50 50 0 0 1 566 398" fill="none" stroke="#56697a" stroke-width="5" stroke-linecap="round" opacity="0.85"/>
  </g>

  <!-- bumpers -->
  <rect x="96" y="380" width="82" height="22" rx="11" fill="url(#pwChrome)"/>
  <rect x="628" y="380" width="84" height="22" rx="11" fill="url(#pwChrome)"/>
</svg>`;

/** Rasterize the SVG art to an offscreen canvas at the requested pixel size. */
export async function rasterizeSvg(svg: string, width: number, height: number): Promise<HTMLCanvasElement> {
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = 'async';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Could not load the van artwork'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas not supported');
    ctx.drawImage(img, 0, 0, width, height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}
