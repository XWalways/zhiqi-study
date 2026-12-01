(() => {
  'use strict';

  const wrapStatic = (title, desc, svg) => `
    <div class="inline-visual-header">
      <span class="inline-visual-badge">图解示意</span>
      <h4>${title}</h4>
      <p>${desc}</p>
    </div>
    <div class="static-svg-wrap micro-panel">${svg}</div>`;

  // 1. Ch01: CIA 五大属性与四层纵深防护全景图
  const renderCIALayers = () => wrapStatic(
    '信息安全五大属性（CIA 扩展）与四层纵深防护体系',
    '左图记住五大核心安全目标及典型破坏场景，右图对应物理、网络、系统、应用四层纵深防御。',
    `<svg viewBox="0 0 680 286" role="img" aria-label="CIA五大安全属性与四层纵深防护图" style="width:100%;height:auto;display:block">
      <!-- Left: CIA 5 Properties -->
      <rect x="14" y="14" width="320" height="258" rx="10" fill="var(--surface)" stroke="var(--line)"/>
      <rect x="14" y="14" width="320" height="36" rx="10" fill="var(--accent-soft)"/>
      <text x="174" y="37" text-anchor="middle" fill="var(--accent)" font-size="13.5" font-weight="680">信息安全五大基本属性</text>
      <g font-size="12">
        <rect x="28" y="62" width="292" height="36" rx="7" fill="var(--surface-subtle)" stroke="var(--accent-line)"/>
        <text x="40" y="85" fill="var(--accent)" font-weight="680">机密性</text>
        <text x="102" y="85" fill="var(--text)">防偷看泄露（加密 / 访问控制）</text>

        <rect x="28" y="104" width="292" height="36" rx="7" fill="var(--surface-subtle)" stroke="var(--accent-line)"/>
        <text x="40" y="127" fill="var(--accent)" font-weight="680">完整性</text>
        <text x="102" y="127" fill="var(--text)">防篡改破坏（Hash / 数字签名）</text>

        <rect x="28" y="146" width="292" height="36" rx="7" fill="var(--surface-subtle)" stroke="var(--accent-line)"/>
        <text x="40" y="169" fill="var(--accent)" font-weight="680">可用性</text>
        <text x="102" y="169" fill="var(--text)">防瘫痪中断（冗余 / 抗 DDoS）</text>

        <rect x="28" y="188" width="292" height="34" rx="7" fill="var(--surface)" stroke="var(--line)"/>
        <text x="40" y="209" fill="var(--heading)" font-weight="650">可控性</text>
        <text x="102" y="209" fill="var(--muted)">防失控越权（安全审计 / 日志）</text>

        <rect x="28" y="228" width="292" height="34" rx="7" fill="var(--surface)" stroke="var(--line)"/>
        <text x="40" y="249" fill="var(--heading)" font-weight="650">不可否认性</text>
        <text x="116" y="249" fill="var(--muted)">防赖账抵赖（私钥数字签名）</text>
      </g>

      <!-- Right: 4 Defense Layers -->
      <rect x="348" y="14" width="318" height="258" rx="10" fill="var(--surface)" stroke="var(--line)"/>
      <rect x="348" y="14" width="318" height="36" rx="10" fill="var(--surface-subtle)"/>
      <text x="507" y="37" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="680">纵深防御四层面（由外到内）</text>
      <g text-anchor="middle" font-size="12">
        <rect x="366" y="62" width="282" height="42" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
        <text x="507" y="81" fill="var(--accent)" font-weight="680">应用安全层</text>
        <text x="507" y="98" fill="var(--muted)" font-size="11">防 SQL 注入 / XSS / WAF / 业务鉴权</text>

        <rect x="366" y="112" width="282" height="42" rx="8" fill="var(--surface-subtle)" stroke="var(--line)"/>
        <text x="507" y="131" fill="var(--heading)" font-weight="680">系统安全层</text>
        <text x="507" y="148" fill="var(--muted)" font-size="11">OS 补丁 / 最小权限 / NTFS 与 Linux 权限</text>

        <rect x="366" y="162" width="282" height="42" rx="8" fill="var(--surface-subtle)" stroke="var(--line)"/>
        <text x="507" y="181" fill="var(--heading)" font-weight="680">网络安全层</text>
        <text x="507" y="198" fill="var(--muted)" font-size="11">防火墙 DMZ / VPN / IDS·IPS / VLAN 隔离</text>

        <rect x="366" y="212" width="282" height="46" rx="8" fill="var(--surface)" stroke="var(--mv-c2)" stroke-width="1.5"/>
        <text x="507" y="232" fill="var(--mv-c2)" font-weight="680">物理安全层（安全前提）</text>
        <text x="507" y="250" fill="var(--muted)" font-size="11">机房选址 / 七氟丙烷灭火 / 物理隔离与网闸</text>
      </g>
    </svg>`
  );

  // 2. Ch03: 混合加密（数字信封）全宽交互演示
  function mountHybridCrypto(root) {
    root.innerHTML = `
      <div class="inline-visual-header">
        <span class="inline-visual-badge">交互图解</span>
        <h4>混合加密体制（数字信封）：分步演练</h4>
        <p>点击下方步骤按钮，大图观察对称加密（高效传正文）与非对称加密（安全传会话密钥）如何无缝协作。</p>
      </div>
      <div class="ppf-panel is-stacked micro-panel">
        <div class="ppf-chart">
          <svg viewBox="0 0 680 264" role="img" aria-label="混合加密数字信封流程图">
            <defs><marker id="arr-hy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker></defs>
            <!-- Sender -->
            <rect x="14" y="16" width="192" height="232" rx="12" fill="var(--surface)" stroke="var(--line)" stroke-width="1.4"/>
            <text x="110" y="42" text-anchor="middle" fill="var(--heading)" font-size="14.5" font-weight="690">发送方 Alice</text>
            <rect x="28" y="58" width="164" height="58" rx="9" data-box="m" fill="var(--surface-subtle)" stroke="var(--line)"/>
            <text x="110" y="82" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="660">1. 长明文数据 M</text>
            <text x="110" y="103" text-anchor="middle" fill="var(--muted)" font-size="12">用随机会话密钥 K 对称加密</text>
            <rect x="28" y="130" width="164" height="58" rx="9" data-box="k" fill="var(--surface-subtle)" stroke="var(--line)"/>
            <text x="110" y="154" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="660">2. 临时会话密钥 K</text>
            <text x="110" y="175" text-anchor="middle" fill="var(--muted)" font-size="12">用 Bob 公钥封装成数字信封</text>
            <text x="110" y="224" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="620">兼顾对称效率与公钥分发</text>

            <!-- Channel -->
            <rect x="242" y="34" width="196" height="196" rx="12" data-box="net" fill="var(--accent-soft)" stroke="var(--accent-line)" stroke-width="1.5" stroke-dasharray="5 3"/>
            <text x="340" y="62" text-anchor="middle" fill="var(--accent)" font-size="14" font-weight="690">公网传输载荷</text>
            <rect x="258" y="82" width="164" height="52" rx="8" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.5"/>
            <text x="340" y="104" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="660">AES(M, K) 正文密文</text>
            <text x="340" y="123" text-anchor="middle" fill="var(--muted)" font-size="11.5">对称加密 · 高速保护大文件</text>
            <rect x="258" y="148" width="164" height="52" rx="8" fill="var(--surface)" stroke="var(--mv-c2)" stroke-width="1.5"/>
            <text x="340" y="170" text-anchor="middle" fill="var(--mv-c2)" font-size="13" font-weight="660">RSA(K, KB_pub)</text>
            <text x="340" y="189" text-anchor="middle" fill="var(--muted)" font-size="11.5">数字信封 · 仅保护短密钥 K</text>

            <!-- Receiver -->
            <rect x="474" y="16" width="192" height="232" rx="12" fill="var(--surface)" stroke="var(--line)" stroke-width="1.4"/>
            <text x="570" y="42" text-anchor="middle" fill="var(--heading)" font-size="14.5" font-weight="690">接收方 Bob</text>
            <rect x="488" y="58" width="164" height="58" rx="9" data-box="dec-k" fill="var(--surface-subtle)" stroke="var(--line)"/>
            <text x="570" y="82" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="660">3. Bob 私钥解封信封</text>
            <text x="570" y="103" text-anchor="middle" fill="var(--muted)" font-size="12">用 KB_pri 还原会话密钥 K</text>
            <rect x="488" y="130" width="164" height="58" rx="9" data-box="dec-m" fill="var(--surface-subtle)" stroke="var(--line)"/>
            <text x="570" y="154" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="660">4. 用 K 解密正文</text>
            <text x="570" y="175" text-anchor="middle" fill="var(--muted)" font-size="12">对称算法高效还原明文 M</text>
            <text x="570" y="224" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="650">私钥仅 Bob 独占保管</text>

            <line x1="206" y1="132" x2="238" y2="132" stroke="var(--accent)" stroke-width="2.4" marker-end="url(#arr-hy)"/>
            <line x1="438" y1="132" x2="470" y2="132" stroke="var(--accent)" stroke-width="2.4" marker-end="url(#arr-hy)"/>
          </svg>
        </div>
        <div class="ppf-controls">
          <div class="button-row">
            <button type="button" class="button button-secondary" data-step="1">① 对称加密正文</button>
            <button type="button" class="button button-secondary" data-step="2">② 公钥封装密钥</button>
            <button type="button" class="button button-secondary" data-step="3">③ 私钥解出密钥</button>
            <button type="button" class="button button-secondary" data-step="4">④ 对称还原明文</button>
          </div>
          <div class="ppf-explanation" data-role="msg" aria-live="polite"></div>
        </div>
      </div>`;
    const steps = {
      1: { box: 'm', msg: '步骤 1（对称加密正文）：Alice 随机生成一次性对称会话密钥 K（如 AES-256 或 SM4），快速加密体积庞大的业务明文 M，彻底解决非对称算法加解密长数据速度慢的瓶颈。' },
      2: { box: 'k', msg: '步骤 2（接收方公钥封装数字信封）：Alice 先验证 Bob 公钥的真实身份归属（如通过数字证书），再用 Bob 的公钥 KB_pub 加密短小的会话密钥 K，形成「数字信封」连同正文密文一起发出。' },
      3: { box: 'dec-k', msg: '步骤 3（接收方私钥解封）：Bob 收到正文密文与数字信封后，使用只有自己掌握的私钥 KB_pri 解开数字信封，安全还原出会话密钥 K。' },
      4: { box: 'dec-m', msg: '步骤 4（对称还原正文）：Bob 使用刚解出的会话密钥 K 解密正文密文得到明文 M。现代 TLS 1.3 同样用对称加密保护正文，而会话密钥由临时 ECDHE 协商或预共享密钥派生。' },
    };
    const btns = [...root.querySelectorAll('[data-step]')];
    function show(id) {
      const s = steps[id];
      root.querySelectorAll('[data-box]').forEach(el => {
        const active = el.dataset.box === s.box;
        el.setAttribute('stroke', active ? 'var(--accent)' : 'var(--line)');
        el.setAttribute('stroke-width', active ? '2.6' : '1.2');
        el.setAttribute('fill', active ? 'var(--accent-soft)' : 'var(--surface-subtle)');
      });
      btns.forEach(b => {
        const active = b.dataset.step === String(id);
        b.classList.toggle('button-primary', active);
        b.classList.toggle('button-secondary', !active);
      });
      root.querySelector('[data-role="msg"]').textContent = s.msg;
    }
    btns.forEach(b => b.addEventListener('click', () => show(b.dataset.step)));
    show(1);
  }

  // 3. Ch02: 三种网络传输加密对照图
  const renderTransmissionCrypto = () => wrapStatic(
    '链路加密 vs 节点加密 vs 端到端加密对照',
    '沿路径比较解密位置、明文出现的位置和可见的内外层报头。',
    `<svg viewBox="0 0 680 250" role="img" aria-label="链路加密节点加密与端到端加密对照图" style="width:100%;height:auto;display:block">
      <g font-size="12">
        <!-- Row 1: Link -->
        <rect x="14" y="14" width="112" height="62" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
        <text x="70" y="40" text-anchor="middle" fill="var(--accent)" font-weight="680">链路加密</text>
        <text x="70" y="60" text-anchor="middle" fill="var(--muted)" font-size="11">逐跳保护</text>
        <rect x="140" y="14" width="526" height="62" rx="8" fill="var(--surface)" stroke="var(--line)"/>
        <text x="156" y="38" fill="var(--heading)" font-weight="650">源主机 ──[内层报头与载荷]──▶ 中转节点解密再加密 ──▶ 目的主机</text>
        <text x="156" y="60" fill="var(--muted)" font-size="11.5">内层报头可加密。当前链路转发所需的外层信息仍可见。</text>

        <!-- Row 2: Node -->
        <rect x="14" y="92" width="112" height="62" rx="8" fill="var(--surface-subtle)" stroke="var(--mv-c2)" stroke-width="1.5"/>
        <text x="70" y="118" text-anchor="middle" fill="var(--mv-c2)" font-weight="680">节点加密</text>
        <text x="70" y="138" text-anchor="middle" fill="var(--muted)" font-size="11">报头明文</text>
        <rect x="140" y="92" width="526" height="62" rx="8" fill="var(--surface)" stroke="var(--line)"/>
        <text x="156" y="116" fill="var(--heading)" font-weight="650">源主机 ──[报头明文+载荷密文]──▶ 硬件安全模块内换密钥 ──[载荷密文]──▶ 目的主机</text>
        <text x="156" y="138" fill="var(--muted)" font-size="11.5">特点：主机内存不出现明文，但报文头必须保持明文供节点路由转发。</text>

        <!-- Row 3: E2E -->
        <rect x="14" y="170" width="112" height="62" rx="8" fill="var(--surface-subtle)" stroke="var(--accent-line)" stroke-width="1.5"/>
        <text x="70" y="196" text-anchor="middle" fill="var(--heading)" font-weight="680">端到端加密</text>
        <text x="70" y="216" text-anchor="middle" fill="var(--muted)" font-size="11">HTTPS / PGP</text>
        <rect x="140" y="170" width="526" height="62" rx="8" fill="var(--surface)" stroke="var(--line)"/>
        <text x="156" y="194" fill="var(--heading)" font-weight="650">源主机(加密) ═══════[中间路由器全程不解密]═══════▶ 目的主机(解密)</text>
        <text x="156" y="216" fill="var(--muted)" font-size="11.5">特点：无需信任中间网络节点，部署灵活；但报文头明文，无法隐藏通信双方地址。</text>
      </g>
    </svg>`
  );

  // 4. Ch03: 数字签名与 CA 证书验证链全宽交互图
  function mountSignaturePKI(root) {
    root.innerHTML = `
      <div class="inline-visual-header">
        <span class="inline-visual-badge">交互图解</span>
        <h4>数字签名、双重加解密与 CA 证书验证链</h4>
        <p>切换三种高频考题模式，大图一眼看清每一步究竟使用「谁的公钥」还是「谁的私钥」。</p>
      </div>
      <div class="ppf-panel is-stacked micro-panel">
        <div class="ppf-chart">
          <svg viewBox="0 0 680 242" role="img" aria-label="数字签名与PKI验证流程图">
            <defs><marker id="arr-sig" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker></defs>
            <rect x="14" y="18" width="194" height="206" rx="12" fill="var(--surface)" stroke="var(--accent-line)" stroke-width="1.6"/>
            <text x="111" y="48" text-anchor="middle" fill="var(--accent)" font-size="14.5" font-weight="690" data-role="left-t">发送方 B</text>
            <rect x="28" y="64" width="166" height="40" rx="8" fill="var(--surface-subtle)" stroke="var(--line)"/>
            <text x="111" y="89" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="650" data-role="left-1"></text>
            <rect x="28" y="114" width="166" height="40" rx="8" fill="var(--surface-subtle)" stroke="var(--line)"/>
            <text x="111" y="139" text-anchor="middle" fill="var(--text)" font-size="13" data-role="left-2"></text>
            <rect x="28" y="166" width="166" height="38" rx="8" fill="var(--warning-soft)" stroke="var(--warning)" stroke-opacity=".55"/>
            <text x="111" y="190" text-anchor="middle" fill="var(--mv-c2)" font-size="12.5" font-weight="680" data-role="left-3"></text>

            <line x1="208" y1="121" x2="246" y2="121" stroke="var(--accent)" stroke-width="2.4" marker-end="url(#arr-sig)"/>

            <rect x="250" y="42" width="180" height="158" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
            <text x="340" y="76" text-anchor="middle" fill="var(--accent)" font-size="14" font-weight="690" data-role="mid-t"></text>
            <rect x="266" y="94" width="148" height="42" rx="8" fill="var(--surface)" stroke="var(--accent-line)"/>
            <text x="340" y="120" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="660" data-role="mid-1"></text>
            <text x="340" y="164" text-anchor="middle" fill="var(--muted)" font-size="12.2" data-role="mid-2"></text>

            <line x1="430" y1="121" x2="468" y2="121" stroke="var(--accent)" stroke-width="2.4" marker-end="url(#arr-sig)"/>

            <rect x="472" y="18" width="194" height="206" rx="12" fill="var(--surface)" stroke="var(--line)" stroke-width="1.5"/>
            <text x="569" y="48" text-anchor="middle" fill="var(--heading)" font-size="14.5" font-weight="690" data-role="right-t">接收方 A</text>
            <rect x="486" y="64" width="166" height="40" rx="8" fill="var(--surface-subtle)" stroke="var(--line)"/>
            <text x="569" y="89" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="650" data-role="right-1"></text>
            <rect x="486" y="114" width="166" height="40" rx="8" fill="var(--surface-subtle)" stroke="var(--line)"/>
            <text x="569" y="139" text-anchor="middle" fill="var(--text)" font-size="13" data-role="right-2"></text>
            <rect x="486" y="166" width="166" height="38" rx="8" fill="var(--accent-soft)" stroke="var(--accent-line)"/>
            <text x="569" y="190" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="680" data-role="right-3"></text>
          </svg>
        </div>
        <div class="ppf-controls">
          <fieldset class="ppf-scenarios">
            <legend>选择认证／签名场景</legend>
            <label><input type="radio" name="sig-mode" value="sign" checked> ① 仅数字签名（完整性 + 不可否认性）</label>
            <label><input type="radio" name="sig-mode" value="both"> ② 先签名后加密（机密性 + 不可否认性）</label>
            <label><input type="radio" name="sig-mode" value="ca"> ③ CA 签发与验证 X.509 数字证书</label>
          </fieldset>
          <div class="ppf-explanation" data-role="msg" aria-live="polite"></div>
        </div>
      </div>`;
    const modes = {
      sign: {
        lt: '发送方 B', l1: '1. 按方案处理消息', l2: '2. 用 B 私钥签名', l3: '密钥：KB_pri',
        mt: '网络传输', m1: '{ 消息, 签名 }', m2: '明文 + 签名值',
        rt: '接收方 A', r1: '1. 验证 B 的公钥', r2: '2. 校验消息与签名', r3: '密钥：KB_pub',
        msg: 'B 用私钥对消息签名，摘要处理由签名方案规定。A 用可信的 B 公钥校验消息和签名。抗抵赖还需要可信的身份绑定和密钥管理。',
      },
      both: {
        lt: '发送方 B', l1: '1. B 私钥签名', l2: '2. 用会话密钥加密', l3: 'A 公钥保护会话密钥',
        mt: '数字信封', m1: '加密消息和签名', m2: '附带受保护的会话密钥',
        rt: '接收方 A', r1: '1. A 私钥解开信封', r2: '2. 用 B 公钥验签', r3: '先解密，后验签',
        msg: 'B 签名后，用会话密钥保护消息和签名，用 A 的公钥保护会话密钥。A 解开数字信封并还原内容后，用 B 的公钥验签。',
      },
      ca: {
        lt: '权威 CA 机构', l1: '核验网站身份与公钥', l2: '用 CA 私钥签署证书', l3: '不含网站私钥！',
        mt: 'X.509 证书', m1: '身份 + 网站公钥', m2: '+ 有效期 + CA签名',
        rt: '浏览器客户端', r1: '验证证书与信任链', r2: '核对域名与有效期', r3: '检查适用的吊销状态',
        msg: 'CA 用自己的私钥签发证书。验证端将证书链关联到受信任的锚点，核对域名、有效期、用途与适用的吊销状态，并确认对端持有私钥。',
      },
    };
    const radios = [...root.querySelectorAll('input[name="sig-mode"]')];
    function draw() {
      const m = modes[radios.find(r => r.checked).value];
      root.querySelector('[data-role="left-t"]').textContent = m.lt;
      root.querySelector('[data-role="left-1"]').textContent = m.l1;
      root.querySelector('[data-role="left-2"]').textContent = m.l2;
      root.querySelector('[data-role="left-3"]').textContent = m.l3;
      root.querySelector('[data-role="mid-t"]').textContent = m.mt;
      root.querySelector('[data-role="mid-1"]').textContent = m.m1;
      root.querySelector('[data-role="mid-2"]').textContent = m.m2;
      root.querySelector('[data-role="right-t"]').textContent = m.rt;
      root.querySelector('[data-role="right-1"]').textContent = m.r1;
      root.querySelector('[data-role="right-2"]').textContent = m.r2;
      root.querySelector('[data-role="right-3"]').textContent = m.r3;
      root.querySelector('[data-role="msg"]').textContent = m.msg;
    }
    radios.forEach(r => r.addEventListener('change', draw));
    draw();
  }

  // 5. Ch04: 纵深防御拓扑（串联 IPS vs 旁路 IDS vs 蜜罐 vs 堡垒机）
  const renderDefenseTopology = () => wrapStatic(
    '企业网络纵深防御部署拓扑（串联阻断 vs 旁路监听 vs 主动诱捕）',
    '看清不同安全设备的接入方式：防火墙与 IPS 串联在主干实时拦截，IDS 旁路镜像告警，蜜罐主动诱捕，堡垒机收口运维。',
    `<svg viewBox="0 0 680 258" role="img" aria-label="企业网络纵深防御部署拓扑图" style="width:100%;height:auto;display:block">
      <defs><marker id="arr-def" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker></defs>
      <!-- Main inline chain -->
      <rect x="16" y="42" width="96" height="58" rx="9" fill="var(--surface-subtle)" stroke="var(--error)" stroke-width="1.5"/>
      <text x="64" y="68" text-anchor="middle" fill="var(--error)" font-size="12.5" font-weight="680">Internet</text>
      <text x="64" y="86" text-anchor="middle" fill="var(--muted)" font-size="11">外部不可信网</text>

      <line x1="112" y1="71" x2="146" y2="71" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-def)"/>

      <rect x="150" y="42" width="114" height="58" rx="9" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
      <text x="207" y="67" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="680">边界防火墙</text>
      <text x="207" y="86" text-anchor="middle" fill="var(--text)" font-size="11">串联 · 边界过滤</text>

      <line x1="264" y1="71" x2="298" y2="71" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-def)"/>

      <rect x="302" y="42" width="118" height="58" rx="9" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
      <text x="361" y="67" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="680">IPS 入侵防御</text>
      <text x="361" y="86" text-anchor="middle" fill="var(--text)" font-size="11">串联 · 实时阻断</text>

      <line x1="420" y1="71" x2="454" y2="71" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-def)"/>

      <rect x="458" y="42" width="96" height="58" rx="9" fill="var(--surface)" stroke="var(--line)" stroke-width="1.5"/>
      <text x="506" y="67" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="680">核心交换机</text>
      <text x="506" y="86" text-anchor="middle" fill="var(--muted)" font-size="11">VLAN + ACL</text>

      <line x1="554" y1="71" x2="584" y2="71" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-def)"/>

      <rect x="588" y="42" width="78" height="58" rx="9" fill="var(--surface)" stroke="var(--accent-line)" stroke-width="1.5"/>
      <text x="627" y="67" text-anchor="middle" fill="var(--heading)" font-size="12" font-weight="680">内网业务</text>
      <text x="627" y="86" text-anchor="middle" fill="var(--muted)" font-size="10.5">核心资产</text>

      <!-- Branching devices -->
      <line x1="207" y1="100" x2="207" y2="154" stroke="var(--warning)" stroke-width="1.6" stroke-dasharray="4 3"/>
      <rect x="132" y="156" width="150" height="62" rx="9" fill="var(--warning-soft)" stroke="var(--warning)"/>
      <text x="207" y="182" text-anchor="middle" fill="var(--warning)" font-size="12.5" font-weight="680">蜜罐（Honeypot）</text>
      <text x="207" y="202" text-anchor="middle" fill="var(--muted)" font-size="11">主动诱捕 · 收集威胁情报</text>

      <line x1="506" y1="100" x2="386" y2="154" stroke="var(--mv-c2)" stroke-width="1.6" stroke-dasharray="4 3"/>
      <rect x="306" y="156" width="160" height="62" rx="9" fill="var(--surface)" stroke="var(--mv-c2)" stroke-width="1.6"/>
      <text x="386" y="182" text-anchor="middle" fill="var(--mv-c2)" font-size="12.5" font-weight="680">IDS 入侵检测</text>
      <text x="386" y="202" text-anchor="middle" fill="var(--muted)" font-size="11">旁路镜像 · 告警与审计</text>

      <line x1="506" y1="100" x2="578" y2="154" stroke="var(--accent)" stroke-width="1.6"/>
      <rect x="494" y="156" width="168" height="62" rx="9" fill="var(--surface)" stroke="var(--accent-line)" stroke-width="1.6"/>
      <text x="578" y="182" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="680">堡垒主机（运维审计）</text>
      <text x="578" y="202" text-anchor="middle" fill="var(--muted)" font-size="11">运维唯一入口 · 全程录屏</text>

      <text x="340" y="246" text-anchor="middle" fill="var(--muted)" font-size="11.5">口诀：主干串联看防火墙/IPS（能实时拦截），交换机镜像接 IDS（不影响转发），蜜罐诱敌、堡垒机管运维。</text>
    </svg>`
  );

  // 6. Ch08: DMZ 三区访问策略全宽交互模拟器
  function mountDMZPolicy(root) {
    root.innerHTML = `
      <div class="inline-visual-header">
        <span class="inline-visual-badge">交互图解</span>
        <h4>DMZ 非军事区三区访问策略模拟器（屏蔽子网架构）</h4>
        <p>选择发起访问的「源区域 → 目的区域」，大图观察外/内两道防火墙（FW1 / FW2）如何按「内网 &gt; DMZ &gt; 外网」受保护级别放行或阻断。</p>
      </div>
      <div class="ppf-panel is-stacked micro-panel">
        <div class="ppf-chart">
          <svg viewBox="0 0 680 264" role="img" aria-label="DMZ三区防火墙访问策略示意图">
            <defs>
              <marker id="arr-dmz-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker>
              <marker id="arr-dmz-no" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--error)"/></marker>
            </defs>
            <rect x="16" y="56" width="166" height="150" rx="12" data-zone="ext" fill="var(--surface)" stroke="var(--error-line)" stroke-width="1.6"/>
            <text x="99" y="84" text-anchor="middle" fill="var(--error)" font-size="14.5" font-weight="700">外网 Untrust</text>
            <text x="99" y="108" text-anchor="middle" fill="var(--muted)" font-size="11.5">公共互联网</text>
            <text x="99" y="126" text-anchor="middle" fill="var(--muted)" font-size="11.5">外部访客与攻击面</text>
            <rect x="34" y="156" width="130" height="30" rx="7" fill="var(--error-soft)" stroke="var(--error-line)"/>
            <text x="99" y="176" text-anchor="middle" fill="var(--error)" font-size="12" font-weight="660">保护级别：最低</text>

            <rect x="256" y="56" width="168" height="150" rx="12" data-zone="dmz" fill="var(--surface)" stroke="var(--warning)" stroke-width="1.8"/>
            <text x="340" y="84" text-anchor="middle" fill="var(--warning)" font-size="14.5" font-weight="700">隔离区 DMZ</text>
            <text x="340" y="108" text-anchor="middle" fill="var(--muted)" font-size="11.5">官网 Web · 邮件网关</text>
            <text x="340" y="126" text-anchor="middle" fill="var(--muted)" font-size="11.5">对外公开 DNS 服务</text>
            <rect x="274" y="156" width="132" height="30" rx="7" fill="var(--warning-soft)" stroke="var(--warning)"/>
            <text x="340" y="176" text-anchor="middle" fill="var(--warning)" font-size="12" font-weight="660">保护级别：中等</text>

            <rect x="498" y="56" width="166" height="150" rx="12" data-zone="int" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>
            <text x="581" y="84" text-anchor="middle" fill="var(--accent)" font-size="14.5" font-weight="700">内网 Trust</text>
            <text x="581" y="108" text-anchor="middle" fill="var(--muted)" font-size="11.5">办公网 · 财务系统</text>
            <text x="581" y="126" text-anchor="middle" fill="var(--muted)" font-size="11.5">核心业务与数据库</text>
            <rect x="516" y="156" width="130" height="30" rx="7" fill="var(--surface)" stroke="var(--accent)"/>
            <text x="581" y="176" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="680">保护级别：最高</text>

            <rect x="196" y="100" width="46" height="62" rx="8" fill="var(--surface-subtle)" stroke="var(--control-line)" stroke-width="1.5"/>
            <text x="219" y="128" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="700">FW1</text>
            <text x="219" y="146" text-anchor="middle" fill="var(--muted)" font-size="10">外防</text>

            <rect x="438" y="100" width="46" height="62" rx="8" fill="var(--surface-subtle)" stroke="var(--control-line)" stroke-width="1.5"/>
            <text x="461" y="128" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="700">FW2</text>
            <text x="461" y="146" text-anchor="middle" fill="var(--muted)" font-size="10">内防</text>

            <g data-role="flow"></g>

            <rect x="16" y="218" width="648" height="36" rx="8" data-role="vbar" fill="var(--accent-soft)" stroke="var(--accent-line)"/>
            <text x="340" y="241" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700" data-role="verdict"></text>
          </svg>
        </div>
        <div class="ppf-controls">
          <fieldset class="ppf-scenarios">
            <legend>测试跨区访问方向</legend>
            <label><input type="radio" name="dmz-dir" value="ext-dmz" checked> ① 外网 → DMZ（访问公开 80/443 端口）</label>
            <label><input type="radio" name="dmz-dir" value="ext-int"> ② 外网 → 内网（直连核心数据库）</label>
            <label><input type="radio" name="dmz-dir" value="dmz-int"> ③ DMZ → 内网（主动发起连接）</label>
            <label><input type="radio" name="dmz-dir" value="int-dmz"> ④ 内网 → DMZ / 外网（按策略运维与访问）</label>
          </fieldset>
          <div class="ppf-explanation" data-role="msg" aria-live="polite"></div>
        </div>
      </div>`;
    const cases = {
      'ext-dmz': {
        z: ['ext', 'dmz'], ok: true,
        flow: '<path d="M 164 50 Q 220 22 276 50" fill="none" stroke="var(--accent)" stroke-width="2.6" marker-end="url(#arr-dmz-ok)"/><text x="220" y="20" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">✓ 仅放行 80 / 443</text>',
        v: '✓ 有限放行：外网仅允许访问 DMZ 指定的公开业务端口（如 TCP 80 / 443）',
        msg: 'DMZ 的职责是对外提供公开服务。外防火墙 FW1 仅放行指向 DMZ 公开服务器特定端口的入站流量，其余管理或高危端口一律阻断。',
      },
      'ext-int': {
        z: ['ext', 'int'], ok: false,
        flow: '<path d="M 136 50 Q 340 16 544 50" fill="none" stroke="var(--error)" stroke-width="2.6" stroke-dasharray="6 4" marker-end="url(#arr-dmz-no)"/><text x="340" y="18" text-anchor="middle" fill="var(--error)" font-size="12.5" font-weight="700">× FW1 / FW2 双重严禁直连内网！</text>',
        v: '× 严格禁止：外网绝不允许直接穿透边界访问核心内网',
        msg: '内网 Trust 存放核心数据库与办公资产，保护级别最高（内网 > DMZ > 外网），外网发起的直连内网请求会被直接丢弃。',
      },
      'dmz-int': {
        z: ['dmz', 'int'], ok: false,
        flow: '<path d="M 404 50 Q 460 22 514 50" fill="none" stroke="var(--error)" stroke-width="2.6" stroke-dasharray="6 4" marker-end="url(#arr-dmz-no)"/><text x="460" y="20" text-anchor="middle" fill="var(--error)" font-size="12" font-weight="700">× FW2 默认拦截</text>',
        v: '× 默认禁止：防止 DMZ 主机失陷后成为跳板横向渗透内网',
        msg: 'DMZ 直接暴露在互联网下，被攻破风险较高；因此内防火墙 FW2 默认禁止 DMZ 主动连接内网，若业务确需查库仅放行精确源/目的 IP 与最小端口。',
      },
      'int-dmz': {
        z: ['int', 'dmz'], ok: true,
        flow: '<path d="M 526 50 Q 460 22 396 50" fill="none" stroke="var(--accent)" stroke-width="2.6" marker-end="url(#arr-dmz-ok)"/><text x="460" y="20" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">✓ 高信任区 → 低信任区受控放行</text>',
        v: '✓ 受控允许：内网可按最小化策略运维管理 DMZ 或经出口代理访问外网',
        msg: '高信任区可以按最小化策略单向发起访问低信任区（如经堡垒机运维 DMZ 服务器），回包由防火墙状态检测（ESTABLISHED）自动承接。',
      },
    };
    const radios = [...root.querySelectorAll('input[name="dmz-dir"]')];
    function draw() {
      const c = cases[radios.find(r => r.checked).value];
      root.querySelectorAll('[data-zone]').forEach(el => {
        const active = c.z.includes(el.dataset.zone);
        el.setAttribute('stroke-width', active ? '2.8' : '1.2');
        el.style.opacity = active ? '1' : '0.45';
      });
      root.querySelector('[data-role="flow"]').innerHTML = c.flow;
      const vbar = root.querySelector('[data-role="vbar"]');
      const vtxt = root.querySelector('[data-role="verdict"]');
      vbar.setAttribute('fill', c.ok ? 'var(--accent-soft)' : 'var(--error-soft)');
      vbar.setAttribute('stroke', c.ok ? 'var(--accent-line)' : 'var(--error-line)');
      vtxt.setAttribute('fill', c.ok ? 'var(--accent)' : 'var(--error)');
      vtxt.textContent = c.v;
      root.querySelector('[data-role="msg"]').textContent = c.msg;
    }
    radios.forEach(r => r.addEventListener('change', draw));
    draw();
  }

  // 7. Ch06: Linux chmod 权限交互计算器
  function mountChmodCalc(root) {
    root.innerHTML = `
      <div class="inline-visual-header">
        <span class="inline-visual-badge">交互图解</span>
        <h4>Linux 文件权限 chmod（r=4 / w=2 / x=1）实时计算器</h4>
        <p>勾选所有者、所属组与其他用户的读/写/执行权限，即时换算八进制数字与符号权限表示。</p>
      </div>
      <div class="ppf-panel is-stacked micro-panel">
        <div class="ppf-chart" style="padding:14px">
          <table style="width:100%;margin:0">
            <thead>
              <tr><th>主体类别</th><th>读 r (4)</th><th>写 w (2)</th><th>执行 x (1)</th><th>小计</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>所有者 (u)</strong></td>
                <td><input type="checkbox" data-p="u" value="4" checked></td>
                <td><input type="checkbox" data-p="u" value="2" checked></td>
                <td><input type="checkbox" data-p="u" value="1" checked></td>
                <td><strong data-sum="u">7</strong></td>
              </tr>
              <tr>
                <td><strong>所属组 (g)</strong></td>
                <td><input type="checkbox" data-p="g" value="4" checked></td>
                <td><input type="checkbox" data-p="g" value="2"></td>
                <td><input type="checkbox" data-p="g" value="1" checked></td>
                <td><strong data-sum="g">5</strong></td>
              </tr>
              <tr>
                <td><strong>其他用户 (o)</strong></td>
                <td><input type="checkbox" data-p="o" value="4"></td>
                <td><input type="checkbox" data-p="o" value="2"></td>
                <td><input type="checkbox" data-p="o" value="1"></td>
                <td><strong data-sum="o">0</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="ppf-controls">
          <div class="ppf-outputs">
            <div><span>八进制权限</span><strong data-role="oct">750</strong></div>
            <div><span>符号表示</span><strong data-role="sym">rwxr-x---</strong></div>
          </div>
          <div class="ppf-explanation" data-role="msg" aria-live="polite"></div>
          <div class="button-row">
            <button type="button" class="button button-secondary" data-pre="600">密钥文件 600</button>
            <button type="button" class="button button-secondary" data-pre="644">普通文件 644</button>
            <button type="button" class="button button-secondary" data-pre="750">内部脚本 750</button>
            <button type="button" class="button button-secondary" data-pre="755">公开程序 755</button>
          </div>
        </div>
      </div>`;
    const roles = ['u', 'g', 'o'];
    const bitsToSym = n => ((n & 4) ? 'r' : '-') + ((n & 2) ? 'w' : '-') + ((n & 1) ? 'x' : '-');
    function update() {
      let oct = '', sym = '';
      for (const r of roles) {
        const sum = [...root.querySelectorAll(`input[data-p="${r}"]:checked`)].reduce((a, c) => a + Number(c.value), 0);
        root.querySelector(`[data-sum="${r}"]`).textContent = String(sum);
        oct += String(sum);
        sym += bitsToSym(sum);
      }
      root.querySelector('[data-role="oct"]').textContent = oct;
      root.querySelector('[data-role="sym"]').textContent = sym;
      const warn = Number(oct[2]) & 2 ? '⚠️ 注意：向「其他用户」开放写权限存在严重越权篡改风险，生产环境应禁止！' : `等价命令：chmod ${oct} filename（符号权限 -${sym}）。`;
      root.querySelector('[data-role="msg"]').textContent = warn;
    }
    root.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.addEventListener('change', update));
    root.querySelectorAll('[data-pre]').forEach(btn => btn.addEventListener('click', () => {
      const code = btn.dataset.pre;
      roles.forEach((r, idx) => {
        const val = Number(code[idx]);
        root.querySelectorAll(`input[data-p="${r}"]`).forEach(cb => {
          cb.checked = Boolean(val & Number(cb.value));
        });
      });
      update();
    }));
    update();
  }

  function mountInformationFlow(root) {
    root.innerHTML = wrapStatic(
      'BLP 与 Biba 的读写方向',
      '箭头表示信息流方向，从信息来源指向接收方。主体和客体在同一级别时仍须满足其他授权规则。',
      `<svg viewBox="0 0 660 214" role="img" aria-label="BLP 允许信息由低密级流向高密级，Biba 严格模型允许信息由高完整性流向低完整性">
        <g fill="var(--surface)" stroke="var(--line)" stroke-width="1.4">
          <rect x="16" y="12" width="304" height="190" rx="11"/>
          <rect x="340" y="12" width="304" height="190" rx="11"/>
        </g>
        <g text-anchor="middle" fill="var(--heading)" font-size="14" font-weight="700">
          <text x="168" y="38">BLP · 保密性（机密性）</text>
          <text x="492" y="38">Biba · 严格完整性</text>
        </g>
        <g fill="var(--accent-soft)" stroke="var(--accent-line)">
          <rect x="64" y="52" width="208" height="34" rx="7"/><rect x="388" y="52" width="208" height="34" rx="7"/>
          <rect x="64" y="136" width="208" height="34" rx="7"/><rect x="388" y="136" width="208" height="34" rx="7"/>
        </g>
        <g text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="650">
          <text x="168" y="74">高密级（如：绝密 / 机密）</text><text x="492" y="74">高完整性（高可信数据）</text>
          <text x="168" y="158">低密级（如：秘密 / 公开）</text><text x="492" y="158">低完整性（低可信输入）</text>
        </g>
        <g stroke="var(--accent)" stroke-width="2.4" fill="none">
          <path d="M168 130V92m-6 7 6-7 6 7"/><path d="M492 92v38m-6-7 6 7 6-7"/>
        </g>
        <g text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="660">
          <text x="168" y="190">禁止向上读 · 禁止向下写（信息只能向上流）</text>
          <text x="492" y="190">禁止向下读 · 禁止向上写（信息只能向下流）</text>
        </g>
      </svg>`
    );
  }

  function mountSequence(root, title, description, steps) {
    const rows = steps.map(([label, detail], index) => {
      const y = 8 + index * 42;
      return `<rect x="14" y="${y}" width="612" height="34" rx="8" fill="var(--surface-subtle)" stroke="var(--line)"/>
        <circle cx="34" cy="${y + 17}" r="10.5" fill="var(--accent-soft)" stroke="var(--accent-line)"/>
        <text x="34" y="${y + 21}" fill="var(--accent)" text-anchor="middle" font-size="12" font-weight="650">${index + 1}</text>
        <text x="54" y="${y + 21}" fill="var(--heading)" font-weight="650" font-size="13.5">${label}</text>
        <text x="196" y="${y + 21}" fill="var(--muted)" font-size="12.5">${detail}</text>`;
    }).join('');
    const height = 42 * steps.length + 10;
    root.innerHTML = wrapStatic(title, description,
      `<svg viewBox="0 0 640 ${height}" role="img" aria-label="${steps.map(([label, detail]) => label + '，' + detail).join('；')}">
        ${rows}
      </svg>`);
  }

  // Ch14: 四种典型恶意代码的传播演进与漏洞利用对比（紧凑无遮挡四栏横图）
  const renderMalwareEvolution = () => wrapStatic(
    '四种典型恶意代码的传播场景与漏洞演进',
    '从早期离线软盘引导区，演进到文档宏邮件、无文件内存溢出，再到利用 SMBv1 内核漏洞的蠕虫式勒索。',
    `<svg viewBox="0 0 680 186" role="img" aria-label="四种典型恶意代码传播场景：1986 Brain 软盘引导区、1999 Melissa Word宏与邮件、2003 Slammer SQL解析服务栈溢出、2017 WannaCry SMBv1内核溢出与勒索">
      <defs>
        <marker id="arr-mal-evo" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M1 1l8 4-8 4z" fill="var(--accent)"/>
        </marker>
      </defs>

      <!-- Card 1: 1986 Brain -->
      <rect x="8" y="12" width="152" height="162" rx="10" fill="var(--surface)" stroke="var(--line)" stroke-width="1.3"/>
      <rect x="8" y="12" width="152" height="32" rx="10" fill="var(--surface-subtle)"/>
      <rect x="8" y="34" width="152" height="10" fill="var(--surface-subtle)"/>
      <text x="84" y="33" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="700">1986 · Brain</text>
      <text x="84" y="61" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="650">软盘引导区病毒</text>
      <line x1="20" y1="71" x2="148" y2="71" stroke="var(--line)"/>
      <text x="20" y="90" fill="var(--heading)" font-size="10.5" font-weight="650">目标：MS-DOS 软盘</text>
      <text x="20" y="109" fill="var(--muted)" font-size="10.5">机制：改写引导扇区</text>
      <text x="20" y="125" fill="var(--muted)" font-size="10.5">截获 INT 13h 中断</text>
      <rect x="18" y="139" width="132" height="24" rx="6" fill="var(--surface-subtle)" stroke="var(--line)"/>
      <text x="84" y="155" text-anchor="middle" fill="var(--text)" font-size="10.5">防：介质管控·启动校验</text>

      <line x1="162" y1="93" x2="175" y2="93" stroke="var(--accent)" stroke-width="1.8" marker-end="url(#arr-mal-evo)"/>

      <!-- Card 2: 1999 Melissa -->
      <rect x="178" y="12" width="152" height="162" rx="10" fill="var(--surface)" stroke="var(--line)" stroke-width="1.3"/>
      <rect x="178" y="12" width="152" height="32" rx="10" fill="var(--surface-subtle)"/>
      <rect x="178" y="34" width="152" height="10" fill="var(--surface-subtle)"/>
      <text x="254" y="33" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="700">1999 · Melissa</text>
      <text x="254" y="61" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="650">文档宏 + 邮件蠕虫</text>
      <line x1="190" y1="71" x2="318" y2="71" stroke="var(--line)"/>
      <text x="190" y="90" fill="var(--heading)" font-size="10.5" font-weight="650">目标：Word / Outlook</text>
      <text x="190" y="109" fill="var(--muted)" font-size="10.5">机制：AutoOpen 宏</text>
      <text x="190" y="125" fill="var(--muted)" font-size="10.5">静默调用通讯录群发</text>
      <rect x="188" y="139" width="132" height="24" rx="6" fill="var(--surface-subtle)" stroke="var(--line)"/>
      <text x="254" y="155" text-anchor="middle" fill="var(--text)" font-size="10.5">防：禁用宏·邮件过滤</text>

      <line x1="332" y1="93" x2="345" y2="93" stroke="var(--accent)" stroke-width="1.8" marker-end="url(#arr-mal-evo)"/>

      <!-- Card 3: 2003 Slammer -->
      <rect x="348" y="12" width="152" height="162" rx="10" fill="var(--surface)" stroke="var(--accent-line)" stroke-width="1.4"/>
      <rect x="348" y="12" width="152" height="32" rx="10" fill="var(--accent-soft)"/>
      <rect x="348" y="34" width="152" height="10" fill="var(--accent-soft)"/>
      <text x="424" y="33" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">2003 · Slammer</text>
      <text x="424" y="61" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="650">无文件网络蠕虫</text>
      <line x1="360" y1="71" x2="488" y2="71" stroke="var(--line)"/>
      <text x="360" y="90" fill="var(--heading)" font-size="10.5" font-weight="650">目标：SQL Server 2000</text>
      <text x="360" y="109" fill="var(--muted)" font-size="10.5">漏洞：UDP/1434 栈溢出</text>
      <text x="360" y="125" fill="var(--muted)" font-size="10.5">CVE-2002-0649（376B）</text>
      <rect x="358" y="139" width="132" height="24" rx="6" fill="var(--accent-soft)" stroke="var(--accent-line)"/>
      <text x="424" y="155" text-anchor="middle" fill="var(--accent)" font-size="10.5" font-weight="620">防：补丁·封 UDP/1434</text>

      <line x1="502" y1="93" x2="515" y2="93" stroke="var(--accent)" stroke-width="1.8" marker-end="url(#arr-mal-evo)"/>

      <!-- Card 4: 2017 WannaCry -->
      <rect x="518" y="12" width="154" height="162" rx="10" fill="var(--surface)" stroke="var(--error)" stroke-width="1.4"/>
      <rect x="518" y="12" width="154" height="32" rx="10" fill="var(--error-soft)"/>
      <rect x="518" y="34" width="154" height="10" fill="var(--error-soft)"/>
      <text x="595" y="33" text-anchor="middle" fill="var(--error)" font-size="12.5" font-weight="700">2017 · WannaCry</text>
      <text x="595" y="61" text-anchor="middle" fill="var(--error)" font-size="11" font-weight="650">蠕虫传播 + 勒索加密</text>
      <line x1="530" y1="71" x2="660" y2="71" stroke="var(--line)"/>
      <text x="530" y="90" fill="var(--heading)" font-size="10.5" font-weight="650">目标：Windows SMBv1</text>
      <text x="530" y="109" fill="var(--muted)" font-size="10.5">漏洞：内核缓冲区溢出</text>
      <text x="530" y="125" fill="var(--muted)" font-size="10.5">MS17-010 / TCP 445</text>
      <rect x="528" y="139" width="134" height="24" rx="6" fill="var(--error-soft)" stroke="var(--error)"/>
      <text x="595" y="155" text-anchor="middle" fill="var(--error)" font-size="10.5" font-weight="620">防：关 SMBv1·离线备份</text>
    </svg>`
  );

  // Ch08: Netfilter / iptables 四表五链交互式报文路径模拟器
  function mountPacketFlow(root) {
    const routes = {
      inbound: {
        label: '① 外部访问本机服务（如 Web 443 / SSH 22）',
        nodes: ['nic-in', 'pre', 'route', 'input', 'local', 'output', 'post', 'nic-out'],
        reqPath: '网卡进 → PREROUTING → 路由判决（目标=本机）→ filter/INPUT → 本机服务进程',
        repPath: '本机服务回包 → filter/OUTPUT（匹配 ESTABLISHED）→ POSTROUTING → 网卡出',
        cmd: 'sudo iptables -t filter -A INPUT -i eth0 -p tcp --dport 443 -m conntrack --ctstate NEW -j ACCEPT',
        explain: '当 Web/SSH 运行在防火墙本机上时：客户端请求首包走 PREROUTING → INPUT 到达本机进程；本机服务回复时，响应包走 OUTPUT → POSTROUTING 发出（由 OUTPUT 链上的 ESTABLISHED,RELATED 规则放行）。完全不经过 FORWARD 链！',
      },
      outbound: {
        label: '② 本机进程主动外访（如本机发 DNS / Ping）',
        nodes: ['local', 'output', 'post', 'nic-out', 'nic-in', 'pre', 'route', 'input'],
        reqPath: '本机进程发起 → filter/OUTPUT（匹配目的端口 + NEW）→ POSTROUTING → 网卡出',
        repPath: '远端回复包 → 网卡进 → PREROUTING → filter/INPUT（匹配 ESTABLISHED）→ 本机进程',
        cmd: 'sudo iptables -t filter -A OUTPUT -o eth0 -p udp -d 203.0.113.53 --dport 53 -m conntrack --ctstate NEW -j ACCEPT',
        explain: '由防火墙本机主动发起外连时，首包方向正好与「本机服务」相反：首包先出 OUTPUT，远端回复包进 INPUT！注意端口在回包时会对调（请求 53012→53，回包 53→53012）。',
      },
      forward: {
        label: '③ 网关转发（外网 ⇄ 内网服务器）',
        nodes: ['nic-in', 'pre', 'route', 'forward', 'post', 'nic-out'],
        reqPath: '首包：eth0 进 → PREROUTING（可 DNAT）→ 路由判决（非本机）→ filter/FORWARD → POSTROUTING → eth1 出',
        repPath: '回包：eth1 进 → PREROUTING → 路由判决 → 同一条 filter/FORWARD（反转 -i/-o + ESTABLISHED）→ eth0 出',
        cmd: 'sudo iptables -t filter -A FORWARD -i eth0 -o eth1 -p tcp -d 198.51.100.10 --dport 443 -m conntrack --ctstate NEW,ESTABLISHED -j ACCEPT',
        explain: '数据包目的地不是防火墙本机、只是路过这台网关转发给后端服务器时，双向流量都只走 FORWARD 链，绝不会进入 INPUT 或 OUTPUT！如果在 PREROUTING 做了 DNAT，FORWARD 链匹配的是转换后的内网真实 IP 和端口。',
      },
      nat: {
        label: '④ 内网经 NAT 上网（FORWARD + SNAT / MASQUERADE）',
        nodes: ['nic-in', 'pre', 'route', 'forward', 'post', 'nic-out'],
        reqPath: '内网 eth1 进 → 路由判决 → filter/FORWARD（允许内网出站）→ nat/POSTROUTING（SNAT/MASQUERADE 改源 IP 为公网 IP）→ eth0 出',
        repPath: '外网回包自动按连接跟踪表反向还原内网私网 IP → filter/FORWARD（ESTABLISHED）→ eth1 送回内网主机',
        cmd: 'sudo iptables -t nat -A POSTROUTING -s 192.168.10.0/24 -o eth0 -j MASQUERADE',
        explain: '记住分工：nat 表的 PREROUTING 做 DNAT（公网映射内网服务器）、POSTROUTING 做 SNAT/MASQUERADE（内网共享公网 IP 上网）；而「是否允许放行」仍由 filter 表的 FORWARD 链决定！',
      },
    };

    root.innerHTML = `
      <div class="inline-visual-header">
        <span class="inline-visual-badge">交互图解</span>
        <h4>Netfilter / iptables 四表五链报文路径动态演示</h4>
        <p>先看清「数据包进出网卡 → 五条内建链（PREROUTING / INPUT / FORWARD / OUTPUT / POSTROUTING）→ 所在表（raw / mangle / nat / filter）」的真实流向，切换四种场景即时高亮经过的链。</p>
      </div>
      <div class="scan-lab micro-panel">
        <div class="scan-lab-tabs" data-role="tabs" role="tablist"></div>
        <div class="scan-stage" data-role="stage"></div>
        <div class="scan-explain-box" data-role="explain" aria-live="polite"></div>
      </div>`;

    const tabsBox = root.querySelector('[data-role="tabs"]');
    const stageBox = root.querySelector('[data-role="stage"]');
    const explainBox = root.querySelector('[data-role="explain"]');
    let cur = 'inbound';

    function draw() {
      const r = routes[cur];
      const on = id => r.nodes.includes(id);
      const box = (id, x, y, w, h, title, sub, tone = 'accent') => {
        const hi = on(id);
        const stroke = hi ? (tone === 'warn' ? 'var(--warning)' : 'var(--accent)') : 'var(--line)';
        const fill = hi ? (tone === 'warn' ? 'var(--warning-soft)' : 'var(--accent-soft)') : 'var(--surface)';
        const tc = hi ? (tone === 'warn' ? 'var(--warning)' : 'var(--accent)') : 'var(--muted)';
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="${hi ? '2.2' : '1.2'}"/>
          <text x="${x + w / 2}" y="${y + 22}" text-anchor="middle" fill="${tc}" font-size="12" font-weight="700">${title}</text>
          <text x="${x + w / 2}" y="${y + 38}" text-anchor="middle" fill="var(--muted)" font-size="10">${sub}</text>`;
      };

      tabsBox.innerHTML = Object.entries(routes).map(([k, it]) =>
        `<button type="button" role="tab" aria-selected="${k === cur}" class="scan-lab-tab${k === cur ? ' active' : ''}" data-pf="${k}">${it.label}</button>`
      ).join('');

      const fwdOn = on('forward');
      const locOn = on('local');
      stageBox.innerHTML = `<svg viewBox="0 0 680 278" role="img" aria-label="iptables四表五链流量路径示意图">
        <defs>
          <marker id="arr-pf-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker>
          <marker id="arr-pf-m" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--control-line)"/></marker>
        </defs>
        <!-- Entrance & Exit -->
        ${box('nic-in', 10, 114, 72, 48, '网卡入', 'eth0 / eth1')}
        ${box('pre', 104, 114, 116, 48, 'PREROUTING', 'raw·mangle·nat(DNAT)', 'warn')}
        <polygon points="274,108 320,138 274,168 228,138" fill="${on('route') ? 'var(--accent-soft)' : 'var(--surface)'}" stroke="${on('route') ? 'var(--accent)' : 'var(--line)'}" stroke-width="${on('route') ? '2' : '1.3'}"/>
        <text x="274" y="135" text-anchor="middle" fill="var(--heading)" font-size="11" font-weight="700">路由</text>
        <text x="274" y="149" text-anchor="middle" fill="var(--muted)" font-size="10">判决</text>

        <!-- Upper branch: Local host -->
        ${box('input', 216, 18, 116, 48, 'INPUT', 'mangle · filter')}
        ${box('local', 356, 18, 108, 48, '本机进程', 'Web / SSH / DNS')}
        ${box('output', 488, 18, 118, 48, 'OUTPUT', 'raw·mangle·nat·filter')}

        <!-- Lower branch: Gateway Forward -->
        ${box('forward', 346, 198, 146, 52, 'FORWARD（转发）', 'mangle · filter（网关核心）')}

        <!-- Postrouting & Exit -->
        ${box('post', 494, 114, 108, 48, 'POSTROUTING', 'mangle·nat(SNAT)', 'warn')}
        ${box('nic-out', 614, 114, 58, 48, '网卡出', '发出')}

        <!-- Connecting arrows -->
        <line x1="82" y1="138" x2="100" y2="138" stroke="${on('pre') ? 'var(--accent)' : 'var(--control-line)'}" stroke-width="2" marker-end="url(#${on('pre') ? 'arr-pf-a' : 'arr-pf-m'})"/>
        <line x1="220" y1="138" x2="226" y2="138" stroke="${on('route') ? 'var(--accent)' : 'var(--control-line)'}" stroke-width="2"/>
        <!-- Route -> INPUT -->
        <line x1="274" y1="108" x2="274" y2="70" stroke="${locOn ? 'var(--accent)' : 'var(--control-line)'}" stroke-width="${locOn ? '2.2' : '1.4'}" marker-end="url(#${locOn ? 'arr-pf-a' : 'arr-pf-m'})"/>
        <text x="242" y="92" fill="var(--muted)" font-size="10">目标=本机</text>
        <!-- INPUT -> Local -> OUTPUT -> POSTROUTING -->
        <line x1="332" y1="42" x2="352" y2="42" stroke="${locOn ? 'var(--accent)' : 'var(--control-line)'}" stroke-width="${locOn ? '2.2' : '1.4'}" marker-end="url(#${locOn ? 'arr-pf-a' : 'arr-pf-m'})"/>
        <line x1="464" y1="42" x2="484" y2="42" stroke="${locOn ? 'var(--accent)' : 'var(--control-line)'}" stroke-width="${locOn ? '2.2' : '1.4'}" marker-end="url(#${locOn ? 'arr-pf-a' : 'arr-pf-m'})"/>
        <line x1="548" y1="66" x2="548" y2="110" stroke="${locOn ? 'var(--accent)' : 'var(--control-line)'}" stroke-width="${locOn ? '2.2' : '1.4'}" marker-end="url(#${locOn ? 'arr-pf-a' : 'arr-pf-m'})"/>
        <!-- Route -> FORWARD -> POSTROUTING -->
        <path d="M 274 168 L 274 224 L 342 224" fill="none" stroke="${fwdOn ? 'var(--accent)' : 'var(--control-line)'}" stroke-width="${fwdOn ? '2.4' : '1.4'}" marker-end="url(#${fwdOn ? 'arr-pf-a' : 'arr-pf-m'})"/>
        <text x="290" y="192" fill="var(--muted)" font-size="10">目标=其他网段</text>
        <path d="M 492 224 L 548 224 L 548 166" fill="none" stroke="${fwdOn ? 'var(--accent)' : 'var(--control-line)'}" stroke-width="${fwdOn ? '2.4' : '1.4'}" marker-end="url(#${fwdOn ? 'arr-pf-a' : 'arr-pf-m'})"/>
        <!-- POSTROUTING -> NIC out -->
        <line x1="602" y1="138" x2="612" y2="138" stroke="${on('nic-out') ? 'var(--accent)' : 'var(--control-line)'}" stroke-width="2" marker-end="url(#${on('nic-out') ? 'arr-pf-a' : 'arr-pf-m'})"/>

        <text x="340" y="268" text-anchor="middle" fill="var(--muted)" font-size="11">同链内表执行顺序（固定优先级）：raw → mangle → nat → filter（filter 为默认过滤表）</text>
      </svg>`;

      explainBox.innerHTML = `<strong>${r.label}</strong>
        <div>• <strong>首包路径：</strong>${r.reqPath}</div>
        <div>• <strong>回包路径：</strong>${r.repPath}</div>
        <div style="margin-top:6px">• <strong>典型完整命令：</strong><code>${r.cmd}</code></div>
        <div class="scan-defense-note">${r.explain}</div>`;
    }

    root.addEventListener('click', e => {
      const btn = e.target.closest('button[data-pf]');
      if (!btn) return;
      cur = btn.dataset.pf;
      draw();
    });
    draw();
  }

  function mountVpnEncapsulation(root) {
    const packets = [
      { label: '1. 原始 IP 包（明文）', parts: [['原 IP 头', 150, 'var(--surface-subtle)', 'var(--line)'], ['TCP/UDP 传输层 + 应用数据载荷', 474, 'var(--surface)', 'var(--line)']] },
      { label: '2. ESP 传输模式（主机到主机 · 保留原 IP 头）', parts: [['原 IP 头', 150, 'var(--surface-subtle)', 'var(--line)'], ['ESP 头', 76, 'var(--warning-soft)', 'var(--warning)'], ['加密受保护的上层载荷（TCP/UDP + 数据）', 398, 'var(--accent-soft)', 'var(--accent)']] },
      { label: '3. ESP 隧道模式（网关到网关 · 隐藏内网原 IP）', parts: [['新外层 IP 头', 150, 'var(--surface-subtle)', 'var(--control-line)'], ['ESP 头', 76, 'var(--warning-soft)', 'var(--warning)'], ['加密受保护的完整原 IP 包（含原 IP 头 + 载荷）', 398, 'var(--accent-soft)', 'var(--accent)']] },
    ];
    const stripes = packets.map(({ label, parts }, i) => {
      const y = 10 + i * 62;
      let x = 18;
      const cells = parts.map(([text, width, fill, stroke]) => {
        const cell = `<rect x="${x}" y="${y + 22}" width="${width}" height="32" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>
          <text x="${x + width / 2}" y="${y + 42}" text-anchor="middle" fill="var(--heading)" font-size="12" font-weight="640">${text}</text>`;
        x += width;
        return cell;
      }).join('');
      return `<text x="18" y="${y + 14}" fill="var(--accent)" font-size="12.5" font-weight="680">${label}</text>${cells}`;
    }).join('');
    root.innerHTML = wrapStatic('IPsec ESP 两种封装模式对照（传输模式 vs 隧道模式）', '外层 IP 头用于公网路由转发；图中省略末尾 ESP 尾部与完整性鉴别数据（ICV）字段。', `
      <svg viewBox="0 0 660 200" role="img" aria-label="传输模式保留原 IP 头并保护上层内容，隧道模式新增 IP 头并保护整个原 IP 包">${stripes}</svg>`);
  }

  const chapterDiagrams = {
    'sec-threat-evidence': ['从异常流量到响应', '先关联证据，再确定影响范围与防护。', [
      ['网络信号', '连接变化、失败率、目的分布'], ['系统信号', '服务异常、登录、配置变更'],
      ['关联确认', '统一资产标识与时间'], ['选择防护', '分段、限流、修复或隔离'],
    ]],
    'sec-facility': ['机房可用性的依赖', '沿供电、线路和环境追踪共同故障点。', [
      ['供电链路', '外部供电 → UPS → 用电设备'], ['通信线路', '不同路由和独立入室路径'],
      ['环境控制', '通风、消防、温湿度与告警'], ['恢复验收', '切换演练和年度停机预算'],
    ]],
    'sec-ids-signals': ['主机与网络探针如何互证', '用共同的时间和资产标识关联告警。', [
      ['HIDS', '进程、文件和身份事件'], ['NIDS', '连接、报文和流量模式'],
      ['DIDS', '汇聚多个探针并关联'], ['验证', '核对丢包、误报与检出率'],
    ]],
    'sec-isolation-boundary': ['两个安全域怎样交换数据', '对照线路连接、方向和交换条件。', [
      ['物理断开', '无跨域网络通路'], ['协议隔离', '两侧终止连接后重建协议'],
      ['信息摆渡', '缓存与两侧轮流连接'], ['物理单向', '只允许指定方向传输'],
    ]],
    'sec-audit-chain': ['从业务动作到审计证据', '让结论能够追溯到原始事件。', [
      ['采集', '身份、时间、对象、结果'], ['汇聚', '标识归一、时钟校对'],
      ['保全', '访问控制、完整性和留存'], ['复核', '事件与原始记录相互对应'],
    ]],
    'sec-risk-analysis': ['从弱点推导业务风险', '沿证据链判断控制前后的风险变化。', [
      ['资产', '确认业务、责任与依赖'], ['威胁与弱点', '描述可能发生的事件'],
      ['影响与控制', '估计后果和控制效果'], ['剩余风险', '处置、批准并安排复核'],
    ]],
    'sec-recovery-point': ['灾难恢复的两个时间尺度', '数据回退看 RPO，业务恢复看 RTO。', [
      ['备份与日志', '确定最近可恢复的时间点'], ['事件前', '回看数据损失窗口（RPO）'],
      ['事件后', '计算业务恢复时长（RTO）'], ['验收', '在替代环境验证一致性'],
    ]],
    'sec-assessment': ['从测评准备到复测', '把测评结论落到有边界的控制证据。', [
      ['准备', '确定对象和依据'], ['方案', '规定证据及验证场景'],
      ['现场', '访谈、检查和验证'], ['复测', '按验收标准验证整改'],
    ]],
    'sec-os-baseline': ['操作系统的安全配置基线', '在实际生效状态核对主机控制。', [
      ['登录入口', '核验账号、凭据及授权'],
      ['进程与文件', '最小权限和安全模块'],
      ['运行状态', '监听、补丁与审计日志'],
    ]],
    'sec-database-restore': ['如何构成数据库恢复链', '沿副本与日志定位目标时间点。', [
      ['完整备份', '重建基准数据库'], ['差异或增量', '依备份类型选择所需副本'],
      ['事务日志', '重放到目标时间'], ['检查', '核对一致性、权限与业务'],
    ]],
    'sec-device-planes': ['网络设备的三个平面', '按职责分配访问控制和记录。', [
      ['数据平面', '转发与流量策略'], ['控制平面', '邻居、协议和路由策略'],
      ['管理平面', '运维身份、配置和审计'],
    ]],
    'sec-web-boundaries': ['网站的信任边界', '每跨一层，分别验证对方及允许的资源。', [
      ['公开入口', 'TLS、代理与请求检查'], ['应用层', '业务授权与输入处理'],
      ['数据层', '限定查询、权限与备份'], ['管理层', '独立入口、审批和审计'],
    ]],
    'sec-cloud-responsibility': ['云安全责任如何划分', '以合同和实际服务模式确定每层责任。', [
      ['基础设施', '机房与底层网络'], ['服务平台', '虚拟化或托管基础能力'],
      ['租户配置', '身份、网络、密钥和数据'], ['共同验证', '按合同检查证据与灾备'],
    ]],
    'sec-industrial-zones': ['工业网络的业务分区', '将控制、遥测与维护路径分别授权。', [
      ['企业域', '承载计划与管理业务'], ['工业隔离区', '交换、审批和审计'],
      ['控制域', '控制器、工程站与操作站'], ['验收', '核对时序、联锁与回退'],
    ]],
    'sec-mobile-trust': ['移动业务的三道信任边界', '从安装、运行到服务端操作分别检查。', [
      ['安装与更新', '代码签名和分发渠道'], ['本地执行', '沙箱、权限、安全存储'],
      ['远程接口', 'TLS、身份与服务端授权'],
    ]],
  };

  // 8. Ch02: 端口扫描与 IP ID 空闲扫描（僵尸扫描）分步交互实验室
  function mountPortScan(root) {
    const scanModes = {
      idle: {
        name: 'IP ID 空闲扫描 (-sI)',
        kind: 'idle',
        defense: '防守侧盲区：目标主机的防火墙与连接日志里全程只出现「僵尸主机 IP」，看不到真实扫描者！防守方需部署反源地址伪造（uRPF/BCP38）、升级现代协议栈采用随机/按流独立的 IP ID，并跨网段关联异常孤立 SYN/ACK 与 RST 流量。',
        scenarios: {
          open: {
            label: '目标端口开放 (Open)',
            portLabel: 'TCP 80 · 开放 (OPEN)',
            portTone: 'accent',
            verdict: 'ΔIP ID = 1002 − 1000 = +2 ⇒ 目标端口开放 (OPEN)',
            steps: [
              {
                short: '① 测基线 ID₁',
                title: '第 1 步：探测空闲僵尸主机，获取初始 IP ID₁',
                detail: '扫描者向第三方「空闲僵尸主机」发送一个无上下文的 SYN/ACK 探针。僵尸主机收到非预期报文后直接回复 RST，报文 IPv4 首部携带当前全局递增计数器 IP ID₁ = 1000。',
                zombieId: '1000',
                zombieDelta: '发包 +1（基准）',
                id1: '1000', id2: '—', delta: '—',
                arrows: [
                  { from: 'A', to: 'Z', label: '① SYN/ACK 探针', tone: 'accent' },
                  { from: 'Z', to: 'A', label: 'RST (IP ID = 1000)', tone: 'accent', offset: 1 },
                ],
                trace: { dir: '扫描者 ⇄ 僵尸机', pkt: 'SYN/ACK → / ← RST', note: '记录基线 IP ID₁ = 1000' },
              },
              {
                short: '② 伪造 SYN',
                title: '第 2 步：伪造僵尸主机源 IP，向目标端口发 SYN',
                detail: '扫描者构造一个 TCP SYN 探测包发往目标主机 80 端口，但将 IP 首部的源地址伪造为「僵尸主机 IP（192.168.1.50）」。目标主机误以为是僵尸主机主动发起建连。',
                zombieId: '1000',
                zombieDelta: '等待中（未发包）',
                id1: '1000', id2: '—', delta: '—',
                arrows: [
                  { from: 'A', to: 'T', label: '② SYN [伪造 Src = 僵尸机 IP]', tone: 'warning', dashed: true },
                ],
                trace: { dir: '扫描者 → 目标机', pkt: 'SYN (Src=Zombie)', note: '僵尸机 IP ID 不变' },
              },
              {
                short: '③ 目标回包触发 +1',
                title: '第 3 步：目标端口开放 → 回 SYN/ACK 给僵尸机 → 僵尸机回 RST（IP ID 暗中 +1！）',
                detail: '因为目标 80 端口处于开放状态，目标主机按正常握手向「伪造源地址」即僵尸主机回复 SYN/ACK。僵尸主机从未发起过连接，收到莫名其妙的 SYN/ACK 后立刻向目标回复 RST——这一跳让僵尸主机多发了一个 IP 包，其内部 IP ID 悄悄递增为 1001！',
                zombieId: '1001',
                zombieDelta: '暗中 +1（关键信号！）',
                id1: '1000', id2: '—', delta: '暗增 +1',
                arrows: [
                  { from: 'T', to: 'Z', label: '③a SYN/ACK (端口开放)', tone: 'accent' },
                  { from: 'Z', to: 'T', label: '③b RST (IP ID = 1001 暗增!)', tone: 'error', offset: 1 },
                ],
                trace: { dir: '目标机 ⇄ 僵尸机', pkt: 'SYN/ACK → / ← RST', note: '关键！僵尸机 IP ID 暗中 1000 → 1001' },
              },
              {
                short: '④ 复测 ID₂',
                title: '第 4 步：再次探测僵尸主机，读取最新 IP ID₂',
                detail: '扫描者再次向僵尸主机发送 SYN/ACK 探针。僵尸主机回复 RST 时，其全局 IP ID 计数器在 1001 的基础上再加 1，因此扫描者收到的 IP ID₂ = 1002。',
                zombieId: '1002',
                zombieDelta: '再 +1（累计 +2）',
                id1: '1000', id2: '1002', delta: '+2',
                arrows: [
                  { from: 'A', to: 'Z', label: '④ SYN/ACK 二次探针', tone: 'accent' },
                  { from: 'Z', to: 'A', label: 'RST (IP ID = 1002)', tone: 'accent', offset: 1 },
                ],
                trace: { dir: '扫描者 ⇄ 僵尸机', pkt: 'SYN/ACK → / ← RST', note: '读到 IP ID₂ = 1002' },
              },
              {
                short: '⑤ 差值判开放',
                title: '第 5 步：差值推演 Δ = IP ID₂ − IP ID₁ = +2 ⇒ 端口开放！',
                detail: '两次探针间僵尸机空闲无其他业务，IP ID 净增 2（+1 来自回给目标的 RST，+1 来自回给扫描者的 RST）。扫描者据此断定目标 80 端口开放，全程未暴露自身真实 IP！',
                zombieId: '1002',
                zombieDelta: 'Δ = +2 ⇒ OPEN',
                id1: '1000', id2: '1002', delta: '+2 (OPEN)',
                arrows: [
                  { from: 'T', to: 'Z', label: 'SYN/ACK', tone: 'accent' },
                  { from: 'Z', to: 'T', label: 'RST (1001)', tone: 'error', offset: 1 },
                  { from: 'Z', to: 'A', label: 'RST (1002)', tone: 'accent', offset: 1 },
                ],
                trace: { dir: '扫描者侧推演', pkt: '1002 − 1000 = +2', note: '结论：TCP 80 开放 (OPEN)' },
              },
            ],
          },
          closed: {
            label: '目标端口关闭 (Closed)',
            portLabel: 'TCP 80 · 关闭 (CLOSED)',
            portTone: 'error',
            verdict: 'ΔIP ID = 1001 − 1000 = +1 ⇒ 目标端口关闭或被过滤',
            steps: [
              {
                short: '① 测基线 ID₁',
                title: '第 1 步：探测空闲僵尸主机，获取初始 IP ID₁',
                detail: '扫描者向僵尸主机发送 SYN/ACK，僵尸主机回 RST，携带基准 IP ID₁ = 1000。',
                zombieId: '1000',
                zombieDelta: '发包 +1（基准）',
                id1: '1000', id2: '—', delta: '—',
                arrows: [
                  { from: 'A', to: 'Z', label: '① SYN/ACK 探针', tone: 'accent' },
                  { from: 'Z', to: 'A', label: 'RST (IP ID = 1000)', tone: 'accent', offset: 1 },
                ],
                trace: { dir: '扫描者 ⇄ 僵尸机', pkt: 'SYN/ACK → / ← RST', note: '记录基线 IP ID₁ = 1000' },
              },
              {
                short: '② 伪造 SYN',
                title: '第 2 步：伪造僵尸主机源 IP，向目标端口发 SYN',
                detail: '扫描者伪造源 IP 为僵尸主机，向目标主机 80 端口发送 SYN 探测包。',
                zombieId: '1000',
                zombieDelta: '等待中（未发包）',
                id1: '1000', id2: '—', delta: '—',
                arrows: [
                  { from: 'A', to: 'T', label: '② SYN [伪造 Src = 僵尸机 IP]', tone: 'warning', dashed: true },
                ],
                trace: { dir: '扫描者 → 目标机', pkt: 'SYN (Src=Zombie)', note: '僵尸机 IP ID 不变' },
              },
              {
                short: '③ 回 RST 不触发',
                title: '第 3 步：目标端口关闭 → 回 RST 给僵尸机 → 僵尸机忽略不回包！',
                detail: '目标 80 端口关闭，于是向僵尸主机回复 RST/ACK。按 TCP 规范，收到 RST 绝不再回应任何报文——僵尸主机静默丢弃，未发送任何 IP 包，计数器保持原地不动！',
                zombieId: '1000',
                zombieDelta: '未发包（+0）',
                id1: '1000', id2: '—', delta: '未递增 (+0)',
                arrows: [
                  { from: 'T', to: 'Z', label: '③ RST/ACK (端口关闭，僵尸机静默丢弃)', tone: 'error' },
                ],
                trace: { dir: '目标机 → 僵尸机', pkt: 'RST/ACK (无回应)', note: '僵尸机不回包，IP ID 仍为 1000' },
              },
              {
                short: '④ 复测 ID₂',
                title: '第 4 步：再次探测僵尸主机，读取最新 IP ID₂',
                detail: '扫描者再次发送 SYN/ACK 探针，僵尸主机仅因本次回应 RST 而使计数器加 1，返回 IP ID₂ = 1001。',
                zombieId: '1001',
                zombieDelta: '仅本次 +1',
                id1: '1000', id2: '1001', delta: '+1',
                arrows: [
                  { from: 'A', to: 'Z', label: '④ SYN/ACK 二次探针', tone: 'accent' },
                  { from: 'Z', to: 'A', label: 'RST (IP ID = 1001)', tone: 'accent', offset: 1 },
                ],
                trace: { dir: '扫描者 ⇄ 僵尸机', pkt: 'SYN/ACK → / ← RST', note: '读到 IP ID₂ = 1001' },
              },
              {
                short: '⑤ 差值判关闭',
                title: '第 5 步：差值推演 Δ = IP ID₂ − IP ID₁ = +1 ⇒ 端口关闭或被过滤',
                detail: '由于 IP ID 仅增加 1（全部消耗在步骤 ④ 回给扫描者的 RST 上），说明步骤 ③ 僵尸机没有向目标发包。扫描者判定目标 80 端口处于关闭或被防火墙过滤状态。',
                zombieId: '1001',
                zombieDelta: 'Δ = +1 ⇒ CLOSED|FILTERED',
                id1: '1000', id2: '1001', delta: '+1 (关/滤)',
                arrows: [
                  { from: 'T', to: 'Z', label: 'RST/ACK (无回包)', tone: 'error' },
                  { from: 'Z', to: 'A', label: 'RST (1001)', tone: 'accent', offset: 1 },
                ],
                trace: { dir: '扫描者侧推演', pkt: '1001 − 1000 = +1', note: '结论：关闭或被过滤' },
              },
            ],
          },
          filtered: {
            label: '防火墙过滤 (Filtered)',
            portLabel: 'TCP 80 · 被过滤 (FILTERED)',
            portTone: 'warning',
            verdict: 'ΔIP ID = 1001 − 1000 = +1 ⇒ 与关闭表现相同（Closed | Filtered）',
            steps: [
              {
                short: '① 测基线 ID₁',
                title: '第 1 步：探测空闲僵尸主机，获取初始 IP ID₁',
                detail: '扫描者向僵尸主机发送 SYN/ACK，僵尸主机回 RST，测得基准 IP ID₁ = 1000。',
                zombieId: '1000',
                zombieDelta: '发包 +1（基准）',
                id1: '1000', id2: '—', delta: '—',
                arrows: [
                  { from: 'A', to: 'Z', label: '① SYN/ACK 探针', tone: 'accent' },
                  { from: 'Z', to: 'A', label: 'RST (IP ID = 1000)', tone: 'accent', offset: 1 },
                ],
                trace: { dir: '扫描者 ⇄ 僵尸机', pkt: 'SYN/ACK → / ← RST', note: '记录基线 IP ID₁ = 1000' },
              },
              {
                short: '② 伪造 SYN 被拦',
                title: '第 2 步：伪造 SYN 被目标边界防火墙静默丢弃',
                detail: '扫描者伪造僵尸主机 IP 向目标发 SYN，但目标侧边界防火墙直接 DROP 拦截了该探测包，目标主机根本收不到。',
                zombieId: '1000',
                zombieDelta: '等待中（未发包）',
                id1: '1000', id2: '—', delta: '—',
                firewallDrop: true,
                arrows: [
                  { from: 'A', to: 'T', label: '② SYN [Src=Zombie] × 防火墙丢弃', tone: 'warning', dashed: true },
                ],
                trace: { dir: '扫描者 → 防火墙', pkt: 'SYN (被 DROP)', note: '未到达目标主机' },
              },
              {
                short: '③ 僵尸机无动静',
                title: '第 3 步：目标无回应，僵尸主机既未收包也未发包',
                detail: '因为目标主机未产生任何回包，僵尸主机全程处于静默状态，IP ID 计数器不会递增。',
                zombieId: '1000',
                zombieDelta: '未发包（+0）',
                id1: '1000', id2: '—', delta: '未递增 (+0)',
                firewallDrop: true,
                arrows: [],
                trace: { dir: '目标机 — 僵尸机', pkt: '无通信流量', note: '僵尸机 IP ID 保持 1000' },
              },
              {
                short: '④ 复测 ID₂',
                title: '第 4 步：再次探测僵尸主机，读取最新 IP ID₂',
                detail: '扫描者再次发 SYN/ACK 探针，僵尸主机回复 RST，返回 IP ID₂ = 1001。',
                zombieId: '1001',
                zombieDelta: '仅本次 +1',
                id1: '1000', id2: '1001', delta: '+1',
                arrows: [
                  { from: 'A', to: 'Z', label: '④ SYN/ACK 二次探针', tone: 'accent' },
                  { from: 'Z', to: 'A', label: 'RST (IP ID = 1001)', tone: 'accent', offset: 1 },
                ],
                trace: { dir: '扫描者 ⇄ 僵尸机', pkt: 'SYN/ACK → / ← RST', note: '读到 IP ID₂ = 1001' },
              },
              {
                short: '⑤ 结论对比',
                title: '第 5 步：Δ = +1 ⇒ 空闲扫描无法区分「关闭」与「被过滤」',
                detail: '被防火墙过滤与端口关闭最终都给出 Δ = +1。另外，若防火墙仅放行白名单 IP（而僵尸主机恰好在白名单内），空闲扫描还能反向探测目标的 IP 信任关系！',
                zombieId: '1001',
                zombieDelta: 'Δ = +1 ⇒ CLOSED|FILTERED',
                id1: '1000', id2: '1001', delta: '+1 (关/滤)',
                firewallDrop: true,
                arrows: [
                  { from: 'Z', to: 'A', label: 'RST (1001)', tone: 'accent', offset: 1 },
                ],
                trace: { dir: '扫描者侧推演', pkt: '1001 − 1000 = +1', note: '结论：关闭或被过滤（无法细分）' },
              },
            ],
          },
        },
      },
      connect: {
        name: 'TCP 全连接 (-sT)',
        kind: 'two',
        defense: '防守侧最易检出：完整建立 TCP 会话会直接触发应用层 accept() 日志与防火墙完整会话日志，同一源 IP 短时间内向大量端口发起短连接后立刻拆连是典型特征。',
        scenarios: {
          open: {
            label: '端口开放 (Open)',
            targetState: 'TCP 80 · LISTEN',
            steps: [
              { short: '① SYN', dir: 'A→T', pkt: 'SYN', state: 'SYN_SENT', tone: 'accent', title: '第 1 步：调用 connect() 发送 SYN', detail: '普通用户权限即可通过操作系统 connect() 系统调用向目标端口发起标准 TCP 握手。' },
              { short: '② SYN/ACK', dir: 'T→A', pkt: 'SYN/ACK', state: 'SYN_RCVD', tone: 'accent', title: '第 2 步：目标开放，回复 SYN/ACK', detail: '目标端口处于监听状态，回复 SYN/ACK 同意建立连接。' },
              { short: '③ ACK 建连', dir: 'A→T', pkt: 'ACK', state: 'ESTABLISHED', tone: 'accent', title: '第 3 步：完成三次握手（进入 ESTABLISHED）', detail: '扫描者内核自动回复 ACK，三次握手正式完成，目标应用服务感知到新连接并写入日志。' },
              { short: '④ RST/FIN 拆连', dir: 'A→T', pkt: 'RST / FIN', state: '判定：OPEN', tone: 'warning', title: '第 4 步：立即断开连接并记录「开放」', detail: '确认端口开放后立即拆连释放套接字。优点是不需要 root 原始套接字权限且最准确，缺点是噪音极大。' },
            ],
          },
          closed: {
            label: '端口关闭 (Closed)',
            targetState: 'TCP 80 · CLOSED',
            steps: [
              { short: '① SYN', dir: 'A→T', pkt: 'SYN', state: 'SYN_SENT', tone: 'accent', title: '第 1 步：发送 SYN 建连请求', detail: '扫描者向目标端口发送 SYN 报文。' },
              { short: '② RST/ACK', dir: 'T→A', pkt: 'RST/ACK', state: '判定：CLOSED', tone: 'error', title: '第 2 步：目标直接拒绝，回复 RST/ACK', detail: '目标端口无进程监听，协议栈立即回送 RST/ACK，扫描者明确判定端口关闭。' },
            ],
          },
          filtered: {
            label: '防火墙过滤 (Filtered)',
            targetState: '边界防火墙 DROP',
            steps: [
              { short: '① SYN 被丢弃', dir: 'A→FW', pkt: 'SYN (× DROP)', state: '超时重传', tone: 'warning', title: '第 1 步：SYN 被防火墙静默拦截', detail: '报文在边界防火墙处被策略丢弃，既不到达目标主机，也不返回任何 TCP 响应。' },
              { short: '② 超时无响应', dir: 'NONE', pkt: '无响应 / ICMP 禁止', state: '判定：FILTERED', tone: 'warning', title: '第 2 步：重传超时或收到 ICMP 禁止通信', detail: '等待超时无应答（或收到 ICMP Type 3 Code 1/2/3/9/10/13），判定为被防火墙过滤。' },
            ],
          },
        },
      },
      syn: {
        name: 'TCP SYN 半开 (-sS)',
        kind: 'two',
        defense: '防守侧观察：虽然未进入 ESTABLISHED（规避部分应用层日志），但防火墙状态表与 IDS 能清晰看到同一源 IP 产生海量半开连接（SYN → SYN/ACK → 立即 RST），需联动 SYN Cookie 与速率限制。',
        scenarios: {
          open: {
            label: '端口开放 (Open)',
            targetState: 'TCP 443 · LISTEN',
            steps: [
              { short: '① SYN', dir: 'A→T', pkt: 'SYN', state: '半开探测', tone: 'accent', title: '第 1 步：构造原始 SYN 报文（需特权）', detail: '扫描者绕过系统 connect()，直接用原始套接字发送单个 SYN 包。' },
              { short: '② SYN/ACK', dir: 'T→A', pkt: 'SYN/ACK', state: 'SYN_RCVD', tone: 'accent', title: '第 2 步：目标端口开放，回复 SYN/ACK', detail: '收到 SYN/ACK 即已足以证明目标端口处于监听开放状态！' },
              { short: '③ 回 RST 截断', dir: 'A→T', pkt: 'RST（不发 ACK!）', state: '判定：OPEN', tone: 'error', title: '第 3 步：直接发送 RST 强制中止握手', detail: '扫描者故意不回 ACK，而是立即发 RST 撕毁半连接。因为从未完成三次握手，应用层通常不记录本次访问，速度快且比 -sT 隐蔽。' },
            ],
          },
          closed: {
            label: '端口关闭 (Closed)',
            targetState: 'TCP 443 · CLOSED',
            steps: [
              { short: '① SYN', dir: 'A→T', pkt: 'SYN', state: '半开探测', tone: 'accent', title: '第 1 步：发送 SYN 探测包', detail: '向目标端口发送 SYN 包。' },
              { short: '② RST/ACK', dir: 'T→A', pkt: 'RST/ACK', state: '判定：CLOSED', tone: 'error', title: '第 2 步：收到 RST/ACK ⇒ 端口关闭', detail: '目标协议栈直接回复 RST/ACK，确认端口未开放。' },
            ],
          },
          filtered: {
            label: '防火墙过滤 (Filtered)',
            targetState: '边界防火墙 DROP',
            steps: [
              { short: '① SYN 被丢弃', dir: 'A→FW', pkt: 'SYN (× DROP)', state: '重传等待', tone: 'warning', title: '第 1 步：SYN 被防火墙拦截丢弃', detail: '防火墙丢弃入站 SYN，目标主机无响应。' },
              { short: '② 判定过滤', dir: 'NONE', pkt: '无响应 / ICMP 不可达', state: '判定：FILTERED', tone: 'warning', title: '第 2 步：判定为被过滤 (Filtered)', detail: '多次重传无回应或收到 ICMP 不可达差错，归类为 Filtered。' },
            ],
          },
        },
      },
      stealth: {
        name: 'FIN / NULL / Xmas',
        kind: 'two',
        defense: '防守侧观察：正常 TCP 通信绝不会在无既有会话时首包出现纯 FIN、全 0（NULL）或 FIN+PSH+URG（Xmas）标志位！现代状态防火墙与 IDS 极易将此类异常标志组合直接标为高危扫描告警。',
        scenarios: {
          open: {
            label: 'Unix/Linux 开放或过滤',
            targetState: '遵循 RFC 793',
            steps: [
              { short: '① 异常标志包', dir: 'A→T', pkt: 'FIN / NULL / FIN+PSH+URG', state: '绕过无状态 SYN 过滤', tone: 'warning', title: '第 1 步：发送不含 SYN/ACK/RST 的异常标志包', detail: 'FIN 扫描仅置 FIN=1；NULL 扫描全标志为 0；Xmas（圣诞树）扫描同时点亮 FIN+PSH+URG。可绕过仅拦截 SYN 的老式无状态包过滤。' },
              { short: '② 静默无响应', dir: 'NONE', pkt: '无任何回包', state: '判定：OPEN|FILTERED', tone: 'accent', title: '第 2 步：无响应 ⇒ 开放或被过滤（不确定）', detail: '依据 RFC 793，开放端口收到此类无 SYN/RST/ACK 的包应直接忽略丢弃。但防火墙丢包也表现为无响应，因此结论只能是「open|filtered」。' },
            ],
          },
          closed: {
            label: 'Unix/Linux 端口关闭',
            targetState: 'TCP 80 · CLOSED',
            steps: [
              { short: '① 异常标志包', dir: 'A→T', pkt: 'FIN / NULL / Xmas', state: '异常标志探测', tone: 'warning', title: '第 1 步：发送异常标志探测包', detail: '向目标关闭端口发送 FIN / NULL / Xmas 报文。' },
              { short: '② 回 RST/ACK', dir: 'T→A', pkt: 'RST/ACK', state: '判定：CLOSED', tone: 'error', title: '第 2 步：目标回复 RST/ACK ⇒ 明确关闭', detail: 'RFC 793 规定关闭端口收到不含 RST 的任意报文必须回送 RST/ACK，因此收到 RST 可确认为关闭。' },
            ],
          },
          windows: {
            label: 'Windows 协议栈特例',
            targetState: '非严格 RFC 793',
            steps: [
              { short: '① 异常标志包', dir: 'A→T', pkt: 'FIN / NULL / Xmas', state: '探测 Windows 主机', tone: 'warning', title: '第 1 步：向 Windows 主机发送秘密扫描包', detail: '向 Windows 开放端口（如 445/3389）发送 FIN / NULL / Xmas 报文。' },
              { short: '② 均回 RST（失效）', dir: 'T→A', pkt: 'RST/ACK（无论开闭！）', state: '扫描失效 · 误判关闭', tone: 'error', title: '第 2 步：Windows 无论端口开闭都回 RST', detail: '微软 Windows 及部分思科/IBM 协议栈未严格遵循 RFC 793，即使端口开放也回 RST，导致秘密扫描失效（反过来也可作为 OS 指纹线索）。' },
            ],
          },
        },
      },
      ack: {
        name: 'TCP ACK / Window',
        kind: 'two',
        defense: '防守侧观察：ACK 扫描不是查服务开闭，而是测绘防火墙 ACL 边界！状态防火墙因连接表中查不到对应会话而直接丢弃孤立 ACK；若大量孤立 ACK 仍收到目标 RST，说明边界可能仅有无状态过滤。',
        scenarios: {
          unfiltered: {
            label: '未被防火墙过滤 (Unfiltered)',
            targetState: '报文穿透至目标主机',
            steps: [
              { short: '① 纯 ACK 探测', dir: 'A→T', pkt: 'ACK (无既有会话)', state: '探测过滤策略', tone: 'accent', title: '第 1 步：发送仅置位 ACK=1 的报文', detail: 'ACK 扫描（-sA）与 Window 扫描（-sW）发送相同纯 ACK 包，用来测试防火墙是否放行该端口方向的报文。' },
              { short: '② 目标回 RST', dir: 'T→A', pkt: 'RST (Window 字段检查)', state: '判定：UNFILTERED', tone: 'accent', title: '第 2 步：收到 RST ⇒ 未被过滤（-sW 另看窗口值）', detail: '无论目标端口开或关，协议栈收到无对应连接的 ACK 都会回 RST，证明防火墙未拦截（Unfiltered）。Window 扫描还会检查 RST 的 Window 字段：少数旧系统开放时 Win > 0、关闭时 Win = 0。' },
            ],
          },
          filtered: {
            label: '被防火墙过滤 (Filtered)',
            targetState: '状态防火墙 DROP',
            steps: [
              { short: '① 纯 ACK 被拦', dir: 'A→FW', pkt: 'ACK (× 状态表无匹配)', state: '被防火墙拦截', tone: 'warning', title: '第 1 步：状态防火墙拦截孤立 ACK', detail: '有状态防火墙核对会话状态表，发现没有先前的三次握手记录，直接丢弃该 ACK 报文。' },
              { short: '② 无响应 / ICMP', dir: 'NONE', pkt: '无响应或 ICMP 禁止', state: '判定：FILTERED', tone: 'warning', title: '第 2 步：无响应 ⇒ 被防火墙过滤 (Filtered)', detail: '扫描者据此绘制出目标防火墙对哪些端口实施了状态过滤或访问控制规则。' },
            ],
          },
        },
      },
      udp: {
        name: 'UDP 扫描 (-sU)',
        kind: 'two',
        defense: '防守侧观察：UDP 无连接握手，易受限速与丢包干扰；边界应限制外网对 DNS(53)/NTP(123)/SNMP(161)/SSDP 等易放大 UDP 端口的暴露，并结合主机监听列表核查真实开放服务。',
        scenarios: {
          closed: {
            label: '端口关闭 (Closed)',
            targetState: 'UDP 161 · CLOSED',
            steps: [
              { short: '① UDP 探针', dir: 'A→T', pkt: 'UDP 数据报', state: '无连接发包', tone: 'warning', title: '第 1 步：向目标 UDP 端口发送探测包', detail: 'UDP 无三次握手，扫描者向目标端口发送空载荷或协议特定载荷（如 DNS/SNMP 查询包）。' },
              { short: '② ICMP 不可达', dir: 'T→A', pkt: 'ICMP Type 3 Code 3 (端口不可达)', state: '判定：CLOSED', tone: 'error', title: '第 2 步：收到 ICMP 端口不可达 ⇒ 明确关闭', detail: '目标端口未监听时，操作系统返回 ICMP Type 3 Code 3（Port Unreachable）。注意：Linux 等系统默认将此类 ICMP 差错限速约 1 条/秒，导致全端口 UDP 扫描极慢！' },
            ],
          },
          openFiltered: {
            label: '开放或被过滤 (Open|Filtered)',
            targetState: '无响应 / 静默丢弃',
            steps: [
              { short: '① UDP 探针', dir: 'A→T', pkt: 'UDP 空载荷探测', state: '等待超时', tone: 'warning', title: '第 1 步：发送 UDP 探测包', detail: '多数开放的 UDP 服务在收到格式不匹配的空包时不会回复任何消息；防火墙丢包也同样无回应。' },
              { short: '② 超时无回应', dir: 'NONE', pkt: '无回包（需重传复核）', state: '判定：OPEN|FILTERED', tone: 'accent', title: '第 2 步：无响应 ⇒ 只能标为「开放或过滤」', detail: '因此 UDP 扫描若要确认「确实开放」，通常需要发送符合具体应用协议格式的载荷（如标准 DNS 查询）以诱发应用层应答。' },
            ],
          },
          openReply: {
            label: '开放且有协议应答 (Open)',
            targetState: 'UDP 53 · DNS 开放',
            steps: [
              { short: '① 协议特征包', dir: 'A→T', pkt: 'UDP 53 (标准 DNS 请求)', state: '协议探测', tone: 'accent', title: '第 1 步：发送协议特征 UDP 报文', detail: '携带合法应用协议载荷（例如 DNS 查询或 SNMP GetRequest）发送至目标端口。' },
              { short: '② UDP 业务响应', dir: 'T→A', pkt: 'UDP 53 (DNS 应答包)', state: '判定：OPEN', tone: 'accent', title: '第 2 步：收到应用层 UDP 回包 ⇒ 确认为开放！', detail: '只要收到来自目标端口的有效 UDP 响应，即可 100% 确认该 UDP 端口处于开放状态。' },
            ],
          },
        },
      },
    };

    root.innerHTML = `
      <div class="inline-visual-header">
        <span class="inline-visual-badge">交互演练台</span>
        <h4>端口扫描与 IP ID 空闲扫描（僵尸扫描）分步模拟器</h4>
        <p>默认展示最难理解的 <strong>IP ID 空闲扫描（-sI）</strong>：切换「开放／关闭／被过滤」并逐步播放，观察僵尸主机 <code>IP ID</code> 计数器为何产生 <code>+2</code> 与 <code>+1</code> 的侧信道差值；也可一键切换体验其余五种经典扫描。</p>
      </div>
      <div class="scan-lab micro-panel">
        <div class="scan-lab-tabs" role="tablist" aria-label="选择端口扫描方式"></div>
        <div class="scan-lab-controls">
          <div class="scan-scenario-group" data-role="scenarios"></div>
          <div class="scan-playback">
            <button type="button" class="button button-secondary" data-act="prev">← 上一步</button>
            <button type="button" class="button button-primary" data-act="next">下一步 →</button>
            <button type="button" class="button button-secondary" data-act="play">▶ 自动演练</button>
            <button type="button" class="button button-secondary" data-act="reset">重置</button>
          </div>
        </div>
        <div class="scan-step-bar">
          <div class="scan-step-pills" data-role="pills"></div>
        </div>
        <div class="scan-stage" data-role="stage"></div>
        <div class="scan-readout">
          <div class="scan-explain-box" data-role="explain" aria-live="polite"></div>
          <div class="scan-trace-wrap" data-role="trace"></div>
        </div>
      </div>`;

    const tabsBox = root.querySelector('.scan-lab-tabs');
    const scenBox = root.querySelector('[data-role="scenarios"]');
    const pillsBox = root.querySelector('[data-role="pills"]');
    const stageBox = root.querySelector('[data-role="stage"]');
    const explainBox = root.querySelector('[data-role="explain"]');
    const traceBox = root.querySelector('[data-role="trace"]');
    const playBtn = root.querySelector('[data-act="play"]');
    const prevBtn = root.querySelector('[data-act="prev"]');
    const nextBtn = root.querySelector('[data-act="next"]');

    let modeKey = 'idle';
    let scenKey = 'open';
    let stepIdx = 0;
    let timer = null;

    const toneColor = tone => tone === 'error' ? 'var(--error)' : tone === 'warning' ? 'var(--warning)' : 'var(--accent)';
    const toneSoft = tone => tone === 'error' ? 'var(--error-soft)' : tone === 'warning' ? 'var(--warning-soft)' : 'var(--accent-soft)';
    const markerId = tone => tone === 'error' ? 'arr-lab-err' : tone === 'warning' ? 'arr-lab-warn' : 'arr-lab-acc';

    function stopPlay() {
      if (timer) { clearInterval(timer); timer = null; }
      playBtn.textContent = '▶ 自动演练';
    }

    function renderIdleSvg(scen, step) {
      const coords = {
        A: { x: 108, y: 185 },
        Z: { x: 340, y: 74 },
        T: { x: 572, y: 185 },
      };
      const arrowSvg = (step.arrows || []).map(a => {
        const c = toneColor(a.tone);
        const m = markerId(a.tone);
        let x1, y1, x2, y2, lx, ly;
        if (a.from === 'A' && a.to === 'Z') { x1 = 158; y1 = 138; x2 = 250; y2 = 90; lx = 188; ly = 98; }
        else if (a.from === 'Z' && a.to === 'A') { x1 = 266; y1 = 104; x2 = 174; y2 = 152; lx = 236; ly = 144; }
        else if (a.from === 'A' && a.to === 'T') { x1 = 188; y1 = 204; x2 = step.firewallDrop ? 404 : 486; y2 = 204; lx = 340; ly = 224; }
        else if (a.from === 'T' && a.to === 'Z') { x1 = 516; y1 = 138; x2 = 428; y2 = 90; lx = 492; ly = 98; }
        else { x1 = 414; y1 = 104; x2 = 504; y2 = 152; lx = 448; ly = 144; }
        return `
          <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="2.4" ${a.dashed ? 'stroke-dasharray="6 4"' : ''} marker-end="url(#${m})"/>
          <rect x="${lx - 76}" y="${ly - 13}" width="152" height="20" rx="6" fill="var(--surface)" stroke="${c}" stroke-width="1"/>
          <text x="${lx}" y="${ly + 1}" text-anchor="middle" fill="${c}" font-size="10.8" font-weight="660">${a.label}</text>`;
      }).join('');

      const fwShield = step.firewallDrop ? `
        <g>
          <rect x="408" y="182" width="58" height="44" rx="8" fill="var(--warning-soft)" stroke="var(--warning)" stroke-width="1.8"/>
          <text x="437" y="201" text-anchor="middle" fill="var(--warning)" font-size="11" font-weight="700">防火墙</text>
          <text x="437" y="217" text-anchor="middle" fill="var(--error)" font-size="10.5" font-weight="680">× DROP</text>
        </g>` : '';

      const zHighlight = step.zombieId !== '1000' && stepIdx >= 2;
      const pColor = toneColor(scen.portTone);
      const pSoft = toneSoft(scen.portTone);

      return `<svg viewBox="0 0 680 286" role="img" aria-label="IP ID 空闲扫描三方交互示意图">
        <defs>
          <marker id="arr-lab-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker>
          <marker id="arr-lab-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--warning)"/></marker>
          <marker id="arr-lab-err" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--error)"/></marker>
        </defs>
        <!-- Zombie Node (Top Center) -->
        <rect x="234" y="12" width="212" height="94" rx="11" fill="var(--surface)" stroke="${zHighlight ? 'var(--error)' : 'var(--accent)'}" stroke-width="${zHighlight ? '2.4' : '1.8'}"/>
        <text x="340" y="34" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="690">空闲僵尸主机 (Zombie)</text>
        <text x="340" y="51" text-anchor="middle" fill="var(--muted)" font-size="11">192.168.1.50 · IP ID 全局自增</text>
        <rect x="252" y="61" width="176" height="34" rx="7" fill="${zHighlight ? 'var(--error-soft)' : 'var(--accent-soft)'}" stroke="${zHighlight ? 'var(--error-line)' : 'var(--accent-line)'}"/>
        <text x="340" y="76" text-anchor="middle" fill="${zHighlight ? 'var(--error)' : 'var(--accent)'}" font-size="13" font-weight="700" font-family="var(--font-number)">IP ID = ${step.zombieId}</text>
        <text x="340" y="91" text-anchor="middle" fill="var(--muted)" font-size="10.2">${step.zombieDelta}</text>

        <!-- Attacker Node (Bottom Left) -->
        <rect x="18" y="140" width="170" height="108" rx="11" fill="var(--surface)" stroke="var(--control-line)" stroke-width="1.6"/>
        <text x="103" y="162" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="690">扫描者 (Attacker)</text>
        <text x="103" y="179" text-anchor="middle" fill="var(--muted)" font-size="10.8">10.0.0.5（真实 IP 隐藏）</text>
        <rect x="30" y="189" width="146" height="48" rx="7" fill="var(--surface-subtle)" stroke="var(--line)"/>
        <text x="40" y="207" fill="var(--text)" font-size="11" font-family="var(--font-number)">ID₁: ${step.id1}   ID₂: ${step.id2}</text>
        <text x="40" y="226" fill="var(--accent)" font-size="11.5" font-weight="680" font-family="var(--font-number)">差值 Δ: ${step.delta}</text>

        <!-- Target Node (Bottom Right) -->
        <rect x="492" y="140" width="170" height="108" rx="11" fill="var(--surface)" stroke="${pColor}" stroke-width="1.8"/>
        <text x="577" y="162" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="690">目标主机 (Target)</text>
        <text x="577" y="179" text-anchor="middle" fill="var(--muted)" font-size="10.8">172.16.0.80</text>
        <rect x="504" y="191" width="146" height="28" rx="7" fill="${pSoft}" stroke="${pColor}"/>
        <text x="577" y="209" text-anchor="middle" fill="${pColor}" font-size="11.5" font-weight="680">${scen.portLabel}</text>
        <text x="577" y="236" text-anchor="middle" fill="var(--muted)" font-size="10.2">日志仅见僵尸机 IP</text>

        ${arrowSvg}
        ${fwShield}

        <!-- Bottom verdict bar -->
        <rect x="18" y="258" width="644" height="22" rx="6" fill="var(--surface)" stroke="var(--line)"/>
        <text x="340" y="273" text-anchor="middle" fill="var(--heading)" font-size="11.5" font-weight="650">${stepIdx === scen.steps.length - 1 ? scen.verdict : `当前进度：第 ${stepIdx + 1} / ${scen.steps.length} 步 · ${step.short}`}</text>
      </svg>`;
    }

    function renderTwoPartySvg(mode, scen, idx) {
      const steps = scen.steps;
      const rowH = 44;
      const topY = 74;
      const h = Math.max(216, topY + steps.length * rowH + 30);
      const rows = steps.map((s, i) => {
        const y = topY + i * rowH + 18;
        const active = i === idx;
        const shown = i <= idx;
        const opacity = active ? '1' : shown ? '0.62' : '0.2';
        const c = toneColor(s.tone);
        const m = markerId(s.tone);
        let arrow = '';
        if (s.dir === 'A→T') {
          arrow = `<line x1="128" y1="${y}" x2="544" y2="${y}" stroke="${c}" stroke-width="${active ? '2.6' : '1.8'}" marker-end="url(#${m})"/>`;
        } else if (s.dir === 'T→A') {
          arrow = `<line x1="552" y1="${y}" x2="136" y2="${y}" stroke="${c}" stroke-width="${active ? '2.6' : '1.8'}" marker-end="url(#${m})"/>`;
        } else if (s.dir === 'A→FW') {
          arrow = `<line x1="128" y1="${y}" x2="328" y2="${y}" stroke="${c}" stroke-width="${active ? '2.6' : '1.8'}" stroke-dasharray="6 4" marker-end="url(#${m})"/>
            <text x="340" y="${y + 4}" text-anchor="middle" fill="var(--error)" font-size="13" font-weight="700">×</text>`;
        } else {
          arrow = `<line x1="136" y1="${y}" x2="544" y2="${y}" stroke="var(--control-line)" stroke-width="1.4" stroke-dasharray="4 4"/>`;
        }
        return `<g opacity="${opacity}">
          ${arrow}
          <rect x="234" y="${y - 13}" width="212" height="20" rx="6" fill="var(--surface)" stroke="${active ? c : 'var(--line)'}" stroke-width="${active ? '1.5' : '1'}"/>
          <text x="340" y="${y + 1}" text-anchor="middle" fill="${active ? c : 'var(--heading)'}" font-size="11.2" font-weight="660">${s.short} · ${s.pkt}</text>
          <text x="614" y="${y + 4}" text-anchor="middle" fill="${active ? c : 'var(--muted)'}" font-size="10.8" font-weight="${active ? '680' : '500'}">${s.state}</text>
        </g>`;
      }).join('');

      return `<svg viewBox="0 0 680 ${h}" role="img" aria-label="${mode.name}交互报文时序图">
        <defs>
          <marker id="arr-lab-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker>
          <marker id="arr-lab-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--warning)"/></marker>
          <marker id="arr-lab-err" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--error)"/></marker>
        </defs>
        <!-- Headers -->
        <rect x="44" y="14" width="164" height="42" rx="9" fill="var(--surface)" stroke="var(--accent-line)" stroke-width="1.5"/>
        <text x="126" y="39" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="680">扫描者 (Attacker)</text>
        <line x1="126" y1="56" x2="126" y2="${h - 14}" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="4 4"/>

        <rect x="284" y="14" width="112" height="42" rx="9" fill="var(--surface-subtle)" stroke="var(--line)" stroke-width="1.4"/>
        <text x="340" y="39" text-anchor="middle" fill="var(--muted)" font-size="12" font-weight="650">边界防火墙</text>
        <line x1="340" y1="56" x2="340" y2="${h - 14}" stroke="var(--line)" stroke-width="1.2" stroke-dasharray="3 4"/>

        <rect x="472" y="14" width="164" height="42" rx="9" fill="var(--surface)" stroke="var(--control-line)" stroke-width="1.5"/>
        <text x="554" y="33" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="680">目标主机 (Target)</text>
        <text x="554" y="49" text-anchor="middle" fill="var(--muted)" font-size="10.5">${scen.targetState}</text>
        <line x1="554" y1="56" x2="554" y2="${h - 14}" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="4 4"/>

        ${rows}
      </svg>`;
    }

    function draw() {
      const mode = scanModes[modeKey];
      const scen = mode.scenarios[scenKey];
      const step = scen.steps[stepIdx];

      tabsBox.innerHTML = Object.entries(scanModes).map(([k, m]) =>
        `<button type="button" role="tab" aria-selected="${k === modeKey}" class="scan-lab-tab${k === modeKey ? ' active' : ''}" data-mode="${k}">${m.name}</button>`
      ).join('');

      scenBox.innerHTML = `<span class="muted">场景：</span>` + Object.entries(mode.scenarios).map(([k, sc]) =>
        `<button type="button" class="scan-scenario-btn${k === scenKey ? ' active' : ''}" data-scen="${k}">${sc.label}</button>`
      ).join('');

      pillsBox.innerHTML = scen.steps.map((s, i) =>
        `<button type="button" class="scan-step-pill${i === stepIdx ? ' active' : i < stepIdx ? ' done' : ''}" data-step="${i}">${s.short}</button>`
      ).join('');

      prevBtn.disabled = stepIdx === 0;
      nextBtn.disabled = stepIdx === scen.steps.length - 1;

      stageBox.innerHTML = mode.kind === 'idle'
        ? renderIdleSvg(scen, step)
        : renderTwoPartySvg(mode, scen, stepIdx);

      explainBox.innerHTML = `<strong>${step.title}</strong><div>${step.detail}</div><div class="scan-defense-note">${mode.defense}</div>`;

      const traceRows = scen.steps.slice(0, stepIdx + 1).map((s, i) => {
        const cls = i === stepIdx ? ' class="is-current"' : '';
        if (mode.kind === 'idle') {
          return `<tr${cls}><td>${s.short}</td><td>${s.trace.dir}</td><td class="trace-id">${s.trace.pkt}</td><td>${s.trace.note}</td></tr>`;
        }
        return `<tr${cls}><td>${s.short}</td><td class="trace-id">${s.pkt}</td><td>${s.state}</td></tr>`;
      }).join('');
      traceBox.innerHTML = mode.kind === 'idle'
        ? `<table><thead><tr><th>阶段</th><th>通信方向</th><th>报文</th><th>IP ID 观测</th></tr></thead><tbody>${traceRows}</tbody></table>`
        : `<table><thead><tr><th>步骤</th><th>交互报文</th><th>状态与结论</th></tr></thead><tbody>${traceRows}</tbody></table>`;
    }

    root.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.mode) {
        stopPlay();
        modeKey = btn.dataset.mode;
        scenKey = Object.keys(scanModes[modeKey].scenarios)[0];
        stepIdx = 0;
        draw();
      } else if (btn.dataset.scen) {
        stopPlay();
        scenKey = btn.dataset.scen;
        stepIdx = 0;
        draw();
      } else if (btn.dataset.step !== undefined) {
        stopPlay();
        stepIdx = Number(btn.dataset.step);
        draw();
      } else if (btn.dataset.act === 'prev' && stepIdx > 0) {
        stopPlay();
        stepIdx--;
        draw();
      } else if (btn.dataset.act === 'next') {
        stopPlay();
        const max = scanModes[modeKey].scenarios[scenKey].steps.length - 1;
        if (stepIdx < max) { stepIdx++; draw(); }
      } else if (btn.dataset.act === 'reset') {
        stopPlay();
        stepIdx = 0;
        draw();
      } else if (btn.dataset.act === 'play') {
        if (timer) { stopPlay(); return; }
        const max = scanModes[modeKey].scenarios[scenKey].steps.length - 1;
        if (stepIdx >= max) { stepIdx = 0; draw(); }
        playBtn.textContent = '⏸ 暂停演练';
        timer = setInterval(() => {
          const curMax = scanModes[modeKey].scenarios[scenKey].steps.length - 1;
          if (stepIdx >= curMax) { stopPlay(); return; }
          stepIdx++;
          draw();
        }, 2000);
      }
    });

    document.addEventListener('visibilitychange', () => { if (document.hidden) stopPlay(); });
    draw();
  }

  // 9. Ch03: 分组密码工作模式（ECB/CBC/CFB/OFB/CTR/GCM）加密/解密/错误传播交互演练台
  function mountBlockModes(root) {
    const modes = {
      ecb: {
        name: 'ECB 电子密码本',
        encPar: ['支持并行', 'is-ok'],
        decPar: ['支持并行', 'is-ok'],
        errProp: ['仅限损坏本块', 'is-ok'],
        ivPad: ['无 IV · 需填充', 'is-warn'],
        desc: {
          enc: '每个明文分组独立送入同一加密盒 E_K，彼此毫无关联。最大致命缺陷：相同明文块必然产生完全相同的密文块（如著名的「ECB 企鹅」轮廓泄露），严禁用于多块结构化数据加密！',
          dec: '解密时各密文块同样独立送入解密盒 D_K，完全支持多核并行与随机访问任意分组。',
          err: '【错误传播模拟】若密文块 C₁ 发生 1 bit 翻转：经 D_K 雪崩效应后，明文块 P₁ 整块乱码；因为各块完全独立，P₂ 及后续所有块完全不受影响。',
        },
        svg: phase => {
          const isErr = phase === 'err';
          const isEnc = phase === 'enc';
          const fn = isEnc ? 'E_K' : 'D_K';
          const top1 = isEnc ? '明文块 P₁' : '密文块 C₁' + (isErr ? ' (1-bit 损!)' : '');
          const top2 = isEnc ? '明文块 P₂' : '密文块 C₂';
          const bot1 = isEnc ? '密文块 C₁' : '明文块 P₁' + (isErr ? ' (整块乱码!)' : '');
          const bot2 = isEnc ? '密文块 C₂' : '明文块 P₂' + (isErr ? ' (不受影响 ✓)' : '');
          const c1 = isErr ? 'var(--error)' : 'var(--accent)';
          const f1 = isErr ? 'var(--error-soft)' : 'var(--accent-soft)';
          return `<svg viewBox="0 0 680 218" role="img" aria-label="ECB模式加解密与错误传播结构图">
            <defs><marker id="arr-bm-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker><marker id="arr-bm-e" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--error)"/></marker></defs>
            <!-- Block 1 -->
            <rect x="92" y="16" width="164" height="36" rx="8" fill="${isErr ? f1 : 'var(--surface)'}" stroke="${c1}" stroke-width="1.6"/>
            <text x="174" y="39" text-anchor="middle" fill="${isErr ? c1 : 'var(--heading)'}" font-size="12.5" font-weight="680">${top1}</text>
            <line x1="174" y1="52" x2="174" y2="82" stroke="${c1}" stroke-width="2" marker-end="url(#${isErr ? 'arr-bm-e' : 'arr-bm-a'})"/>
            <rect x="110" y="86" width="128" height="44" rx="9" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
            <text x="174" y="113" text-anchor="middle" fill="var(--accent)" font-size="14" font-weight="700">${fn} (密钥 K)</text>
            <line x1="174" y1="130" x2="174" y2="160" stroke="${c1}" stroke-width="2" marker-end="url(#${isErr ? 'arr-bm-e' : 'arr-bm-a'})"/>
            <rect x="92" y="164" width="164" height="38" rx="8" fill="${isErr ? f1 : 'var(--surface)'}" stroke="${c1}" stroke-width="1.6"/>
            <text x="174" y="188" text-anchor="middle" fill="${isErr ? c1 : 'var(--heading)'}" font-size="12.5" font-weight="680">${bot1}</text>

            <!-- Divider -->
            <text x="340" y="112" text-anchor="middle" fill="var(--muted)" font-size="12" font-weight="650">彼此完全独立</text>
            <text x="340" y="130" text-anchor="middle" fill="var(--muted)" font-size="11">无链接 · 无 IV</text>

            <!-- Block 2 -->
            <rect x="424" y="16" width="164" height="36" rx="8" fill="var(--surface)" stroke="var(--accent-line)" stroke-width="1.6"/>
            <text x="506" y="39" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="680">${top2}</text>
            <line x1="506" y1="52" x2="506" y2="82" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
            <rect x="442" y="86" width="128" height="44" rx="9" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
            <text x="506" y="113" text-anchor="middle" fill="var(--accent)" font-size="14" font-weight="700">${fn} (密钥 K)</text>
            <line x1="506" y1="130" x2="506" y2="160" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
            <rect x="424" y="164" width="164" height="38" rx="8" fill="${isErr ? 'var(--accent-soft)' : 'var(--surface)'}" stroke="var(--accent)" stroke-width="1.6"/>
            <text x="506" y="188" text-anchor="middle" fill="${isErr ? 'var(--accent)' : 'var(--heading)'}" font-size="12.5" font-weight="680">${bot2}</text>
          </svg>`;
        },
      },
      cbc: {
        name: 'CBC 密文分组链接',
        encPar: ['不可并行（串行链）', 'is-warn'],
        decPar: ['支持并行', 'is-ok'],
        errProp: ['P₁ 整块 + P₂ 对应 1 位', 'is-warn'],
        ivPad: ['需不可预测 IV · 需填充', 'is-warn'],
        desc: {
          enc: '加密前先把明文块 Pᵢ 与前一块密文 Cᵢ₋₁ 异或（第一块用随机不可预测的 IV），再送入 E_K。因此相同明文块会加密成不同密文，但加密必须串行等待 C₁ 算出后才能算 C₂。',
          dec: '解密先将各密文块并行送入 D_K，再把输出与前一块密文 Cᵢ₋₁（或 IV）异或还原明文：Pᵢ = D_K(Cᵢ) ⊕ Cᵢ₋₁，因此解密天然支持并行！',
          err: '【错误传播模拟】若 C₁ 发生 1 bit 翻转：① C₁ 经 D_K 解密雪崩导致 P₁ 整块乱码；② C₁ 直接送往下一块与 D_K(C₂) 异或，导致 P₂ 中相同位置的 1 bit 翻转；③ C₂ 本身完好，故 P₃ 及后续不受影响（具备自同步能力）。',
        },
        svg: phase => {
          const isErr = phase === 'err';
          const isEnc = phase === 'enc';
          if (isEnc) {
            return `<svg viewBox="0 0 680 236" role="img" aria-label="CBC加密结构图">
              <defs><marker id="arr-bm-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker><marker id="arr-bm-w" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--warning)"/></marker></defs>
              <!-- IV -->
              <rect x="18" y="64" width="70" height="32" rx="7" fill="var(--warning-soft)" stroke="var(--warning)" stroke-width="1.6"/>
              <text x="53" y="85" text-anchor="middle" fill="var(--warning)" font-size="12.5" font-weight="700">随机 IV</text>
              <line x1="88" y1="80" x2="170" y2="80" stroke="var(--warning)" stroke-width="2" marker-end="url(#arr-bm-w)"/>
              <!-- Block 1 -->
              <rect x="132" y="14" width="112" height="34" rx="8" fill="var(--surface)" stroke="var(--control-line)"/>
              <text x="188" y="36" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="680">明文块 P₁</text>
              <line x1="188" y1="48" x2="188" y2="62" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
              <circle cx="188" cy="80" r="14" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/>
              <text x="188" y="85" text-anchor="middle" fill="var(--accent)" font-size="16" font-weight="700">⊕</text>
              <line x1="188" y1="94" x2="188" y2="118" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
              <rect x="128" y="122" width="120" height="40" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
              <text x="188" y="147" text-anchor="middle" fill="var(--accent)" font-size="13.5" font-weight="700">E_K (密钥 K)</text>
              <line x1="188" y1="162" x2="188" y2="186" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
              <rect x="132" y="190" width="112" height="34" rx="8" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.6"/>
              <text x="188" y="212" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="680">密文块 C₁</text>
              <!-- Chaining arrow C1 -> XOR2 -->
              <path d="M 188 175 L 336 175 L 336 80 L 456 80" fill="none" stroke="var(--warning)" stroke-width="2.2" marker-end="url(#arr-bm-w)"/>
              <text x="394" y="72" text-anchor="middle" fill="var(--warning)" font-size="11.5" font-weight="680">前块密文 C₁ 链接</text>
              <!-- Block 2 -->
              <rect x="418" y="14" width="112" height="34" rx="8" fill="var(--surface)" stroke="var(--control-line)"/>
              <text x="474" y="36" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="680">明文块 P₂</text>
              <line x1="474" y1="48" x2="474" y2="62" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
              <circle cx="474" cy="80" r="14" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/>
              <text x="474" y="85" text-anchor="middle" fill="var(--accent)" font-size="16" font-weight="700">⊕</text>
              <line x1="474" y1="94" x2="474" y2="118" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
              <rect x="414" y="122" width="120" height="40" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
              <text x="474" y="147" text-anchor="middle" fill="var(--accent)" font-size="13.5" font-weight="700">E_K (密钥 K)</text>
              <line x1="474" y1="162" x2="474" y2="186" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
              <rect x="418" y="190" width="112" height="34" rx="8" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.6"/>
              <text x="474" y="212" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="680">密文块 C₂</text>
            </svg>`;
          }
          const c1 = isErr ? 'var(--error)' : 'var(--accent)';
          const f1 = isErr ? 'var(--error-soft)' : 'var(--surface)';
          const c2 = isErr ? 'var(--warning)' : 'var(--accent)';
          return `<svg viewBox="0 0 680 236" role="img" aria-label="CBC解密与错误传播结构图">
            <defs><marker id="arr-bm-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker><marker id="arr-bm-w" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--warning)"/></marker><marker id="arr-bm-e" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--error)"/></marker></defs>
            <rect x="18" y="138" width="70" height="32" rx="7" fill="var(--warning-soft)" stroke="var(--warning)" stroke-width="1.5"/>
            <text x="53" y="159" text-anchor="middle" fill="var(--warning)" font-size="12.5" font-weight="700">IV</text>
            <line x1="88" y1="154" x2="170" y2="154" stroke="var(--warning)" stroke-width="2" marker-end="url(#arr-bm-w)"/>
            <!-- Block 1 -->
            <rect x="116" y="14" width="144" height="34" rx="8" fill="${f1}" stroke="${c1}" stroke-width="1.6"/>
            <text x="188" y="36" text-anchor="middle" fill="${isErr ? c1 : 'var(--heading)'}" font-size="12.2" font-weight="680">密文 C₁${isErr ? ' (1-bit 损!)' : ''}</text>
            <line x1="188" y1="48" x2="188" y2="72" stroke="${c1}" stroke-width="2" marker-end="url(#${isErr ? 'arr-bm-e' : 'arr-bm-a'})"/>
            <rect x="128" y="76" width="120" height="40" rx="8" fill="${isErr ? 'var(--error-soft)' : 'var(--accent-soft)'}" stroke="${c1}" stroke-width="1.8"/>
            <text x="188" y="101" text-anchor="middle" fill="${c1}" font-size="13.5" font-weight="700">D_K (密钥 K)</text>
            <line x1="188" y1="116" x2="188" y2="136" stroke="${c1}" stroke-width="2" marker-end="url(#${isErr ? 'arr-bm-e' : 'arr-bm-a'})"/>
            <circle cx="188" cy="154" r="14" fill="var(--surface)" stroke="${c1}" stroke-width="2"/>
            <text x="188" y="159" text-anchor="middle" fill="${c1}" font-size="16" font-weight="700">⊕</text>
            <line x1="188" y1="168" x2="188" y2="186" stroke="${c1}" stroke-width="2" marker-end="url(#${isErr ? 'arr-bm-e' : 'arr-bm-a'})"/>
            <rect x="112" y="190" width="152" height="34" rx="8" fill="${f1}" stroke="${c1}" stroke-width="1.6"/>
            <text x="188" y="212" text-anchor="middle" fill="${isErr ? c1 : 'var(--heading)'}" font-size="12.2" font-weight="680">明文 P₁${isErr ? ' (整块乱码!)' : ''}</text>
            <!-- Feed C1 to XOR2 -->
            <path d="M 188 58 L 340 58 L 340 154 L 466 154" fill="none" stroke="${c2}" stroke-width="2.2" marker-end="url(#${isErr ? 'arr-bm-w' : 'arr-bm-a'})"/>
            <text x="398" y="146" text-anchor="middle" fill="${c2}" font-size="11.2" font-weight="680">${isErr ? '损坏的 C₁ 传至 ⊕' : '密文 C₁ 直接参与 ⊕'}</text>
            <!-- Block 2 -->
            <rect x="424" y="14" width="124" height="34" rx="8" fill="var(--surface)" stroke="var(--accent-line)" stroke-width="1.6"/>
            <text x="486" y="36" text-anchor="middle" fill="var(--heading)" font-size="12.2" font-weight="680">密文 C₂ (完好)</text>
            <line x1="486" y1="48" x2="486" y2="72" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
            <rect x="426" y="76" width="120" height="40" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
            <text x="486" y="101" text-anchor="middle" fill="var(--accent)" font-size="13.5" font-weight="700">D_K (密钥 K)</text>
            <line x1="486" y1="116" x2="486" y2="136" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
            <circle cx="486" cy="154" r="14" fill="var(--surface)" stroke="${c2}" stroke-width="2"/>
            <text x="486" y="159" text-anchor="middle" fill="${c2}" font-size="16" font-weight="700">⊕</text>
            <line x1="486" y1="168" x2="486" y2="186" stroke="${c2}" stroke-width="2" marker-end="url(#${isErr ? 'arr-bm-w' : 'arr-bm-a'})"/>
            <rect x="404" y="190" width="164" height="34" rx="8" fill="${isErr ? 'var(--warning-soft)' : 'var(--surface)'}" stroke="${c2}" stroke-width="1.6"/>
            <text x="486" y="212" text-anchor="middle" fill="${isErr ? 'var(--warning)' : 'var(--heading)'}" font-size="12" font-weight="680">明文 P₂${isErr ? ' (对应 1-bit 翻转)' : ''}</text>
          </svg>`;
        },
      },
      cfb: {
        name: 'CFB 密文反馈',
        encPar: ['不可并行（反馈密文）', 'is-warn'],
        decPar: ['支持并行', 'is-ok'],
        errProp: ['P₁ 对应 1 位 + P₂ 整块', 'is-warn'],
        ivPad: ['需不可预测 IV · 免填充', 'is-ok'],
        desc: {
          enc: '将分组密码变为自同步流密码！先把 IV（后续块用前一块密文 Cᵢ₋₁）送入加密函数 E_K 生成密钥流，再与明文 Pᵢ 异或得密文 Cᵢ，最后把 Cᵢ 反馈给下一轮作为输入。',
          dec: '注意高频考点：CFB 的加密与解密都只使用「加密函数 E_K」（不用 D_K）！解密时将已知的 IV 和 C₁ 并行送入 E_K 算出密钥流，再分别与 C₁、C₂ 异或即还原明文。',
          err: '【错误传播模拟】与 CBC 恰好对称！若 C₁ 损坏 1 bit：① 与第一段密钥流异或，仅导致 P₁ 对应 1 bit 翻转；② 损坏的 C₁ 反馈进入下一轮 E_K，雪崩导致 P₂ 整块乱码；后续 P₃ 恢复正常。',
        },
        svg: phase => {
          const isErr = phase === 'err';
          const isEnc = phase === 'enc';
          const c1 = isErr ? 'var(--warning)' : 'var(--accent)';
          const c2 = isErr ? 'var(--error)' : 'var(--accent)';
          return `<svg viewBox="0 0 680 232" role="img" aria-label="CFB密文反馈结构图">
            <defs><marker id="arr-bm-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker><marker id="arr-bm-w" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--warning)"/></marker><marker id="arr-bm-e" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--error)"/></marker></defs>
            <!-- Block 1 -->
            <rect x="132" y="14" width="112" height="32" rx="7" fill="var(--warning-soft)" stroke="var(--warning)" stroke-width="1.5"/>
            <text x="188" y="35" text-anchor="middle" fill="var(--warning)" font-size="12.5" font-weight="700">随机 IV</text>
            <line x1="188" y1="46" x2="188" y2="70" stroke="var(--warning)" stroke-width="2" marker-end="url(#arr-bm-w)"/>
            <rect x="128" y="74" width="120" height="40" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
            <text x="188" y="99" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="700">E_K（始终用加密）</text>
            <line x1="188" y1="114" x2="188" y2="136" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
            <rect x="16" y="138" width="110" height="32" rx="7" fill="${isErr ? 'var(--warning-soft)' : 'var(--surface)'}" stroke="${c1}" stroke-width="1.5"/>
            <text x="71" y="159" text-anchor="middle" fill="${isErr ? c1 : 'var(--heading)'}" font-size="12" font-weight="660">${isEnc ? '明文 P₁' : '密文 C₁' + (isErr ? '(损1b)' : '')}</text>
            <line x1="126" y1="154" x2="170" y2="154" stroke="${c1}" stroke-width="2" marker-end="url(#${isErr ? 'arr-bm-w' : 'arr-bm-a'})"/>
            <circle cx="188" cy="154" r="14" fill="var(--surface)" stroke="${c1}" stroke-width="2"/>
            <text x="188" y="159" text-anchor="middle" fill="${c1}" font-size="16" font-weight="700">⊕</text>
            <line x1="188" y1="168" x2="188" y2="186" stroke="${c1}" stroke-width="2" marker-end="url(#${isErr ? 'arr-bm-w' : 'arr-bm-a'})"/>
            <rect x="114" y="190" width="148" height="32" rx="7" fill="${isErr ? 'var(--warning-soft)' : 'var(--surface)'}" stroke="${c1}" stroke-width="1.5"/>
            <text x="188" y="211" text-anchor="middle" fill="${isErr ? c1 : 'var(--heading)'}" font-size="12" font-weight="680">${isEnc ? '密文 C₁' : '明文 P₁' + (isErr ? ' (1-bit 翻转)' : '')}</text>

            <!-- Feedback C1 -> E_K2 -->
            <path d="${isEnc ? 'M 188 178 L 328 178 L 328 30 L 492 30 L 492 70' : 'M 71 170 L 71 182 L 328 182 L 328 30 L 492 30 L 492 70'}" fill="none" stroke="${c2}" stroke-width="2.2" marker-end="url(#${isErr ? 'arr-bm-e' : 'arr-bm-a'})"/>
            <text x="410" y="23" text-anchor="middle" fill="${c2}" font-size="11.5" font-weight="680">${isErr ? '损坏的密文 C₁ 反馈进 E_K！' : '反馈对象：前一块密文 C₁'}</text>

            <!-- Block 2 -->
            <rect x="432" y="74" width="120" height="40" rx="8" fill="${isErr ? 'var(--error-soft)' : 'var(--accent-soft)'}" stroke="${c2}" stroke-width="1.8"/>
            <text x="492" y="99" text-anchor="middle" fill="${c2}" font-size="13.5" font-weight="700">E_K（密钥 K）</text>
            <line x1="492" y1="114" x2="492" y2="136" stroke="${c2}" stroke-width="2" marker-end="url(#${isErr ? 'arr-bm-e' : 'arr-bm-a'})"/>
            <rect x="348" y="138" width="96" height="32" rx="7" fill="var(--surface)" stroke="var(--control-line)"/>
            <text x="396" y="159" text-anchor="middle" fill="var(--heading)" font-size="12" font-weight="660">${isEnc ? '明文 P₂' : '密文 C₂'}</text>
            <line x1="444" y1="154" x2="474" y2="154" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
            <circle cx="492" cy="154" r="14" fill="var(--surface)" stroke="${c2}" stroke-width="2"/>
            <text x="492" y="159" text-anchor="middle" fill="${c2}" font-size="16" font-weight="700">⊕</text>
            <line x1="492" y1="168" x2="492" y2="186" stroke="${c2}" stroke-width="2" marker-end="url(#${isErr ? 'arr-bm-e' : 'arr-bm-a'})"/>
            <rect x="416" y="190" width="152" height="32" rx="7" fill="${isErr ? 'var(--error-soft)' : 'var(--surface)'}" stroke="${c2}" stroke-width="1.5"/>
            <text x="492" y="211" text-anchor="middle" fill="${isErr ? c2 : 'var(--heading)'}" font-size="12" font-weight="680">${isEnc ? '密文 C₂' : '明文 P₂' + (isErr ? ' (整块乱码!)' : '')}</text>
          </svg>`;
        },
      },
      ofb: {
        name: 'OFB 输出反馈',
        encPar: ['密钥流串行（可预生成）', 'is-warn'],
        decPar: ['同加密（密钥流可预生）', 'is-ok'],
        errProp: ['无传播（仅损对应 1 位）', 'is-ok'],
        ivPad: ['IV 唯一即可 · 免填充', 'is-ok'],
        desc: {
          enc: '与 CFB 的唯一结构区别在于「反馈点」：OFB 把 E_K 的输出 Oᵢ（异或前）直接反馈给下一轮 E_K，生成完全独立于明文/密文的密钥流，再与明文逐位异或！',
          dec: '加密与解密结构完全对称，同样只需加密函数 E_K；且因为密钥流与密文无关，可提前离线预计算密钥流。',
          err: '【错误传播模拟】OFB 零错误传播！若 C₁ 发生 1 bit 传输错误，仅导致 P₁ 对应位置的 1 bit 翻转，密钥流 O₁→O₂ 完全不受干扰，P₂ 及后续全部完好（适合卫星等高误码信道，但更易遭比特翻转篡改，必须配合 MAC）。',
        },
        svg: phase => {
          const isErr = phase === 'err';
          const isEnc = phase === 'enc';
          const c1 = isErr ? 'var(--warning)' : 'var(--accent)';
          return `<svg viewBox="0 0 680 232" role="img" aria-label="OFB输出反馈结构图">
            <defs><marker id="arr-bm-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker><marker id="arr-bm-w" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--warning)"/></marker></defs>
            <!-- Block 1 -->
            <rect x="132" y="14" width="112" height="32" rx="7" fill="var(--warning-soft)" stroke="var(--warning)" stroke-width="1.5"/>
            <text x="188" y="35" text-anchor="middle" fill="var(--warning)" font-size="12.5" font-weight="700">唯一 IV</text>
            <line x1="188" y1="46" x2="188" y2="70" stroke="var(--warning)" stroke-width="2" marker-end="url(#arr-bm-w)"/>
            <rect x="128" y="74" width="120" height="40" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
            <text x="188" y="99" text-anchor="middle" fill="var(--accent)" font-size="13.5" font-weight="700">E_K（输出 O₁）</text>
            <line x1="188" y1="114" x2="188" y2="136" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
            <rect x="16" y="138" width="110" height="32" rx="7" fill="${isErr ? 'var(--warning-soft)' : 'var(--surface)'}" stroke="${c1}" stroke-width="1.5"/>
            <text x="71" y="159" text-anchor="middle" fill="${isErr ? c1 : 'var(--heading)'}" font-size="12" font-weight="660">${isEnc ? '明文 P₁' : '密文 C₁' + (isErr ? '(损1b)' : '')}</text>
            <line x1="126" y1="154" x2="170" y2="154" stroke="${c1}" stroke-width="2" marker-end="url(#${isErr ? 'arr-bm-w' : 'arr-bm-a'})"/>
            <circle cx="188" cy="154" r="14" fill="var(--surface)" stroke="${c1}" stroke-width="2"/>
            <text x="188" y="159" text-anchor="middle" fill="${c1}" font-size="16" font-weight="700">⊕</text>
            <line x1="188" y1="168" x2="188" y2="186" stroke="${c1}" stroke-width="2" marker-end="url(#${isErr ? 'arr-bm-w' : 'arr-bm-a'})"/>
            <rect x="114" y="190" width="148" height="32" rx="7" fill="${isErr ? 'var(--warning-soft)' : 'var(--surface)'}" stroke="${c1}" stroke-width="1.5"/>
            <text x="188" y="211" text-anchor="middle" fill="${isErr ? c1 : 'var(--heading)'}" font-size="12" font-weight="680">${isEnc ? '密文 C₁' : '明文 P₁' + (isErr ? ' (仅损 1 位)' : '')}</text>

            <!-- Feedback O1 (BEFORE XOR!) -> E_K2 -->
            <path d="M 188 124 L 328 124 L 328 30 L 492 30 L 492 70" fill="none" stroke="var(--accent)" stroke-width="2.2" marker-end="url(#arr-bm-a)"/>
            <text x="410" y="23" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="680">反馈对象：密钥流输出 O₁（不经密文！）</text>

            <!-- Block 2 -->
            <rect x="432" y="74" width="120" height="40" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
            <text x="492" y="99" text-anchor="middle" fill="var(--accent)" font-size="13.5" font-weight="700">E_K（输出 O₂）</text>
            <line x1="492" y1="114" x2="492" y2="136" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
            <rect x="348" y="138" width="96" height="32" rx="7" fill="var(--surface)" stroke="var(--control-line)"/>
            <text x="396" y="159" text-anchor="middle" fill="var(--heading)" font-size="12" font-weight="660">${isEnc ? '明文 P₂' : '密文 C₂'}</text>
            <line x1="444" y1="154" x2="474" y2="154" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
            <circle cx="492" cy="154" r="14" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/>
            <text x="492" y="159" text-anchor="middle" fill="var(--accent)" font-size="16" font-weight="700">⊕</text>
            <line x1="492" y1="168" x2="492" y2="186" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
            <rect x="416" y="190" width="152" height="32" rx="7" fill="${isErr ? 'var(--accent-soft)' : 'var(--surface)'}" stroke="var(--accent)" stroke-width="1.5"/>
            <text x="492" y="211" text-anchor="middle" fill="${isErr ? 'var(--accent)' : 'var(--heading)'}" font-size="12" font-weight="680">${isEnc ? '密文 C₂' : '明文 P₂' + (isErr ? ' (零传播完好 ✓)' : '')}</text>
          </svg>`;
        },
      },
      ctr: {
        name: 'CTR 计数器模式',
        encPar: ['完全并行 + 随机访问', 'is-ok'],
        decPar: ['完全并行 + 随机访问', 'is-ok'],
        errProp: ['无传播（仅损对应 1 位）', 'is-ok'],
        ivPad: ['Nonce 绝不可复用 · 免填充', 'is-ok'],
        desc: {
          enc: '将「Nonce + 递增计数器」送入 E_K 产生独立密钥流，再与明文块异或！彻底消除块间反馈依赖，支持多核高速并行加密、随机读取任意偏移，且无需填充。',
          dec: '解密与加密完全相同（同样只用 E_K），只需算出对应块的 Nonce||Counter 即可直接并行解密任意位置。',
          err: '【错误传播模拟】C₁ 翻转 1 bit 仅影响 P₁ 相同 1 bit，零传播。铁律警告：同一密钥 K 下绝不可复用相同 Nonce，否则 C₁ ⊕ C₂ = P₁ ⊕ P₂ 直接泄密！',
        },
        svg: phase => {
          const isErr = phase === 'err';
          const isEnc = phase === 'enc';
          const c1 = isErr ? 'var(--warning)' : 'var(--accent)';
          return `<svg viewBox="0 0 680 230" role="img" aria-label="CTR计数器模式结构图">
            <defs><marker id="arr-bm-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker><marker id="arr-bm-w" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--warning)"/></marker></defs>
            <!-- Block 1 -->
            <rect x="112" y="14" width="152" height="32" rx="7" fill="var(--warning-soft)" stroke="var(--warning)" stroke-width="1.5"/>
            <text x="188" y="35" text-anchor="middle" fill="var(--warning)" font-size="12" font-weight="700" font-family="var(--font-number)">Nonce || Counter = 1</text>
            <line x1="188" y1="46" x2="188" y2="70" stroke="var(--warning)" stroke-width="2" marker-end="url(#arr-bm-w)"/>
            <rect x="128" y="74" width="120" height="40" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
            <text x="188" y="99" text-anchor="middle" fill="var(--accent)" font-size="13.5" font-weight="700">E_K (密钥 K)</text>
            <line x1="188" y1="114" x2="188" y2="136" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
            <rect x="16" y="138" width="110" height="32" rx="7" fill="${isErr ? 'var(--warning-soft)' : 'var(--surface)'}" stroke="${c1}" stroke-width="1.5"/>
            <text x="71" y="159" text-anchor="middle" fill="${isErr ? c1 : 'var(--heading)'}" font-size="12" font-weight="660">${isEnc ? '明文 P₁' : '密文 C₁' + (isErr ? '(损1b)' : '')}</text>
            <line x1="126" y1="154" x2="170" y2="154" stroke="${c1}" stroke-width="2" marker-end="url(#${isErr ? 'arr-bm-w' : 'arr-bm-a'})"/>
            <circle cx="188" cy="154" r="14" fill="var(--surface)" stroke="${c1}" stroke-width="2"/>
            <text x="188" y="159" text-anchor="middle" fill="${c1}" font-size="16" font-weight="700">⊕</text>
            <line x1="188" y1="168" x2="188" y2="186" stroke="${c1}" stroke-width="2" marker-end="url(#${isErr ? 'arr-bm-w' : 'arr-bm-a'})"/>
            <rect x="114" y="190" width="148" height="32" rx="7" fill="${isErr ? 'var(--warning-soft)' : 'var(--surface)'}" stroke="${c1}" stroke-width="1.5"/>
            <text x="188" y="211" text-anchor="middle" fill="${isErr ? c1 : 'var(--heading)'}" font-size="12" font-weight="680">${isEnc ? '密文 C₁' : '明文 P₁' + (isErr ? ' (仅损 1 位)' : '')}</text>

            <text x="340" y="96" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="680">完全并行</text>
            <text x="340" y="114" text-anchor="middle" fill="var(--muted)" font-size="11">仅需 E_K · 无链依赖</text>

            <!-- Block 2 -->
            <rect x="416" y="14" width="152" height="32" rx="7" fill="var(--warning-soft)" stroke="var(--warning)" stroke-width="1.5"/>
            <text x="492" y="35" text-anchor="middle" fill="var(--warning)" font-size="12" font-weight="700" font-family="var(--font-number)">Nonce || Counter = 2</text>
            <line x1="492" y1="46" x2="492" y2="70" stroke="var(--warning)" stroke-width="2" marker-end="url(#arr-bm-w)"/>
            <rect x="432" y="74" width="120" height="40" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
            <text x="492" y="99" text-anchor="middle" fill="var(--accent)" font-size="13.5" font-weight="700">E_K (密钥 K)</text>
            <line x1="492" y1="114" x2="492" y2="136" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
            <rect x="350" y="138" width="94" height="32" rx="7" fill="var(--surface)" stroke="var(--control-line)"/>
            <text x="397" y="159" text-anchor="middle" fill="var(--heading)" font-size="12" font-weight="660">${isEnc ? '明文 P₂' : '密文 C₂'}</text>
            <line x1="444" y1="154" x2="474" y2="154" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
            <circle cx="492" cy="154" r="14" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/>
            <text x="492" y="159" text-anchor="middle" fill="var(--accent)" font-size="16" font-weight="700">⊕</text>
            <line x1="492" y1="168" x2="492" y2="186" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
            <rect x="416" y="190" width="152" height="32" rx="7" fill="${isErr ? 'var(--accent-soft)' : 'var(--surface)'}" stroke="var(--accent)" stroke-width="1.5"/>
            <text x="492" y="211" text-anchor="middle" fill="${isErr ? 'var(--accent)' : 'var(--heading)'}" font-size="12" font-weight="680">${isEnc ? '密文 C₂' : '明文 P₂' + (isErr ? ' (零传播完好 ✓)' : '')}</text>
          </svg>`;
        },
      },
      gcm: {
        name: 'GCM 认证加密 (AEAD)',
        encPar: ['完全并行', 'is-ok'],
        decPar: ['完全并行', 'is-ok'],
        errProp: ['Tag 校验失败直接拒收', 'is-ok'],
        ivPad: ['唯一 Nonce + 完整性保护', 'is-ok'],
        desc: {
          enc: '现代 TLS 1.3 首选的 AEAD 模式：底层用 CTR 高速并行加密明文得密文 C，同时把关联明文头（AAD，如报文头）与全部密文送入 GHASH 计算认证标签 Tag，一次搞定机密性 + 完整性！',
          dec: '接收方并行解密并重新计算认证标签 Tag\'，只有当 Tag\' == Tag 校验完全通过后才输出明文。',
          err: '【篡改拦截模拟】若密文 C₁ 或关联头 AAD 被改动任意 1 bit，GHASH 重算出的标签必然不匹配，接收端直接报错丢弃整条记录，彻底阻断比特翻转与密文篡改攻击！',
        },
        svg: phase => {
          const isErr = phase === 'err';
          const isEnc = phase === 'enc';
          const tagC = isErr ? 'var(--error)' : 'var(--accent)';
          const tagBg = isErr ? 'var(--error-soft)' : 'var(--accent-soft)';
          return `<svg viewBox="0 0 680 220" role="img" aria-label="GCM认证加密结构图">
            <defs><marker id="arr-bm-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker><marker id="arr-bm-e" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--error)"/></marker></defs>
            <rect x="20" y="22" width="160" height="74" rx="10" fill="var(--surface)" stroke="var(--accent-line)" stroke-width="1.6"/>
            <text x="100" y="50" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="680">${isEnc ? '明文 P₁, P₂…' : '密文 C₁' + (isErr ? '(被篡改!)' : '') + ', C₂…'}</text>
            <text x="100" y="74" text-anchor="middle" fill="var(--muted)" font-size="11.5">+ Nonce + Counter</text>

            <rect x="20" y="122" width="160" height="62" rx="10" fill="var(--warning-soft)" stroke="var(--warning)" stroke-width="1.5"/>
            <text x="100" y="149" text-anchor="middle" fill="var(--warning)" font-size="12.5" font-weight="680">关联数据 AAD</text>
            <text x="100" y="170" text-anchor="middle" fill="var(--muted)" font-size="11">仅认证完整性 · 不加密</text>

            <line x1="180" y1="59" x2="238" y2="59" stroke="${isErr ? 'var(--error)' : 'var(--accent)'}" stroke-width="2" marker-end="url(#${isErr ? 'arr-bm-e' : 'arr-bm-a'})"/>
            <rect x="242" y="22" width="176" height="74" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
            <text x="330" y="52" text-anchor="middle" fill="var(--accent)" font-size="13.5" font-weight="700">CTR 并行加解密</text>
            <text x="330" y="74" text-anchor="middle" fill="var(--muted)" font-size="11.5">提供高速机密性保护</text>

            <line x1="180" y1="153" x2="238" y2="153" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-bm-a)"/>
            <line x1="330" y1="96" x2="330" y2="118" stroke="${isErr ? 'var(--error)' : 'var(--accent)'}" stroke-width="2" marker-end="url(#${isErr ? 'arr-bm-e' : 'arr-bm-a'})"/>
            <rect x="242" y="122" width="176" height="62" rx="10" fill="${tagBg}" stroke="${tagC}" stroke-width="1.8"/>
            <text x="330" y="149" text-anchor="middle" fill="${tagC}" font-size="13.5" font-weight="700">GHASH 认证计算</text>
            <text x="330" y="170" text-anchor="middle" fill="var(--muted)" font-size="11.5">同时绑定 AAD 与全部密文</text>

            <line x1="418" y1="59" x2="474" y2="59" stroke="${tagC}" stroke-width="2" marker-end="url(#${isErr ? 'arr-bm-e' : 'arr-bm-a'})"/>
            <line x1="418" y1="153" x2="474" y2="153" stroke="${tagC}" stroke-width="2" marker-end="url(#${isErr ? 'arr-bm-e' : 'arr-bm-a'})"/>

            <rect x="478" y="22" width="182" height="162" rx="12" fill="${tagBg}" stroke="${tagC}" stroke-width="1.8"/>
            <text x="569" y="58" text-anchor="middle" fill="${tagC}" font-size="14" font-weight="700">${isEnc ? '输出：密文 C + Tag' : isErr ? '× 验签失败 · 拒收!' : '✓ 验签通过 · 输出明文'}</text>
            <text x="569" y="92" text-anchor="middle" fill="var(--heading)" font-size="12">${isErr ? '重算 Tag\' ≠ 收到 Tag' : '机密性 + 完整性一步到位'}</text>
            <text x="569" y="120" text-anchor="middle" fill="var(--muted)" font-size="11.5">${isErr ? '绝不释放被篡改的明文' : 'TLS 1.3 / IPsec 主流套件'}</text>
            <text x="569" y="156" text-anchor="middle" fill="${tagC}" font-size="11.5" font-weight="650">铁律：同密钥 Nonce 不可复用</text>
          </svg>`;
        },
      },
    };

    root.innerHTML = `
      <div class="inline-visual-header">
        <span class="inline-visual-badge">交互演练台</span>
        <h4>分组密码六大工作模式：加密、解密与单比特错误传播模拟</h4>
        <p>切换六种工作模式，并对比「加密过程」「解密过程」与「模拟 C₁ 发生 1-bit 损坏/篡改」后的错误传播范围与并行能力。</p>
      </div>
      <div class="scan-lab micro-panel">
        <div class="scan-lab-tabs" role="tablist" aria-label="选择分组密码工作模式"></div>
        <div class="scan-lab-controls">
          <div class="scan-scenario-group" data-role="phases"></div>
        </div>
        <div class="mode-metrics" data-role="metrics"></div>
        <div class="scan-stage" data-role="stage"></div>
        <div class="scan-explain-box" data-role="explain" aria-live="polite"></div>
      </div>`;

    const tabsBox = root.querySelector('.scan-lab-tabs');
    const phaseBox = root.querySelector('[data-role="phases"]');
    const metricsBox = root.querySelector('[data-role="metrics"]');
    const stageBox = root.querySelector('[data-role="stage"]');
    const explainBox = root.querySelector('[data-role="explain"]');

    let curMode = 'cbc';
    let curPhase = 'enc';
    const phases = [
      ['enc', '加密结构 (Encrypt)'],
      ['dec', '解密结构 (Decrypt)'],
      ['err', '模拟 C₁ 1-bit 损坏／篡改'],
    ];

    function draw() {
      const m = modes[curMode];
      tabsBox.innerHTML = Object.entries(modes).map(([k, item]) =>
        `<button type="button" role="tab" aria-selected="${k === curMode}" class="scan-lab-tab${k === curMode ? ' active' : ''}" data-bm="${k}">${item.name}</button>`
      ).join('');
      phaseBox.innerHTML = `<span class="muted">视图：</span>` + phases.map(([k, label]) =>
        `<button type="button" class="scan-scenario-btn${k === curPhase ? ' active' : ''}" data-phase="${k}">${label}</button>`
      ).join('');
      metricsBox.innerHTML = [
        ['加密并行性', m.encPar],
        ['解密并行性', m.decPar],
        ['单比特错误传播', m.errProp],
        ['IV / 填充要求', m.ivPad],
      ].map(([title, [val, cls]]) => `<div class="mode-metric ${cls}"><span>${title}</span><strong>${val}</strong></div>`).join('');
      stageBox.innerHTML = m.svg(curPhase);
      explainBox.innerHTML = `<strong>${m.name} · ${phases.find(p => p[0] === curPhase)[1]}</strong><div>${m.desc[curPhase]}</div>`;
    }

    root.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.bm) { curMode = btn.dataset.bm; draw(); }
      else if (btn.dataset.phase) { curPhase = btn.dataset.phase; draw(); }
    });
    draw();
  }

  // 10. Ch03: PKI 公钥基础设施全景与 X.509 证书验证链交互演练台
  function mountPkiArch(root) {
    const lifecycleSteps = [
      {
        short: '① 生成密钥 & 提交 CSR',
        active: ['user', 'ra'],
        arrow: 'U→RA',
        pkt: '提交身份资料 + CSR（仅含用户公钥！）',
        title: '第 1 步：用户在本地生成密钥对，向 RA 提交证书申请（CSR）',
        detail: '申请者（个人/网站服务器）在本地安全生成非对称密钥对。签名私钥始终留在本地绝不外发！只将「主体身份信息 + 主体公钥」打包为 CSR（证书签名请求）提交给注册机构 RA。',
      },
      {
        short: '② RA 身份核验',
        active: ['ra', 'ca'],
        arrow: 'RA→CA',
        pkt: '审核通过 · 转发签发请求',
        title: '第 2 步：RA（注册机构）审核真实身份，批准后提交给 CA',
        detail: 'RA 充当 CA 的前台受理审核窗口，负责验证申请者对域名/组织/个人身份的合法归属（如 DV/OV/EV 核验）。高频考点：RA 只审不发，真正签发证书的是 CA！',
      },
      {
        short: '③ CA 私钥签发证书',
        active: ['ca', 'repo'],
        arrow: 'CA→REPO',
        pkt: '用 CA 私钥签名生成 X.509 证书',
        title: '第 3 步：CA 用「CA 自身私钥」签名，正式签发 X.509 数字证书',
        detail: 'CA 将序列号、颁发者、有效期、主体名称、主体公钥及密钥用途打包后计算哈希，再用「CA 自己的私钥」签名生成合法 X.509 数字证书，发布至证书库并交付给申请者。',
      },
      {
        short: '④ 分发与 TLS 出示',
        active: ['user', 'client', 'repo'],
        arrow: 'U→CL',
        pkt: '出示 X.509 证书（含站点公钥 + CA 签名）',
        title: '第 4 步：站点部署证书，在 HTTPS 握手时向浏览器出示证书链',
        detail: '客户端访问 HTTPS 网站时，服务器发来叶证书及中间 CA 证书（均只含公钥，绝不含私钥），并用对应私钥完成握手签名以证明「自己确实持有该证书对应的私钥」。',
      },
      {
        short: '⑤ 逐级验链 + 查吊销',
        active: ['client', 'crl'],
        arrow: 'CL⇄CRL',
        pkt: '用根/中间 CA 公钥验签 + 查 CRL/OCSP',
        title: '第 5 步：客户端用本地信任库根 CA 公钥逐级验链并检查吊销状态',
        detail: '浏览器沿「叶证书 → 中间 CA → 操作系统预置根 CA」逐级用上级 CA 公钥验签，并核对有效期、SAN 域名匹配、证书用途，以及通过 CRL 或 OCSP 确认未被提前吊销。',
      },
      {
        short: '⑥ 泄露提前吊销入 CRL',
        active: ['ca', 'crl'],
        arrow: 'CA→CRL',
        pkt: '将未到期但失效的证书序列号写入 CRL',
        title: '第 6 步：私钥泄露或误签发时，CA 将证书序列号加入 CRL / OCSP 吊销',
        detail: '若证书尚未到期但私钥发生泄露、员工离职或主体变更，须立即向 CA 申请撤销；CA 将该证书序列号写入带签名的 CRL 吊销列表并通过 OCSP 实时响应「revoked」。自然过期证书直接靠有效期字段拒绝，无需紧急吊销。',
      },
    ];

    const verifyCases = {
      ok: {
        label: '✓ 正常 HTTPS 验链通过',
        failAt: null,
        banner: '✓ 全部 5 项核验通过：信任站点公钥并建立 TLS 加密通道',
        tone: 'accent',
        checks: [
          ['信任链签名', '通过：根 CA 公钥 → 验中间 CA → 验网站叶证书'],
          ['有效期窗口', '通过：当前时间在 Not Before 与 Not After 之间'],
          ['主机名匹配', '通过：访问域名命中扩展项 SAN（主题备用名称）'],
          ['吊销状态', '通过：OCSP 装订／CRL 均显示状态正常（Good）'],
          ['私钥持有证明', '通过：服务器用对应私钥正确签署握手摘要'],
        ],
      },
      expired: {
        label: '× 证书已过期',
        failAt: 'leaf',
        banner: '× 拦截（NET::ERR_CERT_DATE_INVALID）：证书已超有效期 Not After',
        tone: 'error',
        checks: [
          ['信任链签名', '通过：CA 签名在数学上仍有效'],
          ['有效期窗口', '失败：当前时间已晚于证书到期时间（直接拒收，无需查 CRL）'],
          ['主机名匹配', '通过'],
          ['吊销状态', '自然过期证书一般不需专门发起紧急撤销'],
          ['处置建议', '运维应提前续期并自动化轮换新证书'],
        ],
      },
      domain: {
        label: '× 域名 SAN 不匹配',
        failAt: 'leaf',
        banner: '× 拦截（域名不匹配）：证书合法但属于其他站点，警惕中间人劫持！',
        tone: 'error',
        checks: [
          ['信任链签名', '通过：确实由受信任 CA 签发'],
          ['有效期窗口', '通过'],
          ['主机名匹配', '失败：浏览器地址栏域名不在该证书 SAN 列表中'],
          ['风险说明', '攻击者可能拿自己申请的合法证书冒充银行站点'],
          ['处置建议', '立即中止访问，切勿手动点击「忽略风险继续」'],
        ],
      },
      revoked: {
        label: '× 私钥泄露已吊销',
        failAt: 'crl',
        banner: '× 拦截（CERT_REVOKED）：该证书序列号已出现在 CRL / OCSP 吊销清单中',
        tone: 'error',
        checks: [
          ['信任链签名', '通过'],
          ['有效期窗口', '尚未到期，但已提前作废！'],
          ['主机名匹配', '通过'],
          ['吊销状态', '失败：OCSP 返回 Revoked（证书序列号已被 CA 吊销）'],
          ['处置建议', '立即拒绝该公钥，防范已泄露私钥被用于中间人冒充'],
        ],
      },
      selfsigned: {
        label: '× 未知自签名根 CA',
        failAt: 'root',
        banner: '× 拦截（CERT_AUTHORITY_INVALID）：签发根不在操作系统／浏览器可信根库中',
        tone: 'warning',
        checks: [
          ['信任链签名', '失败：找不到任何本地受信任的根 CA 锚点'],
          ['原理说明', '任何人都能自己生成密钥自签证书，缺乏权威第三方担保'],
          ['内网特例', '企业私有 PKI 须经审批将内部根 CA 公钥分发至终端信任库'],
          ['公网要求', '面向公众的站点必须使用受广泛信任的权威 CA 证书'],
          ['安全铁律', '绝不随意安装来历不明的根证书，否则整机 HTTPS 可被中间人解密'],
        ],
      },
    };

    root.innerHTML = `
      <div class="inline-visual-header">
        <span class="inline-visual-badge">交互演练台</span>
        <h4>PKI 核心组件全生命周期 &amp; X.509 证书信任链排错模拟</h4>
        <p>在「PKI 架构与全生命周期」中分步追踪 CA / RA / 证书库 / CRL·OCSP / KMC 的协作；切换到「X.509 信任链排错」模拟五种常见浏览器证书校验场景。</p>
      </div>
      <div class="scan-lab micro-panel">
        <div class="scan-lab-tabs" role="tablist">
          <button type="button" role="tab" class="scan-lab-tab active" data-pki-view="life">① PKI 架构与证书全生命周期</button>
          <button type="button" role="tab" class="scan-lab-tab" data-pki-view="chain">② X.509 信任链与故障模拟校验</button>
        </div>
        <div class="scan-lab-controls" data-role="bar"></div>
        <div class="scan-stage" data-role="stage"></div>
        <div class="scan-explain-box" data-role="explain" aria-live="polite"></div>
      </div>`;

    const tabs = [...root.querySelectorAll('[data-pki-view]')];
    const bar = root.querySelector('[data-role="bar"]');
    const stage = root.querySelector('[data-role="stage"]');
    const explain = root.querySelector('[data-role="explain"]');

    let viewMode = 'life';
    let stepIdx = 0;
    let caseKey = 'ok';

    function renderLifeSvg(step) {
      const hi = id => step.active.includes(id);
      const box = (id, x, y, w, h, title, sub) => `
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${hi(id) ? 'var(--accent-soft)' : 'var(--surface)'}" stroke="${hi(id) ? 'var(--accent)' : 'var(--line)'}" stroke-width="${hi(id) ? '2.2' : '1.4'}"/>
        <text x="${x + w / 2}" y="${y + 24}" text-anchor="middle" fill="${hi(id) ? 'var(--accent)' : 'var(--heading)'}" font-size="12.5" font-weight="690">${title}</text>
        <text x="${x + w / 2}" y="${y + 42}" text-anchor="middle" fill="var(--muted)" font-size="10.8">${sub}</text>`;

      const arrows = {
        'U→RA': '<line x1="158" y1="68" x2="232" y2="68" stroke="var(--accent)" stroke-width="2.4" marker-end="url(#arr-pki-a)"/>',
        'RA→CA': '<line x1="382" y1="68" x2="454" y2="68" stroke="var(--accent)" stroke-width="2.4" marker-end="url(#arr-pki-a)"/>',
        'CA→REPO': '<line x1="530" y1="96" x2="530" y2="146" stroke="var(--accent)" stroke-width="2.4" marker-end="url(#arr-pki-a)"/>',
        'U→CL': '<line x1="88" y1="96" x2="88" y2="146" stroke="var(--accent)" stroke-width="2.4" marker-end="url(#arr-pki-a)"/>',
        'CL⇄CRL': '<line x1="164" y1="178" x2="232" y2="178" stroke="var(--accent)" stroke-width="2.4" marker-end="url(#arr-pki-a)"/><line x1="232" y1="188" x2="164" y2="188" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-pki-a)"/>',
        'CA→CRL': '<line x1="458" y1="96" x2="366" y2="146" stroke="var(--error)" stroke-width="2.4" marker-end="url(#arr-pki-e)"/>',
      };

      return `<svg viewBox="0 0 680 264" role="img" aria-label="PKI核心组件与证书生命周期图">
        <defs>
          <marker id="arr-pki-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker>
          <marker id="arr-pki-e" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--error)"/></marker>
        </defs>
        ${box('user', 16, 40, 142, 56, '申请者／站点', '本地保私钥 · 发 CSR')}
        ${box('ra', 236, 40, 146, 56, 'RA 注册机构', '只审身份 · 不签发')}
        ${box('ca', 458, 40, 204, 56, 'CA 认证中心（信任核心）', '用 CA 私钥签发／吊销证书')}
        ${box('client', 16, 150, 148, 56, '验证方／浏览器', '内置根 CA 公钥验链')}
        ${box('crl', 236, 150, 146, 56, 'CRL / OCSP 状态库', '查未到期提前吊销状态')}
        ${box('repo', 458, 150, 204, 56, '证书库 (LDAP) / KMC', '公开证书；KMC 仅托管加密私钥')}
        ${arrows[step.arrow] || ''}
        <rect x="16" y="224" width="646" height="28" rx="7" fill="var(--surface)" stroke="var(--accent-line)"/>
        <text x="339" y="243" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="680">当前动作：${step.pkt}</text>
      </svg>`;
    }

    function renderChainSvg(c) {
      const nodeStyle = id => {
        if (c.failAt === id) return { stroke: 'var(--error)', fill: 'var(--error-soft)', tc: 'var(--error)' };
        return { stroke: 'var(--accent)', fill: 'var(--accent-soft)', tc: 'var(--accent)' };
      };
      const r = nodeStyle('root'), mid = nodeStyle('mid'), lf = nodeStyle('leaf'), cr = nodeStyle('crl');
      return `<svg viewBox="0 0 680 230" role="img" aria-label="X.509三级证书信任链验证图">
        <defs><marker id="arr-pki-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker></defs>
        <rect x="16" y="22" width="184" height="122" rx="11" fill="${r.fill}" stroke="${r.stroke}" stroke-width="1.8"/>
        <text x="108" y="48" text-anchor="middle" fill="${r.tc}" font-size="13.5" font-weight="700">1. 根 CA 证书</text>
        <text x="108" y="70" text-anchor="middle" fill="var(--heading)" font-size="11.5">自签名 · 离线高安全保存</text>
        <text x="108" y="92" text-anchor="middle" fill="var(--muted)" font-size="11">预置在 OS／浏览器信任库</text>
        <text x="108" y="124" text-anchor="middle" fill="${r.tc}" font-size="11.2" font-weight="650">${c.failAt === 'root' ? '× 不在本地信任锚中' : '✓ 信任锚点'}</text>

        <line x1="200" y1="83" x2="244" y2="83" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-pki-c)"/>
        <text x="222" y="73" text-anchor="middle" fill="var(--muted)" font-size="10">签发</text>

        <rect x="248" y="22" width="184" height="122" rx="11" fill="${mid.fill}" stroke="${mid.stroke}" stroke-width="1.6"/>
        <text x="340" y="48" text-anchor="middle" fill="${mid.tc}" font-size="13.5" font-weight="700">2. 中间 CA 证书</text>
        <text x="340" y="70" text-anchor="middle" fill="var(--heading)" font-size="11.5">Basic Constraints: CA=TRUE</text>
        <text x="340" y="92" text-anchor="middle" fill="var(--muted)" font-size="11">用「根 CA 公钥」验签通过</text>
        <text x="340" y="124" text-anchor="middle" fill="var(--muted)" font-size="11">隔离根私钥，日常发证</text>

        <line x1="432" y1="83" x2="476" y2="83" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-pki-c)"/>
        <text x="454" y="73" text-anchor="middle" fill="var(--muted)" font-size="10">签发</text>

        <rect x="480" y="22" width="184" height="122" rx="11" fill="${lf.fill}" stroke="${lf.stroke}" stroke-width="1.8"/>
        <text x="572" y="48" text-anchor="middle" fill="${lf.tc}" font-size="13.5" font-weight="700">3. 终端站点叶证书</text>
        <text x="572" y="70" text-anchor="middle" fill="var(--heading)" font-size="11.5">含：站点公钥 + SAN 域名</text>
        <text x="572" y="92" text-anchor="middle" fill="var(--muted)" font-size="11">用「中间 CA 公钥」验签</text>
        <text x="572" y="124" text-anchor="middle" fill="${lf.tc}" font-size="11.2" font-weight="650">${c.failAt === 'leaf' ? '× 有效期或域名校验失败' : '绝不含站点私钥！'}</text>

        <!-- Bottom verdict & CRL bar -->
        <rect x="16" y="164" width="648" height="48" rx="9" fill="${c.tone === 'error' ? 'var(--error-soft)' : c.tone === 'warning' ? 'var(--warning-soft)' : 'var(--accent-soft)'}" stroke="${c.tone === 'error' ? 'var(--error)' : c.tone === 'warning' ? 'var(--warning)' : 'var(--accent)'}" stroke-width="1.6"/>
        <text x="340" y="185" text-anchor="middle" fill="${c.tone === 'error' ? 'var(--error)' : c.tone === 'warning' ? 'var(--warning)' : 'var(--accent)'}" font-size="12.5" font-weight="700">${c.banner}</text>
        <text x="340" y="203" text-anchor="middle" fill="var(--muted)" font-size="11">验证方向：叶证书 → 中间 CA → 根 CA（自底向上逐级用上级公钥验签，并核查 CRL/OCSP）</text>
      </svg>`;
    }

    function draw() {
      tabs.forEach(t => {
        const on = t.dataset.pkiView === viewMode;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', String(on));
      });
      if (viewMode === 'life') {
        const s = lifecycleSteps[stepIdx];
        bar.innerHTML = `<div class="scan-step-pills">${lifecycleSteps.map((it, i) =>
          `<button type="button" class="scan-step-pill${i === stepIdx ? ' active' : i < stepIdx ? ' done' : ''}" data-lstep="${i}">${it.short}</button>`
        ).join('')}</div>`;
        stage.innerHTML = renderLifeSvg(s);
        explain.innerHTML = `<strong>${s.title}</strong><div>${s.detail}</div><div class="scan-defense-note">双密钥对铁律：签名私钥由用户本地生成独占保管（严禁托管），加密私钥可由 KMC 托管备份以防数据永久无法解密。</div>`;
      } else {
        const c = verifyCases[caseKey];
        bar.innerHTML = `<div class="scan-scenario-group"><span class="muted">模拟校验场景：</span>${Object.entries(verifyCases).map(([k, it]) =>
          `<button type="button" class="scan-scenario-btn${k === caseKey ? ' active' : ''}" data-vcase="${k}">${it.label}</button>`
        ).join('')}</div>`;
        stage.innerHTML = renderChainSvg(c);
        const rows = c.checks.map(([k, v]) => `<tr><td><strong>${k}</strong></td><td>${v}</td></tr>`).join('');
        explain.innerHTML = `<strong>浏览器 5 步核查结果</strong><div class="scan-trace-wrap" style="margin-top:8px"><table><tbody>${rows}</tbody></table></div>`;
      }
    }

    root.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.pkiView) { viewMode = btn.dataset.pkiView; draw(); }
      else if (btn.dataset.lstep !== undefined) { stepIdx = Number(btn.dataset.lstep); draw(); }
      else if (btn.dataset.vcase) { caseKey = btn.dataset.vcase; draw(); }
    });
    draw();
  }

  // 11. Ch06: Kerberos 三阶段六步交互演练台（对称密钥 + TGT + ST + 时间戳防重放）
  function mountKerberosLab(root) {
    const steps = [
      {
        short: '① Client → AS',
        from: 'C', to: 'AS', tone: 'accent',
        pkt: 'AS_REQ：ID_c + ID_tgs + TS（预认证用 K_c）',
        keyUsed: '口令派生密钥 K_c（仅预认证，不明文传口令！）',
        decryptBy: 'AS 查 KDC 账号库取出用户长期密钥 K_c 校验',
        stage: '阶段一：向 AS 认证获取 TGT（登录通常只做一次）',
        detail: '用户输入口令后，客户端在本地将口令派生为对称密钥 K_c（绝不把明文口令发上网络），向 KDC 中的认证服务器（AS）请求访问票据授权服务器（TGS）的票据授予票据 TGT。',
      },
      {
        short: '② AS → Client',
        from: 'AS', to: 'C', tone: 'accent',
        pkt: 'AS_REP：E(K_c, K_{c,tgs}) + TGT = E(K_{tgs}, {K_{c,tgs}, ID_c, Lifetime})',
        keyUsed: '外层用 K_c 加密会话密钥；TGT 用 K_{tgs} 加密',
        decryptBy: 'Client 用 K_c 解得会话密钥 K_{c,tgs}；TGT 客户端解不开，原样缓存！',
        stage: '阶段一：拿到 TGT 与会话密钥 K_{c,tgs}',
        detail: 'AS 生成临时会话密钥 K_{c,tgs}，一份用用户密钥 K_c 加密给客户端，另一份连同客户端身份、IP、有效期用 TGS 的长期密钥 K_{tgs} 封成 TGT。客户端解出 K_{c,tgs} 后即可从内存销毁口令！',
      },
      {
        short: '③ Client → TGS',
        from: 'C', to: 'TGS', tone: 'warning',
        pkt: 'TGS_REQ：ID_v + TGT + Auth₁ = E(K_{c,tgs}, {ID_c, TS₁})',
        keyUsed: '认证器 Auth₁ 用 K_{c,tgs} 加密（含当前时间戳 TS₁）',
        decryptBy: 'TGS 先用 K_{tgs} 解 TGT 得 K_{c,tgs}，再解 Auth₁ 核对身份与时间',
        stage: '阶段二：凭 TGT 换具体服务票据 ST（实现单点登录 SSO）',
        detail: '用户要访问应用服务器 V（如文件/邮件服务）时无需再次输入口令！客户端出示缓存的 TGT，并现场用 K_{c,tgs} 加密一份带最新时间戳 TS₁ 的认证器 Auth₁（防窃取 TGT 后重放）发给 TGS。',
      },
      {
        short: '④ TGS → Client',
        from: 'TGS', to: 'C', tone: 'warning',
        pkt: 'TGS_REP：E(K_{c,tgs}, K_{c,v}) + ST = E(K_v, {K_{c,v}, ID_c, Lifetime})',
        keyUsed: '外层用 K_{c,tgs} 加密 K_{c,v}；服务票据 ST 用服务端密钥 K_v 加密',
        decryptBy: 'Client 用 K_{c,tgs} 解得 K_{c,v}；ST 只有目标服务 V 能用 K_v 解开',
        stage: '阶段二：TGS 颁发面向服务 V 的服务票据 ST',
        detail: 'TGS 确认 TGT 合法且 TS₁ 在允许时钟偏差（默认约 5 分钟）内后，生成客户端与服务 V 的专属会话密钥 K_{c,v}，并用 K_v 封装服务票据 ST 返回给客户端。',
      },
      {
        short: '⑤ Client → Service',
        from: 'C', to: 'V', tone: 'accent',
        pkt: 'AP_REQ：ST + Auth₂ = E(K_{c,v}, {ID_c, TS₂})',
        keyUsed: 'ST 用 K_v 加密；认证器 Auth₂ 用 K_{c,v} 加密（含时间戳 TS₂）',
        decryptBy: 'Service V 用自己的 K_v 解 ST 得 K_{c,v}，再解 Auth₂ 校验 TS₂',
        stage: '阶段三：向目标应用服务器出示服务票据 ST',
        detail: '客户端把服务票据 ST 和新生成的认证器 Auth₂ 发给应用服务器 V。服务端无需再回查 KDC，直接用自己的 K_v 解开 ST 拿到 K_{c,v}，校验 Auth₂ 里的身份与时间戳即可完成客户端身份认证！',
      },
      {
        short: '⑥ Service → Client',
        from: 'V', to: 'C', tone: 'accent',
        pkt: 'AP_REP：E(K_{c,v}, TS₂ + 1)（双向认证确认！）',
        keyUsed: '用会话密钥 K_{c,v} 加密「时间戳 TS₂ + 1」',
        decryptBy: 'Client 用 K_{c,v} 解密确认等于 TS₂+1 ⇒ 证明对端确为真服务 V！',
        stage: '阶段三：服务端反向自证（完成双向认证）',
        detail: '为防止假冒服务器，服务端将客户端发来的时间戳加 1 后用 K_{c,v} 加密回传。因为只有持有真实 K_v 的服务器才能从 ST 中解出 K_{c,v}，客户端验证通过即完成双向认证！',
      },
    ];

    root.innerHTML = `
      <div class="inline-visual-header">
        <span class="inline-visual-badge">交互演练台</span>
        <h4>Kerberos 三阶段六步协议：票据流转与对称密钥分步模拟器</h4>
        <p>逐步点击或自动播放，看清 <strong>Client、KDC（AS + TGS）、应用服务器 V</strong> 四方在每一步究竟发了什么、用谁的对称密钥加密、谁能解开以及如何防重放。</p>
      </div>
      <div class="scan-lab micro-panel">
        <div class="scan-lab-controls">
          <div class="scan-step-pills" data-role="pills"></div>
          <div class="scan-playback">
            <button type="button" class="button button-secondary" data-act="prev">← 上一步</button>
            <button type="button" class="button button-primary" data-act="next">下一步 →</button>
            <button type="button" class="button button-secondary" data-act="play">▶ 自动演练</button>
            <button type="button" class="button button-secondary" data-act="reset">重置</button>
          </div>
        </div>
        <div class="scan-stage" data-role="stage"></div>
        <div class="scan-explain-box" data-role="explain" aria-live="polite"></div>
      </div>`;

    const pillsBox = root.querySelector('[data-role="pills"]');
    const stageBox = root.querySelector('[data-role="stage"]');
    const explainBox = root.querySelector('[data-role="explain"]');
    const prevBtn = root.querySelector('[data-act="prev"]');
    const nextBtn = root.querySelector('[data-act="next"]');
    const playBtn = root.querySelector('[data-act="play"]');

    let idx = 0;
    let timer = null;
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } playBtn.textContent = '▶ 自动演练'; };

    function draw() {
      const s = steps[idx];
      pillsBox.innerHTML = steps.map((it, i) =>
        `<button type="button" class="scan-step-pill${i === idx ? ' active' : i < idx ? ' done' : ''}" data-kstep="${i}">${it.short}</button>`
      ).join('');
      prevBtn.disabled = idx === 0;
      nextBtn.disabled = idx === steps.length - 1;

      const xMap = { C: 86, AS: 256, TGS: 426, V: 594 };
      const rows = steps.map((it, i) => {
        const y = 84 + i * 34;
        const active = i === idx;
        const opacity = active ? '1' : i < idx ? '0.62' : '0.18';
        const x1 = xMap[it.from], x2 = xMap[it.to];
        const dir = x2 > x1 ? 1 : -1;
        const c = it.tone === 'warning' ? 'var(--warning)' : 'var(--accent)';
        const mk = it.tone === 'warning' ? 'arr-kb-w' : 'arr-kb-a';
        const mid = (x1 + x2) / 2;
        return `<g opacity="${opacity}">
          <line x1="${x1 + dir * 6}" y1="${y}" x2="${x2 - dir * 10}" y2="${y}" stroke="${c}" stroke-width="${active ? '2.6' : '1.7'}" marker-end="url(#${mk})"/>
          <rect x="${mid - 134}" y="${y - 13}" width="268" height="19" rx="5" fill="var(--surface)" stroke="${active ? c : 'var(--line)'}" stroke-width="${active ? '1.4' : '1'}"/>
          <text x="${mid}" y="${y}" text-anchor="middle" fill="${active ? c : 'var(--heading)'}" font-size="10.2" font-weight="660">${it.short}：${it.pkt.split('：')[0]}</text>
        </g>`;
      }).join('');

      stageBox.innerHTML = `<svg viewBox="0 0 680 292" role="img" aria-label="Kerberos三阶段六步交互时序图">
        <defs>
          <marker id="arr-kb-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker>
          <marker id="arr-kb-w" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--warning)"/></marker>
        </defs>
        <!-- KDC dashed container -->
        <rect x="180" y="6" width="322" height="58" rx="10" fill="var(--accent-soft)" fill-opacity=".45" stroke="var(--accent-line)" stroke-dasharray="5 3"/>
        <text x="341" y="19" text-anchor="middle" fill="var(--accent)" font-size="10.2" font-weight="700">KDC 密钥分发中心（默认端口 88）</text>
        <!-- 4 actor boxes -->
        <rect x="20" y="22" width="132" height="38" rx="8" fill="var(--surface)" stroke="var(--control-line)" stroke-width="1.5"/>
        <text x="86" y="39" text-anchor="middle" fill="var(--heading)" font-size="12" font-weight="700">客户端 Client</text>
        <text x="86" y="53" text-anchor="middle" fill="var(--muted)" font-size="9.8">持口令密钥 K_c</text>

        <rect x="190" y="24" width="132" height="34" rx="7" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.5"/>
        <text x="256" y="39" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="700">AS 认证服务器</text>
        <text x="256" y="52" text-anchor="middle" fill="var(--muted)" font-size="9.5">发 TGT · 持 K_c, K_tgs</text>

        <rect x="360" y="24" width="132" height="34" rx="7" fill="var(--surface)" stroke="var(--warning)" stroke-width="1.5"/>
        <text x="426" y="39" text-anchor="middle" fill="var(--warning)" font-size="11.5" font-weight="700">TGS 票据授权</text>
        <text x="426" y="52" text-anchor="middle" fill="var(--muted)" font-size="9.5">发 ST · 持 K_tgs, K_v</text>

        <rect x="528" y="22" width="132" height="38" rx="8" fill="var(--surface)" stroke="var(--control-line)" stroke-width="1.5"/>
        <text x="594" y="39" text-anchor="middle" fill="var(--heading)" font-size="12" font-weight="700">应用服务 V</text>
        <text x="594" y="53" text-anchor="middle" fill="var(--muted)" font-size="9.8">持服务密钥 K_v</text>

        <!-- Swimlines -->
        <line x1="86" y1="60" x2="86" y2="274" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="4 4"/>
        <line x1="256" y1="64" x2="256" y2="274" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="4 4"/>
        <line x1="426" y1="64" x2="426" y2="274" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="4 4"/>
        <line x1="594" y1="60" x2="594" y2="274" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="4 4"/>
        ${rows}
      </svg>`;

      explainBox.innerHTML = `<strong>${s.stage} · ${s.short}</strong>
        <div>• <strong>报文载荷：</strong><code>${s.pkt}</code></div>
        <div>• <strong>加密密钥：</strong>${s.keyUsed}</div>
        <div>• <strong>谁能解密：</strong>${s.decryptBy}</div>
        <div class="scan-defense-note">${s.detail}</div>`;
    }

    root.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.kstep !== undefined) { stop(); idx = Number(btn.dataset.kstep); draw(); }
      else if (btn.dataset.act === 'prev' && idx > 0) { stop(); idx--; draw(); }
      else if (btn.dataset.act === 'next' && idx < steps.length - 1) { stop(); idx++; draw(); }
      else if (btn.dataset.act === 'reset') { stop(); idx = 0; draw(); }
      else if (btn.dataset.act === 'play') {
        if (timer) { stop(); return; }
        if (idx >= steps.length - 1) { idx = 0; draw(); }
        playBtn.textContent = '⏸ 暂停演练';
        timer = setInterval(() => {
          if (idx >= steps.length - 1) { stop(); return; }
          idx++; draw();
        }, 2100);
      }
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
    draw();
  }

  // 12. Ch07: 访问控制矩阵（ACM）× 基于列（ACL）× 基于行（能力表 CL）交互切片演练台
  function mountAccessMatrixLab(root) {
    const subjects = ['Alice（财务主管）', 'Bob（出纳）', 'Carol（审计员）', 'Dave（访客）'];
    const objects = ['工资表.xlsx', '财务库 DB', '审计日志.log', '公开公告'];
    const matrix = [
      ['r, w, own', 'r, w', 'r', 'r, w'],
      ['r', 'r, w', '—', 'r'],
      ['r', 'r', 'r, own', 'r'],
      ['—', '—', '—', 'r'],
    ];

    root.innerHTML = `
      <div class="inline-visual-header">
        <span class="inline-visual-badge">交互演练台</span>
        <h4>访问控制矩阵（ACM）交互切片：按列拆 ACL vs 按行拆能力表（CL）</h4>
        <p>点击矩阵任意<strong>列标题（客体资源）</strong>即时提取该资源的<strong>基于列 · 访问控制表（ACL）</strong>；点击任意<strong>行标题（主体用户）</strong>即时提取该用户的<strong>基于行 · 能力表（Capability List）</strong>。</p>
      </div>
      <div class="scan-lab micro-panel">
        <div class="scan-scenario-group" data-role="presets">
          <span class="muted">快捷对比：</span>
          <button type="button" class="scan-scenario-btn active" data-pick="col:0">按列拆出 ACL（工资表.xlsx）</button>
          <button type="button" class="scan-scenario-btn" data-pick="row:0">按行拆出能力表 CL（Alice）</button>
          <button type="button" class="scan-scenario-btn" data-pick="col:2">按列拆出 ACL（审计日志）</button>
          <button type="button" class="scan-scenario-btn" data-pick="row:2">按行拆出能力表 CL（Carol）</button>
        </div>
        <div class="acm-grid">
          <div style="overflow-x:auto" data-role="matrix"></div>
          <div data-role="slice"></div>
        </div>
      </div>`;

    const matrixBox = root.querySelector('[data-role="matrix"]');
    const sliceBox = root.querySelector('[data-role="slice"]');
    const presetBtns = [...root.querySelectorAll('[data-pick]')];

    let mode = 'col';
    let target = 0;

    function draw() {
      presetBtns.forEach(b => b.classList.toggle('active', b.dataset.pick === `${mode}:${target}`));

      const headCells = objects.map((obj, c) =>
        `<th class="${mode === 'col' && target === c ? 'is-col-hit' : ''}"><button type="button" class="acm-pick" data-col="${c}" title="按列提取 ACL">↓ ${obj}</button></th>`
      ).join('');

      const bodyRows = subjects.map((sub, r) => {
        const rowHit = mode === 'row' && target === r;
        const cells = objects.map((_, c) => {
          const cls = rowHit ? 'is-row-hit' : (mode === 'col' && target === c ? 'is-col-hit' : '');
          return `<td class="${cls}"><code>${matrix[r][c]}</code></td>`;
        }).join('');
        return `<tr><th class="${rowHit ? 'is-row-hit' : ''}"><button type="button" class="acm-pick" data-row="${r}" title="按行提取能力表">→ ${sub}</button></th>${cells}</tr>`;
      }).join('');

      matrixBox.innerHTML = `<table class="acm-table"><thead><tr><th>主体（行）＼ 客体（列）</th>${headCells}</tr></thead><tbody>${bodyRows}</tbody></table>`;

      if (mode === 'col') {
        const items = subjects.map((sub, r) => matrix[r][target] !== '—' ? `<li><strong>${sub}</strong> → <code>${matrix[r][target]}</code></li>` : '').filter(Boolean).join('');
        sliceBox.innerHTML = `<div class="acm-card">
          <h5>【基于列】访问控制表 ACL · 挂在客体「${objects[target]}」上</h5>
          <ul>${items || '<li>无任何主体拥有访问权限</li>'}</ul>
          <p class="scan-defense-note"><strong>特点：</strong>按<strong>客体（列）</strong>存放（如 NTFS DACL、Linux 扩展 ACL / 保护位）。查「谁能访问本文件」和<strong>即时撤销某人对本文件的权限</strong>极快；但查某用户全系统权限较慢。</p>
        </div>`;
      } else {
        const items = objects.map((obj, c) => matrix[target][c] !== '—' ? `<li><strong>${obj}</strong> → <code>${matrix[target][c]}</code></li>` : '').filter(Boolean).join('');
        sliceBox.innerHTML = `<div class="acm-card is-row">
          <h5>【基于行】能力表 CL · 由主体「${subjects[target]}」随身持有</h5>
          <ul>${items || '<li>该主体无任何客体访问能力</li>'}</ul>
          <p class="scan-defense-note"><strong>特点：</strong>按<strong>主体（行）</strong>存放（如权能凭证、文件描述符、Kerberos 票据、OAuth/JWT 令牌思想）。查「该用户有哪些权限」极快且利于分布式传递；但<strong>紧急撤销某人对某资源的权限较难</strong>。</p>
        </div>`;
      }
    }

    root.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.col !== undefined) { mode = 'col'; target = Number(btn.dataset.col); draw(); }
      else if (btn.dataset.row !== undefined) { mode = 'row'; target = Number(btn.dataset.row); draw(); }
      else if (btn.dataset.pick) {
        const [m, i] = btn.dataset.pick.split(':');
        mode = m; target = Number(i); draw();
      }
    });
    draw();
  }

  const registry = {
    'sec-authentication': mountKerberosLab,
    'sec-authorization': mountAccessMatrixLab,
    'sec-block-modes': mountBlockModes,
    'sec-pki-arch': mountPkiArch,
    'sec-port-scan': mountPortScan,
    'sec-packet-flow': mountPacketFlow,
    'sec-vpn-encapsulation': mountVpnEncapsulation,
    'sec-cia-layers': container => { container.innerHTML = renderCIALayers(); },
    'sec-hybrid-crypto': mountHybridCrypto,
    'sec-transmission-crypto': container => { container.innerHTML = renderTransmissionCrypto(); },
    'sec-signature-pki': mountSignaturePKI,
    'sec-malware-history': container => { container.innerHTML = renderMalwareEvolution(); },
    'sec-defense-topology': container => { container.innerHTML = renderDefenseTopology(); },
    'sec-dmz-policy': mountDMZPolicy,
    'sec-chmod-calc': mountChmodCalc,
    'sec-information-flow': mountInformationFlow,
    'sec-incident-response': root => mountSequence(root, '事件响应步骤', '以事件的范围与影响决定通知、隔离和恢复顺序。', [
      ['发现与确认', '关联告警，确定事件与范围'],
      ['定级与遏制', '上报负责人，限制波及面'],
      ['清除与恢复', '处置根因，核验后分步恢复'],
      ['事后复盘', '保存证据，更新控制与预案'],
    ]),
    'sec-vulnerability-cycle': root => mountSequence(root, '漏洞管理过程', '对每个受影响资产分别记录修复责任和验证结果。', [
      ['登记与确认', '核对版本、配置和实际暴露'],
      ['排序', '结合利用态势和业务影响'],
      ['修复与缓解', '补丁、配置或临时控制'],
      ['复测与关闭', '验证控制，保留处理记录'],
    ]),
    'sec-data-lifecycle': root => mountSequence(root, '数据生命周期的防护措施', '根据数据用途和敏感等级决定各阶段的控制。', [
      ['采集与传输', '最小采集，保护通道'],
      ['存储与处理', '分级授权，加密，留痕'],
      ['共享与使用', '用途校验，脱敏，审计'],
      ['留存与销毁', '按期限保留，验证删除'],
    ]),
  };

  document.querySelectorAll('[data-micro-visual]').forEach(container => {
    const type = container.dataset.microVisual;
    const fn = registry[type];
    if (fn) fn(container);
    else if (Object.hasOwn(chapterDiagrams, type)) mountSequence(container, ...chapterDiagrams[type]);
  });
})();
