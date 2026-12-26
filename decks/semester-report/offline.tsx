// The portable build uses the same player and diagrams, without the site gallery.
import { createRoot } from 'react-dom/client';
import { Player } from '../../src/presentation/Player';
import '../../src/presentation/player.css';
import { semesterReport as deck } from './deck';
import script from './SPEAKER_NOTES.md?raw';

const root = createRoot(document.getElementById('root')!);
if (location.hash === '#print') {
  const noop = () => {};
  const actions = { next: noop, previous: noop, nextSlide: noop, previousSlide: noop, jump: noop, restart: noop };
  root.render(
    <div data-deck={deck.id} className="sr-print">
      {deck.slides.map((slide) => (
        <deck.RenderSlide
          key={slide.id}
          slide={slide}
          step={slide.steps - 1}
          mode="preview"
          active
          still
          reducedMotion
          actions={actions}
        />
      ))}
    </div>,
  );
} else {
  const href = URL.createObjectURL(new Blob([script], { type: 'text/plain;charset=utf-8' }));
  root.render(<Player deck={{ ...deck, handout: { ...deck.handout, href } }} fresh />);
}
