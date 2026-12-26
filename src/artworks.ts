/**
 * Artwork for the washable objects, each a self-contained 800x560 SVG.
 * IDs are prefixed per object so the SVGs can be rasterized without collisions.
 */

export const BIKE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="560" viewBox="0 0 800 560">
  <defs>
    <linearGradient id="pwb-frame" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ff8a63"/>
      <stop offset="1" stop-color="#e2553a"/>
    </linearGradient>
    <linearGradient id="pwb-chrome" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f6f8fa"/>
      <stop offset="0.5" stop-color="#c4ccd5"/>
      <stop offset="1" stop-color="#7d8792"/>
    </linearGradient>
    <g id="pwb-wheel">
      <circle cx="0" cy="0" r="86" fill="none" stroke="#232e3a" stroke-width="20"/>
      <circle cx="0" cy="0" r="74" fill="none" stroke="#f4efe2" stroke-width="5" opacity="0.9"/>
      <circle cx="0" cy="0" r="64" fill="none" stroke="#9aa5af" stroke-width="4"/>
      <g stroke="#b9c2cb" stroke-width="2.5" opacity="0.75">
        <line x1="0" y1="-62" x2="0" y2="62"/>
        <line x1="-62" y1="0" x2="62" y2="0"/>
        <line x1="-44" y1="-44" x2="44" y2="44"/>
        <line x1="-44" y1="44" x2="44" y2="-44"/>
        <line x1="-24" y1="-58" x2="24" y2="58"/>
        <line x1="24" y1="-58" x2="-24" y2="58"/>
        <line x1="-58" y1="-24" x2="58" y2="24"/>
        <line x1="-58" y1="24" x2="58" y2="-24"/>
      </g>
    </g>
  </defs>

  <!-- wheels -->
  <use href="#pwb-wheel" x="220" y="412"/>
  <use href="#pwb-wheel" x="580" y="412"/>

  <!-- frame -->
  <g fill="none" stroke="url(#pwb-frame)" stroke-width="18" stroke-linecap="round" stroke-linejoin="round">
    <path d="M220 412 L352 420"/>
    <path d="M220 412 L330 268"/>
    <path d="M352 420 L330 268"/>
    <path d="M352 420 L540 300"/>
    <path d="M330 268 L520 244"/>
    <path d="M520 244 L540 300"/>
    <path d="M540 300 L580 412"/>
  </g>
  <g fill="none" stroke="#ffb39f" stroke-width="5" stroke-linecap="round" opacity="0.8">
    <path d="M342 262 L510 240"/>
    <path d="M368 407 L526 301"/>
  </g>

  <!-- chain and gearing -->
  <path d="M348 391 L230 397" fill="none" stroke="#3a4652" stroke-width="5" stroke-dasharray="10 6"/>
  <path d="M348 449 L232 428" fill="none" stroke="#3a4652" stroke-width="5" stroke-dasharray="10 6"/>
  <circle cx="220" cy="412" r="17" fill="url(#pwb-chrome)"/>
  <circle cx="352" cy="420" r="31" fill="url(#pwb-chrome)" stroke="#98a2ad" stroke-width="4"/>
  <circle cx="352" cy="420" r="13" fill="#6c7682"/>
  <path d="M352 420 L374 450" fill="none" stroke="#56616e" stroke-width="9" stroke-linecap="round"/>
  <rect x="366" y="444" width="40" height="13" rx="5" fill="#2d3b47"/>
  <circle cx="220" cy="412" r="13" fill="url(#pwb-chrome)"/>
  <circle cx="580" cy="412" r="13" fill="url(#pwb-chrome)"/>

  <!-- seat -->
  <path d="M330 268 L320 236" fill="none" stroke="#8f99a4" stroke-width="10" stroke-linecap="round"/>
  <path d="M272 240 Q282 222 320 224 Q356 224 374 238 Q378 248 360 250 L300 250 Q274 250 272 240 Z" fill="#2d3b47"/>
  <path d="M288 234 Q314 226 348 230" fill="none" stroke="#56697a" stroke-width="4" stroke-linecap="round"/>

  <!-- handlebars -->
  <path d="M520 244 L506 210" fill="none" stroke="#8f99a4" stroke-width="10" stroke-linecap="round"/>
  <path d="M458 216 Q486 198 512 208 Q534 214 556 204" fill="none" stroke="#2c3a46" stroke-width="12" stroke-linecap="round"/>
  <circle cx="497" cy="200" r="9" fill="#ffc857" stroke="#d09a2b" stroke-width="2"/>
  <circle cx="494" cy="197" r="2.5" fill="#fff3c4" opacity="0.8"/>

  <!-- basket bracket -->
  <path d="M540 300 L584 318" fill="none" stroke="#8f99a4" stroke-width="7" stroke-linecap="round"/>

  <!-- flowers -->
  <path d="M596 252 Q590 232 588 214" fill="none" stroke="#2f7d4f" stroke-width="5" stroke-linecap="round"/>
  <path d="M626 252 Q638 232 640 218" fill="none" stroke="#2f7d4f" stroke-width="5" stroke-linecap="round"/>
  <path d="M612 252 L612 232" fill="none" stroke="#2f7d4f" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="604" cy="240" rx="12" ry="6" fill="#3a8f5c" transform="rotate(-28 604 240)"/>
  <ellipse cx="628" cy="240" rx="12" ry="6" fill="#3a8f5c" transform="rotate(24 628 240)"/>
  <g fill="#ffb3c9">
    <circle cx="588" cy="206" r="6.5"/>
    <circle cx="595.5" cy="211.5" r="6.5"/>
    <circle cx="592.5" cy="220" r="6.5"/>
    <circle cx="583.5" cy="220" r="6.5"/>
    <circle cx="580.5" cy="211.5" r="6.5"/>
  </g>
  <circle cx="588" cy="213" r="5.5" fill="#ffd45c"/>
  <g fill="#ffe08a">
    <circle cx="640" cy="210" r="6.5"/>
    <circle cx="647.5" cy="215.5" r="6.5"/>
    <circle cx="644.5" cy="224" r="6.5"/>
    <circle cx="635.5" cy="224" r="6.5"/>
    <circle cx="632.5" cy="215.5" r="6.5"/>
  </g>
  <circle cx="640" cy="217" r="5.5" fill="#f2a23c"/>
  <circle cx="612" cy="230" r="10" fill="#fff7e2"/>
  <circle cx="612" cy="230" r="4.5" fill="#ffd45c"/>

  <!-- basket -->
  <path d="M566 250 L668 250 L650 322 L584 322 Z" fill="#e8c98c" stroke="#b78f52" stroke-width="4" stroke-linejoin="round"/>
  <g stroke="#b78f52" stroke-width="3" opacity="0.8" fill="none">
    <path d="M590 250 L596 322"/>
    <path d="M617 250 L617 322"/>
    <path d="M644 250 L638 322"/>
    <path d="M572 280 L660 280"/>
    <path d="M578 304 L653 304"/>
  </g>
