// A fixed pixel grid keeps the flowers and distant lights still while loading.
export function garden(canvas) {
  const scale = Math.max(2, Math.round(innerWidth / 500));
  const w = (canvas.width = Math.ceil(innerWidth / scale)),
    h = (canvas.height = Math.ceil(innerHeight / scale));
  const g = canvas.getContext('2d');
  let seed = 21;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function rect(x, y, color, a = 1, b = 1) {
    g.fillStyle = color;
    g.fillRect(x | 0, y | 0, a, b);
  }
  for (let i = 0; i < (w * h) / 380; i++) {
    const x = random() * w,
      y = random() * h,
      edge = Math.abs(x / w - 0.5);
    if (edge < 0.26 && y / h > 0.12 && y / h < 0.84) continue;
    if (random() < 0.06) {
      rect(x - 1, y, '#9574b3', 3);
      rect(x, y - 1, '#9574b3', 1, 3);
      rect(x, y, '#fff7dc');
    } else rect(x, y, random() < 0.82 ? '#39305a' : '#7f6596');
  }

  const flower = ['  bb  ', ' baaab', 'ababab', 'bacab ', ' bbb  '];
  for (let layer = 0; layer < 3; layer++) {
    const floor = ['#21152f', '#130d20', '#08060f'][layer];
    const colors = [
      ['#674056', '#422641', '#ffc568'],
      ['#bf7235', '#81412a', '#ffce57'],
      ['#ffd253', '#de842c', '#7b391b'],
    ][layer];
    for (let x = 0; x < w; x++) {
      const side = ((2 * x) / w - 1) ** 2;
      const y =
        h - Math.floor((0.107 - layer * 0.032 + 0.11 * side) * Math.min(h, 300) + 2 * Math.sin(x * 0.07 + layer) + 2 * random());
      rect(x, y, floor, 1, h - y);
      if (random() < 0.4) rect(x, y - random() * 4, floor, 1, 5);
      if (random() < 0.063 && y > h * 0.78) {
        const top = y - 3 - Math.floor(random() * 6);
        rect(x, top, layer === 2 ? '#565122' : '#42303b', 1, y - top);
        rect(x - 2, top + 4, '#575024', 2);
        const faded = random() < 0.36;
        flower.forEach((row, b) =>
          [...row].forEach((c, a) => {
            if (c !== ' ') rect(x + a - 3, top + b - 4, colors[c === 'a' && !faded ? 0 : c === 'c' ? 2 : 1]);
          })
        );
        rect(x + 1, y + 1, floor, 3, h - y);
        x += 3;
      }
    }
  }
}
