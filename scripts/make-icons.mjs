/**
 * Generates Stillwave app icons + splash from inline SVG via sharp.
 * Run: node scripts/make-icons.mjs
 */
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const OUT = new URL('../assets/images/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const PWA_OUT = new URL('../public/icons/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
mkdirSync(PWA_OUT, { recursive: true });

const mark = (stroke, orbFill, orbEdge) => `
  <g fill="none" stroke-linecap="round">
    <circle cx="512" cy="392" r="148" fill="${orbFill}" stroke="${orbEdge}" stroke-width="0"/>
    <path d="M232 618 C 302 558, 372 558, 442 618 S 582 678, 652 618 S 792 558, 792 618"
          stroke="${stroke}" stroke-width="46" opacity="0.95"/>
    <path d="M232 716 C 302 656, 372 656, 442 716 S 582 776, 652 716 S 792 656, 792 716"
          stroke="${stroke}" stroke-width="46" opacity="0.6"/>
    <path d="M232 814 C 302 754, 372 754, 442 814 S 582 874, 652 814 S 792 754, 792 814"
          stroke="${stroke}" stroke-width="46" opacity="0.32"/>
  </g>`;

const gradientDefs = `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F1E9FC"/>
      <stop offset="0.55" stop-color="#DECDF6"/>
      <stop offset="1" stop-color="#C9B2EE"/>
    </linearGradient>
    <linearGradient id="orb" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0" stop-color="#FFFFFF"/>
      <stop offset="1" stop-color="#E8DBFA"/>
    </linearGradient>
  </defs>`;

const iconSvg = `<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  ${gradientDefs}
  <rect width="1024" height="1024" fill="url(#bg)"/>
  ${mark('#7A5FB8', 'url(#orb)', 'none')}
</svg>`;

const foregroundSvg = `<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  ${gradientDefs}
  <g transform="translate(512 512) scale(0.62) translate(-512 -512)">
    ${mark('#7A5FB8', 'url(#orb)', 'none')}
  </g>
</svg>`;

const backgroundSvg = `<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  ${gradientDefs}
  <rect width="1024" height="1024" fill="url(#bg)"/>
</svg>`;

const monoSvg = `<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <g transform="translate(512 512) scale(0.62) translate(-512 -512)">
    ${mark('#FFFFFF', '#FFFFFF', 'none')}
  </g>
</svg>`;

const splashSvg = `<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  ${gradientDefs}
  ${mark('#7A5FB8', 'url(#orb)', 'none')}
</svg>`;

const jobs = [
  [OUT, 'icon.png', iconSvg, 1024],
  [OUT, 'android-icon-foreground.png', foregroundSvg, 1024],
  [OUT, 'android-icon-background.png', backgroundSvg, 1024],
  [OUT, 'android-icon-monochrome.png', monoSvg, 1024],
  [OUT, 'splash-icon.png', splashSvg, 1024],
  [OUT, 'favicon.png', iconSvg, 48],
  [PWA_OUT, 'icon-192.png', iconSvg, 192],
  [PWA_OUT, 'icon-512.png', iconSvg, 512],
  [PWA_OUT, 'apple-touch-icon.png', iconSvg, 180],
];

for (const [dir, name, svg, px] of jobs) {
  await sharp(Buffer.from(svg)).resize(px, px).png().toFile(`${dir}${name}`);
  console.log('wrote', name);
}
