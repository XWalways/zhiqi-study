(() => {
  'use strict';

  const visuals = new Map(window.STUDY_CONTENT.chapter.visuals.map(visual => [visual.type, visual]));
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  const escape = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
  const width = 720;
  const ink = 'var(--heading)';
  const accent = 'var(--accent)';
  const line = 'var(--line)';
  const label = (x, y, value, size = 15, color = ink, attrs = '') =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${color}"${attrs ? ' ' + attrs : ''}>${escape(value)}</text>`;
  const box = (x, y, w, h, fill = 'var(--surface-subtle)') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${fill}" stroke="var(--accent-line)"/>`;
  const segment = (x1, y1, x2, y2, stroke, attributes = '') =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="2" ${attributes}/>`;
  const part = (id, markup) => `<g data-part="${escape(id)}">${markup}</g>`;

  function sequence(diagram, arrow) {
    const { lanes, events } = diagram;
    const height = 86 + events.length * 49;
    const laneX = index => 108 + index * (width - 216) / (lanes.length - 1);
    const laneWidth = lanes.length > 4 ? 116 : lanes.length <= 3
      ? Math.max(140, Math.min(168, Math.ceil(Math.max(...lanes.map(n => textWidth(n, 15))) + 24)))
      : 140;
    const heads = lanes.map((name, i) => {
      const x = laneX(i);
      return box(x - laneWidth / 2, 12, laneWidth, 32, 'var(--accent-soft)') + label(x, 33, name) +
        segment(x, 45, x, height - 12, line, 'stroke-dasharray="4 5"');
    }).join('');
    const messages = events.map((event, i) => {
      const y = 73 + 49 * i;
      const from = laneX(event.from);
      const to = laneX(event.to);
      const dir = Math.sign(to - from);
      const end = event.lost ? (from + to) / 2 : to - 4 * dir;
      const marker = event.lost ? 'stroke-dasharray="7 5"' :
        `marker-end="url(#${arrow})" ${event.twoWay ? `marker-start="url(#${arrow})"` : ''}`;
      const cross = event.lost
        ? label(end, y + 13, '×', 20, accent, 'dominant-baseline="central" class="diagram-halo"')
        : '';
      return part(i + 1, label((from + to) / 2, y - 6, event.label, 14, ink, 'class="diagram-halo"') +
        segment(from + 4 * dir, y + 7, end, y + 13, accent, marker) + cross);
    }).join('');
    return { height, content: heads + messages };
  }

  const textWidth = (value, size) => [...String(value || '')].reduce((sum, ch) =>
    sum + (ch.charCodeAt(0) > 255 ? size : size * 0.56), 0);

  function graph(diagram, arrow) {
    const nodeWidth = new Map(diagram.nodes.map(node => {
      const needed = Math.ceil(Math.max(textWidth(node.title, 15), textWidth(node.note, 12)) + 24);
      const rowGaps = diagram.nodes
        .filter(other => other.id !== node.id && Math.abs(other.y - node.y) < 36)
        .map(other => Math.abs(other.x - node.x));
      const minGap = rowGaps.length ? Math.min(...rowGaps) : Infinity;
      const edgeMax = 2 * Math.min(node.x - 4, width - 4 - node.x);
      let w = Math.max(140, Math.min(164, needed));
      if (minGap < 192) {
        w = Math.max(116, Math.min(Math.max(122, needed), minGap - 46));
      }
      return [node.id, Math.max(108, Math.min(w, edgeMax))];
    }));
    const nodes = new Map(diagram.nodes.map(node => [node.id, node]));
    const links = diagram.links.map((link, i) => {
      const from = nodes.get(link.from);
      const to = nodes.get(link.to);
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const fromHalf = nodeWidth.get(from.id) / 2;
      const toHalf = nodeWidth.get(to.id) / 2;
      const rStart = Math.min(dx ? fromHalf / Math.abs(dx) : Infinity, dy ? 25 / Math.abs(dy) : Infinity, .47);
      const rEnd = Math.min(dx ? toHalf / Math.abs(dx) : Infinity, dy ? 25 / Math.abs(dy) : Infinity, .47);
      const attributes = [
        link.dashed ? 'stroke-dasharray="6 5"' : '',
        link.directed ? `marker-end="url(#${arrow})"` : '',
        link.twoWay ? `marker-start="url(#${arrow})"` : '',
      ].join(' ');
      let lx = (from.x + to.x) / 2;
      let ly = (from.y + to.y) / 2 - 9;
      if (dx === 0) {
        lx = from.x + (from.x < width / 2 ? 46 : -46);
        ly = (from.y + to.y) / 2 + 5;
      } else if (dy !== 0) {
        const sx = dx < 0 ? -dx : dx;
        const sy = dx < 0 ? -dy : dy;
        const len = Math.hypot(sx, sy);
        lx += (sy / len) * 60;
        ly = (from.y + to.y) / 2 - 14;
      }
      return part(`edge-${i + 1}`, segment(from.x + dx * rStart, from.y + dy * rStart, to.x - dx * rEnd,
        to.y - dy * rEnd, link.dashed ? 'var(--muted)' : accent, attributes) +
        (link.label ? label(lx, ly, link.label, 13, 'var(--text)', 'class="diagram-halo"') : ''));
    }).join('');
    const boxes = diagram.nodes.map(node => {
      const w = nodeWidth.get(node.id);
      return part(node.id, box(node.x - w / 2, node.y - 24, w, 48,
        node.emphasis ? 'var(--accent-soft)' : undefined) +
        label(node.x, node.y + (node.note ? -3 : 5), node.title) +
        (node.note ? label(node.x, node.y + 14, node.note, 12, 'var(--muted)') : ''));
    }).join('');
    return { height: Math.max(...diagram.nodes.map(node => node.y)) + 40, content: links + boxes };
  }

  function strips(diagram) {
    const start = diagram.rows.some(row => row.name) ? 129 : 14;
    const available = width - start - 14;
    const content = diagram.rows.map((row, i) => {
      const y = 14 + i * 57;
      const weights = row.fields.map(field => Math.max(0.5, Number(field.weight) || 1));
      const total = weights.reduce((sum, w) => sum + w, 0);
      let x = start;
      const blocks = row.fields.map((field, j) => {
        const size = weights[j] * available / total;
        const fontSize = size < 58 ? 11 : size < 74 ? 12 : 14;
        const block = box(x + 2, y, size - 4, 40, field.emphasis ? 'var(--accent-soft)' : undefined) +
          label(x + size / 2, y + (field.note ? 16 : 25), field.label, fontSize) +
          (field.note ? label(x + size / 2, y + 34, field.note, size < 58 ? 10 : 11, 'var(--muted)') : '');
        x += size;
        return part(`${i + 1}-${j + 1}`, block);
      }).join('');
      return (row.name ? label(64, y + 25, row.name, 14) : '') + blocks;
    }).join('');
    return { height: 14 + diagram.rows.length * 57, content };
  }

  function plot(diagram) {
    const { maxX, maxY, series, xLabel, yLabel, ticks, gridX } = diagram;
    const isScatterOnly = series.length > 0 && series.every(curve => curve.scatter);
    const [left, top, right, bottom] = isScatterOnly ? [245, 28, 475, 258] : [65, 32, 675, 215];
    const plotHeight = isScatterOnly ? 304 : 284;
    const legendY = isScatterOnly ? 290 : 262;
    const palette = [accent, 'var(--mv-c2)', 'var(--mv-c3)'];
    const x = value => left + value * (right - left) / maxX;
    const y = value => bottom - value * (bottom - top) / maxY;
    const axes = isScatterOnly
      ? `<rect x="${left}" y="${top}" width="${right - left}" height="${bottom - top}" fill="none" stroke="${line}"/>` +
        label((left + right) / 2, 17, yLabel, 13) +
        `<text x="${right + 12}" y="${(top + bottom) / 2 + 4}" text-anchor="start" font-size="13" fill="${ink}">${escape(xLabel)}</text>`
      : segment(left, top, left, bottom, line) + segment(left, bottom, right, bottom, line) +
        label(left + 20, 21, yLabel, 13) +
        `<text x="${right}" y="266" text-anchor="end" font-size="13" fill="${ink}">${escape(xLabel)}</text>`;
    const customGridX = Array.isArray(gridX)
      ? gridX.map(value => segment(x(value), top, x(value), bottom, line, 'stroke-dasharray="3 5"')).join('')
      : '';
    const marks = customGridX + (ticks || []).map(([axis, value, text]) => {
      const isOrigin = isScatterOnly && String(text) === '0';
      const guideStyle = isOrigin ? '' : 'stroke-dasharray="3 5"';
      const guideColor = isOrigin ? 'var(--control-line)' : line;
      if (axis === 'x') {
        const vline = Array.isArray(gridX) ? '' : segment(x(value), top, x(value), bottom, guideColor, guideStyle);
        return vline + label(x(value), bottom + 19, text, 12);
      }
      return segment(left, y(value), right, y(value), guideColor, guideStyle) + label(left - 24, y(value) + 4, text, 12);
    }).join('');
    const curves = series.map((curve, i) => {
      const stroke = palette[i % palette.length];
      const lx = (isScatterOnly ? (left + right) / 2 - 48 : left) + i * 175;
      const points = curve.points.map(([a, b]) => [x(a), y(b)]);
      const seriesMarks = curve.scatter
        ? points.map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="5.5" fill="${stroke}" stroke="var(--surface-subtle)" stroke-width="1.5"/>`).join('')
        : `<polyline fill="none" stroke="${stroke}" stroke-width="3" points="${points.map(point => point.join(',')).join(' ')}"/>`;
      const legendMark = curve.scatter
        ? `<circle cx="${lx + 10}" cy="${legendY}" r="4.5" fill="${stroke}"/>`
        : `<line x1="${lx}" y1="${legendY}" x2="${lx + 20}" y2="${legendY}" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`;
      return part(i + 1, seriesMarks + legendMark +
        `<text x="${lx + 27}" y="${legendY + 4}" text-anchor="start" font-size="13" fill="${stroke}">${escape(curve.label)}</text>`);
    }).join('');
    return { height: plotHeight, content: axes + marks + curves };
  }

  const draw = { sequence, graph, strips, plot };
  function diagramMarkup(visual) {
    const arrow = `${visual.type}-arrow`;
    const { height, content } = draw[visual.diagram.kind](visual.diagram, arrow);
    return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${escape(visual.title)}">
      <defs><marker id="${arrow}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6"
        markerHeight="6" orient="auto-start-reverse"><path d="M0 0l10 5-10 5z" fill="${accent}"/></marker></defs>
      ${content}</svg>`;
  }

  for (const container of document.querySelectorAll('[data-micro-visual^="net-"]')) {
    const visual = visuals.get(container.dataset.microVisual);
    const header = element('div', 'inline-visual-header');
    header.append(
      element('span', 'inline-visual-badge', visual.steps?.length ? '交互图解' : '图解示意'),
      element('h4', '', visual.title),
      element('p', '', visual.caption),
    );
    const diagram = element('div', 'network-diagram micro-panel');
    if (visual.wide) diagram.classList.add('is-wide');
    diagram.tabIndex = 0;
    diagram.setAttribute('role', 'region');
    diagram.setAttribute('aria-label', visual.title);
    header.append(element('p', 'diagram-scroll-hint', '左右滑动查看完整图解。'));
    diagram.innerHTML = diagramMarkup(visual);
    container.append(header, diagram);
    if (!visual.steps?.length) continue;

    const controls = element('div', 'network-steps');
    const buttons = element('div', 'button-row');
    const description = element('p');
    description.setAttribute('aria-live', 'polite');
    const parts = diagram.querySelectorAll('[data-part]');
    const stepButtons = visual.steps.map((step, index) => {
      const button = element('button', 'button button-secondary', step.label);
      button.type = 'button';
      button.addEventListener('click', () => showStep(index));
      buttons.append(button);
      return button;
    });
    function showStep(index) {
      const step = visual.steps[index];
      stepButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      parts.forEach(part => part.classList.toggle('is-active', step.parts.includes(part.dataset.part)));
      description.textContent = step.detail;
    }
    diagram.classList.add('is-stepping');
    controls.append(buttons, description);
    container.append(controls);
    showStep(0);
  }
})();
