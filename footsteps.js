/* Walking footprints with a name banner, like on an enchanted map. */

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  return el;
}

/**
 * Starts a group of walkers inside an <svg> and returns a function that stops them.
 * Each walker: { name, path: [[x, y], ...], speed (pixels per second) }
 * The path is a loop: after the last point the walker returns to the first.
 */
function startWalkers(svg, walkers) {
  const layer = svgEl("g");
  svg.appendChild(layer);

  const people = walkers.map((walker) => {
    const label = svgEl("g");
    const width = walker.name.length * 9 + 24;
    label.appendChild(svgEl("rect", {
      x: -width / 2, y: -46, width, height: 24, rx: 4,
      fill: "#f3e4bb", stroke: "#3b2412", "stroke-width": 1.5,
    }));
    const text = svgEl("text", {
      x: 0, y: -29, "text-anchor": "middle", "font-size": 17, class: "map-text",
    });
    text.textContent = walker.name;
    label.appendChild(text);
    layer.appendChild(label);

    return {
      path: walker.path,
      speed: walker.speed || 45,
      label,
      x: walker.path[0][0],
      y: walker.path[0][1],
      target: 1 % walker.path.length,
      sinceStep: 0,
      leftFoot: true,
    };
  });

  function dropPrint(person, angle) {
    const side = person.leftFoot ? -7 : 7;
    person.leftFoot = !person.leftFoot;

    const placed = svgEl("g", {
      transform: `translate(${person.x} ${person.y}) rotate(${angle + 90}) translate(${side} 0)`,
    });
    const print = svgEl("g", { class: "print", fill: "#3b2412" });
    print.appendChild(svgEl("ellipse", { cx: 0, cy: -4, rx: 4.5, ry: 7 }));
    print.appendChild(svgEl("ellipse", { cx: 0, cy: 7, rx: 3.5, ry: 3.5 }));
    print.addEventListener("animationend", () => placed.remove());
    placed.appendChild(print);
    layer.insertBefore(placed, layer.firstChild); // prints stay under the banners
  }

  let last = performance.now();
  let frame = requestAnimationFrame(tick);

  function tick(now) {
    const seconds = Math.min((now - last) / 1000, 0.1);
    last = now;

    for (const person of people) {
      const [tx, ty] = person.path[person.target];
      const dx = tx - person.x;
      const dy = ty - person.y;
      const distance = Math.hypot(dx, dy);
      const move = person.speed * seconds;

      if (distance <= move) {
        person.x = tx;
        person.y = ty;
        person.target = (person.target + 1) % person.path.length;
      } else {
        person.x += (dx / distance) * move;
        person.y += (dy / distance) * move;
        person.sinceStep += move;
        if (person.sinceStep >= 18) {
          person.sinceStep = 0;
          dropPrint(person, Math.atan2(dy, dx) * 180 / Math.PI);
        }
      }
      person.label.setAttribute("transform", `translate(${person.x} ${person.y})`);
    }
    frame = requestAnimationFrame(tick);
  }

  return () => {
    cancelAnimationFrame(frame);
    layer.remove();
  };
}
