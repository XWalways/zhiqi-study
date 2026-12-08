(function () {
  'use strict';

  function ringTrace(capacity, commands) {
    const slots = Array(capacity).fill(null);
    let front = 0;
    let rear = 0;
    const steps = [];
    const record = (text) => steps.push({
      text,
      rows: [
        ['下标', ...slots.map((_, i) => String(i))],
        ['记录', ...slots.map(value => value ?? '空')],
        ['指针', ...slots.map((_, i) => [i === front && 'front', i === rear && 'rear'].filter(Boolean).join(' / ') || '—')],
      ],
    });
    record('空队列：队首 front 和下一可写位置 rear 都是 0。');
    for (const [operation, value] of commands) {
      if (operation === 'push') {
        const next = (rear + 1) % capacity;
        if (next === front) {
          record(`加入 ${value} 失败：rear 的下一格是 front，保留一个空位。`);
          continue;
        }
        const written = rear;
        slots[rear] = value;
        rear = next;
        record(`把 ${value} 写入槽 ${written}，rear 前进到 ${rear}。`);
      } else if (front === rear) {
        record('出队失败：front 和 rear 相等。');
      } else {
        const removed = slots[front];
        slots[front] = null;
        front = (front + 1) % capacity;
        record(`取出 ${removed}，front 前进到 ${front}。`);
      }
    }
    return steps;
  }

  function prefixTable(pattern) {
    const prefix = Array(pattern.length).fill(0);
    for (let i = 1, j = 0; i < pattern.length; i++) {
      while (j > 0 && pattern[i] !== pattern[j]) j = prefix[j - 1];
      if (pattern[i] === pattern[j]) j++;
      prefix[i] = j;
    }
    return prefix;
  }

  function kmpTrace(text, pattern) {
    const prefix = prefixTable(pattern);
    const steps = [];
    const matches = [];
    const record = (label, i, j) => steps.push({
      text: label,
      rows: [
        ['主串 T', ...Array.from(text, (value, index) => index === i ? `→${value}` : value)],
        ['对齐 P', ...Array.from({length: text.length}, (_, index) => {
          const pos = index - (i - j);
          return pattern[pos] === undefined || pos < 0 ? '—' : pos === j ? `→${pattern[pos]}` : pattern[pos];
        })],
        ['下标', ...Array.from(text, (_, index) => index === i ? `i=${index}` : String(index))],
      ],
      matches: [...matches],
    });
    if (pattern.length === 0) {
      matches.push(0);
      record('按本节接口约定，空模式从位置 0 匹配。', 0, 0);
      return { prefix, steps, matches };
    }
    record('先从主串和模式的首个字符开始。', 0, 0);
    for (let i = 0, j = 0; i < text.length; i++) {
      while (j > 0 && text[i] !== pattern[j]) {
        const previous = j;
        j = prefix[j - 1];
        record(`T[${i}] 与 P[${previous}] 不匹配。i 不动，j 由 ${previous} 回退到 ${j}。`, i, j);
      }
      if (text[i] === pattern[j]) {
        if (j + 1 === pattern.length) {
          matches.push(i + 1 - pattern.length);
          record(`匹配完成，起点为 ${matches.at(-1)}。下一轮保留长度为 ${prefix[j]} 的重叠部分。`, i, j);
          j = prefix[j];
        } else {
          record(`T[${i}] 与 P[${j}] 都是 ${text[i]}。两个位置各前进一格。`, i, j);
          j++;
        }
      } else {
        record(`T[${i}] 与模式首字符不相等。j 保持 0，只推进 i。`, i, j);
      }
    }
    return { prefix, steps, matches };
  }

  const traversalGraph = {
    vertices: [['A', 72, 102], ['B', 200, 46], ['C', 200, 158], ['D', 328, 102], ['E', 432, 102]],
    edges: [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D']],
  };

  function traverse(graph, start, breadthFirst) {
    const adjacency = new Map(graph.vertices.map(([key]) => [key, []]));
    for (const [u, v] of graph.edges) {
      adjacency.get(u).push(v);
      adjacency.get(v).push(u);
    }
    adjacency.forEach(neighbors => neighbors.sort());
    const seen = new Set();
    const order = [];
    const steps = [];
    const record = (text, current, frontier) => steps.push({
      text, graph, current, visited: [...order],
      rows: [['已访问', ...order], [breadthFirst ? '队列（首在左）' : '递归栈（顶在右）', ...frontier]],
    });
    if (breadthFirst) {
      const queue = [start];
      seen.add(start);
      record(`从 ${start} 开始，它第一个进入队列。`, start, queue);
      while (queue.length) {
        const node = queue.shift();
        order.push(node);
        for (const neighbor of adjacency.get(node)) {
          if (!seen.has(neighbor)) {
            seen.add(neighbor);
            queue.push(neighbor);
          }
        }
        record(`访问 ${node}，把首次发现的邻居依次放到队尾。`, node, queue);
      }
    } else {
      const stack = [];
      function visit(node) {
        seen.add(node);
        order.push(node);
        stack.push(node);
        record(`沿边进入 ${node}。处理完它的未访问邻居后才返回。`, node, stack);
        for (const neighbor of adjacency.get(node)) {
          if (!seen.has(neighbor)) visit(neighbor);
        }
        stack.pop();
        record(`${node} 的邻居已检查，退回${stack.length ? stack.at(-1) : '起点外'}。`, stack.at(-1), stack);
      }
      visit(start);
    }
    const unreached = [...adjacency.keys()].filter(node => !seen.has(node));
    if (unreached.length) record(`${unreached.join('、')} 从 ${start} 不可达。全图遍历需从未访问点继续。`, null, []);
    return { order, steps };
  }

  function dijkstraTrace(graph, start) {
    const keys = graph.vertices.map(([key]) => key);
    const distance = Object.fromEntries(keys.map(key => [key, key === start ? 0 : Infinity]));
    const predecessor = {};
    const settled = new Set();
    const steps = [];
    const record = (text, current) => steps.push({
      text, graph, current, visited: [...settled],
      rows: [
        ['顶点', ...keys],
        ['d', ...keys.map(key => Number.isFinite(distance[key]) ? distance[key] : '∞')],
        ['前驱', ...keys.map(key => predecessor[key] ?? '—')],
        ['已确定', ...keys.map(key => settled.has(key) ? '是' : '待定')],
      ],
    });
    record(`源点 ${start} 的距离为 0，其余先记为 ∞。`, start);
    while (settled.size < keys.length) {
      let current;
      for (const key of keys) {
        if (!settled.has(key) && distance[key] < (current === undefined ? Infinity : distance[current])) current = key;
      }
      if (current === undefined) {
        record('没有剩余的有限候选。未确定的顶点不可达。');
        break;
      }
      settled.add(current);
      const changes = [];
      for (const [u, v, weight] of graph.edges) {
        if (u !== current || settled.has(v)) continue;
        const candidate = distance[u] + weight;
        if (candidate < distance[v]) {
          distance[v] = candidate;
          predecessor[v] = u;
          changes.push(`${v} → ${candidate}`);
        }
      }
      record(`确定 ${current} 的最短距离 ${distance[current]}。${changes.length ? `放松后的更新为 ${changes.join('，')}。` : '邻边没有带来更短距离。'}`, current);
    }
    return { distance, predecessor, steps };
  }

  function quickTrace(input) {
    const values = [...input];
    const steps = [];
    const record = (text, pivot, lo, hi) => steps.push({
      text,
      rows: [
        ['下标', ...values.map((_, i) => String(i))],
        ['数据', ...values],
        ['状态', ...values.map((_, i) => i === pivot ? '枢轴' : i >= lo && i <= hi ? '本轮区间' : '—')],
      ],
    });
    record('每次取活动区间末项作为枢轴。', -1, 0, values.length - 1);
    function sort(lo, hi) {
      if (lo >= hi) return;
      let write = lo;
      const pivot = values[hi];
      record(`开始划分 [${lo},${hi}]，枢轴为 ${pivot}。`, hi, lo, hi);
      for (let scan = lo; scan < hi; scan++) {
        if (values[scan] < pivot) {
          const small = values[scan];
          [values[write], values[scan]] = [values[scan], values[write]];
          record(`把 ${small} 放到小键区末尾（下标 ${write}）。`, hi, lo, hi);
          write++;
        } else {
          record(`下标 ${scan} 的值为 ${values[scan]}，留在不小于枢轴的一侧。`, hi, lo, hi);
        }
      }
      [values[write], values[hi]] = [values[hi], values[write]];
      record(`枢轴放在下标 ${write}。继续处理其左右区间。`, write, lo, hi);
      sort(lo, write - 1);
      sort(write + 1, hi);
    }
    sort(0, values.length - 1);
    record('所有区间都已处理，整表有序。', -1, 0, -1);
    return { values, steps };
  }

  function avlTrace(pattern) {
    const layouts = {
      LL: [30, 20, 10],
      RR: [10, 20, 30],
      LR: [30, 10, 20],
      RL: [10, 30, 20],
    };
    const [a, b, c] = layouts[pattern];
    const root = String(a);
    const child = String(b);
    const added = String(c);
    const sides = { L: -1, R: 1 };
    const firstX = 253 + 116 * sides[pattern[0]];
    const secondX = firstX + 49 * sides[pattern[1]];
    const steps = [
      {text: `先插入 ${a}。`, graph: { vertices: [[root, 253, 37]], edges: [] }, current: root},
      {
        text: `按搜索树次序把 ${b} 插到 ${a} 的${pattern[0] === 'L' ? '左' : '右'}边。`,
        graph: { vertices: [[root, 253, 37], [child, firstX, 103]], edges: [[root, child]] },
        current: child,
      },
      {
        text: `插入 ${c} 后，${a} 的两侧高度差为 2。沿新结点方向读到 ${pattern}。`,
        graph: { vertices: [[root, 253, 37], [child, firstX, 103], [added, secondX, 169]], edges: [[root, child], [child, added]] },
        current: root,
      },
    ];
    if (pattern[0] !== pattern[1]) {
      const lastX = firstX + 49 * sides[pattern[0]];
      steps.push({
        text: `先对孩子 ${b} ${pattern === 'LR' ? '左旋' : '右旋'}，把折线整理成单侧。`,
        graph: { vertices: [[root, 253, 37], [added, firstX, 103], [child, lastX, 169]], edges: [[root, added], [added, child]] },
        current: added,
      });
    }
    steps.push({
      text: `对旧根 ${a} ${pattern[0] === 'L' ? '右旋' : '左旋'}。20 成根，10 和 30 分别是左右孩子。`,
      graph: {vertices: [['20', 253, 37], ['10', 137, 112], ['30', 369, 112]], edges: [['20', '10'], ['20', '30']]},
      current: '20',
    });
    return steps;
  }

  const btreeCases = {
    split: [
      ['根页原有两个键，已到 3 阶 B 树的上限。', '[10,30]', '无', '无'],
      ['插入 20，出现 3 个键，需要分裂。', '[10,20,30]', '无', '无'],
      ['中间键 20 成为新根，原页拆出两页。', '[20]', '[10]', '[30]'],
    ],
    borrow: [
      ['准备删 10。右兄弟有两个键，可以借一个。', '[20]', '[10]', '[30,40]'],
      ['删除后左页下溢。先把父的分隔键 20 下移。', '待填', '[20]', '[30,40]'],
      ['将 30 提升作新分隔，留下 40 在右页。', '[30]', '[20]', '[40]'],
    ],
    merge: [
      ['准备删 10。右兄弟只剩下界允许的一个键。', '[20]', '[10]', '[30]'],
      ['无法借位，把左空页、父分隔键和右页合并。', '空', '[20,30]', '已合并'],
      ['原根为空，用唯一孩子作根，整棵树减少一层。', '[20,30]', '无', '无'],
    ],
  };

  function btreeTrace(kind) {
    return btreeCases[kind].map(([text, root, left, right]) => ({
      text, rows: [['父页', root], ['左孩子', left], ['右孩子', right]],
    }));
  }

  const shortestGraph = {
    vertices: [['A', 66, 102], ['B', 206, 40], ['C', 206, 164], ['D', 352, 102], ['E', 444, 154]],
    edges: [['A', 'B', 1], ['B', 'C', 2], ['A', 'C', 6], ['C', 'D', 3], ['B', 'D', 8]],
    directed: true,
  };

  const demos = {
    'ring-queue': {
      title: '循环队列回绕、判满和判空',
      create: () => ringTrace(5, [
        ['push', 'A'], ['push', 'B'], ['push', 'C'], ['push', 'D'], ['push', 'X'],
        ['pop'], ['push', 'E'], ['pop'], ['push', 'F'], ['pop'], ['pop'], ['pop'], ['pop'], ['pop'],
      ]),
    },
    kmp: {
      title: '在主串里对齐模式',
      choices: [['ABABABAC', '一次回退后命中'], ['ABABAXABABAC', '连续回退后命中']],
      create: (text) => kmpTrace(text, 'ABABAC').steps,
    },
    avl: {
      title: '识别失衡路径并旋转',
      choices: [['LL', 'LL 型'], ['RR', 'RR 型'], ['LR', 'LR 型'], ['RL', 'RL 型']],
      create: avlTrace,
    },
    traversal: {
      title: '比较 DFS 递归栈与 BFS 队列',
      choices: [['dfs', '深度优先 DFS'], ['bfs', '广度优先 BFS']],
      create: mode => traverse(traversalGraph, 'A', mode === 'bfs').steps,
    },
    dijkstra: {
      title: '确定当前最近点并放松邻边',
      create: () => dijkstraTrace(shortestGraph, 'A').steps,
    },
    btree: {
      title: 'B 树的分裂、借位和合并',
      choices: [['split', '插入后分裂'], ['borrow', '删除后向右借位'], ['merge', '删除后合并']],
      create: btreeTrace,
    },
    quicksort: {
      title: '一趟一趟看快排的活动区间',
      choices: [['plain', '一般输入'], ['duplicates', '重复键'], ['sorted', '已升序']],
      create: mode => quickTrace(
        mode === 'duplicates' ? [4, 2, 4, 1, 4] : mode === 'sorted' ? [1, 2, 3, 4, 5] : [6, 2, 7, 1, 4]
      ).steps,
    },
  };

  if (typeof module !== 'undefined') {
    module.exports = { ringTrace, prefixTable, kmpTrace, traverse, dijkstraTrace, quickTrace, avlTrace, btreeTrace };
  }
  if (typeof document === 'undefined') return;

  const html = (name, text) => {
    const element = document.createElement(name);
    if (text !== undefined) element.textContent = text;
    return element;
  };

  function svg(name, attributes, text) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function drawGraph(step) {
    const { vertices, edges, directed } = step.graph;
    const frame = svg('svg', {
      viewBox: '0 0 500 205',
      role: 'img',
      'aria-label': vertices.map(([name]) => name).join('、') + ' 的连接状态',
    });
    const point = new Map(vertices.map(([name, x, y]) => [name, [x, y]]));
    const r = 20;
    for (const [u, v, weight] of edges) {
      const [x1, y1] = point.get(u);
      const [x2, y2] = point.get(v);
      const length = Math.hypot(x2 - x1, y2 - y1) || 1;
      const dx = (x2 - x1) / length;
      const dy = (y2 - y1) / length;
      const startX = x1 + dx * r;
      const startY = y1 + dy * r;
      const tipX = x2 - dx * (directed ? r + 2 : r);
      const tipY = y2 - dy * (directed ? r + 2 : r);
      const active = step.current === u || step.current === v;
      const stroke = active ? 'var(--accent)' : 'var(--control-line)';
      frame.append(svg('line', {
        x1: startX.toFixed(1),
        y1: startY.toFixed(1),
        x2: tipX.toFixed(1),
        y2: tipY.toFixed(1),
        stroke,
        'stroke-width': active ? 2.4 : 1.8,
        'stroke-linecap': 'round',
      }));
      if (directed) {
        const bx = tipX - 9 * dx;
        const by = tipY - 9 * dy;
        const p1 = `${(bx + 4.2 * dy).toFixed(1)},${(by - 4.2 * dx).toFixed(1)}`;
        const p2 = `${tipX.toFixed(1)},${tipY.toFixed(1)}`;
        const p3 = `${(bx - 4.2 * dy).toFixed(1)},${(by + 4.2 * dx).toFixed(1)}`;
        frame.append(svg('polygon', { points: `${p1} ${p2} ${p3}`, fill: stroke }));
      }
      if (weight !== undefined) {
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const nx = -dy;
        const ny = dx;
        // Push weight label gently away from the center of the graph so it never crowds chords
        const side = (mx - 206) * nx + (my - 102) * ny >= 0 ? 1 : -1;
        const wx = mx + nx * 16 * side;
        const wy = my + ny * 16 * side;
        frame.append(svg('rect', {
          x: (wx - 11).toFixed(1),
          y: (wy - 10).toFixed(1),
          width: 22,
          height: 20,
          rx: 6,
          fill: 'var(--surface)',
          stroke: 'var(--line)',
          'stroke-width': 1,
        }));
        frame.append(svg('text', {
          x: wx.toFixed(1),
          y: (wy + 4.5).toFixed(1),
          fill: active ? 'var(--accent)' : 'var(--heading)',
          'text-anchor': 'middle',
          'font-size': 13,
          'font-weight': 650,
        }, weight));
      }
    }
    for (const [name, x, y] of vertices) {
      const current = step.current === name;
      const visited = step.visited?.includes(name);
      if (current) {
        frame.append(svg('circle', {
          cx: x, cy: y, r: r + 5,
          fill: 'none',
          stroke: 'var(--accent-line)',
          'stroke-width': 2,
          opacity: 0.75,
        }));
      }
      frame.append(svg('circle', {
        cx: x, cy: y, r,
        fill: current ? 'var(--accent-soft)' : visited ? 'var(--surface-subtle)' : 'var(--surface)',
        stroke: current || visited ? 'var(--accent)' : 'var(--control-line)',
        'stroke-width': current ? 2.6 : visited ? 1.8 : 1.4,
        'stroke-dasharray': visited && !current ? '4 2.5' : 'none',
      }));
      frame.append(svg('text', {
        x,
        y: y + 5.5,
        'text-anchor': 'middle',
        fill: current ? 'var(--accent)' : 'var(--heading)',
        'font-weight': current ? 700 : 620,
      }, name));
    }
    return frame;
  }

  function drawRows(rows) {
    const table = html('table');
    table.className = 'ds-diagram-table';
    const body = html('tbody');
    for (const [label, ...values] of rows) {
      const row = html('tr');
      const head = html('th', label);
      head.scope = 'row';
      row.append(head, ...values.map(value => {
        const text = String(value);
        const cell = html('td', text);
        if (
          text.includes('→') ||
          text.includes('front') ||
          text.includes('rear') ||
          text === '枢轴' ||
          (label === '已确定' && text === '是')
        ) {
          cell.className = 'ds-highlight';
        } else if (text === '本轮区间') {
          cell.className = 'ds-range-cell';
        }
        return cell;
      }));
      body.append(row);
    }
    table.append(body);
    return table;
  }

  function mount(container, demo) {
    const panel = html('section');
    panel.className = 'micro-visual ds-visual';
    const header = html('div');
    header.className = 'inline-visual-header';
    const badge = html('span', '交互演示');
    badge.className = 'inline-visual-badge';
    const heading = html('h4', demo.title);
    header.append(badge, heading);
    panel.append(header);

    const toolbar = html('div');
    toolbar.className = 'ds-demo-toolbar';

    let selector;
    if (demo.choices) {
      const label = html('label', '演示案例');
      selector = html('select');
      for (const [key, name] of demo.choices) {
        const option = html('option', name);
        option.value = key;
        selector.append(option);
      }
      label.append(selector);
      toolbar.append(label);
    }

    const navigation = html('div');
    navigation.className = 'button-row ds-demo-controls';
    const back = html('button', '上一步');
    const next = html('button', '下一步');
    const reset = html('button', '重置');
    for (const button of [back, next, reset]) {
      button.type = 'button';
      button.className = 'button button-secondary';
      navigation.append(button);
    }
    toolbar.append(navigation);

    const status = html('p');
    status.className = 'ds-demo-status';
    status.setAttribute('role', 'status');
    const stepBadge = html('span');
    stepBadge.className = 'ds-step-badge';
    const stepText = html('span');
    status.append(stepBadge, stepText);

    const picture = html('div');
    picture.className = 'scan-diagram ds-demo-picture';
    picture.tabIndex = 0;
    picture.setAttribute('role', 'region');
    picture.setAttribute('aria-label', demo.title);
    const hint = html('p', '左右滑动查看完整图表。');
    hint.className = 'diagram-scroll-hint';
    panel.append(toolbar, status, picture, hint);
    container.append(panel);

    let steps, index;
    function render() {
      const step = steps[index];
      stepBadge.textContent = `第 ${index + 1} / ${steps.length} 步`;
      stepText.textContent = step.text;
      back.disabled = index === 0;
      next.disabled = index === steps.length - 1;
      picture.replaceChildren();
      if (step.graph) picture.append(drawGraph(step));
      if (step.rows) picture.append(drawRows(step.rows));
    }
    function start() {
      steps = demo.create(selector?.value);
      index = 0;
      render();
    }
    back.addEventListener('click', () => { index--; render(); });
    next.addEventListener('click', () => { index++; render(); });
    reset.addEventListener('click', start);
    selector?.addEventListener('change', start);
    start();
  }

  function init() {
    for (const container of document.querySelectorAll('[data-micro-visual^="ds-"]')) {
      const demo = demos[container.dataset.microVisual.slice(3)];
      if (demo) mount(container, demo);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
