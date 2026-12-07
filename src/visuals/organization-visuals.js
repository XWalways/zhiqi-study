(() => {
  'use strict';

  const esc = value => String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch]);

  const diagrams = {
    'co-perf': {
      title: '加权 CPI 与局部加速比（Amdahl）推演',
      subtitle: '观察指令混合比怎样决定 CPU 时间，以及未加速的 I/O 如何限制整体加速上限。',
      steps: [
        [
          '① 基准混合指令求 CPI',
          [['总指令数 IC', '1.2 × 10⁹ 条'], ['加权平均 CPI', '0.75×1 + 0.25×5 = 2.0'], ['CPU 时间 (2 GHz)', '2.4×10⁹ ÷ 2×10⁹ = 1.2 s']],
          '75% 的单周期运算仅贡献 0.75 拍，而 25% 的访存指令（5 拍）贡献 1.25 拍，占总时钟周期的 62.5%。',
          `<svg viewBox="0 0 680 156" role="img" aria-label="混合指令周期贡献与总运行时间构成">
            <text x="20" y="24" fill="var(--heading)" font-size="13" font-weight="700">总周期构成（2.4×10⁹ 拍 → CPU 1.2 s）＋ 不重叠 I/O（0.3 s）＝ 总耗时 1.5 s</text>
            <rect x="20" y="38" width="195" height="44" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5"/>
            <text x="117" y="57" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="700">75% 算术类（CPI=1）</text>
            <text x="117" y="74" text-anchor="middle" fill="var(--accent)" font-size="11.5">占 0.45 s（37.5% CPU）</text>
            <rect x="219" y="38" width="321" height="44" rx="6" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.6"/>
            <text x="379" y="57" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="700">25% 访存类（CPI=5）</text>
            <text x="379" y="74" text-anchor="middle" fill="var(--accent)" font-size="11.5">占 0.75 s（62.5% CPU）</text>
            <rect x="544" y="38" width="116" height="44" rx="6" fill="var(--warning-soft)" stroke="var(--mv-c2)" stroke-width="1.5"/>
            <text x="602" y="57" text-anchor="middle" fill="var(--mv-c2)" font-size="12.5" font-weight="700">磁盘 I/O</text>
            <text x="602" y="74" text-anchor="middle" fill="var(--muted)" font-size="11.5">固定 0.30 s</text>
            <line x1="20" y1="104" x2="660" y2="104" stroke="var(--control-line)" stroke-width="1.4"/>
            <text x="340" y="126" text-anchor="middle" fill="var(--muted)" font-size="12.5">基准总响应时间 T_旧 = 1.20 s (CPU) + 0.30 s (I/O) = 1.50 s</text>
          </svg>`,
        ],
        [
          '② 主频提至 3 GHz（局部 1.5×）',
          [['新 CPU 时间', '1.2 s ÷ 1.5 = 0.80 s'], ['不变 I/O 时间', '0.30 s'], ['整体加速比', '1.50 ÷ 1.10 ≈ 1.36×']],
          '主频提升 1.5 倍仅压缩 CPU 部分，0.30 s 的磁盘等待保持原值，因此整体加速比低于 1.5 倍。',
          `<svg viewBox="0 0 680 156" role="img" aria-label="CPU主频提升至3GHz后的耗时对比">
            <text x="20" y="24" fill="var(--heading)" font-size="13" font-weight="700">仅将 CPU 提速 1.5×（2 GHz → 3 GHz），I/O 保持 0.30 s 不变</text>
            <rect x="20" y="38" width="346" height="44" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
            <text x="193" y="57" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="700">新 CPU 时间 = 0.80 s</text>
            <text x="193" y="74" text-anchor="middle" fill="var(--accent)" font-size="11.5">1.20 s ÷ 1.5</text>
            <rect x="370" y="38" width="116" height="44" rx="6" fill="var(--warning-soft)" stroke="var(--mv-c2)" stroke-width="1.6"/>
            <text x="428" y="57" text-anchor="middle" fill="var(--mv-c2)" font-size="12.5" font-weight="700">I/O 仍 0.30 s</text>
            <text x="428" y="74" text-anchor="middle" fill="var(--muted)" font-size="11.5">未加速部分</text>
            <rect x="490" y="38" width="170" height="44" rx="6" fill="var(--surface-subtle)" stroke="var(--line)" stroke-dasharray="5 3"/>
            <text x="575" y="64" text-anchor="middle" fill="var(--muted)" font-size="12">节省 0.40 s</text>
            <text x="340" y="124" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="660">T_新 = 0.80 + 0.30 = 1.10 s · 整体加速比 S = 1.50 / 1.10 ≈ 1.36</text>
          </svg>`,
        ],
        [
          '③ 优化 Cache 将访存降为 2 拍',
          [['新平均 CPI', '0.75×1 + 0.25×2 = 1.25'], ['新 CPU 时间 (2 GHz)', '0.75 s'], ['整体加速比', '1.50 ÷ 1.05 ≈ 1.43×']],
          '针对占比最大的访存瓶颈做局部优化（CPI 由 5 降为 2），即使主频仍是 2 GHz，收益也超过单纯拉高主频。',
          `<svg viewBox="0 0 680 156" role="img" aria-label="降低访存CPI后的耗时对比">
            <text x="20" y="24" fill="var(--heading)" font-size="13" font-weight="700">优先削减大头瓶颈：访存类 CPI 从 5 降至 2（主频维持 2 GHz）</text>
            <rect x="20" y="38" width="195" height="44" rx="6" fill="var(--surface)" stroke="var(--accent-line)"/>
            <text x="117" y="64" text-anchor="middle" fill="var(--heading)" font-size="12.5">算术类仍 0.45 s</text>
            <rect x="219" y="38" width="128" height="44" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.7"/>
            <text x="283" y="57" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">访存降至 0.30 s</text>
            <text x="283" y="74" text-anchor="middle" fill="var(--muted)" font-size="11">原 0.75 s</text>
            <rect x="351" y="38" width="116" height="44" rx="6" fill="var(--warning-soft)" stroke="var(--mv-c2)"/>
            <text x="409" y="64" text-anchor="middle" fill="var(--mv-c2)" font-size="12.5" font-weight="700">I/O 0.30 s</text>
            <rect x="471" y="38" width="189" height="44" rx="6" fill="var(--surface-subtle)" stroke="var(--line)" stroke-dasharray="5 3"/>
            <text x="565" y="64" text-anchor="middle" fill="var(--muted)" font-size="12">节省 0.45 s</text>
            <text x="340" y="124" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="660">若 CPU 无限快（T_CPU→0），受 0.30 s I/O 限制的理论极限加速比为 1.50 / 0.30 = 5×</text>
          </svg>`,
        ],
      ],
    },

    'co-float': {
      title: '推演 −13.25 的 IEEE 754 单精度编码与边界态',
      subtitle: '切换步骤，观察符号位 S、偏置阶码 E 与显式尾数 F 在 32 位字中的映射。',
      steps: [
        [
          '① 拆分整数和小数',
          [['绝对值', '13 + 0.25'], ['整数部分', '1101₂'], ['小数部分', '0.01₂']],
          '13 来自 8+4+1，0.25 是 2⁻²，合并为二进制实数 −1101.01₂。',
          `<svg viewBox="0 0 680 132" role="img" aria-label="十进制负13.25转二进制实数">
            <rect x="20" y="20" width="190" height="84" rx="8" fill="var(--surface)" stroke="var(--line)"/>
            <text x="115" y="50" text-anchor="middle" fill="var(--heading)" font-size="14" font-weight="700">负数符号</text>
            <text x="115" y="78" text-anchor="middle" fill="var(--mv-c2)" font-size="14" font-weight="700">− → S = 1</text>
            <rect x="230" y="20" width="205" height="84" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
            <text x="332" y="50" text-anchor="middle" fill="var(--heading)" font-size="14" font-weight="700">整数 13 = 8+4+1</text>
            <text x="332" y="78" text-anchor="middle" fill="var(--accent)" font-size="14" font-weight="700">1101₂</text>
            <rect x="455" y="20" width="205" height="84" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
            <text x="557" y="50" text-anchor="middle" fill="var(--heading)" font-size="14" font-weight="700">小数 0.25 = 2⁻²</text>
            <text x="557" y="78" text-anchor="middle" fill="var(--accent)" font-size="14" font-weight="700">.01₂ → 合并 1101.01₂</text>
          </svg>`,
        ],
        [
          '② 左移规格化',
          [['符号', 'S = 1'], ['有效尾数', '1.10101₂'], ['真实阶 e', 'e = +3']],
          '小数点向左移 3 位写成 1.10101₂ × 2³；规格化正常数的前导 1. 隐含，不占 F 的 23 位。',
          `<svg viewBox="0 0 680 132" role="img" aria-label="二进制规格化移位与隐含首位1">
            <rect x="20" y="22" width="280" height="82" rx="8" fill="var(--surface)" stroke="var(--line)"/>
            <text x="160" y="50" text-anchor="middle" fill="var(--muted)" font-size="13">移位前</text>
            <text x="160" y="78" text-anchor="middle" fill="var(--heading)" font-size="15" font-weight="700">− 1101 . 01₂ × 2⁰</text>
            <path d="M312 63h48m-6-5 6 5-6 5" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"/>
            <rect x="372" y="22" width="288" height="82" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
            <text x="516" y="50" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">左移 3 位规格化（隐含整数位 1）</text>
            <text x="516" y="78" text-anchor="middle" fill="var(--heading)" font-size="15" font-weight="700">− (1) . 10101₂ × 2³</text>
          </svg>`,
        ],
        [
          '③ 装入 32 位字段',
          [['S · 1 位', '1'], ['E · 8 位', '1000 0010 (130)'], ['F · 23 位', '10101 + 18 个 0']],
          'E = 3 + 127 = 130 = 10000010₂。按 S|E|F 拼成 1100 0001 0101 0100 0000…₂ = C1540000H。',
          `<svg viewBox="0 0 680 132" role="img" aria-label="IEEE754单精度32位编码C1540000H">
            <text x="38" y="24" text-anchor="middle" fill="var(--muted)" font-size="11.5">b31</text>
            <text x="142" y="24" text-anchor="middle" fill="var(--muted)" font-size="11.5">b30…b23</text>
            <text x="444" y="24" text-anchor="middle" fill="var(--muted)" font-size="11.5">b22…b0</text>
            <rect x="20" y="32" width="36" height="54" rx="6" fill="var(--warning-soft)" stroke="var(--mv-c2)" stroke-width="1.6"/>
            <text x="38" y="55" text-anchor="middle" fill="var(--mv-c2)" font-size="12.5" font-weight="700">S</text>
            <text x="38" y="74" text-anchor="middle" fill="var(--heading)" font-size="14" font-weight="700">1</text>
            <rect x="62" y="32" width="160" height="54" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
            <text x="142" y="55" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">E = 3 + 127 = 130</text>
            <text x="142" y="74" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="700">1000 0010</text>
            <rect x="228" y="32" width="432" height="54" rx="6" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.6"/>
            <text x="444" y="55" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="700">F（去掉隐含 1. 后的 23 位小数）</text>
            <text x="444" y="74" text-anchor="middle" fill="var(--accent)" font-size="13.5" font-weight="700">101 0100 0000 0000 0000 0000</text>
            <text x="340" y="114" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="700">每 4 位合为十六进制：1100(C) 0001(1) 0101(5) 0100(4) 0000… → C1540000H</text>
          </svg>`,
        ],
        [
          '④ 遇到 E=0 非规格化',
          [['示例机器数', '00000001H'], ['有效数（无隐含1）', '0.F = 2⁻²³'], ['固定真阶', '1 − 127 = −126']],
          '当 E 全 0 且 F≠0 时，前导位变为 0.，真阶固定在 −126（而非 −127），用于平滑下溢至 0。',
          `<svg viewBox="0 0 680 132" role="img" aria-label="非规格化数00000001H解码">
            <rect x="20" y="26" width="36" height="54" rx="6" fill="var(--surface)" stroke="var(--line)"/>
            <text x="38" y="49" text-anchor="middle" fill="var(--muted)" font-size="12">S</text>
            <text x="38" y="69" text-anchor="middle" fill="var(--heading)" font-size="14" font-weight="700">0</text>
            <rect x="62" y="26" width="160" height="54" rx="6" fill="var(--warning-soft)" stroke="var(--mv-c2)" stroke-width="1.6"/>
            <text x="142" y="49" text-anchor="middle" fill="var(--mv-c2)" font-size="12.5" font-weight="700">E 全 0 → 阶固定 −126</text>
            <text x="142" y="69" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="700">0000 0000</text>
            <rect x="228" y="26" width="432" height="54" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
            <text x="444" y="49" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">前导位改为 0.F（最低位为 1）</text>
            <text x="444" y="69" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="700">000 0000 0000 0000 0000 0001</text>
            <text x="340" y="110" text-anchor="middle" fill="var(--mv-c2)" font-size="13.5" font-weight="700">真值 = (+1) × (0 + 2⁻²³) × 2^(1−127) = 2⁻¹⁴⁹（最小正非规格化数）</text>
          </svg>`,
        ],
      ],
    },

    'co-add-sub': {
      title: '同一 8 位加减法器上的补码/无符号结果与 CF、OF 判别',
      subtitle: '观察 SUB 控制信号如何将减法转为「B 逐位异或 SUB 再加 C₀=SUB」，并独立生成 OF 与进借位。',
      steps: [
        [
          '① 输入操作数',
          [['寄存器 A', '0110 0100 (无符号100 / 补码+100)'], ['寄存器 B', '0011 1100 (无符号60 / 补码+60)'], ['硬件位宽', '8 位全加器链']],
          '加法器硬件不区分有符号与无符号，同一套门电路同时给出结果位串及 OF、CF 标志供后续指令选读。',
          `<svg viewBox="0 0 680 144" role="img" aria-label="8位加减器输入态">
            <rect x="24" y="18" width="180" height="46" rx="7" fill="var(--surface)" stroke="var(--accent-line)"/>
            <text x="114" y="38" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">A = 0110 0100₂</text>
            <text x="114" y="55" text-anchor="middle" fill="var(--muted)" font-size="11.5">十进制 100 (64H)</text>
            <rect x="24" y="78" width="180" height="46" rx="7" fill="var(--surface)" stroke="var(--accent-line)"/>
            <text x="114" y="98" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">B = 0011 1100₂</text>
            <text x="114" y="115" text-anchor="middle" fill="var(--muted)" font-size="11.5">十进制 60 (3CH)</text>
            <rect x="254" y="32" width="186" height="80" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
            <text x="347" y="64" text-anchor="middle" fill="var(--accent)" font-size="14" font-weight="700">8 位加减器</text>
            <text x="347" y="88" text-anchor="middle" fill="var(--heading)" font-size="12">A + (B ⊕ SUB) + SUB</text>
            <line x1="204" y1="44" x2="254" y2="56" stroke="var(--accent)" stroke-width="1.8"/>
            <line x1="204" y1="100" x2="254" y2="88" stroke="var(--accent)" stroke-width="1.8"/>
            <rect x="484" y="32" width="172" height="80" rx="8" fill="var(--surface-subtle)" stroke="var(--line)"/>
            <text x="570" y="64" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">标志生成逻辑</text>
            <text x="570" y="86" text-anchor="middle" fill="var(--muted)" font-size="11.2">OF=C₈⊕C₇ · CF=C₈⊕SUB</text>
            <line x1="440" y1="72" x2="484" y2="72" stroke="var(--accent)" stroke-width="1.8"/>
          </svg>`,
        ],
        [
          '② 加法 A+B（有符号正溢）',
          [['SUB 控制', 'SUB = 0（做加法）'], ['8 位和 S', '1010 0000 (A0H)'], ['进位与标志', 'C₇=1, C₈=0 → CF=0, OF=1']],
          '无符号 100+60=160 未超 255（CF=0）；补码 (+100)+(+60) 超出 +127，结果符号变 1（−96），OF=1。',
          `<svg viewBox="0 0 680 144" role="img" aria-label="8位加法100加60发生有符号正溢出">
            <rect x="24" y="22" width="210" height="96" rx="8" fill="var(--surface)" stroke="var(--line)"/>
            <text x="129" y="48" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">送入全加器（SUB=0）</text>
            <text x="129" y="72" text-anchor="middle" fill="var(--text)" font-size="13">0110 0100 + 0011 1100 + 0</text>
            <text x="129" y="96" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">输出 S = 1010 0000₂ (A0H)</text>
            <rect x="256" y="22" width="194" height="96" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
            <text x="353" y="48" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">按无符号数解释</text>
            <text x="353" y="74" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="700">CF = C₈ = 0（无进位）</text>
            <text x="353" y="98" text-anchor="middle" fill="var(--muted)" font-size="12">160 ∈ [0, 255]，结果正确</text>
            <rect x="470" y="22" width="186" height="96" rx="8" fill="var(--warning-soft)" stroke="var(--mv-c2)" stroke-width="1.7"/>
            <text x="563" y="48" text-anchor="middle" fill="var(--mv-c2)" font-size="13" font-weight="700">按补码有符号解释</text>
            <text x="563" y="74" text-anchor="middle" fill="var(--mv-c2)" font-size="13.5" font-weight="700">OF = 0 ⊕ 1 = 1（溢出!）</text>
            <text x="563" y="98" text-anchor="middle" fill="var(--muted)" font-size="12">正+正得 −96，越过 +127</text>
          </svg>`,
        ],
        [
          '③ 减法 A−B（100−60）',
          [['SUB 控制', 'SUB = 1（B 取反且 C₀=1）'], ['8 位差 S', '0010 1000 (28H = +40)'], ['进位与标志', 'C₈=1 → CF=0(无借位), OF=0']],
          'B=00111100 取反得 11000011，连同 C₀=1 相加等价于加 [−60]补，高出位 C₈=1 表示减法够减无借位。',
          `<svg viewBox="0 0 680 144" role="img" aria-label="8位减法100减60无借位无溢出">
            <rect x="24" y="22" width="234" height="96" rx="8" fill="var(--surface)" stroke="var(--accent)"/>
            <text x="141" y="48" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">SUB=1：B 逐位取反，C₀=1</text>
            <text x="141" y="72" text-anchor="middle" fill="var(--text)" font-size="12.5">0110 0100 + 1100 0011 + 1</text>
            <text x="141" y="96" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">S = 0010 1000₂ (28H = 40)</text>
            <rect x="278" y="22" width="184" height="96" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
            <text x="370" y="48" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">无符号判借位</text>
            <text x="370" y="74" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">C₈=1 → CF=SUB⊕C₈=0</text>
            <text x="370" y="98" text-anchor="middle" fill="var(--muted)" font-size="12">100 ≥ 60，够减无借位</text>
            <rect x="480" y="22" width="176" height="96" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
            <text x="568" y="48" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">补码判溢出</text>
            <text x="568" y="74" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">C₈=1, C₇=1 → OF=0</text>
            <text x="568" y="98" text-anchor="middle" fill="var(--muted)" font-size="12">+40 ∈ [−128, +127]</text>
          </svg>`,
        ],
        [
          '④ 交换减法 B−A（60−100）',
          [['加法器输入', '0011 1100 + 1001 1011 + 1'], ['8 位差 S', '1101 1000 (D8H)'], ['进位与标志', 'C₈=0 → CF=1(借位!), OF=0']],
          '按补码看 60−100=−40 仍在 [−128,+127] 内（OF=0）；按无符号看 60<100 不够减，发生借位（CF=1，模回绕为 216）。',
          `<svg viewBox="0 0 680 144" role="img" aria-label="8位减法60减100无符号借位而补码正常">
            <rect x="24" y="22" width="234" height="96" rx="8" fill="var(--surface)" stroke="var(--line)"/>
            <text x="141" y="48" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">B + (~A) + 1（SUB=1）</text>
            <text x="141" y="72" text-anchor="middle" fill="var(--text)" font-size="12.5">0011 1100 + 1001 1011 + 1</text>
            <text x="141" y="96" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">S = 1101 1000₂ (D8H)</text>
            <rect x="278" y="22" width="184" height="96" rx="8" fill="var(--warning-soft)" stroke="var(--mv-c2)" stroke-width="1.7"/>
            <text x="370" y="48" text-anchor="middle" fill="var(--mv-c2)" font-size="13" font-weight="700">按无符号解释</text>
            <text x="370" y="74" text-anchor="middle" fill="var(--mv-c2)" font-size="13" font-weight="700">C₈=0 → CF=1（有借位!）</text>
            <text x="370" y="98" text-anchor="middle" fill="var(--muted)" font-size="12">60 &lt; 100，回绕为 216</text>
            <rect x="480" y="22" width="176" height="96" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
            <text x="568" y="48" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">按补码解释</text>
            <text x="568" y="74" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">C₈=0, C₇=0 → OF=0</text>
            <text x="568" y="98" text-anchor="middle" fill="var(--muted)" font-size="12">真值 −40，完全精确</text>
          </svg>`,
        ],
      ],
    },

    'co-cache': {
      title: '同一物理地址 00001234H 在三种 Cache 映射下的落点对比',
      subtitle: '容量固定为 16 KiB 数据区、64 B 块（共 256 行），观察 Tag / Index / Offset 位宽如何随相联度伸缩。',
      steps: [
        [
          '① 直接映射（1 路）',
          [['Tag · 18 位', '00000H'], ['行号 Index · 8 位', '72 (48H)'], ['块内 Offset · 6 位', '34H']],
          '主存块号 = 0x1234 >> 6 = 0x48 = 72。256 行直接取模：72 mod 256 = 第 72 行，仅需 1 个比较器，但极易同位冲突。',
          `<svg viewBox="0 0 680 142" role="img" aria-label="直接映射Cache地址划分">
            <rect x="20" y="20" width="320" height="48" rx="6" fill="var(--surface)" stroke="var(--accent-line)"/>
            <text x="180" y="41" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">Tag（18 位，A31…A14）</text>
            <text x="180" y="59" text-anchor="middle" fill="var(--accent)" font-size="12.5">0</text>
            <rect x="346" y="20" width="174" height="48" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
            <text x="433" y="41" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">行号 Index（8 位）</text>
            <text x="433" y="59" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="700">48H → 唯一锁死第 72 行</text>
            <rect x="526" y="20" width="134" height="48" rx="6" fill="var(--surface-subtle)" stroke="var(--line)"/>
            <text x="593" y="41" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">Offset（6 位）</text>
            <text x="593" y="59" text-anchor="middle" fill="var(--muted)" font-size="12.5">34H (64 B 块)</text>
            <rect x="20" y="84" width="640" height="42" rx="6" fill="var(--surface-subtle)" stroke="var(--line)"/>
            <text x="340" y="110" text-anchor="middle" fill="var(--text)" font-size="13">256 行 × 1 路：只需比对第 72 行的 V 与 18 位 Tag，硬件最简但隔 16 KiB 的地址必互踢</text>
          </svg>`,
        ],
        [
          '② 全相联映射（256 路）',
          [['Tag · 26 位', '0000048H（完整块号）'], ['索引 Index', '0 位（无组号）'], ['块内 Offset · 6 位', '34H']],
          '取消行索引限制，主存块 72 可装入全部 256 行中的任意空行；需 256 路相联比较器同时核对 26 位 Tag。',
          `<svg viewBox="0 0 680 142" role="img" aria-label="全相联Cache地址划分">
            <rect x="20" y="20" width="500" height="48" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
            <text x="270" y="41" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">Tag（26 位，A31…A6 ＝ 完整主存块号）</text>
            <text x="270" y="59" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="700">0000048H（十进制块号 72）</text>
            <rect x="526" y="20" width="134" height="48" rx="6" fill="var(--surface-subtle)" stroke="var(--line)"/>
            <text x="593" y="41" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">Offset（6 位）</text>
            <text x="593" y="59" text-anchor="middle" fill="var(--muted)" font-size="12.5">34H</text>
            <rect x="20" y="84" width="640" height="42" rx="6" fill="var(--surface-subtle)" stroke="var(--line)"/>
            <text x="340" y="110" text-anchor="middle" fill="var(--text)" font-size="13">全部 256 行均可放置：空间利用率最高、冲突缺失最低，但 256 路并行比较器面积与功耗高</text>
          </svg>`,
        ],
        [
          '③ 四路组相联（64 组）',
          [['Tag · 20 位', '00001H'], ['组号 Index · 6 位', '72 mod 64 = 组 8'], ['块内 Offset · 6 位', '34H']],
          '256 行 ÷ 4 路 = 64 组（6 位 Index）。块 72 映射到第 8 组，并行检查组 8 内的 4 路（Tag = ⌊72/64⌋ = 1）。',
          `<svg viewBox="0 0 680 142" role="img" aria-label="四路组相联Cache地址划分与组内四路查找">
            <rect x="20" y="18" width="352" height="46" rx="6" fill="var(--surface)" stroke="var(--accent-line)"/>
            <text x="196" y="38" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">Tag（20 位，A31…A12）= 00001H</text>
            <text x="196" y="55" text-anchor="middle" fill="var(--muted)" font-size="11.2">4 路组相联使 Index 减 2 位、Tag 增 2 位</text>
            <rect x="378" y="18" width="142" height="46" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
            <text x="449" y="38" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">Index（6 位）</text>
            <text x="449" y="55" text-anchor="middle" fill="var(--heading)" font-size="12" font-weight="700">组 8 (001000₂)</text>
            <rect x="526" y="18" width="134" height="46" rx="6" fill="var(--surface-subtle)" stroke="var(--line)"/>
            <text x="593" y="38" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">Offset（6 位）</text>
            <text x="593" y="55" text-anchor="middle" fill="var(--muted)" font-size="12">34H</text>
            <rect x="20" y="78" width="152" height="48" rx="6" fill="var(--surface)" stroke="var(--line)"/>
            <text x="96" y="100" text-anchor="middle" fill="var(--muted)" font-size="12">组8·路0：V=1, Tag=3</text>
            <text x="96" y="117" text-anchor="middle" fill="var(--muted)" font-size="11.5">未匹配</text>
            <rect x="182" y="78" width="152" height="48" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.7"/>
            <text x="258" y="100" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">组8·路1：V=1, Tag=1</text>
            <text x="258" y="117" text-anchor="middle" fill="var(--heading)" font-size="11.5" font-weight="700">命中 → 取 +34H</text>
            <rect x="344" y="78" width="152" height="48" rx="6" fill="var(--surface)" stroke="var(--line)"/>
            <text x="420" y="100" text-anchor="middle" fill="var(--muted)" font-size="12">组8·路2：V=0（空闲）</text>
            <text x="420" y="117" text-anchor="middle" fill="var(--muted)" font-size="11.5">忽略</text>
            <rect x="506" y="78" width="154" height="48" rx="6" fill="var(--surface)" stroke="var(--line)"/>
            <text x="583" y="100" text-anchor="middle" fill="var(--muted)" font-size="12">组8·路3：V=1, Tag=5</text>
            <text x="583" y="117" text-anchor="middle" fill="var(--muted)" font-size="11.5">未匹配</text>
          </svg>`,
        ],
        [
          '④ 冲突替换与脏行写回',
          [['新访存地址', '00002234H（组 8，Tag 2）'], ['优先装入', '先占 V=0 空路，满则按 LRU 淘汰'], ['回写策略开销', 'Dirty=1 先写回主存再调新块']],
          '组 8 有 V=0 空闲行时无需淘汰；四路全满才选牺牲路。采用写回法时每行需增设 1 位脏位（Dirty）。',
          `<svg viewBox="0 0 680 142" role="img" aria-label="Cache组满替换与脏块写回流程">
            <rect x="20" y="28" width="194" height="84" rx="8" fill="var(--surface)" stroke="var(--accent-line)"/>
            <text x="117" y="56" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">1. 检查组 8 四路</text>
            <text x="117" y="78" text-anchor="middle" fill="var(--text)" font-size="12">Tag=2 未命中且 4 路全满</text>
            <text x="117" y="96" text-anchor="middle" fill="var(--muted)" font-size="11.5">LRU 选最久未访问路</text>
            <path d="M220 70h22m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="1.8"/>
            <rect x="248" y="28" width="194" height="84" rx="8" fill="var(--warning-soft)" stroke="var(--mv-c2)" stroke-width="1.6"/>
            <text x="345" y="56" text-anchor="middle" fill="var(--mv-c2)" font-size="13" font-weight="700">2. 判断牺牲行脏位 D</text>
            <text x="345" y="78" text-anchor="middle" fill="var(--heading)" font-size="12">D=1：先将旧块写回主存</text>
            <text x="345" y="96" text-anchor="middle" fill="var(--muted)" font-size="11.5">D=0（干净）：直接覆盖</text>
            <path d="M448 70h22m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="1.8"/>
            <rect x="476" y="28" width="184" height="84" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
            <text x="568" y="56" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">3. 调入新块并置元数据</text>
            <text x="568" y="78" text-anchor="middle" fill="var(--heading)" font-size="12">读入 64 B，写 Tag=2, V=1</text>
            <text x="568" y="96" text-anchor="middle" fill="var(--muted)" font-size="11.5">读缺失置 D=0；写命中置 D=1</text>
          </svg>`,
        ],
      ],
    },

    'co-tlb': {
      title: '跟踪虚拟地址 12345ABCH 的三条翻译与访存路径',
      subtitle: '4 KiB 页下低 12 位页内偏移保持不变，对比快表命中、慢表有效与缺页异常处理的硬件/内核边界。',
      steps: [
        [
          '① 拆分虚地址',
          [['虚拟地址 VA', '12345ABCH'], ['虚页号 VPN', '12345H（高 20 位）'], ['页内偏移', 'ABCH（低 12 位直通）']],
          '4 KiB = 2¹² B，低 12 位 ABCH 在虚实转换前后完全一致，MMU 只需将高位 VPN 翻译为物理页框号 PFN。',
          `<svg viewBox="0 0 680 136" role="img" aria-label="虚拟地址拆分为虚页号VPN与页内偏移">
            <rect x="30" y="28" width="380" height="52" rx="7" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
            <text x="220" y="50" text-anchor="middle" fill="var(--accent)" font-size="13.5" font-weight="700">虚页号 VPN（位 31…12）= 12345H</text>
            <text x="220" y="70" text-anchor="middle" fill="var(--muted)" font-size="12">送往 TLB（缺失再查主存页表）查找 PFN</text>
            <rect x="416" y="28" width="234" height="52" rx="7" fill="var(--surface)" stroke="var(--accent-line)" stroke-width="1.6"/>
            <text x="533" y="50" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="700">页内偏移（位 11…0）= ABCH</text>
            <text x="533" y="70" text-anchor="middle" fill="var(--muted)" font-size="12">4 KiB 页内原样保留直通物理地址低 12 位</text>
            <text x="340" y="112" text-anchor="middle" fill="var(--text)" font-size="13">若物理 Cache 组索引全部落在低 12 位内（VIPT），还可在查 TLB 的同时并行索引 Cache 组</text>
          </svg>`,
        ],
        [
          '② TLB 快表命中',
          [['匹配快表项', 'VPN=12345H, V=1'], ['输出页框号', 'PFN = 345H'], ['合成物理地址', '345ABCH → 查 Cache']],
          'TLB 命中无需为地址转换访问主存页表，当拍拼接 PFN|ABCH = 345ABCH 并核验权限，直接访问物理 Cache。',
          `<svg viewBox="0 0 680 136" role="img" aria-label="TLB命中快速合成物理地址">
            <rect x="18" y="34" width="136" height="66" rx="7" fill="var(--surface)" stroke="var(--accent)"/>
            <text x="86" y="62" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">VA 12345ABCH</text>
            <text x="86" y="83" text-anchor="middle" fill="var(--muted)" font-size="11.5">取 VPN=12345H</text>
            <path d="M158 67h22m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="1.8"/>
            <rect x="184" y="34" width="160" height="66" rx="7" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
            <text x="264" y="60" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">TLB 命中 ✓</text>
            <text x="264" y="82" text-anchor="middle" fill="var(--heading)" font-size="12">0 次主存页表访问</text>
            <path d="M348 67h22m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="1.8"/>
            <rect x="374" y="34" width="142" height="66" rx="7" fill="var(--accent-soft)" stroke="var(--accent)"/>
            <text x="445" y="60" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">PA = 345ABCH</text>
            <text x="445" y="82" text-anchor="middle" fill="var(--accent)" font-size="12">PFN 345H + ABCH</text>
            <path d="M520 67h22m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="1.8"/>
            <rect x="546" y="34" width="116" height="66" rx="7" fill="var(--surface)" stroke="var(--accent-line)"/>
            <text x="604" y="62" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">数据 Cache</text>
            <text x="604" y="83" text-anchor="middle" fill="var(--muted)" font-size="11.5">比对物理 Tag</text>
          </svg>`,
        ],
        [
          '③ TLB 缺失 · 页表有效',
          [['TLB 状态', '未命中（仅快表缺失）'], ['查主存页表', 'PTE 存在位 P=1 → PFN=345H'], ['后续动作', '回填 TLB，PA 仍为 345ABCH']],
          '快表未命中不等于缺页！只要主存页表中存在位 P=1，页面仍在内存中，无需访问磁盘，也无需调页。',
          `<svg viewBox="0 0 680 136" role="img" aria-label="TLB缺失但主存页表命中并回填TLB">
            <rect x="18" y="34" width="136" height="66" rx="7" fill="var(--surface-subtle)" stroke="var(--line)"/>
            <text x="86" y="60" text-anchor="middle" fill="var(--muted)" font-size="13" font-weight="700">1. 查 TLB 未中</text>
            <text x="86" y="82" text-anchor="middle" fill="var(--muted)" font-size="11.5">转入页表遍历</text>
            <path d="M158 67h20m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="1.8"/>
            <rect x="182" y="34" width="168" height="66" rx="7" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.7"/>
            <text x="266" y="60" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">2. 主存页表命中 ✓</text>
            <text x="266" y="82" text-anchor="middle" fill="var(--heading)" font-size="12">PTE.P=1, PFN=345H</text>
            <path d="M354 67h20m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="1.8"/>
            <rect x="378" y="34" width="138" height="66" rx="7" fill="var(--surface)" stroke="var(--accent-line)"/>
            <text x="447" y="60" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">3. 回填 TLB</text>
            <text x="447" y="82" text-anchor="middle" fill="var(--muted)" font-size="11.5">缓存 12345H→345H</text>
            <path d="M520 67h20m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="1.8"/>
            <rect x="544" y="34" width="118" height="66" rx="7" fill="var(--accent-soft)" stroke="var(--accent)"/>
            <text x="603" y="60" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">4. 访存继续</text>
            <text x="603" y="82" text-anchor="middle" fill="var(--accent)" font-size="12">PA = 345ABCH</text>
          </svg>`,
        ],
        [
          '④ 缺页异常（PTE 不驻留）',
          [['页表项状态', '存在位 P = 0（不在主存）'], ['异常处理', '陷入 OS 内核，DMA 从磁盘调页'], ['异常返回点', '回到原故障指令 PC 重新执行']],
          'TLB 必未命中且页表 P=0 时触发缺页故障（Fault）：OS 调入页面、更新页表后，返回故障指令本身重执（此时 TLB/页表命中）。',
          `<svg viewBox="0 0 680 136" role="img" aria-label="缺页异常陷入内核调页并重执原指令">
            <rect x="18" y="34" width="142" height="66" rx="7" fill="var(--warning-soft)" stroke="var(--mv-c2)" stroke-width="1.7"/>
            <text x="89" y="60" text-anchor="middle" fill="var(--mv-c2)" font-size="13" font-weight="700">1. PTE 存在位=0</text>
            <text x="89" y="82" text-anchor="middle" fill="var(--muted)" font-size="11.5">触发缺页故障异常</text>
            <path d="M164 67h18m-5-5 5 5-5 5" fill="none" stroke="var(--mv-c2)" stroke-width="1.8"/>
            <rect x="186" y="34" width="156" height="66" rx="7" fill="var(--surface)" stroke="var(--mv-c2)"/>
            <text x="264" y="60" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">2. OS 缺页处理</text>
            <text x="264" y="82" text-anchor="middle" fill="var(--muted)" font-size="11.5">分配页框（脏则写回）</text>
            <path d="M346 67h18m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="1.8"/>
            <rect x="368" y="34" width="142" height="66" rx="7" fill="var(--surface)" stroke="var(--accent-line)"/>
            <text x="439" y="60" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">3. 磁盘调页置 P=1</text>
            <text x="439" y="82" text-anchor="middle" fill="var(--muted)" font-size="11.5">DMA 装入 4 KiB</text>
            <path d="M514 67h18m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="1.8"/>
            <rect x="536" y="34" width="126" height="66" rx="7" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.7"/>
            <text x="599" y="60" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">4. 重执原指令</text>
            <text x="599" y="82" text-anchor="middle" fill="var(--heading)" font-size="11.5">返回原故障 PC</text>
          </svg>`,
        ],
      ],
    },

    'co-addressing': {
      title: '同一形式地址字段在四种寻址方式下的取数路径与访存次数',
      subtitle: '设定指令地址字段 A=20H，寄存器 R1=20H，主存 M[20H]=80H、M[80H]=99H，对比操作数最终取值。',
      steps: [
        [
          '① 立即寻址（0 次访存）',
          [['形式字段 A', '20H（即操作数本身）'], ['取数访存次数', '0 次（随指令取指已进 IR）'], ['所得操作数', '20H']],
          '指令译码后直接从 IR 的立即数字段做零扩展或符号扩展送 ALU，无需再访问寄存器堆或数据主存。',
          `<svg viewBox="0 0 680 132" role="img" aria-label="立即寻址0次数据访存">
            <rect x="24" y="34" width="210" height="64" rx="7" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.7"/>
            <text x="129" y="60" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">IR 指令字：[ OP | #20H ]</text>
            <text x="129" y="82" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="660">字段本身就是操作数</text>
            <path d="M240 66h186m-6-5 6 5-6 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
            <text x="333" y="54" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="660">扩展器直达（0 次数据访存）</text>
            <rect x="432" y="34" width="224" height="64" rx="7" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.7"/>
            <text x="544" y="60" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="700">ALU 获得操作数 = 20H</text>
            <text x="544" y="82" text-anchor="middle" fill="var(--muted)" font-size="12">主存 M[20H]、M[80H] 均未触及</text>
          </svg>`,
        ],
        [
          '② 直接寻址（1 次访存）',
          [['有效地址 EA', 'EA = A = 20H'], ['取数访存次数', '1 次数据访存'], ['所得操作数', 'M[20H] = 80H']],
          '将形式地址 20H 直接送 MAR 读一次主存，取出单元 20H 中保存的内容 80H 作为操作数。',
          `<svg viewBox="0 0 680 132" role="img" aria-label="直接寻址1次数据访存">
            <rect x="20" y="34" width="168" height="64" rx="7" fill="var(--surface)" stroke="var(--accent-line)"/>
            <text x="104" y="60" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">IR：[ OP | 20H ]</text>
            <text x="104" y="82" text-anchor="middle" fill="var(--muted)" font-size="12">EA = 20H</text>
            <path d="M192 66h38m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="1.8"/>
            <rect x="234" y="34" width="200" height="64" rx="7" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.7"/>
            <text x="334" y="60" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">第 1 次读主存 M[20H]</text>
            <text x="334" y="82" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="660">读出内容 80H</text>
            <path d="M438 66h38m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="1.8"/>
            <rect x="480" y="34" width="180" height="64" rx="7" fill="var(--surface)" stroke="var(--accent)"/>
            <text x="570" y="60" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="700">操作数 = 80H</text>
            <text x="570" y="82" text-anchor="middle" fill="var(--muted)" font-size="12">执行阶段 1 次访存</text>
          </svg>`,
        ],
        [
          '③ 寄存器间接（1 次访存）',
          [['有效地址 EA', 'EA = (R1) = 20H'], ['取数访存次数', '读寄存器 + 1 次数据访存'], ['所得操作数', 'M[20H] = 80H']],
          '指令只给短寄存器号 R1，从片内寄存器堆读出完整宽地址 20H，再访存 1 次取得 M[20H]=80H。',
          `<svg viewBox="0 0 680 132" role="img" aria-label="寄存器间接寻址1次数据访存">
            <rect x="18" y="34" width="136" height="64" rx="7" fill="var(--surface)" stroke="var(--line)"/>
            <text x="86" y="60" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">IR：[OP | (R1)]</text>
            <text x="86" y="82" text-anchor="middle" fill="var(--muted)" font-size="11.5">短字段选 R1</text>
            <path d="M158 66h20m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="1.8"/>
            <rect x="182" y="34" width="144" height="64" rx="7" fill="var(--surface-subtle)" stroke="var(--accent-line)"/>
            <text x="254" y="60" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">读片内 R1=20H</text>
            <text x="254" y="82" text-anchor="middle" fill="var(--muted)" font-size="11.5">不计主存访问</text>
            <path d="M330 66h20m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="1.8"/>
            <rect x="354" y="34" width="154" height="64" rx="7" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.7"/>
            <text x="431" y="60" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">读主存 M[20H]</text>
            <text x="431" y="82" text-anchor="middle" fill="var(--heading)" font-size="12">1 次数据访存</text>
            <path d="M512 66h20m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="1.8"/>
            <rect x="536" y="34" width="126" height="64" rx="7" fill="var(--surface)" stroke="var(--accent)"/>
            <text x="599" y="65" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="700">操作数 = 80H</text>
          </svg>`,
        ],
        [
          '④ 存储器间接（2 次访存）',
          [['有效地址 EA', 'EA = M[20H] = 80H'], ['取数访存次数', '2 次（间址周期 + 执行周期）'], ['所得操作数', 'M[80H] = 99H']],
          '第一次访存读 M[20H] 拿到指针 80H（间址阶段），第二次访存读 M[80H] 才拿到真正的操作数 99H。',
          `<svg viewBox="0 0 680 132" role="img" aria-label="存储器间接寻址2次数据访存">
            <rect x="18" y="34" width="130" height="64" rx="7" fill="var(--surface)" stroke="var(--line)"/>
            <text x="83" y="60" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">IR：[OP | @20H]</text>
            <text x="83" y="82" text-anchor="middle" fill="var(--muted)" font-size="11.5">形式地址 20H</text>
            <path d="M152 66h18m-5-5 5 5-5 5" fill="none" stroke="var(--mv-c2)" stroke-width="1.8"/>
            <rect x="174" y="34" width="156" height="64" rx="7" fill="var(--warning-soft)" stroke="var(--mv-c2)" stroke-width="1.6"/>
            <text x="252" y="60" text-anchor="middle" fill="var(--mv-c2)" font-size="13" font-weight="700">① 间址读 M[20H]</text>
            <text x="252" y="82" text-anchor="middle" fill="var(--heading)" font-size="12">得 EA = 80H</text>
            <path d="M334 66h18m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="1.8"/>
            <rect x="356" y="34" width="156" height="64" rx="7" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.7"/>
            <text x="434" y="60" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">② 执行读 M[80H]</text>
            <text x="434" y="82" text-anchor="middle" fill="var(--heading)" font-size="12">得目标数据 99H</text>
            <path d="M516 66h18m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="1.8"/>
            <rect x="538" y="34" width="124" height="64" rx="7" fill="var(--surface)" stroke="var(--accent)"/>
            <text x="600" y="60" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="700">操作数 = 99H</text>
            <text x="600" y="82" text-anchor="middle" fill="var(--mv-c2)" font-size="11.5" font-weight="660">共 2 次数据访存</text>
          </svg>`,
        ],
      ],
    },

    'co-pipeline': {
      title: '五段流水线时空图：数据旁路、Load-use 气泡与分支冲刷',
      subtitle: '观察不同冒险场景下第 1～7 拍的阶段排布（IF / ID / EX / MEM / WB）与转发箭头。',
      steps: [
        [
          '① 无依赖独立指令',
          [['I₁：ADD R1,R2,R3', 'C1(IF) → C3(EX) → C5(WB)'], ['I₂：ADD R6,R4,R5', 'C2(IF) → C4(EX) → C6(WB)'], ['总拍数', '5 + 2 − 1 = 6 拍']],
          '两条指令目标与源寄存器互不相干，流水线无停顿顺延重叠，6 拍完成 2 条指令。',
          `<svg viewBox="0 0 680 152" role="img" aria-label="独立指令6拍无停顿五段流水">
            <g fill="var(--muted)" font-size="12.5" font-weight="700" text-anchor="middle">
              <text x="180" y="22">C1</text><text x="252" y="22">C2</text><text x="324" y="22">C3</text>
              <text x="396" y="22">C4</text><text x="468" y="22">C5</text><text x="540" y="22">C6</text><text x="612" y="22">C7</text>
            </g>
            <text x="18" y="58" fill="var(--heading)" font-size="13" font-weight="700">I₁ ADD R1..</text>
            <rect x="148" y="36" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="180" y="58" text-anchor="middle" fill="var(--heading)" font-size="13">IF</text>
            <rect x="220" y="36" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="252" y="58" text-anchor="middle" fill="var(--heading)" font-size="13">ID</text>
            <rect x="292" y="36" width="64" height="34" rx="5" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="324" y="58" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">EX</text>
            <rect x="364" y="36" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="396" y="58" text-anchor="middle" fill="var(--heading)" font-size="13">MEM</text>
            <rect x="436" y="36" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="468" y="58" text-anchor="middle" fill="var(--heading)" font-size="13">WB</text>
            <text x="18" y="110" fill="var(--heading)" font-size="13" font-weight="700">I₂ ADD R6..</text>
            <rect x="220" y="88" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="252" y="110" text-anchor="middle" fill="var(--heading)" font-size="13">IF</text>
            <rect x="292" y="88" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="324" y="110" text-anchor="middle" fill="var(--heading)" font-size="13">ID</text>
            <rect x="364" y="88" width="64" height="34" rx="5" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="396" y="110" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">EX</text>
            <rect x="436" y="88" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="468" y="110" text-anchor="middle" fill="var(--heading)" font-size="13">MEM</text>
            <rect x="508" y="88" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="540" y="110" text-anchor="middle" fill="var(--heading)" font-size="13">WB</text>
          </svg>`,
        ],
        [
          '② ALU→ALU 零气泡旁路',
          [['I₁：ADD R1,R2,R3', 'C3(EX) 末锁存新 R1 到 EX/MEM'], ['I₂：SUB R4,R1,R5', 'C4(EX) 直接从旁路取 R1'], ['总拍数', '仍为 6 拍（0 停顿）']],
          '算术指令在 C3 的 EX 末已算出 R1，经 EX/MEM→ALU 转发通路直送 C4 的 I₂ EX 段，无需苦等 C5 写回。',
          `<svg viewBox="0 0 680 152" role="img" aria-label="ALU结果转发零气泡6拍">
            <g fill="var(--muted)" font-size="12.5" font-weight="700" text-anchor="middle">
              <text x="180" y="22">C1</text><text x="252" y="22">C2</text><text x="324" y="22">C3</text>
              <text x="396" y="22">C4</text><text x="468" y="22">C5</text><text x="540" y="22">C6</text><text x="612" y="22">C7</text>
            </g>
            <text x="18" y="58" fill="var(--heading)" font-size="13" font-weight="700">I₁ ADD R1..</text>
            <rect x="148" y="36" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="180" y="58" text-anchor="middle" fill="var(--heading)" font-size="13">IF</text>
            <rect x="220" y="36" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="252" y="58" text-anchor="middle" fill="var(--heading)" font-size="13">ID</text>
            <rect x="292" y="36" width="64" height="34" rx="5" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/><text x="324" y="58" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">EX(产R1)</text>
            <rect x="364" y="36" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="396" y="58" text-anchor="middle" fill="var(--heading)" font-size="13">MEM</text>
            <rect x="436" y="36" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="468" y="58" text-anchor="middle" fill="var(--heading)" font-size="13">WB</text>
            <path d="M336 70v9h60v9m-3.5-3.5 3.5 3.5 3.5-3.5" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"/>
            <text x="18" y="110" fill="var(--heading)" font-size="13" font-weight="700">I₂ SUB ..,R1</text>
            <rect x="220" y="88" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="252" y="110" text-anchor="middle" fill="var(--heading)" font-size="13">IF</text>
            <rect x="292" y="88" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="324" y="110" text-anchor="middle" fill="var(--heading)" font-size="13">ID</text>
            <rect x="364" y="88" width="64" height="34" rx="5" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/><text x="396" y="110" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">EX(接旁路)</text>
            <rect x="436" y="88" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="468" y="110" text-anchor="middle" fill="var(--heading)" font-size="13">MEM</text>
            <rect x="508" y="88" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="540" y="110" text-anchor="middle" fill="var(--heading)" font-size="13">WB</text>
          </svg>`,
        ],
        [
          '③ Load-use 必插 1 气泡',
          [['I₁：LW R1,0(R2)', 'C4(MEM) 末才从主存读出 R1'], ['I₂：ADD R4,R1,R5', 'C4 插入气泡，C5(EX) 接旁路'], ['总拍数', '6 + 1 = 7 拍']],
          'LW 的数据在 C4 末才就绪，无法穿越回 C4 初的 EX，硬件冻结 ID 一拍插入 Bubble，C5 再经 MEM/WB 旁路执行。',
          `<svg viewBox="0 0 680 152" role="img" aria-label="Load-use冒险插入1拍气泡并在C5转发">
            <g fill="var(--muted)" font-size="12.5" font-weight="700" text-anchor="middle">
              <text x="180" y="22">C1</text><text x="252" y="22">C2</text><text x="324" y="22">C3</text>
              <text x="396" y="22">C4</text><text x="468" y="22">C5</text><text x="540" y="22">C6</text><text x="612" y="22">C7</text>
            </g>
            <text x="18" y="58" fill="var(--heading)" font-size="13" font-weight="700">I₁ LW R1..</text>
            <rect x="148" y="36" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="180" y="58" text-anchor="middle" fill="var(--heading)" font-size="13">IF</text>
            <rect x="220" y="36" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="252" y="58" text-anchor="middle" fill="var(--heading)" font-size="13">ID</text>
            <rect x="292" y="36" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="324" y="58" text-anchor="middle" fill="var(--heading)" font-size="13">EX</text>
            <rect x="364" y="36" width="64" height="34" rx="5" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/><text x="396" y="58" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">MEM(得R1)</text>
            <rect x="436" y="36" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="468" y="58" text-anchor="middle" fill="var(--heading)" font-size="13">WB</text>
            <path d="M408 70v9h60v9m-3.5-3.5 3.5 3.5 3.5-3.5" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"/>
            <text x="18" y="110" fill="var(--heading)" font-size="13" font-weight="700">I₂ ADD ..,R1</text>
            <rect x="220" y="88" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="252" y="110" text-anchor="middle" fill="var(--heading)" font-size="13">IF</text>
            <rect x="292" y="88" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="324" y="110" text-anchor="middle" fill="var(--heading)" font-size="13">ID</text>
            <rect x="364" y="88" width="64" height="34" rx="5" fill="var(--warning-soft)" stroke="var(--mv-c2)" stroke-dasharray="4 3"/><text x="396" y="110" text-anchor="middle" fill="var(--mv-c2)" font-size="12.5" font-weight="700">气泡</text>
            <rect x="436" y="88" width="64" height="34" rx="5" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/><text x="468" y="110" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">EX</text>
            <rect x="508" y="88" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="540" y="110" text-anchor="middle" fill="var(--heading)" font-size="13">MEM</text>
            <rect x="580" y="88" width="64" height="34" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="612" y="110" text-anchor="middle" fill="var(--heading)" font-size="13">WB</text>
          </svg>`,
        ],
        [
          '④ 分支预测失败冲刷',
          [['分支判定点', 'I₁(BEQ) 在 C3(EX) 末判出跳'], ['冲刷年轻指令', '清除处于 IF/ID 的两条错路指令'], ['恢复取指', 'C4 从真实跳转目标重新 IF']],
          '若预测不跳而 C3 末算出实际跳转，需将 C2、C3 已顺延取入的两条错误路径指令清成 NOP（损失 2 拍）。',
          `<svg viewBox="0 0 680 152" role="img" aria-label="分支预测失败在EX末冲刷两条错路径指令">
            <g fill="var(--muted)" font-size="12.5" font-weight="700" text-anchor="middle">
              <text x="180" y="20">C1</text><text x="252" y="20">C2</text><text x="324" y="20">C3</text>
              <text x="396" y="20">C4</text><text x="468" y="20">C5</text><text x="540" y="20">C6</text><text x="612" y="20">C7</text>
            </g>
            <text x="18" y="48" fill="var(--heading)" font-size="12.5" font-weight="700">BEQ（跳转）</text>
            <rect x="148" y="28" width="64" height="28" rx="4" fill="var(--surface)" stroke="var(--line)"/><text x="180" y="47" text-anchor="middle" fill="var(--heading)" font-size="12">IF</text>
            <rect x="220" y="28" width="64" height="28" rx="4" fill="var(--surface)" stroke="var(--line)"/><text x="252" y="47" text-anchor="middle" fill="var(--heading)" font-size="12">ID</text>
            <rect x="292" y="28" width="64" height="28" rx="4" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/><text x="324" y="47" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">EX(判跳)</text>
            <text x="18" y="86" fill="var(--mv-c2)" font-size="12.5" font-weight="700">错路 I₂/I₃</text>
            <rect x="220" y="66" width="64" height="28" rx="4" fill="var(--warning-soft)" stroke="var(--mv-c2)" stroke-dasharray="4 3"/><text x="252" y="85" text-anchor="middle" fill="var(--mv-c2)" font-size="12">IF</text>
            <rect x="292" y="66" width="64" height="28" rx="4" fill="var(--warning-soft)" stroke="var(--mv-c2)" stroke-dasharray="4 3"/><text x="324" y="85" text-anchor="middle" fill="var(--mv-c2)" font-size="12">ID → 清空</text>
            <text x="18" y="124" fill="var(--accent)" font-size="12.5" font-weight="700">目标指令 T₁</text>
            <rect x="364" y="104" width="64" height="28" rx="4" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="396" y="123" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">IF</text>
            <rect x="436" y="104" width="64" height="28" rx="4" fill="var(--surface)" stroke="var(--line)"/><text x="468" y="123" text-anchor="middle" fill="var(--heading)" font-size="12">ID</text>
            <rect x="508" y="104" width="64" height="28" rx="4" fill="var(--surface)" stroke="var(--line)"/><text x="540" y="123" text-anchor="middle" fill="var(--heading)" font-size="12">EX</text>
            <rect x="580" y="104" width="64" height="28" rx="4" fill="var(--surface)" stroke="var(--line)"/><text x="612" y="123" text-anchor="middle" fill="var(--heading)" font-size="12">MEM</text>
          </svg>`,
        ],
      ],
    },

    'co-bus': {
      title: '地址/数据分时复用总线：单字独立事务 vs 四字突发（Burst）传输',
      subtitle: '100 MHz（10 ns/拍）32 位复用总线读取连续 16 B（4 个 32 位字），对比有效带宽变化。',
      steps: [
        [
          '① 单字独立事务（8 拍）',
          [['相位序列', 'A₀, D₀, A₁, D₁, A₂, D₂, A₃, D₃'], ['总耗时', '8 拍 = 80 ns'], ['有效数据带宽', '16 B ÷ 80 ns = 200 MB/s']],
          '每次只传 1 个 32 位字都要重新在复用总线上发一次地址拍，一半时钟周期被地址相位消耗。',
          `<svg viewBox="0 0 680 128" role="img" aria-label="非突发独立事务8拍传输4个字">
            <text x="20" y="24" fill="var(--heading)" font-size="13" font-weight="700">无突发：每传 4 B 都要先占 1 拍发地址（共 8 拍 ＝ 80 ns，有效率 50%）</text>
            <rect x="20" y="38" width="74" height="44" rx="5" fill="var(--warning-soft)" stroke="var(--mv-c2)"/><text x="57" y="65" text-anchor="middle" fill="var(--mv-c2)" font-size="12.5" font-weight="700">T1: A₀</text>
            <rect x="100" y="38" width="74" height="44" rx="5" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="137" y="65" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">T2: D₀</text>
            <rect x="180" y="38" width="74" height="44" rx="5" fill="var(--warning-soft)" stroke="var(--mv-c2)"/><text x="217" y="65" text-anchor="middle" fill="var(--mv-c2)" font-size="12.5" font-weight="700">T3: A₁</text>
            <rect x="260" y="38" width="74" height="44" rx="5" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="297" y="65" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">T4: D₁</text>
            <rect x="340" y="38" width="74" height="44" rx="5" fill="var(--warning-soft)" stroke="var(--mv-c2)"/><text x="377" y="65" text-anchor="middle" fill="var(--mv-c2)" font-size="12.5" font-weight="700">T5: A₂</text>
            <rect x="420" y="38" width="74" height="44" rx="5" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="457" y="65" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">T6: D₂</text>
            <rect x="500" y="38" width="74" height="44" rx="5" fill="var(--warning-soft)" stroke="var(--mv-c2)"/><text x="537" y="65" text-anchor="middle" fill="var(--mv-c2)" font-size="12.5" font-weight="700">T7: A₃</text>
            <rect x="580" y="38" width="74" height="44" rx="5" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="617" y="65" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">T8: D₃</text>
            <text x="340" y="108" text-anchor="middle" fill="var(--muted)" font-size="12.5">峰值标称带宽 400 MB/s，实际有效载荷带宽降至 200 MB/s</text>
          </svg>`,
        ],
        [
          '② 四字突发传输（5 拍）',
          [['相位序列', '首地址 A₀ → 连续 D₀, D₁, D₂, D₃'], ['总耗时', '1 + 4 = 5 拍 = 50 ns'], ['有效数据带宽', '16 B ÷ 50 ns = 320 MB/s']],
          '突发事务只送一次首地址 A₀，从设备自动递增地址并在随后 4 拍连续返回 4 个字（常用于填充 Cache 行）。',
          `<svg viewBox="0 0 680 128" role="img" aria-label="四字突发传输5拍完成16字节">
            <text x="20" y="24" fill="var(--heading)" font-size="13" font-weight="700">4 字突发（Burst）：1 拍首地址摊薄到 4 拍连续数据（共 5 拍 ＝ 50 ns，有效率 80%）</text>
            <rect x="20" y="38" width="84" height="44" rx="5" fill="var(--warning-soft)" stroke="var(--mv-c2)"/><text x="62" y="65" text-anchor="middle" fill="var(--mv-c2)" font-size="12.5" font-weight="700">T1: 首址A₀</text>
            <rect x="110" y="38" width="84" height="44" rx="5" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/><text x="152" y="65" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">T2: D₀</text>
            <rect x="200" y="38" width="84" height="44" rx="5" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/><text x="242" y="65" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">T3: D₁</text>
            <rect x="290" y="38" width="84" height="44" rx="5" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/><text x="332" y="65" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">T4: D₂</text>
            <rect x="380" y="38" width="84" height="44" rx="5" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/><text x="422" y="65" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">T5: D₃</text>
            <rect x="474" y="38" width="186" height="44" rx="5" fill="var(--surface-subtle)" stroke="var(--line)" stroke-dasharray="5 3"/>
            <text x="567" y="65" text-anchor="middle" fill="var(--muted)" font-size="12">省去 3 拍重复地址开销</text>
            <text x="340" y="108" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="660">有效带宽从 200 MB/s 提升至 320 MB/s（提升 60%）</text>
          </svg>`,
        ],
      ],
    },

    'co-dma': {
      title: '跟踪 4 KiB DMA 块读入主存的地址寄存器与计数器变化',
      subtitle: '观察「预处理配置 → 周期挪用数据直传（AR+4, WC−4） → 后处理中断通知」三阶段职责分离。',
      steps: [
        [
          '① CPU 预处理配置',
          [['传送方向', '外设 → 主存'], ['主存地址 AR', '8000H'], ['剩余字节计数 WC', '4096 B (1024 个 32 位字)']],
          'CPU 执行几条 I/O 指令向 DMA 控制器写入主存首址、外设址、传送长度和启动命令，随后转去执行其他程序。',
          `<svg viewBox="0 0 680 138" role="img" aria-label="CPU初始化配置DMA控制器寄存器">
            <rect x="24" y="32" width="168" height="74" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.7"/>
            <text x="108" y="58" text-anchor="middle" fill="var(--accent)" font-size="13.5" font-weight="700">CPU（预处理）</text>
            <text x="108" y="80" text-anchor="middle" fill="var(--heading)" font-size="12">写命令与参数后</text>
            <text x="108" y="96" text-anchor="middle" fill="var(--muted)" font-size="11.5">继续运行原程序</text>
            <path d="M196 69h38m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
            <rect x="238" y="24" width="224" height="90" rx="8" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.6"/>
            <text x="350" y="48" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="700">DMA 控制器内部寄存器</text>
            <text x="350" y="72" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">AR = 8000H · WC = 4096 B</text>
            <text x="350" y="94" text-anchor="middle" fill="var(--muted)" font-size="12">等待外设缓冲攒够 4 B</text>
            <rect x="494" y="32" width="162" height="74" rx="8" fill="var(--surface-subtle)" stroke="var(--line)"/>
            <text x="575" y="62" text-anchor="middle" fill="var(--muted)" font-size="13" font-weight="700">主存 8000H～8FFFH</text>
            <text x="575" y="84" text-anchor="middle" fill="var(--muted)" font-size="12">目标缓冲区待写入</text>
          </svg>`,
        ],
        [
          '② 周期挪用写首字',
          [['总线控制权', 'DMA 挪用 1 个存储周期'], ['本次写入范围', 'M[8000H…8003H] (4 B)'], ['更新后寄存器', 'AR = 8004H；WC = 4092 B']],
          '外设每准备好 4 B，DMA 申请挪用一次总线直接写主存并硬件自动更新 AR 与 WC，全程不打断 CPU 指令流（无需保存现场）。',
          `<svg viewBox="0 0 680 138" role="img" aria-label="DMA周期挪用写入首字并自增地址递减计数">
            <rect x="20" y="32" width="150" height="74" rx="8" fill="var(--surface)" stroke="var(--accent-line)"/>
            <text x="95" y="60" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">高速外设接口</text>
            <text x="95" y="82" text-anchor="middle" fill="var(--muted)" font-size="12">就绪第 1 个 4 B</text>
            <path d="M174 69h30m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
            <rect x="208" y="24" width="234" height="90" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.7"/>
            <text x="325" y="48" text-anchor="middle" fill="var(--accent)" font-size="13.5" font-weight="700">DMA 主控总线（CPU 不介入）</text>
            <text x="325" y="72" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">AR: 8000H → 8004H</text>
            <text x="325" y="94" text-anchor="middle" fill="var(--heading)" font-size="12.5">WC: 4096 B → 4092 B</text>
            <path d="M446 69h30m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
            <rect x="480" y="32" width="180" height="74" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
            <text x="570" y="60" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">主存 8000H～8003H</text>
            <text x="570" y="82" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="660">已写入 4 B（第 1/1024 次）</text>
          </svg>`,
        ],
        [
          '③ 写完末字计数归零',
          [['末次写入范围', 'M[8FFCH…8FFFH]'], ['更新后 AR', '9000H'], ['剩余计数 WC', '0 B（溢出触发结束信号）']],
          '完成全部 1024 次 4 B 周期挪用后，WC 减至 0，DMA 硬件检测到计数溢出，准备向 CPU 发整块结束中断。',
          `<svg viewBox="0 0 680 138" role="img" aria-label="DMA写完第1024个字后计数器归零">
            <rect x="20" y="32" width="150" height="74" rx="8" fill="var(--surface-subtle)" stroke="var(--line)"/>
            <text x="95" y="60" text-anchor="middle" fill="var(--muted)" font-size="13" font-weight="700">外设数据块</text>
            <text x="95" y="82" text-anchor="middle" fill="var(--muted)" font-size="12">4 KiB 全部送出</text>
            <rect x="208" y="24" width="234" height="90" rx="8" fill="var(--warning-soft)" stroke="var(--mv-c2)" stroke-width="1.7"/>
            <text x="325" y="48" text-anchor="middle" fill="var(--mv-c2)" font-size="13.5" font-weight="700">计数器归零检测</text>
            <text x="325" y="72" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">AR = 9000H · WC = 0 B</text>
            <text x="325" y="94" text-anchor="middle" fill="var(--mv-c2)" font-size="12" font-weight="660">置位 DMA 完成中断请求</text>
            <rect x="480" y="32" width="180" height="74" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
            <text x="570" y="60" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">主存 8000H～8FFFH</text>
            <text x="570" y="82" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">完整 4 KiB 就绪 ✓</text>
          </svg>`,
        ],
        [
          '④ 后处理完成中断',
          [['中断时机', '当前机器指令执行结束边界'], ['中断次数', '整块 4 KiB 仅 1 次中断'], ['驱动收尾', '校验状态并唤醒等待进程']],
          '注意区分：DMA 周期挪用请求在存取周期末即可响应（优先级高于 CPU 访存）；而整块结束后的「DMA 中断」属于普通外中断，在指令周期末响应。',
          `<svg viewBox="0 0 680 138" role="img" aria-label="DMA整块完成后向CPU发起一次后处理中断">
            <rect x="30" y="32" width="240" height="74" rx="8" fill="var(--surface)" stroke="var(--mv-c2)" stroke-width="1.6"/>
            <text x="150" y="58" text-anchor="middle" fill="var(--mv-c2)" font-size="13.5" font-weight="700">DMA 控制器释放总线</text>
            <text x="150" y="82" text-anchor="middle" fill="var(--text)" font-size="12">发出唯一 1 次「块传送结束中断」</text>
            <path d="M276 69h96m-6-5 6 5-6 5" fill="none" stroke="var(--mv-c2)" stroke-width="2"/>
            <text x="324" y="56" text-anchor="middle" fill="var(--mv-c2)" font-size="12" font-weight="660">指令边界响应</text>
            <rect x="378" y="32" width="272" height="74" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.7"/>
            <text x="514" y="58" text-anchor="middle" fill="var(--accent)" font-size="13.5" font-weight="700">CPU 后处理中断服务程序</text>
            <text x="514" y="82" text-anchor="middle" fill="var(--heading)" font-size="12">检查校验状态 → 唤醒等待该块的进程</text>
          </svg>`,
        ],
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
    header.append(
      element('span', 'inline-visual-badge', '交互图解'),
      element('h4', '', diagram.title),
      element('p', '', diagram.subtitle)
    );

    const wrap = element('div', 'ppf-panel is-stacked micro-panel');
    const chart = element('div', 'ppf-chart scan-diagram');
    chart.style.margin = '0';
    chart.style.border = '0';
    chart.style.borderRadius = '12px 12px 0 0';

    const controlsWrap = element('div', 'ppf-controls');
    const controls = element('div', 'button-row');
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', diagram.title);

    const values = element('dl', 'organization-values');
    const explanation = element('p', 'ppf-explanation');
    const state = element('div');
    state.setAttribute('aria-live', 'polite');
    state.setAttribute('aria-atomic', 'true');
    state.append(values, explanation);

    controlsWrap.append(controls, state);
    wrap.append(chart, controlsWrap);
    container.append(header, wrap);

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
      const [, fields, detail, svgMarkup] = diagram.steps[index];
      chart.innerHTML = svgMarkup;
      values.replaceChildren(...fields.map(([name, value]) => {
        const field = element('div');
        field.append(element('dt', '', esc(name)), element('dd', '', value));
        field.firstChild.textContent = name;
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
