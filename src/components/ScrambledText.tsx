import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import './ScrambledText.css';

interface ScrambledTextProps {
  children: string;
  className?: string;
  duration?: number;
  speed?: number;
  scrambleChars?: string;
}

const ScrambledText = ({
  children,
  className = '',
  duration = 1.2,
  speed = 0.5,
  scrambleChars = '.:',
}: ScrambledTextProps) => {
  const containerRef = useRef<HTMLSpanElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const text = children;
    if (!text) return;

    const chars = text.split('');
    const scrambleCharsArray = scrambleChars.split('');

    // Kill previous timeline if exists
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }

    // Clear previous content
    containerRef.current.innerHTML = '';

    // Create character spans
    const charSpans: HTMLSpanElement[] = chars.map((char) => {
      const span = document.createElement('span');
      span.textContent = char;
      span.style.display = 'inline-block';
      span.style.position = 'relative';
      if (char === ' ') {
        span.style.width = '0.25em';
      }
      containerRef.current?.appendChild(span);
      return span;
    });

    // Create animation timeline
    const tl = gsap.timeline({ 
      repeat: -1, 
      repeatDelay: 2,
    });

    charSpans.forEach((charSpan, index) => {
      const randomChars = Array.from({ length: 20 }, () => {
        return scrambleCharsArray[Math.floor(Math.random() * scrambleCharsArray.length)];
      });

      tl.to(charSpan, {
        duration: duration,
        ease: 'power2.out',
        onUpdate: function () {
          const progress = this.progress();
          const charIndex = Math.floor(progress * randomChars.length);
          if (charIndex < randomChars.length && charSpan && chars[index] !== ' ') {
            charSpan.textContent = randomChars[charIndex];
          }
        },
        onComplete: function () {
          if (charSpan) {
            charSpan.textContent = chars[index];
          }
        },
      }, index * speed);
    });

    timelineRef.current = tl;

    return () => {
      if (timelineRef.current) {
        timelineRef.current.kill();
        timelineRef.current = null;
      }
    };
  }, [children, duration, speed, scrambleChars]);

  return (
    <span 
      ref={containerRef} 
      className={`scrambled-text ${className}`}
      suppressContentEditableWarning
    />
  );
};

export default ScrambledText;

