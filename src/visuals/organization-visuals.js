(() => {
  'use strict';

  // Every state shows the same worked example at a boundary in the hardware process.
  const diagrams = {
    'co-float': {
      title: '推演 −13.25 的单精度编码',
      steps: [
        ['拆分整数和小数', [['绝对值', '13 + 0.25'], ['整数部分', '1101₂'], ['小数部分', '0.01₂']], '13 来自 8+4+1，0.25 是 2⁻²，合并为 1101.01₂。'],
        ['规格化', [['符号', 'S = 1'], ['有效数', '1.10101₂'], ['真阶', 'e = 3']], '小数点向左移三格，乘回 2³。隐含首位 1 不写入小数字段。'],
        ['编码字段', [['S · 1 位', '1'], ['E · 8 位', '10000010'], ['F · 23 位', '10101 + 18 个 0']], 'E = 3 + 127 = 130。三个字段按 S、E、F 的顺序拼接，得到 C1540000H。'],
        ['遇到 E=0', [['示例', '00000001H'], ['有效数', '0.F = 2⁻²³'], ['真阶', '1 − 127 = −126']], '这时没有隐含的 1。该编码表示最小的正非规格化数 2⁻¹⁴⁹。'],
      ],
    },
    'co-add-sub': {
      title: '比较同一组位串的加、减和溢出',
      steps: [
        ['输入寄存器', [['A · 补码 +100', '0110 0100'], ['B · 补码 +60', '0011 1100'], ['数据宽度', '8 位']], '位串宽度固定。相同结果位串可以按补码或无符号数解释。'],
        ['加法 A+B', [['加法输入', 'A + B + 0'], ['低 8 位', '1010 0000'], ['旗标', 'CF=0，OF=1']], '无符号 160 可表示。补码的正整数相加超过 +127，读回 −96，符号位入位进位与出位进位不同。'],
        ['减法 A−B', [['送入加法器', 'A + 1100 0011 + 1'], ['低 8 位', '0010 1000'], ['旗标', '无借位，OF=0']], '控制信号把 B 每一位取反，最低位进位设 1。输出 0x28，可表示 +40。'],
        ['交换被减数', [['加法器输入', 'B + 1001 1011 + 1'], ['低 8 位', '1101 1000'], ['旗标', '借位，OF=0']], '60−100 得 −40，补码仍可表示。若按无符号解释，原被减数较小，发生借位。'],
      ],
    },
    'co-cache': {
      title: '同一地址在三种 Cache 组织中的落点',
      steps: [
        ['直接映射', [['Tag · 18 位', '0'], ['Index · 8 位', '72'], ['Offset · 6 位', '34H']], '32 位地址 0x1234，数据区 16 KiB、块 64 B，共 256 行。块号 72 只能到第 72 行。'],
        ['全相联', [['Tag · 26 位', '48H'], ['Index', '无'], ['Offset · 6 位', '34H']], '块号就是 Tag，比较所有有效行。任何一行都可以放这个块。'],
        ['四路组相联', [['Tag · 20 位', '1'], ['Index · 6 位', '8'], ['Offset · 6 位', '34H']], '256 行分为 64 组。块号 72 除以 64 的商为 1，余数为 8。检查第 8 组四路。'],
        ['冲突与回写', [['新地址', '2234H'], ['组和 Tag', '组 8，Tag 2'], ['被替换行', '脏则先写回']], '组 8 中有空路就直接填入。四路都有效时才选择牺牲路，写回策略下的脏行需要更新主存。'],
      ],
    },
    'co-tlb': {
      title: '跟踪同一虚拟地址的三条访存路径',
      steps: [
        ['拆分虚地址', [['虚拟地址', '12345ABCH'], ['虚页号', '12345H'], ['页内偏移', 'ABCH']], '页大小为 4 KiB，低 12 位始终保留，先用高位虚页号查 TLB。'],
        ['TLB 命中', [['匹配条目', 'VPN=12345H'], ['物理页号', 'PFN=345H'], ['物理地址', '345ABCH']], '权限允许时，拼接 PFN 与原偏移。在物理索引模型中用此地址继续查数据 Cache。'],
        ['TLB 未命中', [['动作', '走查页表'], ['有效 PTE', 'PFN=345H'], ['物理地址', '仍为 345ABCH']], '页表项有效时可以回填 TLB。这里增加页表访问开销，页面无需从后备存储调入。'],
        ['页不驻留', [['页表项', '不在主存'], ['处理', '内核按需调页'], ['恢复', '更新后重试']], '访问合法但页面不驻留时才触发缺页处理。若访问本身不合法，则按系统规则处理保护异常。'],
      ],
    },
    'co-pipeline': {
      title: '观察旁路与气泡如何改变 EX 的位置',
      steps: [
        ['独立指令', [['I₁：ADD R1,R2,R3', 'EX3 → WB5'], ['I₂：ADD R6,R4,R5', 'EX4 → WB6'], ['共用时钟', '6 拍']], '两条指令没有数据依赖，后发指令顺延一拍。'],
        ['ALU 结果旁路', [['I₁：ADD R1,R2,R3', 'EX3 末产生 R1'], ['I₂：SUB R4,R1,R5', 'EX4 接旁路'], ['共用时钟', '6 拍']], '第 4 拍在 EX 使用上一拍 ALU 结果，I₂ 不必等待 I₁ 写回。'],
        ['Load-use 停顿', [['I₁：LW R1,0(R2)', 'MEM4 末产生 R1'], ['I₂：ADD R4,R1,R5', 'EX4 气泡，EX5 接旁路'], ['共用时钟', '7 拍']], 'I₂ 的原 EX 拍早于数据可用点，暂停 ID 并插入一拍气泡。'],
        ['分支预测失败', [['分支结果', 'EX3 得到真实目标'], ['错误路径', '清除 IF3 / ID3'], ['真实目标', '由 IF4 开始']], '在这个五段模型中，分支在 EX 末决定，清除队列中的两条年轻指令以免错误提交。'],
      ],
    },
    'co-dma': {
      title: '跟踪 4 KiB DMA 读块的地址与计数',
      steps: [
        ['CPU 配置', [['传送方向', '设备 → 主存'], ['起始地址', '8000H'], ['剩余计数', '4096 B']], 'CPU 或驱动写入起点、方向和长度。例中每单位写入 4 B。'],
        ['仲裁并写首字', [['总线', 'DMA 获授权'], ['本次写入', '8000H–8003H'], ['新寄存器值', '8004H；4092 B']], '控制器作为总线主设备传送，不需要 CPU 给出每个数据地址。'],
        ['写到最后一字', [['本次写入', '8FFCH–8FFFH'], ['下一地址', '9000H'], ['剩余计数', '0 B']], '写完 1024 个 4 B 单元后，计数到零。若配置为周期挪用，途中会交还并再次请求总线。'],
        ['报告完成', [['DMA 通道', '结束事务'], ['通知', '完成中断或状态'], ['驱动', '确认并释放请求']], '驱动读取完成状态并把缓冲交给使用者。CPU 仍负责控制与收尾。'],
      ],
    },
  };

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value) node.textContent = value;
    return node;
  }

  function mount(container, diagram) {
    const header = element('div', 'inline-visual-header');
    header.append(element('span', 'inline-visual-badge', '交互图解'), element('h4', '', diagram.title));

    const controls = element('div', 'button-row');
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', diagram.title);
    const panel = element('div', 'ppf-controls');
    const values = element('dl', 'organization-values');
    const explanation = element('p', 'ppf-explanation');
    const state = element('div');
    state.setAttribute('aria-live', 'polite');
    state.setAttribute('aria-atomic', 'true');
    state.append(values, explanation);
    panel.append(controls, state);
    container.append(header, panel);

    const buttons = diagram.steps.map(([label], index) => {
      const button = element('button', 'button button-secondary', label);
      button.type = 'button';
      button.addEventListener('click', () => show(index));
      controls.append(button);
      return button;
    });

    function show(index) {
      buttons.forEach((button, i) => {
        const active = index === i;
        button.setAttribute('aria-pressed', String(active));
        button.classList.toggle('button-primary', active);
        button.classList.toggle('button-secondary', !active);
      });
      const [, fields, detail] = diagram.steps[index];
      values.replaceChildren(...fields.map(([name, value]) => {
        const field = element('div');
        field.append(element('dt', '', name), element('dd', '', value));
        return field;
      }));
      explanation.textContent = detail;
    }

    show(0);
  }

  function init() {
    document.querySelectorAll('[data-micro-visual^="co-"]').forEach(container => {
      const diagram = diagrams[container.dataset.microVisual];
      if (diagram) mount(container, diagram);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
