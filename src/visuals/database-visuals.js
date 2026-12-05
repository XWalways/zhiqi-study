(() => {
  'use strict';

  const wrapStatic = (title, desc, svg) => `
    <div class="inline-visual-header">
      <span class="inline-visual-badge">图解示意</span>
      <h4>${title}</h4>
      <p>${desc}</p>
    </div>
    <div class="static-svg-wrap micro-panel">${svg}</div>`;

  // Ch01: 三级模式与两层映像（数据独立性交互推演）
  function mountThreeSchema(root) {
    const scenarios = [
      {
        label: '① 全景结构',
        focus: 'all',
        explain: 'ANSI/SPARC 三级模式将数据库划分为：多个面向局部用户的外模式（视图）、全库唯一的全局概念模式（基本表）、全库唯一的内模式（页与索引物理存储），中间由两层映像解耦。',
      },
      {
        label: '② 物理存储调整 → 物理独立性',
        focus: 'physical',
        explain: '当 DBA 新建/删除索引、改变文件分块或聚簇顺序（内模式变化）时，只需同步调整「模式／内模式映像」，概念模式与上层应用程序无需改写，即物理数据独立性。',
      },
      {
        label: '③ 全局表拆分扩列 → 逻辑独立性',
        focus: 'logical',
        explain: '当全局基本表增加新列或规范化拆表（概念模式变化）时，通过调整「外模式／模式映像」（如改写视图定义），原有外模式与应用程序查询保持不变，即逻辑数据独立性。',
      },
    ];
    let idx = 0;

    function render() {
      const cur = scenarios[idx];
      const hiExt = cur.focus === 'all';
      const hiLogMap = cur.focus === 'logical';
      const hiCon = cur.focus === 'logical' || cur.focus === 'all';
      const hiPhyMap = cur.focus === 'physical';
      const hiInt = cur.focus === 'physical';

      root.innerHTML = `
        <div class="inline-visual-header">
          <span class="inline-visual-badge">交互图解</span>
          <h4>三级模式与两层映像：数据独立性推演</h4>
          <p>切换下方场景，观察底层存储改变或全局表结构演进时，哪一层映像吸收变化并保护应用程序免于修改。</p>
        </div>
        <div class="ppf-panel is-stacked micro-panel">
          <div class="ppf-chart">
            <svg viewBox="0 0 680 268" role="img" aria-label="数据库三级模式与两层映像架构图">
              <!-- Apps & External Schemas -->
              <rect x="28" y="14" width="186" height="52" rx="9" fill="${hiExt ? 'var(--accent-soft)' : 'var(--surface)'}" stroke="${hiExt ? 'var(--accent)' : 'var(--line)'}" stroke-width="1.5"/>
              <text x="121" y="36" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="670">外模式 1（财务视图）</text>
              <text x="121" y="54" text-anchor="middle" fill="var(--muted)" font-size="11.5">应用 A 查询不变</text>

              <rect x="247" y="14" width="186" height="52" rx="9" fill="${hiExt ? 'var(--accent-soft)' : 'var(--surface)'}" stroke="${hiExt ? 'var(--accent)' : 'var(--line)'}" stroke-width="1.5"/>
              <text x="340" y="36" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="670">外模式 2（客服脱敏视图）</text>
              <text x="340" y="54" text-anchor="middle" fill="var(--muted)" font-size="11.5">应用 B 查询不变</text>

              <rect x="466" y="14" width="186" height="52" rx="9" fill="${hiExt ? 'var(--accent-soft)' : 'var(--surface)'}" stroke="${hiExt ? 'var(--accent)' : 'var(--line)'}" stroke-width="1.5"/>
              <text x="559" y="36" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="670">外模式 N（报表视图）</text>
              <text x="559" y="54" text-anchor="middle" fill="var(--muted)" font-size="11.5">可定义多个用户子模式</text>

              <!-- Mapping 1 -->
              <path d="M121 66v28h219M340 66v44M559 66v28H340" fill="none" stroke="${hiLogMap ? 'var(--accent)' : 'var(--control-line)'}" stroke-width="${hiLogMap ? '2.4' : '1.6'}"/>
              <rect x="190" y="80" width="300" height="28" rx="14" fill="${hiLogMap ? 'var(--accent)' : 'var(--surface-subtle)'}" stroke="${hiLogMap ? 'var(--accent)' : 'var(--accent-line)'}"/>
              <text x="340" y="98" text-anchor="middle" fill="${hiLogMap ? 'var(--accent-on)' : 'var(--accent)'}" font-size="12.5" font-weight="670">外模式／模式映像（多个） → 保障逻辑独立性</text>

              <!-- Conceptual Schema -->
              <rect x="150" y="120" width="380" height="50" rx="10" fill="${hiCon ? 'var(--accent-soft)' : 'var(--surface)'}" stroke="${hiLogMap ? 'var(--mv-c2)' : 'var(--accent-line)'}" stroke-width="1.8"/>
              <text x="340" y="142" text-anchor="middle" fill="var(--heading)" font-size="14" font-weight="690">概念模式 / 逻辑模式（全库唯一）</text>
              <text x="340" y="160" text-anchor="middle" fill="var(--muted)" font-size="12">全局基本表结构、字段类型、主外键与完整性约束</text>

              <!-- Mapping 2 -->
              <line x1="340" y1="170" x2="340" y2="206" stroke="${hiPhyMap ? 'var(--accent)' : 'var(--control-line)'}" stroke-width="${hiPhyMap ? '2.6' : '1.6'}"/>
              <rect x="190" y="176" width="300" height="28" rx="14" fill="${hiPhyMap ? 'var(--accent)' : 'var(--surface-subtle)'}" stroke="${hiPhyMap ? 'var(--accent)' : 'var(--accent-line)'}"/>
              <text x="340" y="194" text-anchor="middle" fill="${hiPhyMap ? 'var(--accent-on)' : 'var(--accent)'}" font-size="12.5" font-weight="670">模式／内模式映像（唯一） → 保障物理独立性</text>

              <!-- Internal Schema -->
              <rect x="150" y="212" width="380" height="46" rx="10" fill="${hiInt ? 'var(--warning-soft)' : 'var(--surface-subtle)'}" stroke="${hiInt ? 'var(--mv-c2)' : 'var(--line)'}" stroke-width="1.7"/>
              <text x="340" y="233" text-anchor="middle" fill="var(--heading)" font-size="14" font-weight="690">内模式 / 存储模式（全库唯一）</text>
              <text x="340" y="250" text-anchor="middle" fill="var(--muted)" font-size="12">数据页布局、聚簇顺序、B+ 树／Hash 索引、压缩与存储文件</text>
            </svg>
          </div>
          <div class="ppf-controls">
            <div class="button-row">
              ${scenarios.map((s, i) => `<button type="button" class="button ${i === idx ? 'button-primary' : 'button-secondary'}" data-idx="${i}" aria-pressed="${i === idx}">${s.label}</button>`).join('')}
            </div>
            <div class="ppf-explanation" aria-live="polite">${cur.explain}</div>
          </div>
        </div>`;

      root.querySelectorAll('[data-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
          idx = Number(btn.dataset.idx);
          render();
        });
      });
    }
    render();
  }

  // Ch02-A: 关系代数运算与等价 SQL 交互演练台
  function mountRelAlgebra(root) {
    const ops = [
      {
        btn: '① 选择 σ (WHERE)',
        alg: 'σ_{grade ≥ 85}(db_enrollment)',
        sql: `SELECT sid, cid, grade
FROM db_enrollment
WHERE grade >= 85
ORDER BY sid, cid;`,
        head: 'sid | cid | grade',
        rows: ['1   | 10  | 92', '1   | 20  | 85', '3   | 30  | 90'],
        note: '选择按谓词筛行。样例中未录入的成绩与 85 比较得到 UNKNOWN，因此该行不在结果中。',
      },
      {
        btn: '② 投影 π (SELECT DISTINCT)',
        alg: 'π_{sid}(db_enrollment)',
        sql: `SELECT DISTINCT sid
FROM db_enrollment
ORDER BY sid;`,
        head: 'sid（去重）',
        rows: ['1', '2', '3'],
        note: '投影取出所需列。用 DISTINCT 将同一学生的多次选课合并为一个结果。',
      },
      {
        btn: '③ 自然连接 ⋈ (JOIN)',
        alg: 'db_enrollment ⋈ db_required',
        sql: `SELECT e.sid, cid, e.grade
FROM db_enrollment AS e
JOIN db_required AS r USING (cid)
ORDER BY e.sid, cid;`,
        head: 'sid | cid | grade',
        rows: ['1   | 10  | 92', '1   | 20  | 85', '2   | 10  | NULL', '3   | 20  | 78'],
        note: '两个关系只有 cid 同名。连接保留了匹配的必修课程，两个 cid 合并成一列。',
      },
      {
        btn: '④ 左外连接 ⟕ (LEFT JOIN)',
        alg: 'db_enrollment ⟕ db_required',
        sql: `SELECT e.sid, e.cid, e.grade, r.cid AS required_cid
FROM db_enrollment AS e
LEFT JOIN db_required AS r ON r.cid = e.cid
ORDER BY e.sid, e.cid;`,
        head: 'sid | cid | grade | required_cid',
        rows: ['1   | 10  | 92    | 10', '1   | 20  | 85    | 20', '2   | 10  | NULL  | 10', '3   | 20  | 78    | 20', '3   | 30  | 90    | NULL'],
        note: '左外连接保留课程 30 的选课记录，右表未匹配的 required_cid 为空。此处分别显示左右两列。',
      },
      {
        btn: '⑤ 除运算 ÷ (双层 NOT EXISTS)',
        alg: 'π_{sid,cid}(db_enrollment) ÷ db_required',
        sql: `SELECT DISTINCT x.sid
FROM db_enrollment AS x
WHERE NOT EXISTS (
    SELECT 1
    FROM db_required AS r
    WHERE NOT EXISTS (
        SELECT 1
        FROM db_enrollment AS e
        WHERE e.sid = x.sid AND e.cid = r.cid
    )
)
ORDER BY x.sid;`,
        head: 'sid（选齐必修课）',
        rows: ['1   | {10,20} ⊇ {10,20}'],
        note: '除法检查候选学生是否缺少任意一门必修课。学号 2 缺课程 20，学号 3 缺课程 10。',
      },
    ];
    let idx = 0;

    function render() {
      const cur = ops[idx];
      root.innerHTML = `
        <div class="inline-visual-header">
          <span class="inline-visual-badge">交互图解</span>
          <h4>关系运算、结果与可复制的 SQL</h4>
          <p>切换运算查看输入、结果和完整语句。代码使用上面的临时表数据。</p>
        </div>
        <div class="ppf-panel is-stacked micro-panel">
          <div class="ppf-chart">
            <svg viewBox="0 0 680 214" role="img" aria-label="关系运算的输入关系和结果关系">
              <!-- Input Tables -->
              <rect x="14" y="12" width="286" height="190" rx="9" fill="var(--surface)" stroke="var(--line)"/>
              <text x="157" y="32" text-anchor="middle" fill="var(--heading)" font-size="12" font-weight="700">输入关系</text>
              <rect x="26" y="42" width="144" height="144" rx="6" fill="var(--surface-subtle)" stroke="var(--control-line)"/>
              <text x="98" y="60" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="700">db_enrollment</text>
              <text x="40" y="80" fill="var(--heading)" font-size="10.8" font-family="var(--font-number)">1, 10, 92</text>
              <text x="40" y="100" fill="var(--heading)" font-size="10.8" font-family="var(--font-number)">1, 20, 85</text>
              <text x="40" y="120" fill="var(--heading)" font-size="10.8" font-family="var(--font-number)">2, 10, NULL</text>
              <text x="40" y="140" fill="var(--heading)" font-size="10.8" font-family="var(--font-number)">3, 20, 78</text>
              <text x="40" y="160" fill="var(--heading)" font-size="10.8" font-family="var(--font-number)">3, 30, 90</text>

              <rect x="180" y="42" width="108" height="130" rx="6" fill="var(--surface-subtle)" stroke="var(--accent-line)"/>
              <text x="234" y="60" text-anchor="middle" fill="var(--accent)" font-size="10.6" font-weight="700">db_required</text>
              <text x="192" y="86" fill="var(--heading)" font-size="10.8" font-family="var(--font-number)">10</text>
              <text x="192" y="110" fill="var(--heading)" font-size="10.8" font-family="var(--font-number)">20</text>
              <text x="234" y="152" text-anchor="middle" fill="var(--muted)" font-size="9.8">必修课 {10, 20}</text>

              <!-- Output Table -->
              <rect x="314" y="12" width="352" height="190" rx="9" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
              <text x="490" y="33" text-anchor="middle" fill="var(--accent)" font-size="12.2" font-weight="700">运算结果</text>
              <rect x="328" y="44" width="324" height="26" rx="5" fill="var(--accent)"/>
              <text x="340" y="61" fill="var(--accent-on)" font-size="11" font-weight="700" font-family="var(--font-number)">${cur.head}</text>
              ${cur.rows.map((r, i) => `
                <rect x="328" y="${76 + i * 25}" width="324" height="22" rx="4" fill="var(--surface)"/>
                <text x="340" y="${91 + i * 25}" fill="var(--heading)" font-size="10.8" font-weight="650" font-family="var(--font-number)">${r}</text>
              `).join('')}

            </svg>
          </div>
          <div class="ppf-controls">
            <div class="button-row">
              ${ops.map((o, i) => `<button type="button" class="button ${i === idx ? 'button-primary' : 'button-secondary'}" data-ra="${i}" aria-pressed="${i === idx}">${o.btn}</button>`).join('')}
            </div>
            <div class="ppf-explanation" aria-live="polite">${cur.note}</div>
          </div>
        </div>
        <pre><code class="language-algebra"></code></pre>
        <pre><code class="language-sql"></code></pre>`;

      root.querySelector('.language-algebra').textContent = cur.alg;
      root.querySelector('.language-sql').textContent = cur.sql;
      root.dispatchEvent(new Event('study:code-blocks', { bubbles: true }));

      root.querySelectorAll('[data-ra]').forEach(btn => {
        btn.addEventListener('click', () => {
          idx = Number(btn.dataset.ra);
          render();
          root.querySelector('[data-ra][aria-pressed="true"]').focus({ preventScroll: true });
        });
      });
    }
    render();
  }

  // Ch02-B: 范式进阶阶梯（1NF -> 2NF -> 3NF -> BCNF -> 4NF）
  function mountNormalForms(root) {
    const steps = [
      {
        tag: '1NF 原子列',
        rule: '全部属性分量均为不可再分的原子数据项',
        bad: 'R(学号, 姓名, [课程1:85, 课程2:92]) — 多值复合列违反 1NF',
        fix: '展平为原子列 SC_Dept(学号, 课程号, 成绩, 系号, 系主任)',
        note: '关系数据库中的任意合法关系首先必须满足 1NF；此时若主键为 (学号, 课程号)，仍存在部分依赖（学号→系号）引发冗余与插入/删除异常。',
      },
      {
        tag: '2NF 消部分依赖',
        rule: '在 1NF 基础上，消除非主属性对任一候选键的部分函数依赖',
        bad: '(学号, 课程号) → 成绩，但 学号 → 系号（非主属性只依赖复合键的一部分）',
        fix: '拆分为 SC(学号, 课程号, 成绩) 与 Student(学号, 系号, 系主任)',
        note: '速判技巧：若某关系的所有候选键都是单属性，则绝不可能存在部分依赖，只要满足 1NF 就必定自动达到 2NF！',
      },
      {
        tag: '3NF 消传递依赖',
        rule: '对每条非平凡 X → A，要么 X 是超键，要么 A 是主属性',
        bad: 'Student(学号, 系号, 系主任) 中 学号 → 系号 且 系号 → 系主任（传递依赖）',
        fix: '拆分为 Student(学号, 系号) 与 Dept(系号, 系主任) — 既无损连接又保持全部函数依赖',
        note: '重要定理：任何关系模式都一定可以分解为若干 3NF 模式，且同时具备「无损连接性」与「保持函数依赖」！',
      },
      {
        tag: 'BCNF 决定因素皆超键',
        rule: '消除主属性对非超键的部分与传递依赖（凡非平凡 X → A，X 必为超键）',
        bad: 'STC(学号,课程,教师)：码(学号,课程)/(学号,教师)，且 教师→课程（非超键定主属性）',
        fix: '拆为 ST(学号, 教师) 与 TC(教师, 课程) — 消冗余，但丢失 (学号,课程)→教师',
        note: 'BCNF 分解一定可以做到无损连接，但不一定能保持全部原有函数依赖。',
      },
      {
        tag: '4NF 消多值依赖',
        rule: '消除非平凡且非函数依赖的多值依赖 X →→ Y（决定因素 X 必须为超键）',
        bad: 'CBT(课程, 参考书, 教师)：同门课的参考书集与教师集相互独立（课程 →→ 参考书）',
        fix: '拆分为 CB(课程, 参考书) 与 CT(课程, 教师) 两张独立二元关系表',
        note: '若某关系已达 BCNF 且至少含 3 个属性，当存在一对互不关联的 1:N 多值属性拼在同一表中时会产生笛卡尔积冗余，需进一步升至 4NF。',
      },
    ];
    let step = 2;

    function render() {
      const cur = steps[step];
      root.innerHTML = `
        <div class="inline-visual-header">
          <span class="inline-visual-badge">交互图解</span>
          <h4>关系规范化包含阶梯：1NF ⊃ 2NF ⊃ 3NF ⊃ BCNF ⊃ 4NF</h4>
          <p>点击各级范式按钮，对照观察每一级消除的有害依赖、典型反例拆分及模式分解性质。</p>
        </div>
        <div class="ppf-panel is-stacked micro-panel">
          <div class="ppf-chart">
            <svg viewBox="0 0 680 242" role="img" aria-label="数据库范式逐级包含关系与依赖消除图">
              <!-- Nested Rings / Steps -->
              ${['1NF 原子化', '2NF 消非主部分依赖', '3NF 消非主传递依赖', 'BCNF 决定因素皆超键', '4NF 消多值依赖'].map((name, i) => {
                const x = 18 + i * 130;
                const active = i === step;
                const passed = i < step;
                const fill = active ? 'var(--accent)' : passed ? 'var(--accent-soft)' : 'var(--surface-subtle)';
                const textFill = active ? 'var(--accent-on)' : passed ? 'var(--accent)' : 'var(--heading)';
                const stroke = active || passed ? 'var(--accent)' : 'var(--line)';
                return `
                  <rect x="${x}" y="16" width="118" height="46" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="${active ? '2' : '1.3'}"/>
                  <text x="${x + 59}" y="36" text-anchor="middle" fill="${textFill}" font-size="13" font-weight="700">${name.split(' ')[0]}</text>
                  <text x="${x + 59}" y="53" text-anchor="middle" fill="${textFill}" font-size="10.8">${name.split(' ')[1]}</text>
                  ${i < 4 ? `<text x="${x + 124}" y="44" text-anchor="middle" fill="var(--muted)" font-size="14" font-weight="700">⊃</text>` : ''}
                `;
              }).join('')}

              <!-- Detail Card inside SVG -->
              <rect x="18" y="78" width="644" height="150" rx="10" fill="var(--surface)" stroke="var(--accent-line)" stroke-width="1.5"/>
              <rect x="32" y="92" width="616" height="36" rx="7" fill="var(--accent-soft)"/>
              <text x="46" y="115" fill="var(--accent)" font-size="13" font-weight="700">判定核心：${cur.rule}</text>

              <rect x="32" y="138" width="616" height="36" rx="7" fill="var(--error-soft)"/>
              <text x="46" y="161" fill="var(--error)" font-size="12.3" font-weight="640">违规反例：${cur.bad}</text>

              <rect x="32" y="182" width="616" height="36" rx="7" fill="var(--surface-subtle)" stroke="var(--line)"/>
              <text x="46" y="205" fill="var(--heading)" font-size="12.3" font-weight="640">规范分解：${cur.fix}</text>
            </svg>
          </div>
          <div class="ppf-controls">
            <div class="button-row">
              ${steps.map((s, i) => `<button type="button" class="button ${i === step ? 'button-primary' : 'button-secondary'}" data-nf="${i}" aria-pressed="${i === step}">${s.tag}</button>`).join('')}
            </div>
            <div class="ppf-explanation" aria-live="polite">${cur.note}</div>
          </div>
        </div>`;

      root.querySelectorAll('[data-nf]').forEach(btn => {
        btn.addEventListener('click', () => {
          step = Number(btn.dataset.nf);
          render();
        });
      });
    }
    render();
  }

  // Ch03: SQL 书写顺序 vs 逻辑求值流水线（含完整八大子句与 LIMIT 分页）
  function mountSqlPipeline(root) {
    const stages = [
      {
        order: '① FROM/JOIN',
        sqlClause: 'FROM customer c LEFT JOIN orders o ON c.id = o.cid',
        detail: '第一步先装载基表、计算连接并应用 ON 条件；对于 LEFT JOIN，ON 未匹配的左表行在此阶段补 NULL 保留下来。',
      },
      {
        order: '② WHERE',
        sqlClause: 'WHERE c.region = \'EAST\' AND c.active = 1',
        detail: '分组前对逐行记录过滤，只留结果为 TRUE 的行（FALSE 与 UNKNOWN 均丢弃）。此时尚未分组，严禁写聚集函数，也不能用 SELECT 别名！',
      },
      {
        order: '③ GROUP BY',
        sqlClause: 'GROUP BY c.id, c.name',
        detail: '按分组列值相等将存活行折叠进分组桶（多个 NULL 归入同一组），此后每组只产生一行汇总记录。',
      },
      {
        order: '④ HAVING',
        sqlClause: 'HAVING COUNT(o.id) >= 2 AND SUM(o.amt) > 500',
        detail: '分组后对每个分组桶计算聚集条件，淘汰不达标的整组。COUNT(o.id) 自动跳过 NULL，而 COUNT(*) 会把补空行也计为 1。',
      },
      {
        order: '⑤ SELECT',
        sqlClause: 'SELECT c.id, COUNT(o.id) AS cnt',
        detail: '计算投影表达式与聚集值，并正式生成列别名（AS cnt）。前面的 WHERE / GROUP BY / HAVING 执行时该别名尚未诞生！',
      },
      {
        order: '⑥ DISTINCT/ORDER',
        sqlClause: 'DISTINCT ... ORDER BY cnt DESC, c.id ASC',
        detail: '若写了 DISTINCT 则对投影后的整行消重，随后按 ORDER BY 升序(ASC)或降序(DESC)重排（此处已可合法引用 SELECT 列别名 cnt）。',
      },
      {
        order: '⑦ LIMIT/OFFSET',
        sqlClause: 'LIMIT 10 OFFSET 20  （跳过前 20 行，取第 21～30 行）',
        detail: '最后一步在已排序的最终结果集上跳过 OFFSET 行并截取 LIMIT 行返回客户端，完成高效列表分页。',
      },
    ];
    let curIdx = 0;

    function render() {
      const cur = stages[curIdx];
      const written = ['SELECT', 'DISTINCT', 'FROM/JOIN', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT'];
      const mapWrittenToStage = [4, 5, 0, 1, 2, 3, 5, 6];

      root.innerHTML = `
        <div class="inline-visual-header">
          <span class="inline-visual-badge">交互图解</span>
          <h4>完整 SQL 八大子句书写顺序 vs 引擎七步逻辑求值顺序</h4>
          <p>点击下方执行阶段按钮，直观对比 SELECT…FROM…WHERE…GROUP BY…HAVING…ORDER BY…LIMIT 的真实生效顺序。</p>
        </div>
        <div class="ppf-panel is-stacked micro-panel">
          <div class="ppf-chart">
            <svg viewBox="0 0 680 228" role="img" aria-label="SQL八大子句书写顺序与七步逻辑执行顺序对照图">
              <defs><marker id="arr-sql" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker></defs>
              <text x="16" y="26" fill="var(--muted)" font-size="11.8" font-weight="650">SQL 语法书写顺序（SELECT 写在最前，LIMIT 写在最末）：</text>
              ${written.map((w, i) => {
                const x = 16 + i * 82;
                const hit = mapWrittenToStage[i] === curIdx;
                return `
                  <rect x="${x}" y="36" width="76" height="32" rx="6" fill="${hit ? 'var(--warning-soft)' : 'var(--surface-subtle)'}" stroke="${hit ? 'var(--mv-c2)' : 'var(--line)'}" stroke-width="${hit ? '1.8' : '1.1'}"/>
                  <text x="${x + 38}" y="57" text-anchor="middle" fill="${hit ? 'var(--mv-c2)' : 'var(--muted)'}" font-size="10.8" font-weight="680">${w}</text>
                `;
              }).join('')}

              <text x="16" y="100" fill="var(--heading)" font-size="12" font-weight="680">DBMS 逻辑求值流水线（自左向右 7 步真实生效次序）：</text>
              ${stages.map((s, i) => {
                const x = 14 + i * 94;
                const active = i === curIdx;
                const rawShort = s.order.slice(2);
                const stageShort = rawShort === 'DISTINCT/ORDER' ? '去重 · ORDER' : rawShort;
                const subFs = stageShort.length > 10 ? '9.0' : '9.4';
                return `
                  <rect x="${x}" y="112" width="88" height="52" rx="8" fill="${active ? 'var(--accent)' : 'var(--surface)'}" stroke="${active ? 'var(--accent)' : 'var(--accent-line)'}" stroke-width="${active ? '2' : '1.3'}"/>
                  <text x="${x + 44}" y="133" text-anchor="middle" fill="${active ? 'var(--accent-on)' : 'var(--accent)'}" font-size="11.2" font-weight="700">第 ${i + 1} 步</text>
                  <text x="${x + 44}" y="152" text-anchor="middle" fill="${active ? 'var(--accent-on)' : 'var(--heading)'}" font-size="${subFs}" font-weight="650">${stageShort}</text>
                  ${i < 6 ? `<line x1="${x + 88}" y1="138" x2="${x + 93}" y2="138" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arr-sql)"/>` : ''}
                `;
              }).join('')}

              <rect x="16" y="178" width="648" height="36" rx="8" fill="var(--surface-subtle)" stroke="var(--line)"/>
              <text x="30" y="201" fill="var(--heading)" font-size="12" font-weight="650">当前子句：${cur.sqlClause}</text>
            </svg>
          </div>
          <div class="ppf-controls">
            <div class="button-row">
              ${stages.map((s, i) => `<button type="button" class="button ${i === curIdx ? 'button-primary' : 'button-secondary'}" data-sql="${i}" aria-pressed="${i === curIdx}">${s.order}</button>`).join('')}
            </div>
            <div class="ppf-explanation" aria-live="polite">${cur.detail}</div>
          </div>
        </div>`;

      root.querySelectorAll('[data-sql]').forEach(btn => {
        btn.addEventListener('click', () => {
          curIdx = Number(btn.dataset.sql);
          render();
        });
      });
    }
    render();
  }

  // Ch04: 四类 NoSQL 数据模型对比切换器
  function mountNosqlModels(root) {
    const models = [
      {
        name: '键值模型 (Key-Value)',
        rep: 'Redis / DynamoDB',
        scene: '会话缓存、分布式锁、排行榜、高频购物车点查',
        note: '通过哈希表直接定位 Key → Value，单键读写延迟低至亚毫秒级 O(1)；但数据库对 Value 内部结构不透明，不支持按值内属性做复杂条件过滤。',
        svg: `
          <rect x="44" y="34" width="240" height="156" rx="10" fill="var(--surface)" stroke="var(--accent-line)" stroke-width="1.5"/>
          <text x="164" y="58" text-anchor="middle" fill="var(--accent)" font-size="13.5" font-weight="700">全局哈希键空间（Key）</text>
          <rect x="64" y="72" width="200" height="30" rx="6" fill="var(--accent-soft)" stroke="var(--accent)"/>
          <text x="164" y="92" text-anchor="middle" fill="var(--heading)" font-size="12" font-weight="650">sess:u_9081</text>
          <rect x="64" y="110" width="200" height="30" rx="6" fill="var(--surface-subtle)" stroke="var(--line)"/>
          <text x="164" y="130" text-anchor="middle" fill="var(--heading)" font-size="12">cart:u_3042</text>
          <rect x="64" y="148" width="200" height="30" rx="6" fill="var(--surface-subtle)" stroke="var(--line)"/>
          <text x="164" y="168" text-anchor="middle" fill="var(--heading)" font-size="12">rate:ip_10_0_1_8</text>
          <line x1="264" y1="87" x2="376" y2="87" stroke="var(--accent)" stroke-width="2.2"/>
          <rect x="376" y="34" width="260" height="156" rx="10" fill="var(--surface)" stroke="var(--line)" stroke-width="1.5"/>
          <text x="506" y="58" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="700">值载荷（Value / 集合结构）</text>
          <rect x="396" y="72" width="220" height="44" rx="6" fill="var(--accent-soft)"/>
          <text x="506" y="91" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="660">token=xyz98, ttl=1800s</text>
          <text x="506" y="108" text-anchor="middle" fill="var(--muted)" font-size="11">O(1) 极速点查与过期自动淘汰</text>
          <text x="506" y="152" text-anchor="middle" fill="var(--muted)" font-size="12">分片方式：按 Key 一致性哈希均匀分布</text>`,
      },
      {
        name: '文档模型 (Document)',
        rep: 'MongoDB / Couchbase',
        scene: '商品多属性目录、CMS 内容管理、订单聚合详情',
        note: '以自包含 JSON/BSON 树形文档作为读写与原子更新单元，既免去一对多子项拆表 JOIN，又支持对文档内部嵌套路径建立二级索引。',
        svg: `
          <rect x="60" y="24" width="560" height="176" rx="12" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.6"/>
          <text x="86" y="50" fill="var(--accent)" font-size="13.5" font-weight="700">订单聚合文档 {_id: "ORD-2026-881", customer_id: 42}</text>
          <rect x="86" y="64" width="240" height="118" rx="8" fill="var(--surface-subtle)" stroke="var(--line)"/>
          <text x="102" y="88" fill="var(--heading)" font-size="12.5" font-weight="670">内嵌收货地址 shipping:</text>
          <text x="102" y="112" fill="var(--text)" font-size="12">city: "Hangzhou"</text>
          <text x="102" y="134" fill="var(--text)" font-size="12">zip: "310000"</text>
          <text x="102" y="162" fill="var(--muted)" font-size="11">紧耦合值对象直接内嵌</text>
          <rect x="348" y="64" width="246" height="118" rx="8" fill="var(--accent-soft)" stroke="var(--accent-line)"/>
          <text x="364" y="88" fill="var(--accent)" font-size="12.5" font-weight="670">内嵌明细数组 items: [ ... ]</text>
          <text x="364" y="112" fill="var(--heading)" font-size="12">{ sku: "DB-01", qty: 2 }</text>
          <text x="364" y="134" fill="var(--heading)" font-size="12">{ sku: "NW-05", qty: 1 }</text>
          <text x="364" y="162" fill="var(--muted)" font-size="11">单次磁盘读取即可拿到完整聚合</text>`,
      },
      {
        name: '宽列族 (Wide-Column)',
        rep: 'HBase / Cassandra',
        scene: '物联网海量时序、通信账单、大型稀疏特征矩阵',
        note: '整表按 RowKey 字典序切分 Region，列按少量列族（Column Family）物理隔离存储；每行可动态拥有不同列限定符，空列零存储开销。',
        svg: `
          <rect x="36" y="24" width="608" height="174" rx="10" fill="var(--surface)" stroke="var(--line)" stroke-width="1.5"/>
          <rect x="52" y="40" width="146" height="34" rx="6" fill="var(--accent)"/><text x="125" y="62" text-anchor="middle" fill="var(--accent-on)" font-size="12.5" font-weight="700">有序行键 RowKey</text>
          <rect x="208" y="40" width="206" height="34" rx="6" fill="var(--accent-soft)" stroke="var(--accent-line)"/><text x="311" y="62" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">列族 cf_meta（基础信息）</text>
          <rect x="424" y="40" width="204" height="34" rx="6" fill="var(--warning-soft)" stroke="var(--mv-c2)"/><text x="526" y="62" text-anchor="middle" fill="var(--mv-c2)" font-size="12.5" font-weight="700">列族 cf_metric（动态指标）</text>
          <rect x="52" y="84" width="146" height="44" rx="6" fill="var(--surface-subtle)" stroke="var(--line)"/><text x="125" y="111" text-anchor="middle" fill="var(--heading)" font-size="12" font-weight="650">dev81#99998201</text>
          <rect x="208" y="84" width="206" height="44" rx="6" fill="var(--surface)" stroke="var(--line)"/><text x="311" y="111" text-anchor="middle" fill="var(--text)" font-size="11.8">model="S2" @t2</text>
          <rect x="424" y="84" width="204" height="44" rx="6" fill="var(--surface)" stroke="var(--line)"/><text x="526" y="111" text-anchor="middle" fill="var(--text)" font-size="11.8">temp=36.5, rpm=1800 @t2</text>
          <rect x="52" y="138" width="146" height="44" rx="6" fill="var(--surface-subtle)" stroke="var(--line)"/><text x="125" y="165" text-anchor="middle" fill="var(--heading)" font-size="12" font-weight="650">dev81#99998202</text>
          <rect x="208" y="138" width="206" height="44" rx="6" fill="var(--surface-subtle)" stroke="var(--line)" stroke-dasharray="4 3"/><text x="311" y="165" text-anchor="middle" fill="var(--muted)" font-size="11.5">（稀疏未赋值，不占空间）</text>
          <rect x="424" y="138" width="204" height="44" rx="6" fill="var(--surface)" stroke="var(--line)"/><text x="526" y="165" text-anchor="middle" fill="var(--text)" font-size="11.8">temp=36.8 @t1</text>`,
      },
      {
        name: '属性图模型 (Graph)',
        rep: 'Neo4j / NebulaGraph',
        scene: '金融反欺诈资金环、社交多度人脉、企业知识图谱',
        note: '实体存为节点，联系存为带方向和属性的边（免索引邻接指针），k 跳路径遍历复杂度仅与局部邻居数相关，不受全库总数据量膨胀拖累。',
        svg: `
          <defs><marker id="arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker></defs>
          <circle cx="130" cy="110" r="46" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>
          <text x="130" y="106" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">账户 A</text>
          <text x="130" y="124" text-anchor="middle" fill="var(--muted)" font-size="11">risk: low</text>

          <circle cx="350" cy="56" r="42" fill="var(--surface)" stroke="var(--mv-c2)" stroke-width="2"/>
          <text x="350" y="53" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="700">设备 D9</text>
          <text x="350" y="70" text-anchor="middle" fill="var(--mv-c2)" font-size="11">共享指纹</text>

          <circle cx="350" cy="166" r="42" fill="var(--surface)" stroke="var(--accent-line)" stroke-width="1.8"/>
          <text x="350" y="163" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="700">商户 M3</text>
          <text x="350" y="180" text-anchor="middle" fill="var(--muted)" font-size="11">高频收单</text>

          <circle cx="556" cy="110" r="46" fill="var(--error-soft)" stroke="var(--error)" stroke-width="2"/>
          <text x="556" y="106" text-anchor="middle" fill="var(--error)" font-size="13" font-weight="700">黑名单 B</text>
          <text x="556" y="124" text-anchor="middle" fill="var(--error)" font-size="11">2 跳命中关联</text>

          <line x1="173" y1="95" x2="308" y2="65" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-g)"/>
          <rect x="192" y="68" width="94" height="20" rx="5" fill="var(--surface)" stroke="var(--accent-line)"/>
          <text x="239" y="82" text-anchor="middle" fill="var(--accent)" font-size="10.5" font-weight="650">[:LOGIN_ON]</text>
          <line x1="512" y1="95" x2="392" y2="65" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-g)"/>
          <rect x="406" y="68" width="94" height="20" rx="5" fill="var(--surface)" stroke="var(--accent-line)"/>
          <text x="453" y="82" text-anchor="middle" fill="var(--accent)" font-size="10.5" font-weight="650">[:LOGIN_ON]</text>
          <line x1="173" y1="125" x2="308" y2="156" stroke="var(--control-line)" stroke-width="1.8" marker-end="url(#arr-g)"/>
          <rect x="192" y="131" width="94" height="20" rx="5" fill="var(--surface)" stroke="var(--line)"/>
          <text x="239" y="145" text-anchor="middle" fill="var(--muted)" font-size="10.5">[:TRANSFER]</text>
          <line x1="392" y1="156" x2="512" y2="125" stroke="var(--control-line)" stroke-width="1.8" marker-end="url(#arr-g)"/>
          <rect x="410" y="131" width="86" height="20" rx="5" fill="var(--surface)" stroke="var(--line)"/>
          <text x="453" y="145" text-anchor="middle" fill="var(--muted)" font-size="10.5">[:SETTLE]</text>`,
      },
    ];
    let idx = 0;

    function render() {
      const m = models[idx];
      root.innerHTML = `
        <div class="inline-visual-header">
          <span class="inline-visual-badge">交互图解</span>
          <h4>四类核心 NoSQL 数据模型与物理聚合结构</h4>
          <p>切换数据模型，对比键值、文档、宽列族与属性图各自的存储单元及最佳查询负载（代表引擎：${m.rep}）。</p>
        </div>
        <div class="ppf-panel is-stacked micro-panel">
          <div class="ppf-chart">
            <svg viewBox="0 0 680 218" role="img" aria-label="四类NoSQL数据模型结构示意图">${m.svg}</svg>
          </div>
          <div class="ppf-controls">
            <div class="button-row">
              ${models.map((item, i) => `<button type="button" class="button ${i === idx ? 'button-primary' : 'button-secondary'}" data-nosql="${i}" aria-pressed="${i === idx}">${item.name}</button>`).join('')}
            </div>
            <div class="ppf-explanation" aria-live="polite">适用场景：${m.scene}。${m.note}</div>
          </div>
        </div>`;

      root.querySelectorAll('[data-nosql]').forEach(btn => {
        btn.addEventListener('click', () => {
          idx = Number(btn.dataset.nosql);
          render();
        });
      });
    }
    render();
  }

  // Ch05: E-R 联系向关系模式转换规则推演
  function mountErMapping(root) {
    const cases = [
      {
        title: '1 : N 联系（并入 N 端）',
        tableCount: '2 张表（不新增关系表）',
        detail: '部门（1）— 辖属 — 员工（N）：将 1 端主键 dept_id 与联系属性 join_date 并入 N 端员工表作为外键，员工表主键仍为 emp_id。若强行独立建联系表，其主键也只能是 N 端主键 emp_id！',
        svg: `
          <rect x="28" y="42" width="96" height="42" rx="4" fill="var(--surface)" stroke="var(--heading)" stroke-width="1.6"/>
          <text x="76" y="68" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="680">部门</text>
          <polygon points="184,36 232,63 184,90 136,63" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
          <text x="184" y="68" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="680">辖属</text>
          <rect x="244" y="42" width="96" height="42" rx="4" fill="var(--surface)" stroke="var(--heading)" stroke-width="1.6"/>
          <text x="292" y="68" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="680">员工</text>
          <line x1="124" y1="63" x2="136" y2="63" stroke="var(--heading)" stroke-width="1.5"/>
          <line x1="232" y1="63" x2="244" y2="63" stroke="var(--heading)" stroke-width="1.5"/>
          <text x="130" y="53" fill="var(--accent)" font-size="12" font-weight="700">1</text>
          <text x="236" y="53" fill="var(--mv-c2)" font-size="12" font-weight="700">N</text>
          <text x="184" y="122" text-anchor="middle" fill="var(--muted)" font-size="12">最少转换表数：2 张</text>

          <rect x="372" y="24" width="280" height="58" rx="8" fill="var(--surface)" stroke="var(--line)" stroke-width="1.5"/>
          <text x="388" y="46" fill="var(--heading)" font-size="13" font-weight="700">Department（1 端保持原样）</text>
          <text x="388" y="68" fill="var(--accent)" font-size="12" font-weight="660">[PK] dept_id  |  dept_name</text>

          <rect x="372" y="98" width="280" height="72" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
          <text x="388" y="120" fill="var(--accent)" font-size="13" font-weight="700">Employee（N 端吸收 1 端主键）</text>
          <text x="388" y="142" fill="var(--heading)" font-size="12" font-weight="660">[PK] emp_id  |  emp_name</text>
          <text x="388" y="160" fill="var(--mv-c2)" font-size="12" font-weight="660">+ [FK] dept_id  |  + join_date</text>`,
      },
      {
        title: 'M : N 联系（必建新表）',
        tableCount: '3 张表（必须新建独立联系表）',
        detail: '订单（M）— 选购 — 商品（N）：无法并入任一端（否则产生多值非原子列），必须新建独立联系表 Order_Line，以两端主键组合 (order_id, prod_id) 为复合主键，并挂载数量和成交单价。',
        svg: `
          <rect x="28" y="42" width="96" height="42" rx="4" fill="var(--surface)" stroke="var(--heading)" stroke-width="1.6"/>
          <text x="76" y="68" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="680">订单</text>
          <polygon points="184,36 232,63 184,90 136,63" fill="var(--warning-soft)" stroke="var(--mv-c2)" stroke-width="1.6"/>
          <text x="184" y="68" text-anchor="middle" fill="var(--mv-c2)" font-size="12.5" font-weight="680">选购</text>
          <rect x="244" y="42" width="96" height="42" rx="4" fill="var(--surface)" stroke="var(--heading)" stroke-width="1.6"/>
          <text x="292" y="68" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="680">商品</text>
          <line x1="124" y1="63" x2="136" y2="63" stroke="var(--heading)" stroke-width="1.5"/>
          <line x1="232" y1="63" x2="244" y2="63" stroke="var(--heading)" stroke-width="1.5"/>
          <text x="128" y="53" fill="var(--mv-c2)" font-size="12" font-weight="700">M</text>
          <text x="236" y="53" fill="var(--mv-c2)" font-size="12" font-weight="700">N</text>
          <text x="184" y="122" text-anchor="middle" fill="var(--mv-c2)" font-size="12" font-weight="660">最少转换表数：2 + 1 = 3 张</text>

          <rect x="372" y="16" width="280" height="42" rx="7" fill="var(--surface)" stroke="var(--line)"/>
          <text x="388" y="42" fill="var(--heading)" font-size="12.2" font-weight="660">Orders([PK] order_id, order_date)</text>
          <rect x="372" y="66" width="280" height="42" rx="7" fill="var(--surface)" stroke="var(--line)"/>
          <text x="388" y="92" fill="var(--heading)" font-size="12.2" font-weight="660">Product([PK] prod_id, title)</text>
          <rect x="372" y="116" width="284" height="62" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.7"/>
          <text x="386" y="138" fill="var(--accent)" font-size="12.6" font-weight="700">新建联系表 Order_Line</text>
          <text x="386" y="158" fill="var(--heading)" font-size="11.4" font-weight="660">[PK,FK] (order_id, prod_id) | qty, price</text>`,
      },
      {
        title: '1 : 1 联系（优先并入完全参与端）',
        tableCount: '2 张表（可合并，外键加 UNIQUE）',
        detail: '员工（1，部分参与）— 管理 — 部门（1，每个部门必有一名经理完全参与）：将 emp_id 并入部门表作 manager_id 并加 UNIQUE + NOT NULL 约束，既不增新表又避免了大量员工行的空值。',
        svg: `
          <rect x="28" y="42" width="96" height="42" rx="4" fill="var(--surface)" stroke="var(--heading)" stroke-width="1.6"/>
          <text x="76" y="68" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="680">员工</text>
          <polygon points="184,36 232,63 184,90 136,63" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
          <text x="184" y="68" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="680">管理</text>
          <rect x="244" y="42" width="96" height="42" rx="4" fill="var(--surface)" stroke="var(--heading)" stroke-width="1.6"/>
          <text x="292" y="68" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="680">部门</text>
          <line x1="124" y1="63" x2="136" y2="63" stroke="var(--heading)" stroke-width="1.5"/>
          <line x1="232" y1="60" x2="244" y2="60" stroke="var(--accent)" stroke-width="1.8"/>
          <line x1="232" y1="66" x2="244" y2="66" stroke="var(--accent)" stroke-width="1.8"/>
          <text x="130" y="53" fill="var(--accent)" font-size="12" font-weight="700">1</text>
          <text x="236" y="53" fill="var(--accent)" font-size="12" font-weight="700">1</text>
          <text x="184" y="122" text-anchor="middle" fill="var(--muted)" font-size="12">双线代表部门端完全参与</text>

          <rect x="372" y="24" width="280" height="54" rx="8" fill="var(--surface)" stroke="var(--line)"/>
          <text x="388" y="46" fill="var(--heading)" font-size="13" font-weight="700">Employee</text>
          <text x="388" y="66" fill="var(--heading)" font-size="12">[PK] emp_id  |  emp_name</text>

          <rect x="372" y="94" width="284" height="76" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
          <text x="386" y="116" fill="var(--accent)" font-size="13" font-weight="700">Department（并入完全参与侧）</text>
          <text x="386" y="138" fill="var(--heading)" font-size="11.8">[PK] dept_id  |  dept_name</text>
          <text x="386" y="158" fill="var(--accent)" font-size="11.4" font-weight="670">+ [FK, UNIQUE] manager_id | term_date</text>`,
      },
      {
        title: '弱实体（双线框 + 复合标识键）',
        tableCount: '2 张表（弱实体主键含拥有者主键）',
        detail: '大楼（强实体）— 拥有 — 房间（弱实体，部分键 room_no 仅在同栋楼内唯一）：房间表主键必须由（building_id, room_no）联合构成，且 building_id 外键通常设 ON DELETE CASCADE。',
        svg: `
          <rect x="28" y="42" width="94" height="42" rx="4" fill="var(--surface)" stroke="var(--heading)" stroke-width="1.6"/>
          <text x="75" y="68" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="680">教学楼</text>
          <polygon points="182,36 230,63 182,90 134,63" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>
          <text x="182" y="68" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">拥有</text>
          <rect x="242" y="39" width="102" height="48" rx="4" fill="var(--surface)" stroke="var(--mv-c2)" stroke-width="1.6"/>
          <rect x="246" y="43" width="94" height="40" rx="2" fill="none" stroke="var(--mv-c2)" stroke-width="1.4"/>
          <text x="293" y="68" text-anchor="middle" fill="var(--mv-c2)" font-size="13" font-weight="700">教室(弱)</text>
          <line x1="122" y1="63" x2="134" y2="63" stroke="var(--heading)" stroke-width="1.5"/>
          <line x1="230" y1="60" x2="242" y2="60" stroke="var(--mv-c2)" stroke-width="1.8"/>
          <line x1="230" y1="66" x2="242" y2="66" stroke="var(--mv-c2)" stroke-width="1.8"/>
          <text x="182" y="122" text-anchor="middle" fill="var(--muted)" font-size="12">双线矩形与双线菱形表示标识依赖</text>

          <rect x="372" y="24" width="280" height="54" rx="8" fill="var(--surface)" stroke="var(--line)"/>
          <text x="388" y="46" fill="var(--heading)" font-size="13" font-weight="700">Building（拥有者强实体）</text>
          <text x="388" y="66" fill="var(--heading)" font-size="12">[PK] building_id  |  building_name</text>

          <rect x="372" y="94" width="280" height="76" rx="8" fill="var(--warning-soft)" stroke="var(--mv-c2)" stroke-width="1.6"/>
          <text x="388" y="116" fill="var(--mv-c2)" font-size="13" font-weight="700">Classroom（弱实体关系模式）</text>
          <text x="388" y="138" fill="var(--heading)" font-size="12" font-weight="670">[PK] ([FK] building_id, room_no)</text>
          <text x="388" y="158" fill="var(--muted)" font-size="11.8">ON DELETE CASCADE  |  seats_capacity</text>`,
      },
    ];
    let idx = 0;

    function render() {
      const c = cases[idx];
      root.innerHTML = `
        <div class="inline-visual-header">
          <span class="inline-visual-badge">交互图解</span>
          <h4>E-R 概念图向关系模式转换规则（最少表数与主键判定）</h4>
          <p>点击四类高频联系场景，左看 E-R 图元约束，右看落地关系模式的主键（PK）与外键（FK）结构。</p>
        </div>
        <div class="ppf-panel is-stacked micro-panel">
          <div class="ppf-chart">
            <svg viewBox="0 0 680 190" role="img" aria-label="E-R图转换为关系模式示意图">${c.svg}</svg>
          </div>
          <div class="ppf-controls">
            <div class="button-row">
              ${cases.map((item, i) => `<button type="button" class="button ${i === idx ? 'button-primary' : 'button-secondary'}" data-er="${i}" aria-pressed="${i === idx}">${item.title.split('（')[0]}</button>`).join('')}
            </div>
            <div class="ppf-explanation" aria-live="polite">${c.tableCount} — ${c.detail}</div>
          </div>
        </div>`;

      root.querySelectorAll('[data-er]').forEach(btn => {
        btn.addEventListener('click', () => {
          idx = Number(btn.dataset.er);
          render();
        });
      });
    }
    render();
  }

  // Ch06: 并发异常与崩溃恢复时序交互演练
  function mountIsolationMvcc(root) {
    const scenes = [
      {
        label: '脏读（W-R 未提交）',
        events: [
          { lane: 0, text: 't1: UPDATE A = 200（原值 100，未提交）', tone: 'warn' },
          { lane: 1, text: 't2: SELECT A → 读到未提交脏值 200', tone: 'err' },
          { lane: 0, text: 't3: ROLLBACK 回滚 → A 恢复为 100！', tone: 'warn' },
        ],
        guard: '防线：升级至 READ COMMITTED（读已提交）或遵守二级封锁协议（写加 X 锁至结束，读加瞬时 S 锁）。',
      },
      {
        label: '不可重复读（R-W-R 同行改值）',
        events: [
          { lane: 0, text: 't1: SELECT A → 第一次读得 100', tone: 'ok' },
          { lane: 1, text: 't2: UPDATE A = 200; COMMIT;', tone: 'warn' },
          { lane: 0, text: 't3: SELECT A → 同事务重读变成 200！', tone: 'err' },
        ],
        guard: '防线：升级至 REPEATABLE READ（可重复读 / 事务级快照 MVCC）或遵守三级封锁协议（读 S 锁保持至事务结束）。',
      },
      {
        label: '幻读（范围查询变行数）',
        events: [
          { lane: 0, text: 't1: SELECT COUNT(*) WHERE dept=1 → 5 行', tone: 'ok' },
          { lane: 1, text: 't2: INSERT 新员工(dept=1); COMMIT;', tone: 'warn' },
          { lane: 0, text: 't3: 同范围重查 → 变成 6 行（幻影行）！', tone: 'err' },
        ],
        guard: '防线：升级至 SERIALIZABLE（可串行化）或采用谓词锁／间隙锁（Gap / Next-Key Lock）锁住索引区间。',
      },
      {
        label: '丢失更新（后写覆先写）',
        events: [
          { lane: 0, text: 't1: 读余票 A=10；t2 也同时读旧值 A=10', tone: 'warn' },
          { lane: 0, text: 't2: T1 先写回 A=10-1=9 并提交', tone: 'ok' },
          { lane: 1, text: 't3: T2 基于旧值 10 写回 A=9（覆盖丢失!）', tone: 'err' },
        ],
        guard: '防线：遵守一级封锁协议（修改前加排他锁 X 锁保持至事务结束，如 SELECT ... FOR UPDATE）或乐观锁版本号 CAS 校验。',
      },
      {
        label: 'WAL 崩溃恢复（Redo vs Undo）',
        events: [
          { lane: 0, text: 'T1: &lt;START&gt; → W(A) → &lt;COMMIT&gt; 已刷盘', tone: 'ok' },
          { lane: 1, text: 'T2: &lt;START&gt; → W(B)（未 COMMIT 即崩溃）', tone: 'err' },
          { lane: 0, text: '重启恢复：T1 正向 REDO 重做；T2 反向 UNDO 撤销', tone: 'ok' },
        ],
        guard: 'WAL 先写日志铁律：日志记录必先于脏页刷盘；自最近 Checkpoint 扫描，有 COMMIT 者进 Redo 队列，无 COMMIT 者进 Undo 队列。',
      },
    ];
    let idx = 0;

    function render() {
      const s = scenes[idx];
      root.innerHTML = `
        <div class="inline-visual-header">
          <span class="inline-visual-badge">交互图解</span>
          <h4>并发异常时序对比与崩溃恢复判定</h4>
          <p>切换经典并发异常与崩溃场景，对比事务 T1 / T2 的交错读写时序及隔离级别／日志恢复机制。</p>
        </div>
        <div class="ppf-panel is-stacked micro-panel">
          <div class="ppf-chart">
            <svg viewBox="0 0 680 226" role="img" aria-label="并发事务异常与日志恢复时序图">
              <rect x="64" y="14" width="220" height="32" rx="7" fill="var(--accent-soft)" stroke="var(--accent-line)"/>
              <text x="174" y="35" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">事务 T1 时间线</text>
              <rect x="396" y="14" width="220" height="32" rx="7" fill="var(--surface-subtle)" stroke="var(--line)"/>
              <text x="506" y="35" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">事务 T2 时间线</text>
              <line x1="174" y1="46" x2="174" y2="212" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 4"/>
              <line x1="506" y1="46" x2="506" y2="212" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 4"/>
              ${s.events.map((ev, i) => {
                const y = 62 + i * 52;
                const x = ev.lane === 0 ? 18 : 350;
                const fill = ev.tone === 'err' ? 'var(--error-soft)' : ev.tone === 'warn' ? 'var(--warning-soft)' : 'var(--accent-soft)';
                const stroke = ev.tone === 'err' ? 'var(--error)' : ev.tone === 'warn' ? 'var(--mv-c2)' : 'var(--accent)';
                const textFill = ev.tone === 'err' ? 'var(--error)' : 'var(--heading)';
                return `
                  <rect x="${x}" y="${y}" width="312" height="38" rx="8" fill="var(--surface)"/>
                  <rect x="${x}" y="${y}" width="312" height="38" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
                  <text x="${x + 156}" y="${y + 24}" text-anchor="middle" fill="${textFill}" font-size="11.2" font-weight="650">${ev.text}</text>
                `;
              }).join('')}
            </svg>
          </div>
          <div class="ppf-controls">
            <div class="button-row">
              ${scenes.map((item, i) => `<button type="button" class="button ${i === idx ? 'button-primary' : 'button-secondary'}" data-tx="${i}" aria-pressed="${i === idx}">${item.label}</button>`).join('')}
            </div>
            <div class="ppf-explanation" aria-live="polite">${s.guard}</div>
          </div>
        </div>`;

      root.querySelectorAll('[data-tx]').forEach(btn => {
        btn.addEventListener('click', () => {
          idx = Number(btn.dataset.tx);
          render();
        });
      });
    }
    render();
  }

  // Ch07: 云服务责任共担矩阵与批流融合链路
  const renderCloudBigdata = () => wrapStatic(
    '云服务责任共担边界（IaaS / PaaS / SaaS）与大数据批流架构',
    '左图深色块为客户自管责任（数据与账号权限始终归客户），右图对比离线批处理重算与实时事件流处理双链路。',
    `<svg viewBox="0 0 680 264" role="img" aria-label="云服务责任共担与大数据批流处理架构图">
      <!-- Left: Cloud Responsibility -->
      <rect x="12" y="12" width="340" height="240" rx="10" fill="var(--surface)" stroke="var(--line)"/>
      <text x="182" y="34" text-anchor="middle" fill="var(--heading)" font-size="12.6" font-weight="700">IaaS / PaaS / SaaS 责任边界（青色＝客户管）</text>
      <text x="142" y="56" text-anchor="middle" fill="var(--muted)" font-size="11.5" font-weight="660">IaaS</text>
      <text x="222" y="56" text-anchor="middle" fill="var(--muted)" font-size="11.5" font-weight="660">PaaS</text>
      <text x="302" y="56" text-anchor="middle" fill="var(--muted)" font-size="11.5" font-weight="660">SaaS</text>
      ${[
        ['数据与权限', [1, 1, 1]],
        ['应用程序', [1, 1, 0]],
        ['数据库/运行库', [1, 0, 0]],
        ['操作系统 OS', [1, 0, 0]],
        ['虚拟化/硬件', [0, 0, 0]],
      ].map(([name, flags], r) => {
        const y = 66 + r * 35;
        return `
          <text x="22" y="${y + 19}" fill="var(--heading)" font-size="10.5" font-weight="620">${name}</text>
          ${flags.map((cust, c) => {
            const x = 108 + c * 80;
            return `
              <rect x="${x}" y="${y}" width="68" height="28" rx="5" fill="${cust ? 'var(--accent-soft)' : 'var(--surface-subtle)'}" stroke="${cust ? 'var(--accent)' : 'var(--line)'}"/>
              <text x="${x + 34}" y="${y + 18}" text-anchor="middle" fill="${cust ? 'var(--accent)' : 'var(--muted)'}" font-size="10.5" font-weight="660">${cust ? '客户负责' : '云商托管'}</text>
            `;
          }).join('')}
        `;
      }).join('')}

      <!-- Right: Batch & Stream -->
      <rect x="364" y="12" width="304" height="240" rx="10" fill="var(--surface)" stroke="var(--line)"/>
      <text x="516" y="34" text-anchor="middle" fill="var(--heading)" font-size="12.8" font-weight="700">大数据批处理与流处理双路径</text>

      <rect x="380" y="50" width="272" height="36" rx="7" fill="var(--surface-subtle)" stroke="var(--line)"/>
      <text x="516" y="73" text-anchor="middle" fill="var(--heading)" font-size="11.8" font-weight="650">日志采集 / CDC 变更 / 消息队列接入</text>

      <rect x="380" y="100" width="272" height="62" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
      <text x="516" y="122" text-anchor="middle" fill="var(--accent)" font-size="12.2" font-weight="700">实时流处理（无界事件流 · 秒级延迟）</text>
      <text x="516" y="144" text-anchor="middle" fill="var(--heading)" font-size="11">事件时间 + 水位线窗口 + 检查点幂等输出</text>

      <rect x="380" y="174" width="272" height="64" rx="8" fill="var(--warning-soft)" stroke="var(--mv-c2)"/>
      <text x="516" y="196" text-anchor="middle" fill="var(--mv-c2)" font-size="12.2" font-weight="700">离线批处理（有界历史集 · 高吞吐重算）</text>
      <text x="516" y="218" text-anchor="middle" fill="var(--heading)" font-size="11">HDFS / Parquet 列存 → MapReduce / Spark</text>
    </svg>`
  );

  // Ch08: 分布式 2PC 与 TiDB (NewSQL) 存算分离交互图
  function mount2pcTidb(root) {
    const views = [
      {
        label: '① 2PC 全票提交',
        note: '阶段 1（准备投票）：协调者向所有参与者发送 Prepare，各节点写妥本地 Undo/Redo 日志后返回 Vote Yes；阶段 2（提交执行）：仅当全部参与者均返回 Yes，协调者才写全局提交日志并广播 Global Commit。',
        svg: `
          <defs><marker id="arr-2pc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--accent)"/></marker></defs>
          <rect x="28" y="14" width="184" height="36" rx="8" fill="var(--accent)"/><text x="120" y="37" text-anchor="middle" fill="var(--accent-on)" font-size="12.2" font-weight="700">事务协调者 Coordinator</text>
          <rect x="248" y="14" width="184" height="36" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="340" y="37" text-anchor="middle" fill="var(--accent)" font-size="12.2" font-weight="680">参与者节点 A（分片 1）</text>
          <rect x="468" y="14" width="184" height="36" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="560" y="37" text-anchor="middle" fill="var(--accent)" font-size="12.2" font-weight="680">参与者节点 B（分片 2）</text>
          <line x1="120" y1="50" x2="120" y2="204" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 4"/>
          <line x1="340" y1="50" x2="340" y2="204" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 4"/>
          <line x1="560" y1="50" x2="560" y2="204" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 4"/>
          <rect x="218" y="56" width="244" height="22" rx="6" fill="var(--surface)" stroke="var(--line)"/>
          <text x="340" y="71" text-anchor="middle" fill="var(--heading)" font-size="11.5" font-weight="650">阶段 1a：广播 Prepare 询问能否就绪</text>
          <line x1="124" y1="84" x2="554" y2="84" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-2pc)"/>
          <rect x="166" y="100" width="348" height="22" rx="6" fill="var(--surface)" stroke="var(--accent-line)"/>
          <text x="340" y="115" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="680">阶段 1b：A 投 Yes + B 投 Yes（本地日志已刷盘）</text>
          <line x1="554" y1="128" x2="126" y2="128" stroke="var(--accent)" stroke-width="2" marker-end="url(#arr-2pc)"/>
          <rect x="160" y="146" width="360" height="22" rx="6" fill="var(--surface)" stroke="var(--accent)"/>
          <text x="340" y="161" text-anchor="middle" fill="var(--heading)" font-size="11.5" font-weight="700">阶段 2：全票通过 → 广播 Global Commit 提交释锁</text>
          <line x1="124" y1="175" x2="554" y2="175" stroke="var(--accent)" stroke-width="2.2" marker-end="url(#arr-2pc)"/>`,
      },
      {
        label: '② 2PC 一票否决回滚',
        note: '原子性一票否决原则：只要有任意一个参与者返回 Vote No 或等待响应超时，协调者立即裁决全局中止，向全体参与者广播 Global Abort 执行本地回滚。',
        svg: `
          <defs><marker id="arr-abort" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1l8 4-8 4z" fill="var(--error)"/></marker></defs>
          <rect x="28" y="14" width="184" height="36" rx="8" fill="var(--heading)"/><text x="120" y="37" text-anchor="middle" fill="var(--surface)" font-size="12.2" font-weight="700">事务协调者 Coordinator</text>
          <rect x="248" y="14" width="184" height="36" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="340" y="37" text-anchor="middle" fill="var(--accent)" font-size="12.2" font-weight="680">参与者 A（投 Yes）</text>
          <rect x="468" y="14" width="184" height="36" rx="8" fill="var(--error-soft)" stroke="var(--error)"/><text x="560" y="37" text-anchor="middle" fill="var(--error)" font-size="11.8" font-weight="700">参与者 B（约束失败投 No）</text>
          <line x1="120" y1="50" x2="120" y2="204" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 4"/>
          <line x1="340" y1="50" x2="340" y2="204" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 4"/>
          <line x1="560" y1="50" x2="560" y2="204" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 4"/>
          <rect x="256" y="56" width="168" height="22" rx="6" fill="var(--surface)" stroke="var(--line)"/>
          <text x="340" y="71" text-anchor="middle" fill="var(--heading)" font-size="11.5" font-weight="650">阶段 1a：广播 Prepare</text>
          <line x1="124" y1="84" x2="554" y2="84" stroke="var(--control-line)" stroke-width="2"/>
          <rect x="150" y="100" width="380" height="22" rx="6" fill="var(--surface)" stroke="var(--error-line)"/>
          <text x="340" y="115" text-anchor="middle" fill="var(--error)" font-size="11.4" font-weight="700">阶段 1b：A 返回 Yes，但 B 冲突返回 Vote No（或超时）</text>
          <line x1="554" y1="128" x2="126" y2="128" stroke="var(--error)" stroke-width="2" marker-end="url(#arr-abort)"/>
          <rect x="142" y="146" width="396" height="22" rx="6" fill="var(--surface)" stroke="var(--error)"/>
          <text x="340" y="161" text-anchor="middle" fill="var(--error)" font-size="11.4" font-weight="700">阶段 2：一票否决 → 广播 Global Abort，A 用 Undo 回滚</text>
          <line x1="124" y1="175" x2="554" y2="175" stroke="var(--error)" stroke-width="2.2" marker-end="url(#arr-abort)"/>`,
      },
      {
        label: '③ NewSQL (TiDB) 存算分离',
        note: 'TiDB Server 无状态负责 SQL 解析优化，PD 负责全局单调时间戳 TSO 与 Region 负载均衡，底层 TiKV 行存（Raft 强一致）服务 OLTP、TiFlash 列存副本服务 OLAP，构成 HTAP。',
        svg: `
          <rect x="32" y="18" width="412" height="58" rx="9" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
          <text x="238" y="42" text-anchor="middle" fill="var(--accent)" font-size="13.5" font-weight="700">TiDB Server 集群（无状态 SQL 计算层）</text>
          <text x="238" y="62" text-anchor="middle" fill="var(--heading)" font-size="11.5">兼容 MySQL 协议 · 词法语法解析 · CBO 分布式计划与算子下推</text>

          <rect x="464" y="18" width="184" height="58" rx="9" fill="var(--warning-soft)" stroke="var(--mv-c2)" stroke-width="1.6"/>
          <text x="556" y="42" text-anchor="middle" fill="var(--mv-c2)" font-size="13.5" font-weight="700">PD 调度中心</text>
          <text x="556" y="62" text-anchor="middle" fill="var(--heading)" font-size="11.5">全局 TSO 授时 + Region 路由</text>

          <rect x="32" y="106" width="380" height="88" rx="9" fill="var(--surface)" stroke="var(--accent-line)" stroke-width="1.6"/>
          <text x="222" y="132" text-anchor="middle" fill="var(--heading)" font-size="13.5" font-weight="700">TiKV 分布式行存引擎（服务高并发 OLTP）</text>
          <text x="222" y="154" text-anchor="middle" fill="var(--text)" font-size="11.8">按 Key 范围切分 Region · Multi-Raft 多副本共识容灾</text>
          <text x="222" y="174" text-anchor="middle" fill="var(--muted)" font-size="11.5">支持分布式 ACID 事务与 MVCC 快照读</text>

          <rect x="432" y="106" width="216" height="88" rx="9" fill="var(--surface-subtle)" stroke="var(--line)" stroke-width="1.5"/>
          <text x="540" y="132" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">TiFlash 列存副本（OLAP）</text>
          <text x="540" y="154" text-anchor="middle" fill="var(--text)" font-size="11.5">Raft Learner 异步实时同步</text>
          <text x="540" y="174" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="660">HTAP 事务与分析物理隔离</text>`,
      },
    ];
    let idx = 0;

    function render() {
      const v = views[idx];
      root.innerHTML = `
        <div class="inline-visual-header">
          <span class="inline-visual-badge">交互图解</span>
          <h4>分布式两阶段提交（2PC）与 NewSQL 架构拆解</h4>
          <p>切换标签查看 2PC 准备／提交全流程、一票否决回滚机制以及 TiDB 存算分离 HTAP 组件分工。</p>
        </div>
        <div class="ppf-panel is-stacked micro-panel">
          <div class="ppf-chart">
            <svg viewBox="0 0 680 214" role="img" aria-label="两阶段提交协议与TiDB架构图">${v.svg}</svg>
          </div>
          <div class="ppf-controls">
            <div class="button-row">
              ${views.map((item, i) => `<button type="button" class="button ${i === idx ? 'button-primary' : 'button-secondary'}" data-d8="${i}" aria-pressed="${i === idx}">${item.label}</button>`).join('')}
            </div>
            <div class="ppf-explanation" aria-live="polite">${v.note}</div>
          </div>
        </div>`;

      root.querySelectorAll('[data-d8]').forEach(btn => {
        btn.addEventListener('click', () => {
          idx = Number(btn.dataset.d8);
          render();
        });
      });
    }
    render();
  }

  // Ch09: 1:N 多表联查粒度放大陷阱 & 停车场并发防重入架构
  const renderCaseGrain = () => wrapStatic(
    '多表 1:N 联查粒度放大陷阱（Fan-out）与停车场状态／流水双轨防重',
    '左图展示订单头联查 3 条明细后直接 COUNT(o.id) 为何虚增为 3 笔；右图展示入场事务如何用行锁与条件唯一索引杜绝一车位双占。',
    `<svg viewBox="0 0 680 250" role="img" aria-label="SQL多表连接粒度放大陷阱与停车场并发事务设计图">
      <!-- Left: Fan-out Trap -->
      <rect x="14" y="12" width="322" height="226" rx="10" fill="var(--surface)" stroke="var(--line)"/>
      <text x="175" y="35" text-anchor="middle" fill="var(--heading)" font-size="12.6" font-weight="700">1:N 连接粒度放大陷阱（1 单含 3 明细）</text>

      <rect x="22" y="48" width="306" height="54" rx="7" fill="var(--surface-subtle)" stroke="var(--line)"/>
      <text x="175" y="69" text-anchor="middle" fill="var(--heading)" font-size="10.5" font-weight="650">JOIN 后展开 3 行：(ORD_1,A) (ORD_1,B) (ORD_1,C)</text>
      <text x="175" y="90" text-anchor="middle" fill="var(--muted)" font-size="10.6">结果集粒度已下沉至「明细行」而非「订单头」</text>

      <rect x="26" y="114" width="298" height="50" rx="7" fill="var(--error-soft)" stroke="var(--error)"/>
      <text x="175" y="135" text-anchor="middle" fill="var(--error)" font-size="11.8" font-weight="700">错误写法：COUNT(o.id) = 3（虚增翻倍！）</text>
      <text x="175" y="153" text-anchor="middle" fill="var(--error)" font-size="11">无单客户用 INNER JOIN 还会直接整行丢失</text>

      <rect x="26" y="174" width="298" height="52" rx="7" fill="var(--accent-soft)" stroke="var(--accent)"/>
      <text x="175" y="195" text-anchor="middle" fill="var(--accent)" font-size="11.8" font-weight="700">正确写法：COUNT(DISTINCT o.id) = 1</text>
      <text x="175" y="214" text-anchor="middle" fill="var(--heading)" font-size="10.8">配 LEFT JOIN + COALESCE(SUM(...), 0) 保留零单行</text>

      <!-- Right: Parking Dual-Table & Lock -->
      <rect x="350" y="12" width="316" height="226" rx="10" fill="var(--surface)" stroke="var(--line)"/>
      <text x="508" y="35" text-anchor="middle" fill="var(--heading)" font-size="12.6" font-weight="700">智慧停车场：状态表 + 流水表原子事务</text>

      <rect x="364" y="48" width="138" height="62" rx="7" fill="var(--surface-subtle)" stroke="var(--accent-line)"/>
      <text x="433" y="70" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">parking_spot</text>
      <text x="433" y="88" text-anchor="middle" fill="var(--text)" font-size="11">spot_id (PK)</text>
      <text x="433" y="103" text-anchor="middle" fill="var(--muted)" font-size="10.8">status: FREE/BUSY</text>

      <rect x="514" y="48" width="138" height="62" rx="7" fill="var(--surface-subtle)" stroke="var(--accent-line)"/>
      <text x="583" y="70" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">parking_record</text>
      <text x="583" y="88" text-anchor="middle" fill="var(--text)" font-size="11">record_id, spot_id</text>
      <text x="583" y="103" text-anchor="middle" fill="var(--muted)" font-size="10.8">in_time, out_time, fee</text>

      <rect x="364" y="122" width="288" height="104" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
      <text x="508" y="144" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">入场开单防并发双占三步闭环</text>
      <text x="376" y="166" fill="var(--heading)" font-size="11">1. BEGIN 并 SELECT ... FOR UPDATE 锁车位行</text>
      <text x="376" y="186" fill="var(--heading)" font-size="11">2. 校验 status='FREE' 且该车无在场记录</text>
      <text x="376" y="206" fill="var(--heading)" font-size="11">3. 写流水 + 改 BUSY + 条件唯一索引兜底</text>
    </svg>`
  );

  const registry = {
    'db-three-schema': mountThreeSchema,
    'db-rel-algebra': mountRelAlgebra,
    'db-normal-forms': mountNormalForms,
    'db-sql-pipeline': mountSqlPipeline,
    'db-nosql-quadrant': mountNosqlModels,
    'db-er-mapping': mountErMapping,
    'db-isolation-mvcc': mountIsolationMvcc,
    'db-cloud-bigdata': c => { c.innerHTML = renderCloudBigdata(); },
    'db-2pc-tidb': mount2pcTidb,
    'db-case-grain': c => { c.innerHTML = renderCaseGrain(); },
  };

  function init() {
    document.querySelectorAll('[data-micro-visual^="db-"]').forEach(container => {
      const fn = registry[container.dataset.microVisual];
      if (fn) fn(container);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
