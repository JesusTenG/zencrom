'use client';

import { Fragment, useEffect, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent } from 'react';
import Image from 'next/image';
import HoloMosaic from './HoloMosaic';
import ScrollExpand from './ScrollExpand';
import GridDistortion from './GridDistortion';

const works = [
  { src: '/art/baroque-dark-1.png', title: 'A Room Within' },
  { src: '/art/baroque-dark-2.png', title: 'The Unfolding' },
  { src: '/art/baroque-dark-3.png', title: 'Petals of Time' },
  { src: '/art/baroque-dark-4.png', title: 'Broken Order' },
  { src: '/art/baroque-dark-5.png', title: 'Rose Portal' },
  { src: '/art/baroque-dark-6.png', title: 'Column in Motion' },
  { src: '/art/baroque-dark-7.png', title: 'The Curved Stair' },
  { src: '/art/baroque-illusion-10.png', title: 'Infinite Ribbon' },
  { src: '/art/baroque-illusion-12.png', title: 'Folded Frame' },
  { src: '/art/baroque-illusion-11.png', title: 'The Floating Chamber' },
  { src: '/art/baroque-illusion-4.png', title: 'The Inner Stair' },
  { src: '/art/baroque-illusion-6.png', title: 'Petals of Space' },
  { src: '/art/baroque-illusion-3.png', title: 'Palace of Elsewhere' },
  { src: '/art/baroque-illusion-5.png', title: 'The Mirror Hall' },
];
const interludeWorks = [
  { src: '/art/baroque-porcelain-v2.png', title: 'Porcelain Labyrinth' },
  { src: '/art/baroque-eyes-v2.png', title: 'The Watching Room' },
];
const sliderWorks = [
  ...works,
  ...interludeWorks,
  { src: '/art/baroque-illusion-8.png', title: 'Enter Another Perspective' },
  { src: '/art/baroque-portal.png', title: 'The Infinite Arcade' },
  { src: '/art/baroque-teal-1.png', title: 'Stair to Elsewhere' },
  { src: '/art/baroque-teal-2.png', title: 'Celestial Mechanism' },
  { src: '/art/baroque-teal-3.png', title: 'The Infinite Archive' },
  { src: '/art/baroque-teal-4.png', title: 'A Still Point in Motion' },
  { src: '/art/baroque-teal-5.png', title: 'The Folded Pavilion' },
  { src: '/art/baroque-teal-6.png', title: 'The Mirror Pool' },
  { src: '/art/baroque-teal-7.png', title: 'Cabinet of Light' },
  { src: '/art/baroque-infinity-1.png', title: 'The Infinite Arcade in Rose' },
  { src: '/art/baroque-infinity-2.png', title: 'The Spiral Beyond' },
];

function DistortionArtwork({ src, title, active, onEnter, onLeave, interactive = true, className = '', sizes = '(max-width: 700px) 90vw, 45vw', onAspect }: { src: string; title: string; active: boolean; onEnter: () => void; onLeave: () => void; interactive?: boolean; className?: string; sizes?: string; onAspect?: (ratio: number) => void }) {
  const [effectMounted, setEffectMounted] = useState(false);
  useEffect(() => {
    if (!interactive) return;
    if (active) { setEffectMounted(true); return; }
    const timer = window.setTimeout(() => setEffectMounted(false), 1650);
    return () => window.clearTimeout(timer);
  }, [active, interactive]);
  return <div className={`new-art-card ${className}${active && interactive ? ' is-active' : ''}`} role="img" aria-label={title} tabIndex={interactive ? 0 : undefined} onPointerEnter={interactive ? onEnter : undefined} onPointerLeave={interactive ? onLeave : undefined} onFocus={interactive ? onEnter : undefined} onBlur={interactive ? onLeave : undefined}>
    <Image src={src} alt="" fill sizes={sizes} onLoad={event => onAspect?.(event.currentTarget.naturalWidth / event.currentTarget.naturalHeight)} />
    {interactive && effectMounted && <div className="new-art-distortion"><GridDistortion imageSrc={src} grid={13} tileSize={74} radius={0.23} strength={0.3} relaxation={0.99} mode="push" softness={0} chroma={1} idle={0} clickRipple intro={false} /></div>}
  </div>;
}

