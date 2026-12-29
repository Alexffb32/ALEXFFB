// The plans: three columns from PLANS (src/data.js), the most popular in a solid red block.
import { PLANS } from '../data.js';

export function initPlans() {
  const ul = document.querySelector('.plans__list');
  for (const p of PLANS) {
    const li = document.createElement('li');
    li.className = `plan${p.featured ? ' plan--featured' : ''}`;
    li.innerHTML = `
      <div class="plan__head">
        <h3 class="plan__name">${p.name}</h3>
        ${p.featured ? `<span class="plan__badge">${p.featured}</span>` : ''}
      </div>
      <p class="plan__price"><small>${p.prefix}</small><b>${p.price}</b><span>${p.suffix}</span></p>
      <p class="plan__note">${p.note}</p>
      <ul class="plan__items">${p.items.map((i) => `<li>${i}</li>`).join('')}</ul>
      <a class="button${p.featured ? '' : ' button--line'}" href="${p.href}"${p.href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${p.cta}</a>`;
    ul.append(li);
  }
}
