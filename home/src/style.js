// In Vite dev the CSS comes in through the JS: until here the <style> in index.html keeps the body hidden and transitions
// off. Imported right after the CSS and before the motion: shows the page already styled and turns transitions back on
// without animating from the browser's default style to the page's.
const root = document.documentElement;
root.classList.add('styled');
void document.body.offsetHeight;
root.classList.add('settled');