function CurtainGallery() {
  const trackRef = useRef<HTMLElement>(null);
  const touchStartRef = useRef<number | null>(null);
  const [opened, setOpened] = useState(false);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [hovered, setHovered] = useState(false);
  const [ratio, setRatio] = useState(0.75);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      track.style.setProperty('--curtain-open', '1');
      setOpened(true);
      return;
    }
    let raf = 0;
    let wasOpen = false;
    const update = () => {
      const rect = track.getBoundingClientRect();
      const distance = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / distance));
      const t = Math.max(0, Math.min(1, (progress - 0.04) / 0.74));
      const reveal = t * t * (3 - 2 * t);
      track.style.setProperty('--curtain-open', String(reveal));
      const isOpen = progress >= 0.8;
      if (isOpen !== wasOpen) { wasOpen = isOpen; setOpened(isOpen); }
      raf = 0;
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => { window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); if (raf) cancelAnimationFrame(raf); };
  }, []);

  const move = (step: number) => {
    setDirection(step > 0 ? 'next' : 'prev');
    setIndex(current => (current + step + sliderWorks.length) % sliderWorks.length);
    setHovered(false);
    setRatio(0.75);
  };
  const item = sliderWorks[index];

  return <section ref={trackRef} id="artworks" className={`curtain-gallery${opened ? ' is-open' : ''}`} aria-label="Complete artwork collection" onKeyDown={event => { if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); } else if (event.key === 'ArrowRight') { event.preventDefault(); move(1); } }}>
    <div className="curtain-stage">
      <div className="curtain-slider" onTouchStart={event => { touchStartRef.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={event => { const start = touchStartRef.current; const end = event.changedTouches[0]?.clientX; if (start !== null && end !== undefined && Math.abs(start - end) > 55) move(start > end ? 1 : -1); touchStartRef.current = null; }}>
        <div className={`curtain-art-wrap curtain-art-wrap--${direction}`} key={item.src} style={{ '--art-ratio': ratio } as CSSProperties}>
          <DistortionArtwork src={item.src} title={item.title} active={hovered} onEnter={() => setHovered(true)} onLeave={() => setHovered(false)} sizes="(max-width: 760px) 92vw, 82vw" onAspect={setRatio} />
        </div>
        {(['prev', 'next'] as const).map(side => <button className={`curtain-arrow curtain-arrow--${side}`} type="button" aria-label={side === 'prev' ? 'Previous artwork' : 'Next artwork'} onClick={() => move(side === 'prev' ? -1 : 1)} disabled={!opened} key={side}>
          <span className="curtain-arrow-tile curtain-arrow-tile--top" aria-hidden="true"/><span className="curtain-arrow-tile curtain-arrow-tile--middle" aria-hidden="true"/><span className="curtain-arrow-tile curtain-arrow-tile--bottom" aria-hidden="true"/>
          <svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d={side === 'prev' ? 'M34 24H12m0 0 12-12M12 24l12 12' : 'M14 24h22m0 0L24 12m12 12L24 36'} stroke="currentColor" strokeWidth="4.5" strokeLinecap="square" strokeLinejoin="miter"/></svg>
        </button>)}
        <div className="curtain-count" aria-live="polite">{String(index + 1).padStart(2, '0')} / {String(sliderWorks.length).padStart(2, '0')}</div>
      </div>
      <div className="curtain-leaf curtain-leaf--left" aria-hidden="true"><img src="/art/baroque-curtain.png" alt="" /></div>
      <div className="curtain-leaf curtain-leaf--right" aria-hidden="true"><img src="/art/baroque-curtain.png" alt="" /></div>
    </div>
  </section>;
}

function FrameTransition() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const section = ref.current;
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const update = () => {
      const rect = section.getBoundingClientRect();
      const distance = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / distance));
      const part = Math.max(0, Math.min(1, (progress - 0.12) / 0.7));
      section.style.setProperty('--frame-ease', String(part));
      section.style.setProperty('--frame-zoom', String(part));
      section.style.setProperty('--text-reveal', String(Math.max(0, Math.min(1, (progress - (window.innerWidth < 760 ? 0.06 : 0.1)) / 0.42))));
      raf = 0;
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => { window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return <div className="frame-transition" ref={ref} aria-label="A new perspective opens">
    <div className="frame-stage">
      <section className="experience-section"><div className="experience-heading"><SliceHeadline lines={['Stand inside','the image.']} /></div><div className="experience-copy"><p>Art changes when you give it your full attention. An image becomes a place to wander.</p><p>Move closer. Follow the light, the depth and the details that only emerge when you slow down.</p><p>Every perspective is yours to discover.</p></div></section>
      <div className="new-grid new-grid--second frame-bento-grid">{works.slice(7).map(item => <DistortionArtwork key={item.src} src={item.src} title={item.title} interactive={false} active={false} onEnter={() => {}} onLeave={() => {}} />)}</div>
    </div>
  </div>;
}

