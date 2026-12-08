export function readExamples(markdown, file) {
  const examples = new Map();
  for (const entry of markdown.split(/^## /m).slice(1)) {
    const id = entry.slice(0, entry.indexOf('\n')).trim();
    const fences = [...entry.matchAll(/^~~~(python|cpp|text)\r?\n([\s\S]*?)^~~~\s*$/gm)];
    const blocks = new Map(Array.from(fences,
      ([, language, content]) => [language, content.trimEnd()]));
    if (!/^ds-[a-z\d-]+$/.test(id) || examples.has(id) || fences.length !== 3 || blocks.size !== 3 || [...blocks.values()].some(code => !code)) {
      throw new Error(`Invalid data structures example in ${file}: ${id}`);
    }
    examples.set(id, { python: blocks.get('python'), cpp: blocks.get('cpp'), output: blocks.get('text') });
  }
  return examples;
}

export function attachExamples(lessons, questions, examples, escapeHtml) {
  for (const section of lessons.sections) {
    if (!examples.has(section.id)) continue;
    const example = examples.get(section.id);
    section.bodyHtml += `<section class="ds-code-example" aria-label="双语言代码演示"><h4>代码演示</h4>
<details open><summary>Python</summary><pre><code class="language-python">${escapeHtml(example.python)}</code></pre></details>
<details><summary>C++</summary><pre><code class="language-cpp">${escapeHtml(example.cpp)}</code></pre></details>
<h5>运行结果</h5><pre>${escapeHtml(example.output)}</pre></section>`;
    examples.delete(section.id);
  }
  for (const question of questions) {
    if (question.type !== 'case') continue;
    const example = examples.get(question.id);
    if (!example) throw new Error(`Missing Python and C++ for ${question.id}`);
    question.solutionExamples = example;
    examples.delete(question.id);
  }
  if (examples.size) throw new Error(`Unused data structures examples: ${[...examples.keys()].join(', ')}`);
}
