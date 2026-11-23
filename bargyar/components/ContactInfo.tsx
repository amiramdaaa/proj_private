import { COMPANY } from '@/lib/company';

const ICONS = {
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  pin: 'M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  clock: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
};

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

export default function ContactInfo() {
  return (
    <ul className="contact-grid">
      {COMPANY.phones.map((p) => (
        <li key={p.href} className="card contact-item">
          <span className="ico"><Icon name="phone" /></span>
          <div>
            <h3>{p.label}</h3>
            <a href={`tel:${p.href}`} dir="ltr" className="ltr-text">{p.display}</a>
          </div>
        </li>
      ))}
      <li className="card contact-item">
        <span className="ico"><Icon name="mail" /></span>
        <div>
          <h3>ایمیل</h3>
          <a href={`mailto:${COMPANY.email}`} dir="ltr" className="ltr-text">{COMPANY.email}</a>
        </div>
      </li>
      <li className="card contact-item">
        <span className="ico"><Icon name="clock" /></span>
        <div>
          <h3>ساعت کاری</h3>
          <p>{COMPANY.hours}</p>
        </div>
      </li>
      <li className="card contact-item wide">
        <span className="ico"><Icon name="pin" /></span>
        <div>
          <h3>آدرس</h3>
          <address>{COMPANY.address.full}</address>
        </div>
      </li>
    </ul>
  );
}