function ContactForm() {
  type Field = 'name' | 'email' | 'message';
  const [values, setValues] = useState<Record<Field, string>>({ name: '', email: '', message: '' });
  const [touched, setTouched] = useState<Record<Field, boolean>>({ name: false, email: false, message: false });
  const [openingEmail, setOpeningEmail] = useState(false);
  const errors = {
    name: values.name.trim() ? '' : 'Please enter your name.',
    email: !values.email.trim() ? 'Please enter your email address.' : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()) ? '' : 'Enter a valid email address.',
    message: values.message.trim() ? '' : 'Please write a message.'
  };
  const change = (field: Field, value: string) => {
    setValues(current => ({ ...current, [field]: value }));
    setOpeningEmail(false);
  };
  const blur = (field: Field) => setTouched(current => ({ ...current, [field]: true }));
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ name: true, email: true, message: true });
    const firstInvalid = (['name', 'email', 'message'] as const).find(field => errors[field]);
    if (firstInvalid) {
      (event.currentTarget.elements.namedItem(firstInvalid) as HTMLInputElement | HTMLTextAreaElement | null)?.focus();
      return;
    }
    const name = values.name.trim();
    const email = values.email.trim();
    const message = values.message.trim();
    const subject = encodeURIComponent(`ZENCROM inquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`);
    setOpeningEmail(true);
    window.location.href = `mailto:hello@zencrom.gallery?subject=${subject}&body=${body}`;
  };
  return <form className="contact-form" onSubmit={submit} noValidate>
    <div className="contact-form-heading"><span>Start a conversation</span><p>Tell us what caught your eye.</p></div>
    <label htmlFor="contact-name">Name<input id="contact-name" name="name" type="text" autoComplete="name" required placeholder="Your name" value={values.name} onChange={event => change('name', event.target.value)} onBlur={() => blur('name')} aria-invalid={touched.name && !!errors.name} aria-describedby={touched.name && errors.name ? 'contact-name-error' : undefined} />{touched.name && errors.name && <span className="contact-error" id="contact-name-error" role="alert">{errors.name}</span>}</label>
    <label htmlFor="contact-email">Email<input id="contact-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" value={values.email} onChange={event => change('email', event.target.value)} onBlur={() => blur('email')} aria-invalid={touched.email && !!errors.email} aria-describedby={touched.email && errors.email ? 'contact-email-error' : undefined} />{touched.email && errors.email && <span className="contact-error" id="contact-email-error" role="alert">{errors.email}</span>}</label>
    <label htmlFor="contact-message">Message<textarea id="contact-message" name="message" rows={4} required placeholder="What would you like to share?" value={values.message} onChange={event => change('message', event.target.value)} onBlur={() => blur('message')} aria-invalid={touched.message && !!errors.message} aria-describedby={touched.message && errors.message ? 'contact-message-error' : undefined} />{touched.message && errors.message && <span className="contact-error" id="contact-message-error" role="alert">{errors.message}</span>}</label>
    <button className="contact-submit" type="submit"><span className="contact-submit-plane contact-submit-plane--top"/><span className="contact-submit-plane contact-submit-plane--middle"/><span className="contact-submit-plane contact-submit-plane--bottom"/><span className="contact-submit-label">Send a message</span><svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M8 24h30m0 0L25 11m13 13L25 37" stroke="currentColor" strokeWidth="4" strokeLinecap="square"/></svg></button>
    <p className={`contact-form-note${openingEmail ? ' is-active' : ''}`} role="status">{openingEmail ? 'Your email app is opening with your message.' : 'Opens your email app with your message ready to send.'}</p>
  </form>;
}

