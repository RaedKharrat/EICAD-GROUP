'use client';

import { useId, useState } from 'react';
import styles from './FAQSection.module.css';

const FAQS = [
  {
    q: 'Do you work on homes and commercial projects?',
    a: 'Yes. We design and build private homes and apartments, and also clinics, offices, hotels and shops. The process is the same: understand how the space will be used, then design and build around it.',
  },
  {
    q: 'Can you handle only part of a project?',
    a: 'Yes. Some clients only need drawings for a permit, others an interior design or site supervision. Many start with one service and keep us for the rest.',
  },
  {
    q: 'How does a project start?',
    a: 'With a conversation, on site or online. We talk about your needs, budget and timing, then send a proposal with the scope, fees and schedule before any design work starts.',
  },
  {
    q: 'Do you take projects outside Tunisia and Canada?',
    a: 'Yes. We have delivered projects in France, the UAE, Chad and Libya. Design work is done remotely, and we coordinate local contractors for the construction.',
  },
  {
    q: 'How long does a typical project take?',
    a: 'An interior renovation usually takes three to six months from first meeting to handover. A new house is closer to twelve to eighteen months, depending on permits and size. You get a schedule with the proposal.',
  },
];

export default function FAQSection() {
  const [open, setOpen] = useState<number | null>(0);
  const baseId = useId();

  return (
    <section className={styles.section} aria-labelledby={`${baseId}-title`}>
      <div className={`container ${styles.grid}`}>
        <div>
          <span className="label">Questions</span>
          <h2 id={`${baseId}-title`} className={styles.title}>
            What clients usually ask first
          </h2>
        </div>

        <div className={styles.list}>
          {FAQS.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q} className={`${styles.item} ${isOpen ? styles.open : ''}`}>
                <h3>
                  <button
                    type="button"
                    id={`${baseId}-q${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`${baseId}-a${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    {item.q}
                    <span className={styles.icon} aria-hidden="true" />
                  </button>
                </h3>
                <div
                  id={`${baseId}-a${i}`}
                  role="region"
                  aria-labelledby={`${baseId}-q${i}`}
                  className={styles.answer}
                >
                  <div>
                    <p>{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
