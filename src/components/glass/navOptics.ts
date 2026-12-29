/*! React Bits GlassSurface — Copyright (c) 2026 David Haz. MIT + Commons Clause; see LICENSE.md. */
// Adapted from GlassSurface's bendAt and plate sampling. Only the navbar glyphs form the plate.
export function navOptics(host: HTMLElement) {
  const canvas = host.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let scale = Math.min(2, window.devicePixelRatio);
  const plate = document.createElement('canvas');
  const source = plate.getContext('2d', { willReadFrequently: true });
  if (!source) return;
  let frame = 0;
  let pixels: ImageData;
  let output: ImageData;
  const lens = host.querySelector<HTMLElement>('.nav-lens > span')!;
  const row = host.querySelector('div')!;
  function paint() {
    frame = 0;
    const box = lens.getBoundingClientRect();
    const bounds = host.getBoundingClientRect();
    const w = box.width / 2, h = box.height / 2;
    const center = box.left - bounds.left + w;
    const zoom = 1 + Math.max(0, h - 22) * .044;
    const data = output.data;
    data.fill(0);
    const radius = Math.min(lens.offsetWidth, lens.offsetHeight) / 2;
    if (!radius) return;
    const rx = radius * w / (lens.offsetWidth / 2);
    const ry = radius * h / (lens.offsetHeight / 2);
    for (let j = 0; j < plate.height; j++) {
      const y = (j + .5) / scale - bounds.height / 2;
      for (let i = Math.max(0, Math.floor((center - w) * scale)); i < Math.min(plate.width, (center + w) * scale); i++) {
        const x = (i + .5) / scale - center;
        const dx = Math.max(0, Math.abs(x) - w + rx) * radius / rx;
        const distance = Math.sqrt(dx * dx + (y * radius / ry) ** 2);
        const inside = radius - distance;
        if (inside <= -.5 / scale) continue;
        const u = Math.min(1, Math.max(0, 1 - inside / 12));
        const bend = 5 * (1 - Math.sqrt(1 - u * u)) / (distance || 1);
        const edge = Math.min(1, Math.max(0, inside / 8));
        const blend = edge * edge * (3 - 2 * edge);
        const sx = Math.max(0, Math.min(plate.width - 1, (center + x + blend * ((x - Math.sign(x) * dx * bend) / zoom - x)) * scale - .5));
        const sy = Math.max(0, Math.min(plate.height - 1, (bounds.height / 2 + y * (1 + blend * ((1 - bend) / zoom - 1))) * scale - .5));
        const ix = Math.floor(sx), iy = Math.floor(sy);
        const to = (j * plate.width + i) * 4;
        let alpha = 0, red = 0, green = 0, blue = 0;
        for (let v = 0; v < 2; v++) {
          for (let t = 0; t < 2; t++) {
            const from = (Math.min(iy + v, plate.height - 1) * plate.width + Math.min(ix + t, plate.width - 1)) * 4;
            const weight = (t ? sx - ix : 1 - sx + ix) * (v ? sy - iy : 1 - sy + iy) * pixels.data[from + 3];
            alpha += weight;
            red += weight * pixels.data[from];
            green += weight * pixels.data[from + 1];
            blue += weight * pixels.data[from + 2];
          }
        }
        if (!alpha) continue;
        data[to] = red / alpha;
        data[to + 1] = green / alpha;
        data[to + 2] = blue / alpha;
        data[to + 3] = alpha * Math.min(1, .5 + inside * scale);
      }
    }
    ctx!.putImageData(output, 0, 0);
    const inset = bounds.height / 2 - h;
    row.style.clipPath = `path(evenodd, 'M0 0H${bounds.width}V${bounds.height}H0Z M${center-w+rx} ${inset}h${2*(w-rx)}a${rx} ${ry} 0 0 1 0 ${2*h}h${-2*(w-rx)}a${rx} ${ry} 0 0 1 0 ${-2*h}Z')`;
    if (host.getAnimations({ subtree: true }).some(a => a.playState === 'running')) schedule();
  }
  function schedule() {
    if (pixels && !frame) frame = requestAnimationFrame(paint);
  }
  function refresh() {
    if (!host.clientWidth) return;
    scale = Math.min(2, window.devicePixelRatio);
    canvas.width = plate.width = Math.ceil(host.clientWidth * scale);
    canvas.height = plate.height = Math.ceil(host.clientHeight * scale);
    source!.scale(scale, scale);
    source!.textAlign = 'center';
    source!.textBaseline = 'middle';
    for (const link of host.querySelectorAll('a')) {
      const style = getComputedStyle(link);
      source!.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      source!.fillStyle = style.color;
      source!.fillText(link.textContent, link.offsetLeft + link.offsetWidth / 2, host.clientHeight / 2);
    }
    pixels = source!.getImageData(0, 0, plate.width, plate.height);
    output = ctx!.createImageData(plate.width, plate.height);
    schedule();
  }
  const observer = new ResizeObserver(refresh);
  observer.observe(host);
  host.querySelectorAll('a').forEach(link => observer.observe(link));
  host.addEventListener('transitionend', refresh);
  host.addEventListener('transitionrun', schedule);
  const changes = new MutationObserver(schedule);
  changes.observe(host, { attributes: true });
  refresh();
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    changes.disconnect();
    host.removeEventListener('transitionend', refresh);
    host.removeEventListener('transitionrun', schedule);
    row.style.clipPath = '';
  };
}
