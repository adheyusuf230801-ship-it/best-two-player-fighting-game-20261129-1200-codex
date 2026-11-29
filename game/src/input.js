const layouts = [
  ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG'],
  ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyK', 'KeyL'],
];
export function createInput(gesture) {
  const down = new Set(), edges = new Set();
  const valid = new Set([...layouts.flat(), 'Enter', 'KeyP', 'Escape', 'Digit1', 'KeyM']);
  const take = code => { const yes = edges.has(code); edges.delete(code); return yes; };
  function clear() { down.clear(); edges.clear(); }
  addEventListener('keydown', e => {
    if (!valid.has(e.code)) return;
    e.preventDefault(); gesture();
    if (!e.repeat && !down.has(e.code)) edges.add(e.code);
    down.add(e.code);
  });
  addEventListener('keyup', e => { down.delete(e.code); });
  addEventListener('blur', clear);
  return {
    take, clear,
    player(i) {
      const [left, right, jump, block, light, heavy] = layouts[i];
      return { axis: +down.has(right) - +down.has(left), block: down.has(block),
        jump: take(jump), light: take(light), heavy: take(heavy) };
    },
  };
}
