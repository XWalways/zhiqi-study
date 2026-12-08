(function () {
  'use strict';

  function roundRobin(processes, quantum) {
    const pending = [...processes].sort((a, b) => a.arrival - b.arrival);
    const ready = [];
    const slices = [];
    const finished = new Map();
    let time = 0;
    function admit() {
      while (pending.length && pending[0].arrival <= time) {
        const process = pending.shift();
        ready.push({ ...process, remaining: process.service });
      }
    }
    while (pending.length || ready.length) {
      if (!ready.length && pending[0]?.arrival > time) {
        const end = pending[0].arrival;
        slices.push({ name: '空闲', start: time, end });
        time = end;
      }
      admit();
      const process = ready.shift();
      const start = time;
      const duration = Math.min(quantum, process.remaining);
      time += duration;
      process.remaining -= duration;
      admit();
      if (process.remaining) ready.push(process);
      else finished.set(process.name, time);
      slices.push({ name: process.name, start, end: time, remaining: process.remaining, queue: ready.map(item => item.name) });
    }
    return { slices, finished };
  }

  function replacementTrace(references, frameCount, policy) {
    const frames = Array(frameCount).fill(null);
    const seenAt = Array(frameCount).fill(-1);
    const loadedAt = Array(frameCount).fill(-1);
    let faults = 0;
    return references.map((page, step) => {
      let slot = frames.indexOf(page);
      const hit = slot >= 0;
      let victim = null;
      if (!hit) {
        faults++;
        slot = frames.indexOf(null);
        if (slot === -1) {
          if (policy === 'OPT') {
            const future = frames.map(frame => {
              const next = references.indexOf(frame, step + 1);
              return next === -1 ? Infinity : next;
            });
            slot = future.indexOf(Math.max(...future));
          } else {
            const times = policy === 'FIFO' ? loadedAt : seenAt;
            slot = times.indexOf(Math.min(...times));
          }
          victim = frames[slot];
        }
        frames[slot] = page;
        loadedAt[slot] = step;
      }
      seenAt[slot] = step;
      return { page, frames: [...frames], hit, victim, faults };
    });
  }

  function clockTrace(references, frameCount, improved) {
    const frames = Array.from({ length: frameCount }, () => ({ page: null, referenced: false, dirty: false }));
    const events = [];
    let hand = 0;
    let faults = 0;
    const advance = index => (index + 1) % frameCount;

    for (const [index, reference] of references.entries()) {
      const { page, write } = reference;
      const record = (kind, slot, pass = 0) => {
        events.push({
          kind, slot, pass, page, write, hand, faults, access: index + 1,
          frames: frames.map(frame => ({ ...frame })),
        });
      };
      const hit = frames.findIndex(frame => frame.page === page);
      if (hit !== -1) {
        frames[hit].referenced = true;
        frames[hit].dirty ||= write;
        record('hit', hit);
        continue;
      }

      faults++;
      record('fault', hand);
      let victim = frames.findIndex(frame => frame.page === null);
      if (victim === -1 && !improved) {
        while (frames[hand].referenced) {
          const slot = hand;
          frames[slot].referenced = false;
          hand = advance(hand);
          record('clear', slot, 1);
        }
        victim = hand;
        record('select', victim, 1);
      } else if (victim === -1) {
        for (let pass = 1; victim === -1; pass++) {
          const seekDirty = pass % 2 === 0;
          for (let inspected = 0; inspected < frameCount; inspected++) {
            const slot = hand;
            const frame = frames[slot];
            if (!frame.referenced && frame.dirty === seekDirty) {
              victim = slot;
              record('select', victim, pass);
              break;
            }
            hand = advance(hand);
            if (seekDirty && frame.referenced) {
              frame.referenced = false;
              record('clear', slot, pass);
            } else {
              record('skip', slot, pass);
            }
          }
        }
      }
      if (frames[victim].dirty) record('writeback', victim);
      frames[victim] = { page, referenced: true, dirty: write };
      hand = advance(victim);
      record('load', victim);
    }
    return events;
  }

  function diskRoute(requests, initial, min, max, policy, upward) {
    const pending = [...requests];
    const route = [{ cylinder: initial, kind: '起点' }];
    const service = cylinder => route.push({ cylinder, kind: '服务' });
    const transit = cylinder => route.push({ cylinder, kind: '途经' });
    if (policy === 'FCFS') {
      pending.forEach(service);
    } else if (policy === 'SSTF') {
      while (pending.length) {
        const at = route.at(-1).cylinder;
        pending.sort((a, b) => Math.abs(a - at) - Math.abs(b - at) || a - b);
        service(pending.shift());
      }
    } else {
      const direction = upward ? 1 : -1;
      pending.sort((a, b) => direction * (a - b));
      const ahead = pending.filter(cylinder => direction * (cylinder - initial) >= 0);
      const behind = pending.filter(cylinder => direction * (cylinder - initial) < 0);
      ahead.forEach(service);
      if (behind.length) {
        if (policy === 'SCAN' || policy === 'C-SCAN') {
          const edge = upward ? max : min;
          if (route.at(-1).cylinder !== edge) transit(edge);
        }
        if (policy === 'C-SCAN') {
          route.push({ cylinder: upward ? min : max, kind: '途经', wrap: true });
        } else if (policy === 'C-LOOK') {
          route.push({ cylinder: behind.shift(), kind: '服务', wrap: true });
        } else behind.reverse();
        behind.forEach(service);
      }
    }
    return route.map((event, i) => ({
      ...event,
      movement: i === 0 ? 0 : Math.abs(event.cylinder - route[i - 1].cylinder),
    }));
  }

  const processes = [
    { name: 'A', arrival: 0, service: 5 },
    { name: 'B', arrival: 1, service: 2 },
    { name: 'C', arrival: 2, service: 1 },
  ];
  const pages = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
  const clockReferences = pages.map((page, index) => ({ page, write: [0, 1, 4, 9].includes(index) }));
  const diskRequests = [90, 20, 75, 35];
  const bufferTraces = {
    correct: [
      ['开始', 'X、Y', '0', '2', '空闲', '缓冲满，生产者准备提交 Z。'],
      ['生产者等待空位', 'X、Y', '−1', '2', '空闲', 'P(empty) 阻塞，生产者此时还没有占用 mutex。'],
      ['消费者获得许可', 'X、Y', '−1', '1', '消费者', '消费者执行 P(full) 和 P(mutex)，获得一次取货许可。'],
      ['消费者释放空位', 'Y', '0', '1', '空闲', '取出 X，释放 mutex 后 V(empty)，给生产者保留刚释放的许可。'],
      ['生产者写入 Z', 'Y、Z', '0', '2', '空闲', '生产者继续执行 P(mutex)，放入 Z，释放 mutex 后增加 full。'],
    ],
    reversed: [
      ['开始', 'X、Y', '0', '2', '空闲', '缓冲区已满，生产者准备提交 Z。'],
      ['生产者先锁缓冲', 'X、Y', '−1', '2', '生产者', '生产者先执行 P(mutex)，然后因 P(empty) 阻塞。'],
      ['消费者也阻塞', 'X、Y', '−1', '1', '生产者', '消费者获得物品许可，但在 P(mutex) 阻塞。双方都无法推进。'],
    ],
  };

  function make(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function chart(label, height, contents, width = 620) {
    const frame = make('div', 'scan-diagram');
    frame.tabIndex = 0;
    frame.setAttribute('role', 'region');
    frame.setAttribute('aria-label', label);
    frame.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}"><title>${label}</title>${contents}</svg>`;
    return frame;
  }

  function gantt(slices, end) {
    const endX = 20 + 575 * slices.at(-1).end / end;
    return chart('已运行的 CPU 时间线', 96,
      `<line x1="20" y1="62" x2="595" y2="62" stroke="var(--line)" stroke-width="1.2"/>` +
      slices.map(slice => {
        const x = 20 + 575 * slice.start / end;
        const width = 575 * (slice.end - slice.start) / end;
        const idle = slice.name === '空闲';
        const fill = idle ? 'var(--surface-subtle)' : 'var(--accent-soft)';
        const stroke = idle ? 'var(--control-line)' : 'var(--accent-line)';
        const textFill = idle ? 'var(--muted)' : 'var(--heading)';
        return `<rect x="${x}" y="16" width="${width}" height="42" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>
          <text x="${x + width / 2}" y="42" text-anchor="middle" fill="${textFill}" font-size="14" font-weight="650">${slice.name}</text>
          <line x1="${x}" y1="62" x2="${x}" y2="68" stroke="var(--control-line)" stroke-width="1.2"/>
          <text x="${x}" y="84" text-anchor="middle" fill="var(--muted)" font-size="12.5">${slice.start}</text>`;
      }).join('') +
      `<line x1="${endX}" y1="62" x2="${endX}" y2="68" stroke="var(--control-line)" stroke-width="1.2"/>
       <text x="${endX}" y="84" text-anchor="middle" fill="var(--muted)" font-size="12.5">${slices.at(-1).end}</text>`);
  }

  function clockRing(event, improved) {
    const isThree = event.frames.length === 3;
    const cx = 180;
    const cy = 132;
    const positions = isThree
      ? [[180, 40], [260, 178], [100, 178]]
      : [[180, 40], [292, 132], [180, 224], [68, 132]];
    const [tx, ty] = positions[event.hand];
    const dx = tx - cx;
    const dy = ty - cy;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;
    const startR = Math.abs(ux) > 0.8 ? 46 : 34;
    const endR = Math.abs(ux) > 0.8 ? 63 : (isThree && dy > 0 ? 60 : 60);
    const ax1 = cx + ux * startR;
    const ay1 = cy + uy * startR;
    const ax2 = cx + ux * endR;
    const ay2 = cy + uy * endR;
    const px = -uy;
    const py = ux;
    const arrow = `<path d="M${ax1.toFixed(1)} ${ay1.toFixed(1)} L${ax2.toFixed(1)} ${ay2.toFixed(1)} M${(ax2 - ux * 7 + px * 4).toFixed(1)} ${(ay2 - uy * 7 + py * 4).toFixed(1)} L${ax2.toFixed(1)} ${ay2.toFixed(1)} L${(ax2 - ux * 7 - px * 4).toFixed(1)} ${(ay2 - uy * 7 - py * 4).toFixed(1)}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    const track = isThree
      ? `<circle cx="${cx}" cy="${cy}" r="92" fill="none" stroke="var(--accent-line)" stroke-width="1.8" stroke-dasharray="4 5"/>`
      : `<ellipse cx="${cx}" cy="${cy}" rx="112" ry="92" fill="none" stroke="var(--accent-line)" stroke-width="1.8" stroke-dasharray="4 5"/>`;
    const label = '时钟置换的页框与指针';
    const graphic = chart(label, 264, `
      ${track}
      ${arrow}
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="var(--heading)" font-size="14.5" font-weight="680">指针 → 框 ${event.hand}</text>
      <text x="${cx}" y="${cy + 15}" text-anchor="middle" fill="var(--muted)" font-size="12">按框号循环扫描</text>
      ${event.frames.map((frame, i) => {
        const [x, y] = positions[i];
        const fill = i === event.slot ? 'var(--accent-soft)' : 'var(--surface)';
        const stroke = i === event.hand ? 'var(--accent)' : 'var(--control-line)';
        const bits = `R=${Number(frame.referenced)}${improved ? `  M=${Number(frame.dirty)}` : ''}`;
        return `<rect x="${x - 44}" y="${y - 25}" width="88" height="50" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="${i === event.hand ? 2.4 : 1.2}"/>
          <text x="${x}" y="${y - 4}" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="600">框 ${i} · ${frame.page === null ? '空' : `页 ${frame.page}`}</text>
          <text x="${x}" y="${y + 15}" text-anchor="middle" fill="var(--text)" font-size="12.5">${bits}</text>`;
      }).join('')}`, 360);
    graphic.classList.add('os-clock-ring');
    graphic.querySelector('svg').setAttribute('aria-label', label + '。' +
      event.frames.map(({ page, referenced, dirty }, i) =>
        `框 ${i} ${page === null ? '空' : `页 ${page}`}，R=${Number(referenced)}${improved ? `，M=${Number(dirty)}` : ''}`).join('。') +
      `。指针指向框 ${event.hand}。`);
    return graphic;
  }

  function describeClock(event, improved) {
    const access = `访问 ${event.access}，${event.write ? '写' : '读'}页 ${event.page}`;
    const { kind, slot, pass, frames, hand } = event;
    const frame = `框 ${slot}`;
    switch (kind) {
      case 'hit': return `${access}命中 ${frame}，置 R=1${event.write && improved ? '，同时置 M=1' : ''}。指针不动。`;
      case 'fault': return `${access}缺页。从指针所指的框 ${hand} 开始。`;
      case 'clear': return `第 ${pass} 轮检查 ${frame}，R 从 1 清为 0，暂不淘汰。指针移到框 ${hand}。`;
      case 'skip': return `第 ${pass} 轮跳过 ${frame}。本轮查找 ${pass % 2 ? '(R,M)=(0,0)' : '(R,M)=(0,1)'}。`;
      case 'select': return `第 ${pass} 轮选中 ${frame} 的页 ${frames[slot].page}${improved ? `，R=0，M=${Number(frames[slot].dirty)}` : '，R=0'}。`;
      case 'writeback': return `页 ${frames[slot].page} 已修改，替换前先写回后备存储。`;
      case 'load': return `页 ${event.page} 装入 ${frame}，置 R=1。指针移到框 ${hand}。累计缺页 ${event.faults} 次。`;
    }
  }

  function diskChart(route) {
    const x = cylinder => 24 + cylinder * 5.7;
    const y = i => 48 + 28 * i;
    const height = Math.max(156, y(route.length) + 12);
    const ticks = [0, 25, 50, 75, 99];
    const guides = `<line x1="${x(0)}" y1="26" x2="${x(99)}" y2="26" stroke="var(--control-line)" stroke-width="1.2"/>` +
      ticks.map(t => `<line x1="${x(t)}" y1="22" x2="${x(t)}" y2="${height - 10}" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 4"/>
        <text x="${x(t)}" y="16" text-anchor="middle" fill="var(--muted)" font-size="12">${t}</text>`).join('');
    const segments = route.slice(1).map((event, step) => {
      const dash = event.wrap ? ' stroke-dasharray="5 4"' : '';
      return `<path d="M${x(route[step].cylinder)} ${y(step)}L${x(event.cylinder)} ${y(step + 1)}"
        fill="none" stroke="var(--accent)" stroke-width="2"${dash}/>`;
    }).join('');
    return chart('磁头移动轨迹', height, `
       ${guides}
       ${segments}
       ${route.map(({ cylinder, kind, wrap }, i) => {
         const cx = x(cylinder);
         const cy = y(i);
         const isCurrent = i === route.length - 1;
         const isService = kind === '服务';
         return `${isCurrent ? `<circle cx="${cx}" cy="${cy}" r="8" fill="var(--accent-soft)"/>` : ''}
           <circle cx="${cx}" cy="${cy}" r="4.2" fill="${isService ? 'var(--accent)' : 'var(--surface)'}" stroke="var(--accent)" stroke-width="2"/>
           <text x="${cx > 510 ? cx - 12 : cx + 12}" y="${cy + 4}"
             text-anchor="${cx > 510 ? 'end' : 'start'}" fill="var(--heading)" font-size="13" font-weight="${isCurrent ? '650' : '400'}">${cylinder} ${wrap ? (isService ? '空走后服务' : '空走到端点') : kind}</text>`;
       }).join('')}`);
  }

  function dataTable(columns, rows) {
    const box = make('div', 'table-wrap');
    const table = make('table');
    const head = make('thead');
    const top = make('tr');
    for (const column of columns) {
      const cell = make('th', '', column);
      cell.scope = 'col';
      top.append(cell);
    }
    head.append(top);
    const body = make('tbody');
    for (const row of rows) {
      const tr = make('tr');
      for (const value of row) tr.append(make('td', '', String(value)));
      body.append(tr);
    }
    table.append(head, body);
    box.append(table);
    return box;
  }

  const diagrams = {
    'round-robin': {
      title: '时间片轮转中，下一个轮到谁？',
      setup: '时间片是任务每次最多可连续使用处理器的时长。任务 A 在时刻 0 到达，共需运行 5 个时间单位。B 在时刻 1 到达，需运行 2。C 在时刻 2 到达，需运行 1。新任务恰好在时间片耗尽时到达，就排在刚用完时间片的任务之前。',
      readingSteps: [
        '先选时间片 2。上方的数字是时刻，方块的长度是任务这次占用 CPU 的时长。第一块 A 从 0 运行到 2。',
        '看当前步的就绪队列。B 已到达，C 在时刻 2 到达，A 用完时间片且还有 3 个单位要做，所以顺序是 B、C、A。',
        '按下一步前先猜队首，再核对新出现的方块。把时间片改成 1，观察 A 第一次离开 CPU 的时刻怎样变化。',
      ],
      fields: [['时间片', [['1', '1'], ['2', '2'], ['4', '4']], '2']],
      create([quantum]) {
        const { slices, finished } = roundRobin(processes, Number(quantum));
        return slices.map((slice, i) => {
          const trail = slices.slice(0, i + 1);
          const next = slice.queue.length ? slice.queue.join(' → ') : '空';
          const done = i === slices.length - 1 ? '。完成时刻 ' + processes.map(p => `${p.name}=${finished.get(p.name)}`).join('，') : '';
          return {
            text: `${slice.name} 执行 ${slice.start}–${slice.end}，剩余 ${slice.remaining}。就绪队列 ${next}${done}。`,
            detail: gantt(trail, slices.at(-1).end),
          };
        });
      },
    },
    'producer-consumer': {
      title: '缓冲满时，谁能先进入？',
      setup: '容量 2，里面已有 X、Y。以信号量负值表示等待人数的模型为准。',
      readingSteps: [
        '先选先等空位。看表中 empty 代表空位、full 代表能取的数据项，mutex 的持有者决定谁能改缓冲。',
        '点下一步时同时看空位和锁。生产者等空位时没有拿锁，消费者可以拿锁移走一项，再通知等待者。',
        '改选先锁缓冲，逐步找出生产者拿着哪把锁、正在等什么，再看消费者为何也无法继续。',
      ],
      fields: [['生产者取锁顺序', [['correct','先等空位'], ['reversed','先锁缓冲']], 'correct']],
      create([mode]) {
        return bufferTraces[mode].map(([event, buffer, empty, full, lock, explanation]) => ({
          text: `${event}。${explanation}`,
          detail: dataTable(['缓冲内容', '空位许可（empty）', '物品许可（full）', '互斥锁持有者（mutex）'], [[buffer, empty, full, lock]]),
        }));
      },
    },
    replacement: {
      title: '逐次跟踪页框与缺页次数',
      setup: '访问顺序为 1、2、3、4、1、2、5、1、2、3、4、5。用先进先出比较缺页次数，或看时钟置换怎样沿一圈页框挑出要换走的页。时钟置换示例中，第 1、2、5、10 次访问为写，其余为读。引用位 R 记近期是否访问，修改位 M 记改过的内容是否需要写回。',
      readingSteps: [
        '从先进先出和 3 个页框开始。每点一次下一步就读一个页号。先在当前页框中寻找这个页，找不到才累计一次缺页。',
        '当访问页 4 且三格已满，先猜哪一页最早进入，再看下一步的换出页。最后用相同的访问顺序和 4 个页框重算。',
        '改选时钟置换后，先找指针所指的页框，再读引用位 R。改进型还显示修改位 M。按步骤观察哪次是清位、哪次才真正换出。',
      ],
      fields: [
        ['算法', [
          ['FIFO','先进先出（FIFO）'],
          ['LRU','最近最少使用（LRU）'],
          ['OPT','最优置换（OPT）'],
          ['Clock','时钟置换（Clock）'],
          ['Enhanced Clock','改进型时钟置换'],
        ], 'FIFO'],
        ['页框数', [['3','3'], ['4','4']], '3'],
      ],
      create([policy, frameCount]) {
        if (policy === 'Clock' || policy === 'Enhanced Clock') {
          const improved = policy === 'Enhanced Clock';
          return clockTrace(clockReferences, Number(frameCount), improved).map(event => ({
            text: describeClock(event, improved),
            detail: clockRing(event, improved),
          }));
        }
        return replacementTrace(pages, Number(frameCount), policy).map(row => ({
          text: `访问页 ${row.page}，${row.hit ? '命中' : '缺页'}${row.victim === null ? '' : `，换出页 ${row.victim}`}。累计缺页 ${row.faults} 次。`,
          detail: dataTable(row.frames.map((_, i) => `页框 ${i}`), [row.frames.map(page => page ?? '空')]),
        }));
      },
    },
    'disk-schedule': {
      title: '选一种寻道算法，看看磁头怎么走',
      setup: '磁道编号 0～99。磁头从 50 出发，请求依次排为 90、20、75、35。所有实际移动都计入总数。',
      readingSteps: [
        '先用默认的电梯算法，朝编号增大的方向走。第一步从 50 到 75，移动 25 个磁道。',
        '继续看到 99。那里没有请求，所以是空心点。改选按请求折返，比较哪一种走到 99 才回头，哪一种在 90 就回头。',
        '再选按请求循环。观察从 90 空走到 20 的虚线。路上经过 35 时先不停，到 20 后再朝编号增大的方向服务 35。',
      ],
      fields: [
        ['算法', [
          ['FCFS', '先来先服务（FCFS）'],
          ['SSTF', '最短寻道时间优先（SSTF）'],
          ['SCAN', '电梯算法（SCAN）'],
          ['C-SCAN', '循环扫描（C-SCAN）'],
          ['LOOK', '按请求折返（LOOK）'],
          ['C-LOOK', '按请求循环（C-LOOK）'],
        ], 'SCAN'],
        ['初始方向', [['up','朝编号增大方向'], ['down','朝编号减小方向']], 'up'],
      ],
      create([policy, direction]) {
        const route = diskRoute(diskRequests, 50, 0, 99, policy, direction === 'up');
        let distance = 0;
        return route.map((event, i) => {
          distance += event.movement;
          const action = event.wrap
            ? (event.kind === '服务' ? '一路空走，抵达后服务' : '一路空走到')
            : event.kind === '起点' ? '从' : event.kind === '服务' ? '到达并处理' : '只经过';
          return {
            text: `${action} ${event.cylinder} 号磁道${i === 0 ? '出发' : ''}。本段移动 ${event.movement}，累计 ${distance} 个磁道。`,
            detail: diskChart(route.slice(0, i + 1)),
          };
        });
      },
    },
  };

  function mount(container, diagram) {
    container.classList.add('os-visual');
    const header = make('div', 'inline-visual-header');
    header.append(make('span', 'inline-visual-badge', '交互图解'), make('h4', '', diagram.title), make('p', '', diagram.setup));
    const guide = make('details', 'os-self-check');
    const steps = make('ol');
    for (const step of diagram.readingSteps) steps.append(make('li', '', step));
    guide.append(make('summary', '', '跟着图做一遍'), steps);
    header.append(guide);
    const panel = make('div', 'ppf-panel micro-panel is-stacked');
    const controls = make('div', 'ppf-controls');
    const choices = make('div', 'button-row');
    const navigation = make('div', 'button-row');
    const detail = make('div');
    const caption = make('p', 'ppf-explanation');
    caption.setAttribute('aria-live', 'polite');
    const fields = diagram.fields.map(([label, options, defaultValue]) => {
      const field = make('label', '', label + ' ');
      const select = make('select');
      for (const [value, label] of options) {
        const option = make('option', '', label);
        option.value = value;
        select.append(option);
      }
      select.value = defaultValue;
      select.addEventListener('change', reset);
      field.append(select);
      choices.append(field);
      return select;
    });
    let step = 0;
    let trace;
    function stepButton(label, action) {
      const button = make('button', 'button button-secondary', label);
      button.type = 'button';
      button.addEventListener('click', action);
      navigation.append(button);
      return button;
    }
    const previous = stepButton('上一步', () => { step--; show(); });
    const next = stepButton('下一步', () => { step++; show(); });
    stepButton('重置步骤', reset);

    function show() {
      const entry = trace[step];
      previous.disabled = step === 0;
      next.disabled = step === trace.length - 1;
      caption.textContent = `第 ${step + 1} / ${trace.length} 步　${entry.text}`;
      detail.replaceChildren(entry.detail);
      if (entry.detail.matches('.scan-diagram:not(.os-clock-ring)')) {
        entry.detail.dispatchEvent(new Event('study:os-wide-diagram', { bubbles: true }));
      }
    }

    function reset() {
      step = 0;
      trace = diagram.create(fields.map(field => field.value));
      show();
    }
    controls.append(choices, navigation, caption, detail);
    panel.append(controls);
    container.append(header, panel);
    reset();
  }

  if (typeof module !== 'undefined') {
    module.exports = { roundRobin, replacementTrace, clockTrace, diskRoute };
  }
  if (typeof document === 'undefined') return;
  function init() {
    for (const container of document.querySelectorAll('[data-micro-visual^="os-"]')) {
      const diagram = diagrams[container.dataset.microVisual.slice(3)];
      if (diagram) mount(container, diagram);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