</svg>`;

export const GNOME_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="560" viewBox="0 0 800 560">
  <defs>
    <linearGradient id="pwg-hat" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stop-color="#ff7a5e"/>
      <stop offset="1" stop-color="#c93d2c"/>
    </linearGradient>
    <linearGradient id="pwg-teal" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3abba9"/>
      <stop offset="1" stop-color="#1b7a70"/>
    </linearGradient>
    <linearGradient id="pwg-beard" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="1" stop-color="#d5dde3"/>
    </linearGradient>
    <linearGradient id="pwg-skin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f8d3b4"/>
      <stop offset="1" stop-color="#e8b28d"/>
    </linearGradient>
    <linearGradient id="pwg-boot" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7c583c"/>
      <stop offset="1" stop-color="#5a3d29"/>
    </linearGradient>
  </defs>

  <!-- boots -->
  <rect x="322" y="438" width="76" height="62" rx="22" fill="url(#pwg-boot)"/>
  <rect x="402" y="438" width="76" height="62" rx="22" fill="url(#pwg-boot)"/>
  <rect x="312" y="480" width="96" height="22" rx="11" fill="#3a2a1c"/>
  <rect x="392" y="480" width="96" height="22" rx="11" fill="#3a2a1c"/>
  <path d="M330 506 L330 506" stroke="#000" stroke-opacity="0"/>

  <!-- arms behind body -->
  <path d="M306 330 L272 388" fill="none" stroke="#249286" stroke-width="38" stroke-linecap="round"/>
  <path d="M494 330 L530 298" fill="none" stroke="#249286" stroke-width="36" stroke-linecap="round"/>

  <!-- tunic body -->
  <path d="M296 340 Q296 282 350 272 L450 272 Q504 282 504 340 L512 446 Q512 474 484 474 L316 474 Q288 474 288 446 Z" fill="url(#pwg-teal)"/>
  <path d="M450 272 Q504 282 504 340 L512 446 Q512 474 484 474 L452 474 Z" fill="#0f5f59" opacity="0.2"/>
  <path d="M300 460 Q400 470 500 460" fill="none" stroke="#91e5d7" stroke-width="4" stroke-linecap="round" opacity="0.5"/>

  <!-- hands -->
  <circle cx="266" cy="398" r="22" fill="url(#pwg-skin)"/>
  <circle cx="538" cy="288" r="22" fill="url(#pwg-skin)"/>
  <path d="M532 280 q5 -6 10 -1" fill="none" stroke="#c98e6c" stroke-width="3" stroke-linecap="round"/>

  <!-- pocket -->
  <rect x="450" y="422" width="42" height="36" rx="10" fill="#1c7f76" stroke="#0f5f59" stroke-width="3"/>
  <path d="M456 428 L486 428" stroke="#91e5d7" stroke-width="3" stroke-linecap="round" opacity="0.6"/>

  <!-- belt -->
  <rect x="292" y="388" width="216" height="24" rx="8" fill="#3a2a1c"/>
  <rect x="384" y="383" width="32" height="34" rx="6" fill="#ffc857" stroke="#b57e1f" stroke-width="3"/>
  <rect x="393" y="392" width="14" height="16" rx="3" fill="#6b4a2c"/>

  <!-- face -->
  <circle cx="352" cy="256" r="13" fill="#eab894"/>
  <circle cx="448" cy="256" r="13" fill="#eab894"/>
  <ellipse cx="400" cy="250" rx="50" ry="52" fill="url(#pwg-skin)"/>

  <!-- eyes and brows -->
  <path d="M362 243 Q376 235 390 243" fill="none" stroke="#f4f2ea" stroke-width="8" stroke-linecap="round"/>
  <path d="M410 243 Q424 235 438 243" fill="none" stroke="#f4f2ea" stroke-width="8" stroke-linecap="round"/>
  <ellipse cx="377" cy="256" rx="5.5" ry="7.5" fill="#2b1d16"/>
  <ellipse cx="423" cy="256" rx="5.5" ry="7.5" fill="#2b1d16"/>
  <circle cx="375" cy="253" r="2" fill="#ffffff" opacity="0.8"/>
  <circle cx="421" cy="253" r="2" fill="#ffffff" opacity="0.8"/>

  <!-- beard -->
  <path d="M330 276 Q314 318 340 344 Q350 366 400 386 Q450 366 460 344 Q486 318 470 276 Q450 296 400 296 Q350 296 330 276 Z" fill="url(#pwg-beard)"/>
  <g fill="none" stroke="#c9d2d8" stroke-width="4" stroke-linecap="round" opacity="0.8">
    <path d="M356 322 Q372 344 390 352"/>
    <path d="M444 322 Q428 344 410 352"/>
    <path d="M380 304 Q390 316 400 320"/>
  </g>

  <!-- mustache and nose -->
  <ellipse cx="378" cy="300" rx="30" ry="15" fill="#fbfaf4" transform="rotate(-8 378 300)"/>
  <ellipse cx="422" cy="300" rx="30" ry="15" fill="#fbfaf4" transform="rotate(8 422 300)"/>
  <circle cx="400" cy="274" r="21" fill="#ea9a83"/>
  <circle cx="393" cy="267" r="7" fill="#ffd9cb" opacity="0.6"/>

  <!-- hat -->
  <path d="M300 238 Q308 156 384 98 Q424 68 452 52 Q444 88 458 118 Q480 174 500 238 Q452 252 400 252 Q348 252 300 238 Z" fill="url(#pwg-hat)"/>
  <path d="M384 98 Q396 150 386 200" fill="none" stroke="#a93424" stroke-width="5" stroke-linecap="round" opacity="0.5"/>
  <path d="M350 150 Q366 116 396 94" fill="none" stroke="#ffb09c" stroke-width="6" stroke-linecap="round" opacity="0.6"/>
  <rect x="404" y="156" width="38" height="38" rx="6" fill="#ffd9a8" stroke="#b78f52" stroke-width="3" transform="rotate(12 423 175)"/>
  <path d="M414 172 L432 180 M416 184 L434 176" stroke="#b78f52" stroke-width="3" transform="rotate(12 423 175)"/>
</svg>`;

