{
  const motionAllowed = window.matchMedia(
    "(any-pointer: fine) and (prefers-reduced-motion: no-preference)"
  );
  const dotCount = 12;
  const cursor = document.createElement("div");
  cursor.className = "cursor";
  cursor.hidden = true;
  cursor.setAttribute("aria-hidden", "true");

  const dots = Array.from({ length: dotCount }, (_, index) => {
    const element = document.createElement("div");
    element.className = "cursor-dot";
    cursor.append(element);
    return { element, scale: (dotCount - index) / dotCount, x: NaN, y: NaN };
  });
  document.body.append(cursor);

  let pointerX = 0;
  let pointerY = 0;
  let frame = null;
  let lastFrameTime = null;

  function placeDot(dot, x, y) {
    if (dot.x === x && dot.y === y) return;

    dot.x = x;
    dot.y = y;
    dot.element.style.transform = `translate(${x}px, ${y}px) scale(${dot.scale})`;
  }

  function animate(time) {
    // Use elapsed time so the trail has similar drag on faster displays.
    const frameDuration = 1000 / 60;
    const elapsed = lastFrameTime === null ? frameDuration : time - lastFrameTime;
    const follow = 1 - Math.pow(0.6, elapsed / frameDuration);
    lastFrameTime = time;

    frame = null;
    let x = pointerX;
    let y = pointerY;
    let moving = false;

    dots.forEach((dot, index) => {
      if (index > 0) {
        x = dot.x + (x - dot.x) * follow;
        y = dot.y + (y - dot.y) * follow;
      }
      if (Math.abs(x - pointerX) < 0.25 && Math.abs(y - pointerY) < 0.25) {
        x = pointerX;
        y = pointerY;
      } else {
        moving = true;
      }
      placeDot(dot, x, y);
    });

    if (moving) frame = requestAnimationFrame(animate);
    else lastFrameTime = null;
  }

  function hideCursor() {
    cursor.hidden = true;
    document.documentElement.classList.remove("custom-cursor-active");
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    lastFrameTime = null;
  }

  function trackPointer(event) {
    if (!motionAllowed.matches || event.pointerType === "touch") {
      hideCursor();
      return;
    }

    pointerX = event.clientX;
    pointerY = event.clientY;

    if (cursor.hidden) {
      dots.forEach((dot) => placeDot(dot, pointerX, pointerY));
      cursor.hidden = false;
      document.documentElement.classList.add("custom-cursor-active");
    } else if (frame === null) {
      frame = requestAnimationFrame(animate);
    }
  }

  window.addEventListener("pointermove", trackPointer, { passive: true });
  document.documentElement.addEventListener("pointerleave", hideCursor);
  document.addEventListener("pointercancel", hideCursor);
  window.addEventListener("blur", hideCursor);
  document.addEventListener("visibilitychange", hideCursor);
  motionAllowed.addEventListener("change", hideCursor);
}
