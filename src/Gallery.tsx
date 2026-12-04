import { Button, Modal, ScrollArea, Spinner } from 'glisse';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent } from 'react';
import { papers } from './data';
import './gallery.css';

interface GalleryProps {
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

interface Point {
  x: number;
  y: number;
}

interface ImageSize {
  width: number;
  height: number;
}

interface Grab {
  id: number;
  origin: Point;
  left: number;
  top: number;
  moved: boolean;
}

const maximumZoom = 8;

const panDirections: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

function setInitialFocus(button: HTMLButtonElement | null) {
  // Glisse calls showModal() after mount. Let the native dialog focus this control.
  button?.setAttribute('autofocus', '');
}

function ZoomIcon({ plus }: { plus?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d={plus ? 'M4 8h8M8 4v8' : 'M4 8h8'} />
    </svg>
  );
}

export function Gallery({ index, onIndexChange, onClose }: GalleryProps) {
  const [lastIndex, setLastIndex] = useState(0);
  // Keep the figure in the native dialog while Glisse finishes closing it.
  if (index !== null && index !== lastIndex) setLastIndex(index);
  const current = index ?? lastIndex;
  const paper = papers[current];
  const { figure } = paper;
  const hasPreview = figure.src !== figure.href;

  const dialog = useRef<HTMLDialogElement | null>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const artwork = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const closeButton = useRef<HTMLButtonElement | null>(null);
  const zoomControls = useRef<HTMLDivElement>(null);
  const zoomInButton = useRef<HTMLButtonElement>(null);
  const zoomOutButton = useRef<HTMLButtonElement>(null);
  const drag = useRef<Grab | null>(null);
  const anchor = useRef<Point | null>(null);
  const lastDrag = useRef(-Infinity);
  const pointerType = useRef('');
  const lastTouchTap = useRef<(Point & { time: number }) | null>(null);
  const [moving, setMoving] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [fullSize, setFullSize] = useState<ImageSize | null>(null);
  const [previewReady, setPreviewReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const zoomed = zoom > 1;
  const canZoom = Boolean(fullSize || previewReady);
  const hasError = failed && (!hasPreview || !previewReady);
  const size = fullSize ?? figure;

  const containScroll = useCallback((event: Event) => {
    const view = canvas.current;
    const canPan = view?.hasAttribute('data-zoomed') && event.target instanceof Node && view.contains(event.target);
    if (dialog.current?.open && !canPan && event.cancelable) event.preventDefault();
  }, []);

  const setDialog = useCallback((element: HTMLDialogElement | null) => {
    dialog.current?.removeEventListener('wheel', containScroll);
    dialog.current?.removeEventListener('touchmove', containScroll);
    dialog.current = element;
    element?.addEventListener('wheel', containScroll, { passive: false });
    element?.addEventListener('touchmove', containScroll, { passive: false });
  }, [containScroll]);

  const setCloseButton = useCallback((button: HTMLButtonElement | null) => {
    closeButton.current = button;
    setInitialFocus(button);
  }, []);

  useLayoutEffect(() => {
    if (index === null) return;
    anchor.current = null;
    drag.current = null;
    lastDrag.current = -Infinity;
    lastTouchTap.current = null;
    setMoving(false);
    setFullSize(null);
    setPreviewReady(false);
    setFailed(false);
    setZoom(1);
    canvas.current?.scrollTo(0, 0);
  }, [index]);

  useLayoutEffect(() => {
    const view = canvas.current;
    const figureBox = artwork.current;
    if (!view || !figureBox) return;
    if (zoom === 1) {
      view.scrollTo(0, 0);
    } else if (anchor.current) {
      const viewRect = view.getBoundingClientRect();
      const figureRect = figureBox.getBoundingClientRect();
      view.scrollTo({
        left: view.scrollLeft + figureRect.left - viewRect.left + anchor.current.x * figureRect.width - view.clientWidth / 2,
        top: view.scrollTop + figureRect.top - viewRect.top + anchor.current.y * figureRect.height - view.clientHeight / 2,
      });
    }
    anchor.current = null;
  }, [zoom]);

  function changeZoom(next: number, point?: Point) {
    const view = canvas.current;
    const figureBox = artwork.current;
    if (!canZoom || !view || !figureBox || zoom === next || next < 1 || next > maximumZoom) return;

    if (next > 1) {
      const viewRect = view.getBoundingClientRect();
      const figureRect = figureBox.getBoundingClientRect();
      const { x, y } = point ?? { x: viewRect.left + view.clientWidth / 2, y: viewRect.top + view.clientHeight / 2 };
      anchor.current = {
        x: Math.max(0, Math.min(1, (x - figureRect.left) / figureRect.width)),
        y: Math.max(0, Math.min(1, (y - figureRect.top) / figureRect.height)),
      };
    }
    setZoom(next);
  }

  function fit() {
    if (!zoomed) return;
    changeZoom(1);
    const zoomIn = zoomInButton.current;
    // Fit and Zoom out become disabled at 1×, so keep focus on an available control.
    zoomIn?.focus({ preventScroll: true });
  }

  function zoomIn() {
    changeZoom(zoom * 2);
    if (zoom * 2 === maximumZoom && document.activeElement === zoomInButton.current) {
      zoomOutButton.current?.focus({ preventScroll: true });
    }
  }

  function zoomOut() {
    if (zoom === 2) fit();
    else changeZoom(zoom / 2);
  }

  function navigate(step: number) {
    const focus = document.activeElement;
    if (focus === canvas.current || zoomControls.current?.contains(focus)) {
      // The next figure starts at Fit while its image decodes. Keep key focus inside the modal.
      closeButton.current?.focus({ preventScroll: true });
    }
    onIndexChange((current + step + papers.length) % papers.length);
  }

  function handleKeys(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const { key, shiftKey } = event;

    if (key === 'ArrowLeft' && !shiftKey) navigate(-1);
    else if (key === 'ArrowRight' && !shiftKey) navigate(1);
    else if (key === '+' || key === '=') zoomIn();
    else if (key === '-' || key === '−') zoomOut();
    else if (key === '0') {
      if (zoomed && zoomControls.current?.contains(document.activeElement)) fit();
      else if (zoomed) changeZoom(1);
    } else if (zoomed && panDirections[key]) {
      const { x, y } = panDirections[key];
      canvas.current?.scrollBy({ left: x * 64, top: y * 64, behavior: 'instant' });
    } else return;

    event.preventDefault();
  }

  function startPan(event: PointerEvent<HTMLDivElement>) {
    pointerType.current = event.pointerType;
    if (!zoomed || event.button !== 0 || event.pointerType === 'touch' || !artwork.current?.contains(event.target as Node)) return;
    const view = event.currentTarget;
    drag.current = {
      id: event.pointerId,
      origin: { x: event.clientX, y: event.clientY },
      left: view.scrollLeft,
      top: view.scrollTop,
      moved: false,
    };
  }

  function pan(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const x = start.origin.x - event.clientX;
    const y = start.origin.y - event.clientY;
    if (!start.moved) {
      if (Math.hypot(x, y) < 5) return;
      start.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setMoving(true);
    }
    event.currentTarget.scrollTo(start.left + x, start.top + y);
  }

  function endPan() {
    if (drag.current?.moved) lastDrag.current = performance.now();
    drag.current = null;
    setMoving(false);
  }

  function tapCanvas(event: MouseEvent<HTMLDivElement>) {
    if (pointerType.current !== 'touch') return;
    const { clientX: x, clientY: y } = event;
    const time = performance.now();
    const previous = lastTouchTap.current;
    if (zoomed && previous && time - previous.time < 350 && Math.hypot(x - previous.x, y - previous.y) < 32) {
      lastTouchTap.current = null;
      changeZoom(1);
    } else {
      lastTouchTap.current = { x, y, time };
      if (!zoomed) changeZoom(2, { x, y });
    }
  }

  function doubleClickCanvas(event: MouseEvent<HTMLDivElement>) {
    if (pointerType.current === 'touch' || performance.now() - lastDrag.current < 350) return;
    changeZoom(zoomed ? 1 : 2, { x: event.clientX, y: event.clientY });
  }

  function showDecodedImage(node: HTMLImageElement) {
    void node.decode().then(() => {
      if (image.current !== node) return;
      setFullSize({ width: node.naturalWidth, height: node.naturalHeight });
    }, () => {
      if (image.current === node) setFailed(true);
    });
  }

  const viewportStyle = {
    '--gallery-ratio': size.width / size.height,
    '--gallery-width': size.width * 2 + 'px',
    '--gallery-zoom': zoom,
  } as CSSProperties;

  return (
    <Modal
      ref={setDialog}
      className="gallery-dialog"
      open={index !== null}
      onOpenChange={open => { if (!open) onClose(); }}
      onKeyDown={handleKeys}
      aria-describedby="gallery-caption"
      size="lg"
    >
      <Modal.Header className="gallery-header">
        <Modal.Title className="gallery-title">Publication figure</Modal.Title>
        <div className="gallery-zoom-controls" ref={zoomControls}>
          <Button ref={zoomOutButton} aria-label="Zoom out" title="Zoom out (−)" icon={<ZoomIcon />} disabled={!zoomed} onClick={zoomOut} />
          <span className="gallery-scale" role="status" aria-label={`${zoom} times fit size`}>{zoom}×</span>
          <Button ref={zoomInButton} aria-label="Zoom in" title="Zoom in (+)" icon={<ZoomIcon plus />} disabled={!canZoom || zoom >= maximumZoom} onClick={zoomIn} />
          <Button disabled={!zoomed} onClick={fit} title="Fit (0)">Fit</Button>
        </div>
        <Modal.Close aria-label="Close figure preview" ref={setCloseButton} />
      </Modal.Header>
      <Modal.Body className="gallery-body">
        <div className="gallery-viewport" style={viewportStyle} data-zoomed={zoomed || undefined}>
          <ScrollArea
            ref={canvas}
            className="gallery-canvas"
            data-zoomed={zoomed || undefined}
            data-moving={moving || undefined}
            role="region"
            aria-label="Figure canvas"
            aria-describedby="gallery-pan-help"
            tabIndex={zoomed ? 0 : undefined}
            onPointerDown={startPan}
            onPointerMove={pan}
            onPointerUp={endPan}
            onPointerCancel={endPan}
            onLostPointerCapture={endPan}
            onPointerLeave={() => { if (!drag.current?.moved) endPan(); }}
            onClick={tapCanvas}
            onDoubleClick={doubleClickCanvas}
          >
            <div className="gallery-stage">
              <div key={figure.href} ref={artwork} className="gallery-artwork">
                {!previewReady && !failed && (
                  <div className="gallery-loading" data-loaded={Boolean(fullSize) || undefined} role={fullSize ? undefined : 'status'} aria-hidden={Boolean(fullSize) || undefined}>
                    {!fullSize && (
                      <>
                        <Spinner size="sm" aria-hidden="true" />
                        <span className="gallery-announcement">Loading figure</span>
                      </>
                    )}
                  </div>
                )}
                {hasPreview && (
                  <img
                    className="gallery-preview"
                    data-glisse-backdrop=""
                    src={figure.src}
                    alt=""
                    aria-hidden="true"
                    decoding="sync"
                    draggable={false}
                    onLoad={() => setPreviewReady(true)}
                  />
                )}
                <img
                  ref={image}
                  className="gallery-image"
                  data-glisse-backdrop=""
                  data-ready={Boolean(fullSize) || undefined}
                  src={figure.href}
                  alt={figure.alt}
                  decoding="async"
                  draggable={false}
                  onLoad={event => showDecodedImage(event.currentTarget)}
                  onError={event => { if (image.current === event.currentTarget) setFailed(true); }}
                />
                {hasError && <p className="gallery-error" role="status">Unable to load this figure. Use “Open original”.</p>}
              </div>
            </div>
          </ScrollArea>
        </div>
        <p id="gallery-caption" className="gallery-caption" aria-live="polite">{paper.title}</p>
        <span id="gallery-pan-help" className="gallery-announcement">
          Use Left and Right to switch figures, plus and minus to zoom, or 0 to fit. Drag to pan, or use Up, Down, Shift+Left or Shift+Right.
        </span>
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