export const CAT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="560" viewBox="0 0 800 560">
  <defs>
    <linearGradient id="pwc-white" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fffaf0"/>
      <stop offset="1" stop-color="#e9dcc4"/>
    </linearGradient>
    <linearGradient id="pwc-gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffe08a"/>
      <stop offset="1" stop-color="#e2a52e"/>
    </linearGradient>
    <linearGradient id="pwc-coin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffd45c"/>
      <stop offset="1" stop-color="#d99a22"/>
    </linearGradient>
  </defs>

  <!-- tail -->
  <path d="M498 440 Q566 452 586 404 Q596 364 562 346 Q538 334 532 356" fill="none" stroke="url(#pwc-white)" stroke-width="34" stroke-linecap="round"/>
  <path d="M566 352 Q584 372 572 400" fill="none" stroke="#f2a23c" stroke-width="12" stroke-linecap="round" opacity="0.75"/>

  <!-- body -->
  <path d="M312 462 Q292 404 306 342 Q322 266 400 260 Q478 266 494 342 Q508 404 488 462 Q484 492 452 492 L348 492 Q316 492 312 462 Z" fill="url(#pwc-white)"/>
  <path d="M340 440 Q400 468 460 440 Q474 466 452 488 L348 488 Q326 466 340 440 Z" fill="#d8c8ab" opacity="0.5"/>

  <!-- collar and bell -->
  <path d="M320 322 Q356 344 400 344 Q444 344 480 322 L482 344 Q446 368 400 368 Q354 368 318 344 Z" fill="#e24b3f"/>
  <circle cx="400" cy="368" r="20" fill="url(#pwc-gold)" stroke="#b57e1f" stroke-width="3"/>
  <path d="M389 375 L411 375" stroke="#7a5410" stroke-width="4" stroke-linecap="round"/>
  <circle cx="400" cy="360" r="4" fill="#fff3c4" opacity="0.75"/>

  <!-- ears -->
  <path d="M318 200 L298 114 L368 162 Z" fill="url(#pwc-white)"/>
  <path d="M326 186 L316 140 L352 166 Z" fill="#ffb3a1"/>
  <path d="M482 200 L502 114 L432 162 Z" fill="url(#pwc-white)"/>
  <path d="M474 186 L484 140 L448 166 Z" fill="#ffb3a1"/>

  <!-- head -->
  <ellipse cx="400" cy="244" rx="106" ry="88" fill="url(#pwc-white)"/>

  <!-- forehead stripes -->
  <g fill="none" stroke="#f2a23c" stroke-width="6" stroke-linecap="round">
    <path d="M378 192 q7 -12 14 0"/>
    <path d="M393 184 q7 -12 14 0"/>
    <path d="M408 192 q7 -12 14 0"/>
  </g>

  <!-- face -->
  <path d="M340 242 Q356 222 372 242" fill="none" stroke="#2f2a26" stroke-width="7" stroke-linecap="round"/>
  <path d="M428 242 Q444 222 460 242" fill="none" stroke="#2f2a26" stroke-width="7" stroke-linecap="round"/>
  <circle cx="332" cy="268" r="14" fill="#ffc9b8" opacity="0.65"/>
  <circle cx="468" cy="268" r="14" fill="#ffc9b8" opacity="0.65"/>
  <ellipse cx="400" cy="261" rx="9" ry="7" fill="#ff9f8e"/>
  <path d="M400 268 Q392 279 382 269" fill="none" stroke="#6f5b4c" stroke-width="4" stroke-linecap="round"/>
  <path d="M400 268 Q408 279 418 269" fill="none" stroke="#6f5b4c" stroke-width="4" stroke-linecap="round"/>
  <g stroke="#b9a893" stroke-width="3" stroke-linecap="round">
    <line x1="330" y1="262" x2="292" y2="250"/>
    <line x1="328" y1="272" x2="290" y2="274"/>
    <line x1="330" y1="282" x2="296" y2="296"/>
    <line x1="470" y1="262" x2="508" y2="250"/>
    <line x1="472" y1="272" x2="510" y2="274"/>
    <line x1="470" y1="282" x2="504" y2="296"/>
  </g>

  <!-- raised arm and paw -->
  <path d="M490 320 L528 282" fill="none" stroke="url(#pwc-white)" stroke-width="42" stroke-linecap="round"/>
  <circle cx="536" cy="270" r="30" fill="url(#pwc-white)"/>
  <g fill="none" stroke="#cbbfa8" stroke-width="3" stroke-linecap="round">
    <path d="M524 250 Q526 258 522 262"/>
    <path d="M536 246 Q538 256 534 262"/>
    <path d="M548 250 Q548 258 544 264"/>
  </g>

  <!-- coin -->
  <ellipse cx="400" cy="444" rx="60" ry="46" fill="url(#pwc-coin)" stroke="#c48a22" stroke-width="5"/>
  <ellipse cx="400" cy="444" rx="46" ry="34" fill="none" stroke="#b57e1f" stroke-width="3"/>
  <ellipse cx="400" cy="452" rx="15" ry="12" fill="#a56f1d"/>
  <circle cx="382" cy="437" r="6" fill="#a56f1d"/>
  <circle cx="396" cy="429" r="6" fill="#a56f1d"/>
  <circle cx="410" cy="429" r="6" fill="#a56f1d"/>
  <circle cx="424" cy="437" r="6" fill="#a56f1d"/>

  <!-- left paw on the coin -->
  <rect x="316" y="436" width="54" height="52" rx="25" fill="url(#pwc-white)"/>
  <g fill="none" stroke="#cbbfa8" stroke-width="3" stroke-linecap="round">
    <path d="M334 464 L334 476"/>
    <path d="M348 466 L348 478"/>
  </g>
