import { useRef } from 'react';

const START_DISTANCE = 10; // менший рух вважаємо звичайним дотиком
const SWIPE_DISTANCE = 60;
const FLICK_DISTANCE = 25;
const FLICK_SPEED = 0.5; // px/мс

const moveElement = (element, axis, offset) => {
  if (!element) return;
  element.style.transition = 'none';
  element.style.translate = axis === 'x' ? `${offset}px 0` : `0 ${offset}px`;
};

const releaseElement = (element) => {
  if (!element) return;
  element.style.transition = 'translate 0.2s ease-out';
  element.style.translate = '0 0';
};

// Жести дотиком. handlers: { left, right, up, down }, усі необов'язкові.
// xRef та yRef — елементи, які рухаються за пальцем.
// Елементу з жестом потрібен CSS touch-action: none.
export function useSwipe(handlers, { xRef, yRef } = {}) {
  const gesture = useRef(null);

  const getHandler = (axis, offset) => {
    if (axis === 'x') return offset < 0 ? handlers.left : handlers.right;
    return offset < 0 ? handlers.up : handlers.down;
  };
  const getElement = (axis) => (axis === 'x' ? xRef : yRef)?.current;

  const finish = (e, cancelled) => {
    const current = gesture.current;
    if (!current || current.id !== e.pointerId) return;
    gesture.current = null;
    const { axis, offset } = current;
    if (!axis) return;
    releaseElement(getElement(axis));
    if (cancelled) return;
    const distance = Math.abs(offset);
    const speed = distance / Math.max(1, e.timeStamp - current.time);
    const isSwipe =
      distance > SWIPE_DISTANCE ||
      (distance > FLICK_DISTANCE && speed > FLICK_SPEED);
    if (isSwipe) getHandler(axis, offset)?.();
  };

  return {
    onPointerDown: (e) => {
      if (e.pointerType === 'mouse' || !e.isPrimary) return;
      gesture.current = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        time: e.timeStamp,
        axis: null,
        offset: 0,
      };
    },
    onPointerMove: (e) => {
      const current = gesture.current;
      if (!current || current.id !== e.pointerId) return;
      const dx = e.clientX - current.x;
      const dy = e.clientY - current.y;
      if (!current.axis) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < START_DISTANCE) return;
        current.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      }
      current.offset = current.axis === 'x' ? dx : dy;
      const allowed = getHandler(current.axis, current.offset);
      moveElement(
        getElement(current.axis),
        current.axis,
        allowed ? current.offset : 0
      );
    },
    onPointerUp: (e) => finish(e, false),
    onPointerCancel: (e) => finish(e, true),
  };
}
