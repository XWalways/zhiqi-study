const reportBlock = /^<!-- interview-updater:csdn-style:start -->\r?\n[\s\S]*?^<!-- interview-updater:csdn-style:end -->[ \t]*$/m;

export function proposalContent(markdown) {
  return markdown.replace(reportBlock, '').trim();
}

export function updateStyleReport(markdown, report) {
  const section = [
    '<!-- interview-updater:csdn-style:start -->',
    '## CSDN 写作体检',
    '',
    report,
    '<!-- interview-updater:csdn-style:end -->',
  ].join('\n');
  if (reportBlock.test(markdown)) return markdown.replace(reportBlock, () => section);
  const gap = markdown && !markdown.endsWith('\n\n') ? (markdown.endsWith('\n') ? '\n' : '\n\n') : '';
  return markdown + gap + section + '\n';
}