</svg>`;

export const SCOOTER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="560" viewBox="0 0 800 560">
  <defs>
    <linearGradient id="pws-teal" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#38b6a5"/>
      <stop offset="1" stop-color="#177068"/>
    </linearGradient>
    <linearGradient id="pws-chrome" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f6f8fa"/>
      <stop offset="0.5" stop-color="#c4ccd5"/>
      <stop offset="1" stop-color="#7d8792"/>
    </linearGradient>
    <linearGradient id="pws-glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#c0e8f4"/>
      <stop offset="0.5" stop-color="#5e9fbe"/>
      <stop offset="1" stop-color="#22475f"/>
    </linearGradient>
    <radialGradient id="pws-lamp" cx="0.4" cy="0.35" r="0.8">
      <stop offset="0" stop-color="#fffce0"/>
      <stop offset="0.5" stop-color="#ffe27a"/>
      <stop offset="1" stop-color="#e0a82e"/>
    </radialGradient>
    <g id="pws-wheel">
      <circle cx="0" cy="0" r="86" fill="none" stroke="#232e3a" stroke-width="20"/>
      <circle cx="0" cy="0" r="72" fill="none" stroke="#f4efe2" stroke-width="6" opacity="0.9"/>
      <circle cx="0" cy="0" r="48" fill="url(#pws-chrome)"/>
      <circle cx="0" cy="0" r="30" fill="#e8edf2"/>
      <circle cx="0" cy="0" r="12" fill="#7d8792"/>
    </g>
  </defs>

  <!-- wheels -->
  <use href="#pws-wheel" x="230" y="414"/>
  <use href="#pws-wheel" x="560" y="414"/>

  <!-- front fender -->
  <path d="M147 392 A86 86 0 0 1 313 392" fill="none" stroke="url(#pws-teal)" stroke-width="24" stroke-linecap="round"/>
  <path d="M162 384 A72 72 0 0 1 298 384" fill="none" stroke="#ffe7c2" stroke-width="5" stroke-linecap="round" opacity="0.75"/>

  <!-- floorboard -->
  <rect x="300" y="388" width="170" height="30" rx="15" fill="url(#pws-teal)"/>
  <rect x="306" y="393" width="156" height="6" rx="3" fill="#ffe7c2" opacity="0.85"/>

  <!-- leg shield -->
  <path d="M282 404 L282 240 Q286 190 334 184 L372 180 Q398 180 402 206 L404 300 Q406 352 380 384 L352 404 Z" fill="url(#pws-teal)"/>
  <path d="M300 380 Q310 300 318 236" fill="none" stroke="#ff8a63" stroke-width="10" stroke-linecap="round" opacity="0.9"/>
  <path d="M322 386 Q332 300 340 228" fill="none" stroke="#ffe7c2" stroke-width="5" stroke-linecap="round" opacity="0.8"/>

  <!-- headlight and indicator -->
  <circle cx="348" cy="244" r="28" fill="url(#pws-chrome)"/>
  <circle cx="348" cy="244" r="20" fill="url(#pws-lamp)"/>
  <circle cx="340" cy="236" r="6" fill="#ffffff" opacity="0.85"/>
  <circle cx="350" cy="292" r="8" fill="#f6a83c"/>

  <!-- rear cowl -->
  <path d="M398 390 Q408 322 486 306 L592 306 Q656 316 672 384 Q680 406 658 414 L420 414 Z" fill="url(#pws-teal)"/>
  <path d="M420 414 L658 414 Q676 406 668 386 Q650 400 600 400 L420 400 Z" fill="#0c4c48" opacity="0.25"/>
  <path d="M470 352 Q556 328 640 354 Q646 364 640 374 Q556 350 474 372 Z" fill="#ffe7c2" opacity="0.92"/>
  <path d="M466 386 Q560 364 646 388" fill="none" stroke="#ff8a63" stroke-width="9" stroke-linecap="round"/>

  <!-- emblem -->
  <circle cx="540" cy="382" r="22" fill="#fbf1da"/>
  <g fill="none" stroke="#1f8a7e" stroke-width="4" stroke-linecap="round">
    <path d="M526 374 q7 -6 14 0 t14 0"/>
    <path d="M526 384 q7 -6 14 0 t14 0"/>
  </g>

  <!-- seat -->
  <path d="M426 300 Q430 264 478 262 L596 262 Q630 266 634 292 Q636 312 606 314 L452 314 Q426 314 426 300 Z" fill="#6b4a32"/>
  <path d="M448 278 Q500 270 590 274" fill="none" stroke="#9a7250" stroke-width="6" stroke-linecap="round" opacity="0.7"/>
  <path d="M426 300 Q430 264 478 262 L490 262 Q448 268 444 302 L452 314 Q426 314 426 300 Z" fill="#8a6547" opacity="0.55"/>

  <!-- exhaust -->
  <rect x="636" y="436" width="62" height="16" rx="8" fill="url(#pws-chrome)"/>
  <ellipse cx="696" cy="444" rx="4" ry="8" fill="#1a222c"/>

  <!-- handlebars -->
  <path d="M370 190 L392 154" fill="none" stroke="#8f99a4" stroke-width="12" stroke-linecap="round"/>
  <path d="M352 156 Q390 132 444 142 Q470 146 492 134" fill="none" stroke="#2c3a46" stroke-width="13" stroke-linecap="round"/>
  <rect x="486" y="126" width="34" height="16" rx="8" fill="#e2553a" transform="rotate(-10 503 134)"/>

  <!-- mirror -->
  <path d="M430 140 L438 104" fill="none" stroke="#8f99a4" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="442" cy="94" rx="20" ry="16" fill="url(#pws-glass)" stroke="#c4ccd5" stroke-width="4"/>
  <path d="M432 90 Q436 84 444 84" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.6"/>
</svg>`;

