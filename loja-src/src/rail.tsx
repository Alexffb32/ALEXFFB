// O cabide (Clothing Rail Hero da ProfitizeBuild) como ilha React na página de cada peça: tocar numa camisola
// tira-a do cabide; "Escolher esta peça" leva à página dela.
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createPortal } from 'react-dom';
import ClothingRailHero, { type RailGarment } from '../components/ui/clothing-rail-hero';

const C = (window as any).ShopCatalog;

const items: RailGarment[] = C.DESIGNS.map((d: any) => ({
  id: d.slug,
  name: d.name,
  description: d.short,
  kind: 'tee',
  color: '#f5f4ef',
  image: `/loja/img/tee-${d.slug}.webp`,
  backImage: '/loja/img/tee-front.webp',
  tag: C.money(C.FORMATS.tshirt.price),
  details: ['100% algodão', 'Oversized', 'XS a XXL'],
}));

function Rail({ current }: { current: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const picked = open === null ? null : items[open];
  return (
    <>
      <ClothingRailHero
        items={items}
        hanger="wood"
        eyebrow="Coleção 01"
        heading="Escolhe outra peça"
        caption="Passa o rato e toca numa camisola para a tirar do cabide."
        action={<a className="pill" href="/loja/colecao-completa/">{current === 'colecao-completa' ? 'As quatro, neste pack' : 'Ou leva as 4'}</a>}
        labels={{ front: 'Costas', back: 'Frente', close: 'Fechar', show: 'Ver' }}
        onOpenChange={setOpen}
      />
      {picked && createPortal(
        <a className="rail-pick__go" href={`/loja/${picked.id}/`}>{picked.id === current ? 'É a que estás a ver' : 'Escolher esta peça →'}</a>,
        document.body,
      )}
    </>
  );
}

export function mountRail(el: HTMLElement | null) {
  if (el) createRoot(el).render(<Rail current={el.dataset.current || ''} />);
}
