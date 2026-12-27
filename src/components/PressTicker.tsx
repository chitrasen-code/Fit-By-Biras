import { useState } from 'react';
import { PRESS_MENTIONS, PressMention } from '../data/investorData';

function OutletMark({ style }: { style: PressMention['wordmarkStyle'] }) {
  if (style === 'condensed') {
    return (
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M2 13L7 3H10L5 13H2Z" fill="currentColor" />
        <path d="M8.5 13L12.5 5H14.5L10.5 13H8.5Z" fill="var(--accent)" />
      </svg>
    );
  }
  if (style === 'mono') {
    return (
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="12" height="12" stroke="currentColor" strokeWidth="1.6" />
        <line x1="2" y1="8" x2="14" y2="8" stroke="var(--accent)" strokeWidth="1.6" />
      </svg>
    );
  }
  if (style === 'serif') {
    return (
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="8" cy="8" r="1.8" fill="currentColor" />
      </svg>
    );
  }
  if (style === 'bold') {
    return (
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect x="2" y="3" width="3" height="10" fill="currentColor" />
        <rect x="6.5" y="6" width="3" height="7" fill="currentColor" />
        <rect x="11" y="2" width="3" height="11" fill="var(--accent)" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <line x1="2" y1="4" x2="14" y2="4" stroke="currentColor" strokeWidth="1.6" />
      <line x1="2" y1="8" x2="10" y2="8" stroke="currentColor" strokeWidth="1.6" />
      <line x1="2" y1="12" x2="14" y2="12" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function PressTicker() {
  const [activeId, setActiveId] = useState<string>(PRESS_MENTIONS[0].id);
  const [paused, setPaused] = useState<boolean>(false);

  const activeMention =
    PRESS_MENTIONS.find((item) => item.id === activeId) ?? PRESS_MENTIONS[0];

  const trackItems = [...PRESS_MENTIONS, ...PRESS_MENTIONS];

  return (
    <section
      id="press"
      className="press-section"
      aria-label="Press and early mentions"
    >
      <div className="container press-header">
        <div className="press-title-row">
          <span className="press-label">Press &amp; Early Mentions</span>
          <span aria-hidden="true" className="press-sep">·</span>
          <span className="press-hint">Select any publication or podcast to read excerpt</span>
        </div>

        <button
          type="button"
          className="press-pause-btn"
          aria-pressed={paused}
          onClick={() => setPaused((prev) => !prev)}
        >
          {paused ? 'Resume Ticker' : 'Pause Ticker'}
        </button>
      </div>

      <div
        className={`press-marquee${paused ? ' is-paused' : ''}`}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="press-track">
          {trackItems.map((item, idx) => {
            const isActive = item.id === activeId;
            const isDuplicate = idx >= PRESS_MENTIONS.length;
            return (
              <button
                key={`${item.id}-${idx}`}
                type="button"
                aria-hidden={isDuplicate ? true : undefined}
                tabIndex={isDuplicate ? -1 : 0}
                aria-pressed={isDuplicate ? undefined : isActive}
                className={`press-logo-btn press-style-${item.wordmarkStyle}${
                  isActive ? ' is-active' : ''
                }`}
                onClick={() => setActiveId(item.id)}
              >
                <OutletMark style={item.wordmarkStyle} />
                <span className="press-outlet-name">{item.outlet}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="container">
        <div className="press-excerpt-bar" role="region" aria-live="polite">
          <div className="excerpt-meta">
            <span className="excerpt-outlet">{activeMention.outlet}</span>
            <span aria-hidden="true">·</span>
            <span>{activeMention.format}</span>
            <span aria-hidden="true">·</span>
            <span>{activeMention.date}</span>
          </div>
          <p className="excerpt-headline">{activeMention.headline}</p>
          <p className="excerpt-quote">“{activeMention.quote}”</p>
        </div>

        <p className="press-note">
          Sample publications and podcast excerpts shown for pitch layout—replace
          with verified press links prior to external distribution.
        </p>
      </div>
    </section>
  );
}