export const LIGHTHOUSE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="560" viewBox="0 0 800 560">
  <defs>
    <linearGradient id="pwlh-cream" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff7e2"/>
      <stop offset="1" stop-color="#e5cfa4"/>
    </linearGradient>
    <linearGradient id="pwlh-red" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f06a4a"/>
      <stop offset="1" stop-color="#c93d2c"/>
    </linearGradient>
    <linearGradient id="pwlh-rock" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5b6d7d"/>
      <stop offset="1" stop-color="#3a4753"/>
    </linearGradient>
    <radialGradient id="pwlh-glow" cx="0.5" cy="0.5" r="0.62">
      <stop offset="0" stop-color="#fffbe0"/>
      <stop offset="0.55" stop-color="#ffd45c"/>
      <stop offset="1" stop-color="#e8a62e"/>
    </radialGradient>
    <clipPath id="pwlh-tower-clip">
      <path d="M300 452 L342 172 L458 172 L500 452 Z"/>
    </clipPath>
  </defs>

  <g transform="translate(48 82) scale(0.88)">
  <!-- waves -->
  <g fill="none" stroke="#7fd0f5" stroke-width="6" stroke-linecap="round" opacity="0.8">
    <path d="M148 488 q14 -12 28 0 t28 0"/>
    <path d="M604 496 q14 -12 28 0 t28 0"/>
    <path d="M140 510 q12 -10 24 0 t24 0" opacity="0.6"/>
  </g>

  <!-- rock base -->
  <path d="M176 502 Q196 452 276 444 Q330 428 400 436 Q470 426 526 444 Q610 452 628 502 Q632 516 604 520 L198 520 Q170 516 176 502 Z" fill="url(#pwlh-rock)"/>
  <path d="M200 468 Q260 446 330 442" fill="none" stroke="#73879a" stroke-width="8" stroke-linecap="round" opacity="0.6"/>
  <g fill="none" stroke="#2f3c48" stroke-width="4" stroke-linecap="round" opacity="0.7">
    <path d="M300 470 L330 505"/>
    <path d="M500 462 L478 500"/>
    <path d="M380 452 L372 480"/>
  </g>

  <!-- tower -->
  <path d="M300 452 L342 172 L458 172 L500 452 Z" fill="url(#pwlh-cream)"/>
  <g clip-path="url(#pwlh-tower-clip)">
    <rect x="290" y="232" width="220" height="54" fill="url(#pwlh-red)"/>
    <rect x="290" y="344" width="220" height="54" fill="url(#pwlh-red)"/>
    <path d="M300 452 L342 172 L372 172 L338 452 Z" fill="#ffffff" opacity="0.18"/>
    <path d="M444 172 L458 172 L500 452 L470 452 Z" fill="#0a1a22" opacity="0.18"/>
  </g>
  <!-- tower outline -->
  <path d="M300 452 L342 172 L458 172 L500 452 Z" fill="none" stroke="#b99a6c" stroke-width="4" opacity="0.6"/>

  <!-- windows -->
  <rect x="388" y="194" width="24" height="38" rx="12" fill="#1f3a4a" stroke="#f5e5c4" stroke-width="4"/>
  <rect x="390" y="304" width="20" height="32" rx="10" fill="#1f3a4a" stroke="#f5e5c4" stroke-width="4"/>
  <path d="M394 204 L394 218" stroke="#7fb8d0" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
  <path d="M396 312 L396 324" stroke="#7fb8d0" stroke-width="3" stroke-linecap="round" opacity="0.7"/>

  <!-- door -->
  <path d="M378 452 L378 424 Q378 400 400 400 Q422 400 422 424 L422 452 Z" fill="#2c3a46" stroke="#b78f52" stroke-width="4"/>
  <circle cx="412" cy="430" r="4" fill="#ffc857"/>

  <!-- gallery deck -->
  <rect x="322" y="152" width="156" height="22" rx="9" fill="#3a4a56"/>
  <rect x="326" y="160" width="148" height="5" rx="2.5" fill="#6b7d8c" opacity="0.6"/>

  <!-- lantern room -->
  <rect x="350" y="78" width="100" height="78" rx="10" fill="#2c3a46"/>
  <rect x="360" y="88" width="80" height="58" rx="6" fill="url(#pwlh-glow)"/>
  <g stroke="#2c3a46" stroke-width="5">
    <line x1="382" y1="88" x2="382" y2="146"/>
    <line x1="402" y1="88" x2="402" y2="146"/>
    <line x1="422" y1="88" x2="422" y2="146"/>
    <line x1="360" y1="117" x2="440" y2="117" stroke-width="4"/>
  </g>

  <!-- railing -->
  <g stroke="#3a4a56" stroke-width="5" stroke-linecap="round">
    <line x1="336" y1="120" x2="336" y2="156"/>
    <line x1="360" y1="120" x2="360" y2="156"/>
    <line x1="384" y1="120" x2="384" y2="156"/>
    <line x1="408" y1="120" x2="408" y2="156"/>
    <line x1="432" y1="120" x2="432" y2="156"/>
    <line x1="456" y1="120" x2="456" y2="156"/>
    <line x1="480" y1="120" x2="480" y2="156"/>
  </g>
  <rect x="326" y="116" width="148" height="9" rx="4.5" fill="#3a4a56"/>

  <!-- roof -->
  <path d="M342 80 Q346 40 400 28 Q454 40 458 80 Z" fill="url(#pwlh-red)"/>
  <path d="M362 70 Q366 48 398 36" fill="none" stroke="#ff9a82" stroke-width="6" stroke-linecap="round" opacity="0.65"/>
  <path d="M400 28 L400 12" fill="none" stroke="#3a4a56" stroke-width="5" stroke-linecap="round"/>
  <circle cx="400" cy="10" r="7" fill="#ffc857" stroke="#b57e1f" stroke-width="2"/>
  </g>
</svg>`;
