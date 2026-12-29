// The pill that follows the cursor over what's clickable on the stage (cards, names)
const el = document.querySelector('.pill');
const txt = el.querySelector('.pill__text');
let x = 0, y = 0, tx = 0, ty = 0, visible = false, text = '';

export const pill = {
  show(t, px, py) {
    if (t !== text) { text = t; txt.textContent = t; }
    tx = px + 14;
    ty = py + 14;
    if (!visible) {
      visible = true;
      x = tx;
      y = ty;
      el.classList.add('visible');
    }
  },
  hide() {
    if (!visible) return;
    visible = false;
    el.classList.remove('visible');
  },
  frame() {
    x += (tx - x) * 0.4;
    y += (ty - y) * 0.4;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  },
};