function HeroHeadline() {
  const first = [...'Art beyond'];
  const second = [...'the ordinary.'];
  return <h1 aria-label="Art beyond the ordinary.">
    <span className="hero-line" aria-hidden="true">{first.map((letter, index) => <span className="hero-letter headline-letter" data-letter={letter} style={{ animationDelay: `${1.55 + index * .052}s`, '--hover-delay': `${index * 9}ms` } as CSSProperties} key={`a-${index}`}>{letter === ' ' ? '\u00a0' : letter}</span>)}</span>
    <span className="hero-line" aria-hidden="true">{second.map((letter, index) => <span className="hero-letter headline-letter" data-letter={letter} style={{ animationDelay: `${1.55 + (first.length + index) * .052}s`, '--hover-delay': `${(first.length + index) * 9}ms` } as CSSProperties} key={`b-${index}`}>{letter === ' ' ? '\u00a0' : letter}</span>)}</span>
  </h1>;
}

function SliceHeadline({ lines, className = '' }: { lines: string[]; className?: string }) {
  return <h2 className={`art-headline ${className}`} aria-label={lines.join(' ')}>{lines.map((line, lineIndex) => {
    let offset = lines.slice(0, lineIndex).join('').length;
    return <span className="headline-line" aria-hidden="true" key={`${line}-${lineIndex}`}>{line.split(' ').map((word, wordIndex) => {
      const start = offset;
      offset += word.length + 1;
      return <Fragment key={`${word}-${wordIndex}`}>{wordIndex > 0 ? ' ' : null}<span className="headline-word">{[...word].map((letter, index) => <span className="headline-letter" data-letter={letter} style={{ '--hover-delay': `${(start + index) * 9}ms` } as CSSProperties} key={`${letter}-${index}`}>{letter}</span>)}</span></Fragment>;
    })}</span>;
  })}</h2>;
}

function Mosaic({ subtle = false }: { subtle?: boolean }) {
  return <HoloMosaic className={subtle ? 'mosaic-subtle' : ''} color="#220707" metalColor="#991b4a" spectrum="full" tileSize={1.05} gap={0.08} scatter={0.3} tilt={1} saturation={0.1} intensity={1.25} ripple={0} glitter={0} sheen={0.8} grain={0} speed={0} intro={!subtle} mouseInteraction={!subtle} flipOnClick={!subtle} roundness={0.15} bevel={0.35} rotation={0} swirl={1} bands={1.3} softness={0.5} variation={12} filter="none" filterSize={1} fade={0} opacity={1} mouseStrength={1.75} mouseRadius={0.25} lightMode={false} />;
}

function TiltTile({ label, href, width, height = 58, delay = 0 }: { label: string; href: string; width: number; height?: number; delay?: number }) {
  const onPointerMove = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    event.currentTarget.style.setProperty('--rx', `${-y * 9}deg`);
    event.currentTarget.style.setProperty('--ry', `${x * 9}deg`);
  };
  const onPointerLeave = (event: PointerEvent<HTMLAnchorElement>) => {
    event.currentTarget.style.setProperty('--rx', '0deg');
    event.currentTarget.style.setProperty('--ry', '0deg');
  };
  return <span className="tile-reveal" style={{ animationDelay: `${delay}s` }}>
    <a className="tilt-tile" href={href} aria-label={label} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      <svg className="tile-base" viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="presentation" aria-hidden="true">
        <rect width={width} height={height} rx="3" fill="white" />
      </svg>
      <svg className="tile-slice tile-slice--upper" viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true"><rect width={width} height={height} rx="3" fill="white" /></svg>
      <svg className="tile-slice tile-slice--lower" viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true"><rect width={width} height={height} rx="3" fill="white" /></svg>
      <span className="tile-label" aria-hidden="true">{label}</span>
    </a>
  </span>;
}

