import { useState } from 'react';

export default function FAQ({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="faq">
      {items.map((item, i) => (
        <div key={item.q} className={`faq__item ${open === i ? 'is-open' : ''}`}>
          <button className="faq__q" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
            {item.q}
            <span className="faq__icon" aria-hidden="true" />
          </button>
          <div className="faq__a">
            <p>{item.a}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
