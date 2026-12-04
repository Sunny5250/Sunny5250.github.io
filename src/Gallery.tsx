import { Button, Modal, ScrollArea } from 'glisse';
import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';
import { papers } from './data';
import './gallery.css';

interface GalleryProps {
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

interface ImageSize {
  url: string;
  width: number;
  height: number;
}

interface Grab {
  id: number;
  x: number;
  y: number;
  left: number;
  top: number;
}

const directions: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

function setInitialFocus(button: HTMLButtonElement | null) {
  // Glisse calls showModal() after mount. Let the native dialog focus this control.
  button?.setAttribute('autofocus', '');
}

export function Gallery({ index, onIndexChange, onClose }: GalleryProps) {
  const [lastIndex, setLastIndex] = useState(0);
  // Keep the figure in the native dialog while Glisse finishes closing it.
  if (index !== null && index !== lastIndex) setLastIndex(index);
  const current = index ?? lastIndex;
  const paper = papers[current];
  const { figure } = paper;

  const canvas = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const zoomButton = useRef<HTMLButtonElement>(null);
  const drag = useRef<Grab | null>(null);
  const center = useRef<{ x: number; y: number } | null>(null);
  const [moving, setMoving] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [loaded, setLoaded] = useState<ImageSize | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const fullSize = loaded?.url === figure.href ? loaded : null;
  const hasError = failed === figure.href;
  const zoomed = zoom > 1;
  const size = fullSize ?? figure;

  useLayoutEffect(() => {
    if (index === null) return;
    center.current = null;
    drag.current = null;
    setMoving(false);
    setFailed(null);
    setZoom(1);
    canvas.current?.scrollTo(0, 0);
  }, [index]);

  useLayoutEffect(() => {
    if (!center.current || !canvas.current || !image.current) return;
    const { x, y } = center.current;
    const view = canvas.current;
    view.scrollLeft = x * image.current.offsetWidth - view.clientWidth / 2;
    view.scrollTop = y * image.current.offsetHeight - view.clientHeight / 2;
    center.current = null;
    if (zoom === 8) view.focus({ preventScroll: true });
  }, [zoom]);

  function enlarge() {
    const view = canvas.current;
    const artwork = image.current;
    if (!view || !artwork || !fullSize || hasError || zoom >= 8) return;
    const viewRect = view.getBoundingClientRect();
    const imageRect = artwork.getBoundingClientRect();
    if (!(imageRect.width && imageRect.height)) return;
    center.current = {
      x: (viewRect.left + view.clientWidth / 2 - imageRect.left) / imageRect.width,
      y: (viewRect.top + view.clientHeight / 2 - imageRect.top) / imageRect.height,
    };
    setZoom(zoom * 2);
  }

  function fit() {
    canvas.current?.scrollTo(0, 0);
    setZoom(1);
    zoomButton.current?.focus({ preventScroll: true });
  }

  function navigate(step: number) {
    onIndexChange((current + step + papers.length) % papers.length);
  }

  function handleKeys(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const direction = directions[event.key];
    if (!direction) return;
    if (zoomed) {
      event.preventDefault();
      canvas.current?.scrollBy({ left: direction[0] * 64, top: direction[1] * 64, behavior: 'instant' });
    } else if (direction[0]) {
      event.preventDefault();
      navigate(direction[0]);
    }
  }

  function startPan(event: PointerEvent<HTMLDivElement>) {
    const view = event.currentTarget;
    if (!zoomed || event.target !== image.current || event.button !== 0 || event.pointerType === 'touch') return;
    view.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, left: view.scrollLeft, top: view.scrollTop };
    setMoving(true);
    event.preventDefault();
  }

  function pan(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    event.currentTarget.scrollLeft = start.left + start.x - event.clientX;
    event.currentTarget.scrollTop = start.top + start.y - event.clientY;
  }

  function endPan() {
    drag.current = null;
    setMoving(false);
  }

  const viewportStyle = {
    '--gallery-ratio': size.width / size.height,
    '--gallery-width': size.width + 'px',
    '--gallery-zoom': zoom,
  } as CSSProperties;

  return (
    <Modal
      className="gallery-dialog"
      open={index !== null}
      onOpenChange={open => { if (!open) onClose(); }}
      onKeyDown={handleKeys}
      aria-describedby="gallery-caption"
      size="lg"
    >
      <Modal.Header className="gallery-header">
        <Modal.Title className="gallery-title">Publication figure</Modal.Title>
        <div className="gallery-zoom-controls">
          <Button ref={zoomButton} disabled={!fullSize || hasError || zoom >= 8} onClick={enlarge}>Zoom in</Button>
          <Button disabled={!zoomed} onClick={fit}>Fit</Button>
        </div>
        <Modal.Close aria-label="Close figure preview" ref={setInitialFocus} />
      </Modal.Header>
      <Modal.Body className="gallery-body">
        <div className="gallery-viewport" style={viewportStyle}>
          <ScrollArea
            ref={canvas}
            className="gallery-canvas"
            data-zoomed={zoomed || undefined}
            data-moving={moving || undefined}
            role="region"
            aria-label="Figure canvas"
            aria-describedby={zoomed ? 'gallery-pan-help' : undefined}
            tabIndex={zoomed ? 0 : undefined}
            onPointerDown={startPan}
            onPointerMove={pan}
            onLostPointerCapture={endPan}
          >
            {hasError ? (
              <p className="gallery-error" role="status">Unable to load this figure. Use “Open original”.</p>
            ) : (
              <img
                key={figure.href}
                ref={image}
                className="gallery-image"
                src={figure.href}
                alt={figure.alt}
                draggable={false}
                onLoad={event => {
                  const { naturalWidth: width, naturalHeight: height } = event.currentTarget;
                  setLoaded({ url: figure.href, width, height });
                }}
                onError={() => setFailed(figure.href)}
              />
            )}
          </ScrollArea>
        </div>
        <p id="gallery-caption" className="gallery-caption" aria-live="polite">{paper.title}</p>
        <span id="gallery-pan-help" className="gallery-announcement">Drag the enlarged figure or use the arrow keys to pan.</span>
        <span className="gallery-announcement" role="status">{zoomed ? `Enlarged to ${zoom} times fit size.` : 'Fit size.'}</span>
      </Modal.Body>
      <Modal.Footer className="gallery-footer">
        <Button className="gallery-previous" onClick={() => navigate(-1)}>Previous</Button>
        <span className="gallery-counter" aria-live="polite">{current + 1} / {papers.length}</span>
        <Button className="gallery-next" onClick={() => navigate(1)}>Next</Button>
        <Button className="gallery-original" onClick={() => window.open(figure.href, '_blank', 'noopener,noreferrer')}>Open original</Button>
      </Modal.Footer>
    </Modal>
  );
}
