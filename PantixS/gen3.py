import base64
from pathlib import Path
svg = '''<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b0f1f"/>
      <stop offset="45%" stop-color="#5e2b8a"/>
      <stop offset="100%" stop-color="#1c052f"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="30%" r="60%">
      <stop offset="0%" stop-color="#f7d2ff" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#4f1d7e" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="textgrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fff"/>
      <stop offset="40%" stop-color="#ffd4e8"/>
      <stop offset="65%" stop-color="#d586ff"/>
      <stop offset="100%" stop-color="#9a5cff"/>
    </linearGradient>
    <filter id="glowFilter" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="20" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  <rect width="1200" height="1200" fill="url(#bg)"/>
  <circle cx="600" cy="220" r="260" fill="url(#glow)"/>
  <circle cx="280" cy="780" r="180" fill="rgba(255,255,255,0.06)"/>
  <circle cx="900" cy="840" r="140" fill="rgba(255,255,255,0.08)"/>
  <path d="M200 340C260 260 460 210 640 240C820 270 910 380 920 520C930 660 840 780 680 820C520 860 340 840 240 760C140 680 140 520 200 340Z" fill="rgba(255,255,255,0.05)"/>
  <text x="600" y="720" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="360" font-weight="900" letter-spacing="-18" fill="url(#textgrad)" filter="url(#glowFilter)">E K</text>
  <text x="600" y="730" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="360" font-weight="900" letter-spacing="-18" fill="none" stroke="rgba(255,255,255,0.36)" stroke-width="4">E K</text>
  <g opacity="0.85">
    <circle cx="200" cy="200" r="12" fill="#ff93ff"/>
    <circle cx="980" cy="160" r="10" fill="#66d4ff"/>
    <circle cx="880" cy="520" r="8" fill="#fbe96c"/>
    <circle cx="520" cy="960" r="10" fill="#ffa0d2"/>
  </g>
</svg>'''
uri = "url('data:image/svg+xml;base64," + base64.b64encode(svg.encode('utf-8')).decode('ascii') + "')"
Path('ek_wallpaper3.txt').write_text(uri, encoding='utf-8')