export default function GalleryHome() {
  const [activeWork, setActiveWork] = useState<string | null>(null);
  useEffect(() => {
    const nodes = [...document.querySelectorAll<HTMLElement>('[data-parallax]')];
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const update = () => {
      const mid = window.innerHeight / 2;
      nodes.forEach(node => {
        const rect = node.getBoundingClientRect();
        const speed = Number(node.dataset.parallax || 0.2);
        node.style.setProperty('--shift', `${Math.max(-220, Math.min(220, (mid - (rect.top + rect.height / 2)) * speed))}px`);
      });
      raf = 0;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => {
    const section = document.querySelector<HTMLElement>('.new-intro');
    if (!section) return;
    const reveal = () => {
      if (section.getBoundingClientRect().top < window.innerHeight * .82) {
        section.classList.add('in-view');
        window.removeEventListener('scroll', reveal);
      }
    };
    reveal();
    window.addEventListener('scroll', reveal, { passive: true });
    return () => window.removeEventListener('scroll', reveal);
  }, []);

  useEffect(() => {
    const section = document.querySelector<HTMLElement>('.new-interlude');
    const up = section?.querySelector<HTMLElement>('.interlude-art--up');
    const down = section?.querySelector<HTMLElement>('.interlude-art--down');
    if (!section || !up || !down || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const update = () => {
      const rect = section.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)));
      const travel = window.innerWidth < 760 ? 110 : 180;
      const shift = (progress * 2 - 1) * travel;
      up.style.setProperty('--diptych-shift', `${-shift}px`);
      down.style.setProperty('--diptych-shift', `${shift}px`);
      raf = 0;
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => { window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); if (raf) cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => {
    const items = [...document.querySelectorAll<HTMLElement>('.new-section-head, .new-art-card, .manifesto-copy > *, .manifesto-heading, .project-outro-content, .new-footer > *')];
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    items.forEach((item, index) => {
      item.classList.add('reveal');
      item.style.setProperty('--delay', `${item.classList.contains('new-art-card') ? (index % 7) * 120 : (index % 4) * 90}ms`);
    });
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('in-view'); observer.unobserve(entry.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    items.forEach(item => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return <main className="redesign">
    <section className="new-hero" id="top"><div className="hero-mosaic"><Mosaic /></div>
      <header className="new-nav"><a className="new-brand" href="#top" aria-label="ZENCROM"><img src="/art/zencrom-mark.png" alt=""/><span className="brand-word" aria-hidden="true">{[...'ZENCROM'].map((letter, index) => <span className="brand-letter" data-letter={letter} key={`${letter}-${index}`}>{letter}</span>)}</span></a><nav>{[['About','#story'],['Gallery','#collection'],['Artworks','#artworks']].map(([label, href]) => <a href={href} aria-label={label} key={label}><span className="nav-word" aria-hidden="true">{[...label.toUpperCase()].map((letter, index) => <span className="brand-letter" data-letter={letter} key={`${letter}-${index}`}>{letter}</span>)}</span></a>)}</nav><TiltTile label="Get in touch" href="#contact" width={180} height={58} delay={4.14}/></header>
      <div className="hero-panel" data-parallax="0.13"><HeroHeadline/><div className="hero-panel-bottom"><p>Where history and illusion become something new.</p><TiltTile label="Explore" href="#story" width={170} height={52} delay={3.42}/></div></div>
    </section>
    <section className="new-intro" id="story"><div className="intro-main"><SliceHeadline lines={['Art begins','with a different','way of seeing.']} /><div className="intro-small">Baroque drama meets abstract possibility. Stone turns into rhythm. Ornament opens into space. Familiar forms lead somewhere unexpected.</div></div><div className="intro-art"><div className="intro-emblem"><div className="intro-emblem-head"/><span className="intro-emblem-word" aria-label="ZENCROM">{[...'ZENCROM'].map((letter, index) => <span className="intro-letter" data-letter={letter} style={{ '--hover-delay': `${index * 9}ms` } as CSSProperties} aria-hidden="true" key={`${letter}-${index}`}>{letter}</span>)}</span></div></div></section>
    <section className="expand-section"><ScrollExpand src="/art/baroque-illusion-8.png" alt="Baroque theater and glowing orb" title="Enter another perspective" transitionTitle="Art opens worlds" useWindowScroll startWidth={30} startHeight={45} startRadius={18} endRadius={0} mediaZoom={1.55} scrollDistance={2} holdDistance={0.55} smoothing={0.04} overlayScrim={0.55} enabled/></section>
    <section className="new-collection" id="collection"><div className="new-section-head"><SliceHeadline lines={['Curated visions.']} /></div><div className="new-grid new-grid--first">{works.slice(0, 7).map((item, index) => <DistortionArtwork key={item.src} src={item.src} title={item.title} interactive={false} active={false} onEnter={() => setActiveWork(`gallery-${index}`)} onLeave={() => setActiveWork(null)} />)}</div></section>
    <section className="new-manifesto"><div className="manifesto-copy"><p>Every work changes the way you see the next. A small detail can stay with you longer than the whole image.</p><p>Follow a shape across the room. Pause where the light changes. Let the quiet spaces speak as loudly as the dramatic ones.</p><p>There is no prescribed path. The most interesting view might be the one you find for yourself.</p></div><div className="manifesto-heading"><SliceHeadline lines={['The art of','looking','again.']} /></div></section>
    <section className="expand-section expand-section--reverse"><ScrollExpand src="/art/baroque-portal.png" alt="Baroque arcade receding toward a luminous doorway" title="Look beyond the frame" reverse useWindowScroll startWidth={30} startHeight={45} startRadius={18} endRadius={0} mediaZoom={1.15} scrollDistance={1.6} holdDistance={0.3} smoothing={0.06} overlayScrim={0.45} enabled/></section>
    <section className="new-interlude" aria-label="Two perspectives"><div className="interlude-art interlude-art--up"><DistortionArtwork src={interludeWorks[0].src} title={interludeWorks[0].title} active={activeWork === 'interlude-0'} onEnter={() => setActiveWork('interlude-0')} onLeave={() => setActiveWork(current => current === 'interlude-0' ? null : current)} /></div><div className="interlude-art interlude-art--down"><DistortionArtwork src={interludeWorks[1].src} title={interludeWorks[1].title} active={activeWork === 'interlude-1'} onEnter={() => setActiveWork('interlude-1')} onLeave={() => setActiveWork(current => current === 'interlude-1' ? null : current)} /></div></section>
    <section className="new-collection new-collection--light"><div className="new-section-head"><SliceHeadline lines={['A shift in seeing.']} /></div><FrameTransition /></section>
    <CurtainGallery />
    <section className="project-outro" id="contact"><div className="project-outro-content"><SliceHeadline lines={['Art leaves','a trace.']} /><p>ZENCROM is an exploration of art, illusion and perspective. Each image invites you to pause, move closer and see beyond the familiar.</p></div><ContactForm /></section>
    <footer className="new-footer"><div className="footer-main"><div className="footer-brand"><a className="new-brand" href="#top"><img src="/art/zencrom-mark.png" alt=""/><span>ZENCROM</span></a><p>Art for the curious at heart.</p></div><div className="footer-links"><span>Explore</span><a href="#story">About</a><a href="#collection">Gallery</a><a href="#artworks">Artworks</a></div><div className="footer-links"><span>Connect</span><a href="#contact">Contact</a><a href="mailto:hello@zencrom.gallery">Email the gallery</a><a href="#top">Back to top ↑</a></div></div><div className="footer-bottom"><span>© ZENCROM 2026</span><span>Made to be seen differently.</span></div></footer>
  </main>;
}

