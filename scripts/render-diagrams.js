const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const pumlPath = path.join(root, 'bonus/diagrams/sequence-flows.puml');
const puml = fs.readFileSync(pumlPath, 'utf8');
const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char]);

function wrap(value, width = 38) {
  const lines = [];
  for (const sourceLine of String(value).split(/\n/)) {
    let line = '';
    for (const word of sourceLine.split(/\s+/)) {
      if (line && `${line} ${word}`.length > width) { lines.push(line); line = word; }
      else line += `${line ? ' ' : ''}${word}`;
    }
    lines.push(line || ' ');
  }
  return lines;
}

function sequenceSvg(section, outputName) {
  const participantLines = section.split('\n').filter((line) => /^(actor|boundary|control|database|entity|participant)\s/.test(line.trim()));
  const participants = [];
  const aliases = new Map();
  for (const raw of participantLines) {
    const line = raw.trim();
    const match = line.match(/^(\w+)\s+(?:"([^"]+)"|(\w+))(?:\s+as\s+(?:"([^"]+)"|(\w+)))?/);
    if (!match) continue;
    const kind = match[1];
    const firstLabel = match[2] || match[3];
    const lastLabel = match[4] || match[5];
    const alias = match[2] ? (match[5] || firstLabel) : (match[3] || firstLabel);
    const label = match[2] ? firstLabel : (match[4] || firstLabel);
    if (aliases.has(alias)) continue;
    const participant = { kind, alias, label };
    aliases.set(alias, participant);
    participants.push(participant);
  }
  const title = (section.match(/^title\s+(.+)$/m) || [,''])[1].trim();
  const rows = [];
  for (const raw of section.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith("'") || line.startsWith('skinparam') || line.startsWith('@') || line.startsWith('title ')) continue;
    const branch = line.match(/^(alt|opt|else)\s*(.*)$/);
    if (branch) { rows.push({ type: 'branch', label: `${branch[1].toUpperCase()}${branch[2] ? ` · ${branch[2]}` : ''}` }); continue; }
    if (line === 'end') { rows.push({ type: 'branch-end', label: 'END BRANCH' }); continue; }
    const message = line.match(/^(\w+)\s+(--?>)\s+(\w+)\s*:\s*(.*)$/);
    if (message && aliases.has(message[1]) && aliases.has(message[3])) rows.push({ type: 'message', from: message[1], arrow: message[2], to: message[3], label: message[4] });
  }

  const count = Math.max(participants.length, 2);
  const gap = 184;
  const width = Math.max(980, 120 + count * gap);
  const left = (width - (count - 1) * gap) / 2;
  const xs = new Map(participants.map((participant, index) => [participant.alias, left + index * gap]));
  let y = 152;
  const layout = rows.map((row) => {
    if (row.type !== 'message') { const item = { ...row, y, height: 42 }; y += 54; return item; }
    const lines = wrap(row.label, 40);
    const height = Math.max(60, 42 + lines.length * 17);
    const item = { ...row, y, height, lines };
    y += height;
    return item;
  });
  const height = y + 60;
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    '<defs><marker id="solid" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M0 0L10 4L0 8z" fill="#334155"/></marker><marker id="reply" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M1 1L9 4L1 7" fill="none" stroke="#334155" stroke-width="1.5"/></marker></defs>',
    `<rect width="100%" height="100%" fill="#fff"/><text x="${width / 2}" y="32" text-anchor="middle" font-family="Arial,sans-serif" font-size="21" font-weight="700" fill="#0f172a">${escape(title)}</text>`];
  const colors = { actor: '#dbeafe', boundary: '#bfdbfe', control: '#dcfce7', database: '#ede9fe', entity: '#fee2e2', participant: '#f1f5f9' };
  for (const participant of participants) {
    const x = xs.get(participant.alias);
    const boxWidth = 156;
    out.push(`<line x1="${x}" y1="112" x2="${x}" y2="${height - 24}" stroke="#94a3b8" stroke-dasharray="5 6"/>`);
    out.push(`<rect x="${x - boxWidth / 2}" y="58" width="${boxWidth}" height="54" rx="9" fill="${colors[participant.kind] || '#f1f5f9'}" stroke="#334155" stroke-width="1.5"/>`);
    out.push(`<text x="${x}" y="80" text-anchor="middle" font-family="Arial,sans-serif" font-size="10" font-weight="700" fill="#475569">${escape(participant.kind.toUpperCase())}</text>`);
    out.push(`<text x="${x}" y="100" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" fill="#0f172a">${escape(participant.label)}</text>`);
  }
  for (const row of layout) {
    if (row.type === 'branch' || row.type === 'branch-end') {
      const fill = row.type === 'branch' ? '#fef3c7' : '#f1f5f9';
      out.push(`<rect x="36" y="${row.y}" width="${width - 72}" height="34" rx="6" fill="${fill}" stroke="#cbd5e1"/>`);
      out.push(`<text x="50" y="${row.y + 22}" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#334155">${escape(row.label)}</text>`);
      continue;
    }
    const x1 = xs.get(row.from); const x2 = xs.get(row.to); const mid = (x1 + x2) / 2;
    const lineY = row.y + 14;
    if (x1 === x2) {
      out.push(`<path d="M${x1} ${lineY} C${x1 + 75} ${lineY},${x1 + 75} ${lineY + 28},${x1} ${lineY + 28}" fill="none" stroke="#334155" stroke-width="1.6" marker-end="url(#${row.arrow === '-->' ? 'reply' : 'solid'})"/>`);
    } else {
      out.push(`<line x1="${x1}" y1="${lineY}" x2="${x2}" y2="${lineY}" stroke="#334155" stroke-width="1.6" ${row.arrow === '-->' ? 'stroke-dasharray="6 4"' : ''} marker-end="url(#${row.arrow === '-->' ? 'reply' : 'solid'})"/>`);
    }
    const maxWidth = Math.min(width - 80, Math.max(180, Math.abs(x2 - x1) - 24));
    const labelY = row.y + 35;
    const labelH = row.lines.length * 16 + 8;
    out.push(`<rect x="${mid - maxWidth / 2}" y="${labelY - 13}" width="${maxWidth}" height="${labelH}" rx="4" fill="#fff" opacity=".97"/>`);
    out.push(`<text x="${mid}" y="${labelY}" text-anchor="middle" font-family="Arial,sans-serif" font-size="12" fill="#1e293b">${row.lines.map((text, i) => `<tspan x="${mid}" dy="${i ? 16 : 0}">${escape(text)}</tspan>`).join('')}</text>`);
  }
  out.push('</svg>');
  fs.writeFileSync(path.join(root, 'bonus/diagrams', outputName), out.join('\n'));
}

function renderSequences() {
  const starts = [...puml.matchAll(/@startuml/g)];
  let previousEnd = 0;
  for (const start of starts) {
    const contents = puml.slice(start.index + start[0].length, puml.indexOf('@enduml', start.index));
    const between = puml.slice(previousEnd, start.index);
    const comment = between.match(/'\s*([^\r\n]+)/);
    const explicitTitle = (contents.match(/^title\s+(.+)$/m) || [,''])[1].trim();
    let base = comment?.[1].trim().replace(/\.md$/, '').replace(/\s+/g, '-').toLowerCase();
    if (!base || base.startsWith('admin-diagrams')) {
      const panel = explicitTitle.match(/^(13[a-e])\s*-\s*(.+)$/i);
      if (panel) base = `13-admin-${panel[2].trim().replace(/^admin\s+/i, '').toLowerCase().replace(/\s+/g, '-')}`;
    }
    if (!base) continue;
    const title = explicitTitle || `Sequence ${base.slice(0, 2)} — ${base.slice(3).replace(/-/g, ' ')}`;
    sequenceSvg(`${contents}\ntitle ${title}`, `${base}.svg`);
    const end = puml.indexOf('@enduml', start.index);
    previousEnd = end + '@enduml'.length;
  }
}

function parseErds() {
  const markdown = fs.readFileSync(path.join(root, 'db/ERD.md'), 'utf8');
  const sections = [...markdown.matchAll(/^##\s+([1-5])\.\s+(.+)$/gm)];
  return sections.map((match, index) => {
    const end = sections[index + 1]?.index ?? markdown.length;
    const text = markdown.slice(match.index, end);
    const code = (text.match(/```mermaid\r?\n([\s\S]*?)```/) || [,''])[1];
    const entities = []; const relations = [];
    let current;
    for (const raw of code.split('\n')) {
      const line = raw.trim();
      const entity = line.match(/^([A-Z][A-Z0-9_]*)\s*\{$/);
      if (entity) { current = { name: entity[1], fields: [] }; entities.push(current); continue; }
      if (line === '}') { current = null; continue; }
      if (current) {
        const field = line.match(/^([\w]+)\s+(.+)$/);
        if (field) current.fields.push(`${field[1]}  ${field[2]}`);
        continue;
      }
      const relation = line.match(/^([A-Z][A-Z0-9_]*)\s+([|o{}]+)--([|o{}]+)\s+([A-Z][A-Z0-9_]*)\s*:\s*(.+)$/);
      if (relation) relations.push({ from: relation[1], fromCard: relation[2], toCard: relation[3], to: relation[4], label: relation[5].replaceAll('_', ' ') });
    }
    return { number: match[1], title: match[2], entities, relations };
  });
}

const placements = {
  '1': { USERS: [80, 240], OAUTH_ACCOUNTS: [570, 80], PASSWORD_RESET_TOKENS: [570, 330], ADDRESSES: [570, 590] },
  '2': { BRANDS: [60, 70], CATEGORIES: [60, 400], USERS: [60, 760], PRODUCTS: [500, 300], PRODUCT_IMAGES: [990, 70], VARIANTS: [990, 260], REVIEWS: [990, 450], RATINGS: [990, 650] },
  '3': { USERS: [60, 140], CARTS: [480, 130], CART_ITEMS: [940, 130], VARIANTS: [480, 450] },
  '4': { USERS: [50, 180], ORDERS: [460, 150], ORDER_ITEMS: [990, 90], ORDER_STATUS_HISTORY: [990, 410], VARIANTS: [460, 570] },
  '5': { USERS: [50, 120], DISCOUNTS: [450, 70], ORDERS: [970, 90], DISCOUNT_REDEMPTIONS: [450, 480], LOYALTY_POINTS: [970, 500] }
};

function erdSvg(diagram) {
  const width = diagram.number === '2' ? 1480 : 1400;
  const height = diagram.number === '2' ? 1100 : 920;
  const cardWidth = 340;
  const positions = placements[diagram.number];
  const entities = new Map(diagram.entities.map((entity) => [entity.name, { ...entity, x: positions[entity.name]?.[0] ?? 60, y: positions[entity.name]?.[1] ?? 100, h: 48 + entity.fields.length * 27 }]));
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    '<defs><marker id="fk" markerWidth="9" markerHeight="8" refX="8" refY="4" orient="auto"><path d="M0 0L9 4L0 8z" fill="#64748b"/></marker></defs>',
    `<rect width="100%" height="100%" fill="#f8fafc"/><text x="${width / 2}" y="34" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" font-weight="700" fill="#0f172a">${escape(diagram.number)}. ${escape(diagram.title)}</text>`];
  for (const relation of diagram.relations) {
    const source = entities.get(relation.from); const target = entities.get(relation.to);
    if (!source || !target) continue;
    let x1, y1, x2, y2, d;
    if (source === target) {
      x1 = source.x + cardWidth; y1 = source.y + 55;
      x2 = source.x + cardWidth; y2 = source.y + 85;
      d = `M${x1} ${y1} C${x1 + 100} ${y1},${x1 + 100} ${y2},${x2} ${y2}`;
    } else if (target.x >= source.x + cardWidth - 2) {
      x1 = source.x + cardWidth; y1 = source.y + source.h / 2;
      x2 = target.x; y2 = target.y + target.h / 2;
      const mid = (x1 + x2) / 2;
      d = `M${x1} ${y1} L${mid} ${y1} L${mid} ${y2} L${x2} ${y2}`;
    } else if (target.y >= source.y + source.h - 2) {
      x1 = source.x + cardWidth / 2; y1 = source.y + source.h;
      x2 = target.x + cardWidth / 2; y2 = target.y;
      const mid = (y1 + y2) / 2;
      d = `M${x1} ${y1} L${x1} ${mid} L${x2} ${mid} L${x2} ${y2}`;
    } else {
      x1 = source.x; y1 = source.y + source.h / 2;
      x2 = target.x + cardWidth; y2 = target.y + target.h / 2;
      const mid = (x1 + x2) / 2;
      d = `M${x1} ${y1} L${mid} ${y1} L${mid} ${y2} L${x2} ${y2}`;
    }
    out.push(`<path d="${d}" fill="none" stroke="#64748b" stroke-width="1.7" marker-end="url(#fk)"/>`);
    const lx = source === target ? x1 + 100 : (x1 + x2) / 2;
    const ly = source === target ? (y1 + y2) / 2 - 7 : (y1 + y2) / 2 - 7;
    out.push(`<rect x="${lx - 90}" y="${ly - 13}" width="180" height="20" rx="4" fill="#fff" stroke="#cbd5e1"/><text x="${lx}" y="${ly + 1}" text-anchor="middle" font-family="Arial,sans-serif" font-size="10" fill="#334155">${escape(`${relation.fromCard}  ${relation.label}  ${relation.toCard}`)}</text>`);
  }
  for (const entity of entities.values()) {
    out.push(`<rect x="${entity.x}" y="${entity.y}" width="${cardWidth}" height="${entity.h}" rx="9" fill="#fff" stroke="#334155" stroke-width="1.7"/>`);
    out.push(`<path d="M${entity.x + 9} ${entity.y} H${entity.x + cardWidth - 9} Q${entity.x + cardWidth} ${entity.y} ${entity.x + cardWidth} ${entity.y + 9} V${entity.y + 44} H${entity.x} V${entity.y + 9} Q${entity.x} ${entity.y} ${entity.x + 9} ${entity.y}" fill="#dbeafe"/>`);
    out.push(`<text x="${entity.x + 14}" y="${entity.y + 29}" font-family="Arial,sans-serif" font-size="16" font-weight="700" fill="#1e3a8a">${escape(entity.name)}</text>`);
    entity.fields.forEach((field, index) => out.push(`<text x="${entity.x + 15}" y="${entity.y + 67 + index * 27}" font-family="Arial,sans-serif" font-size="12" fill="#1e293b">${escape(field)}</text>`));
  }
  out.push(`<text x="36" y="${height - 24}" font-family="Arial,sans-serif" font-size="11" fill="#64748b">PK = primary key · UK = unique · FK = foreign key · Nullable fields are optional</text></svg>`);
  fs.writeFileSync(path.join(root, `db/ERD-0${diagram.number}.svg`), out.join('\n'));
}

function renderErds() { for (const diagram of parseErds()) erdSvg(diagram); }

function architectureSvg(file, title, nodes, edges) {
  const width = 1360; const height = 760; const nodeWidth = 230; const nodeHeight = 82;
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    '<defs><marker id="arch-arrow" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M0 0L10 4L0 8z" fill="#334155"/></marker></defs>',
    `<rect width="100%" height="100%" fill="#f8fafc"/><text x="${width / 2}" y="38" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" font-weight="700" fill="#0f172a">${escape(title)}</text>`];
  const byId = new Map(nodes.map((node) => [node.id, node]));
  for (const edge of edges) {
    const from = byId.get(edge.from); const to = byId.get(edge.to);
    const cx1 = from.x + nodeWidth / 2; const cy1 = from.y + nodeHeight / 2;
    const cx2 = to.x + nodeWidth / 2; const cy2 = to.y + nodeHeight / 2;
    const horizontal = Math.abs(cx2 - cx1) > Math.abs(cy2 - cy1);
    const direction = horizontal ? Math.sign(cx2 - cx1) : Math.sign(cy2 - cy1);
    const x1 = horizontal ? from.x + (direction > 0 ? nodeWidth : 0) : cx1;
    const y1 = horizontal ? cy1 : from.y + (direction > 0 ? nodeHeight : 0);
    const x2 = horizontal ? to.x + (direction > 0 ? 0 : nodeWidth) : cx2;
    const y2 = horizontal ? cy2 : to.y + (direction > 0 ? 0 : nodeHeight);
    const path = horizontal
      ? `M${x1} ${y1} L${x2} ${y2}`
      : `M${x1} ${y1} L${x2} ${y2}`;
    out.push(`<path d="${path}" fill="none" stroke="#475569" stroke-width="1.8" marker-end="url(#arch-arrow)"/>`);
    if (edge.label) {
      const lx = (x1 + x2) / 2; const ly = (y1 + y2) / 2 - 5;
      out.push(`<rect x="${lx - 70}" y="${ly - 14}" width="140" height="20" rx="4" fill="#fff" stroke="#cbd5e1"/><text x="${lx}" y="${ly}" text-anchor="middle" font-family="Arial,sans-serif" font-size="10" fill="#334155">${escape(edge.label)}</text>`);
    }
  }
  const fills = { edge: '#dbeafe', app: '#dcfce7', data: '#ede9fe', search: '#ffedd5', pipeline: '#fee2e2' };
  for (const node of nodes) {
    out.push(`<rect x="${node.x}" y="${node.y}" width="${nodeWidth}" height="${nodeHeight}" rx="10" fill="${fills[node.group] || '#fff'}" stroke="#334155" stroke-width="1.7"/>`);
    out.push(`<text x="${node.x + nodeWidth / 2}" y="${node.y + 31}" text-anchor="middle" font-family="Arial,sans-serif" font-size="14" font-weight="700" fill="#0f172a">${escape(node.label)}</text>`);
    out.push(`<text x="${node.x + nodeWidth / 2}" y="${node.y + 55}" text-anchor="middle" font-family="Arial,sans-serif" font-size="11" fill="#475569">${escape(node.detail || '')}</text>`);
  }
  out.push('</svg>');
  fs.writeFileSync(path.join(root, 'bonus/diagrams', file), out.join('\n'));
}

function renderBonusArchitecture() {
  architectureSvg('14-scaling.svg', '14 · Horizontal scaling: Nginx, shared state and two API replicas', [
    { id: 'browser', x: 40, y: 270, label: 'Browser', detail: 'Customer / admin', group: 'edge' },
    { id: 'nginx', x: 330, y: 270, label: 'Nginx', detail: 'HTTP + WebSocket routing', group: 'edge' },
    { id: 'web', x: 650, y: 100, label: 'Frontend', detail: 'Express + EJS', group: 'app' },
    { id: 'api1', x: 650, y: 290, label: 'Backend replica 1', detail: 'Express API + Socket.IO', group: 'app' },
    { id: 'api2', x: 650, y: 480, label: 'Backend replica 2', detail: 'Same stateless application', group: 'app' },
    { id: 'pg', x: 1020, y: 100, label: 'PostgreSQL', detail: 'Shared persistent data', group: 'data' },
    { id: 'redis', x: 1020, y: 290, label: 'Redis', detail: 'Shared sessions + Socket.IO adapter', group: 'data' },
    { id: 'es', x: 1020, y: 480, label: 'Elasticsearch', detail: 'Search index; PostgreSQL fallback', group: 'search' }
  ], [
    { from: 'browser', to: 'nginx', label: 'HTTP / WS' }, { from: 'nginx', to: 'web', label: 'page routes' },
    { from: 'nginx', to: 'api1', label: 'round robin' }, { from: 'nginx', to: 'api2', label: 'round robin' },
    { from: 'api1', to: 'pg', label: 'read / write' }, { from: 'api2', to: 'pg', label: 'read / write' },
    { from: 'api1', to: 'redis', label: 'session + pub/sub' }, { from: 'api2', to: 'redis', label: 'session + pub/sub' },
    { from: 'api1', to: 'es', label: 'catalog search' }, { from: 'api2', to: 'es', label: 'catalog search' }
  ]);
  architectureSvg('15-elasticsearch.svg', '15 · Product search: Elasticsearch with PostgreSQL fallback', [
    { id: 'user', x: 50, y: 250, label: 'Visitor', detail: 'Search keyword + filters', group: 'edge' },
    { id: 'api', x: 350, y: 250, label: 'Catalog API', detail: 'Validate query, filters and paging', group: 'app' },
    { id: 'es', x: 690, y: 100, label: 'Elasticsearch', detail: 'Full-text query returns product IDs', group: 'search' },
    { id: 'db', x: 690, y: 390, label: 'PostgreSQL', detail: 'Authoritative product data + pagination', group: 'data' },
    { id: 'ui', x: 1040, y: 250, label: 'Catalog results', detail: 'Products, sort and page numbers', group: 'edge' },
    { id: 'admin', x: 50, y: 560, label: 'Admin product update', detail: 'Create / edit / delete', group: 'edge' }
  ], [
    { from: 'user', to: 'api', label: 'GET catalog?q' }, { from: 'api', to: 'es', label: 'full-text IDs' },
    { from: 'es', to: 'api', label: 'matching IDs' }, { from: 'api', to: 'db', label: 'filters + page' },
    { from: 'db', to: 'ui', label: 'product rows' }, { from: 'admin', to: 'db', label: 'commit product' },
    { from: 'admin', to: 'es', label: 'best-effort index sync' }
  ]);
  architectureSvg('16-github-actions.svg', '16 · GitHub Actions checks and GHCR publish (not website deployment)', [
    { id: 'event', x: 50, y: 260, label: 'GitHub event', detail: 'Pull request or push to main', group: 'edge' },
    { id: 'checks', x: 360, y: 260, label: 'checks job', detail: 'Install · syntax · Compose · image build', group: 'pipeline' },
    { id: 'gate', x: 700, y: 260, label: 'Publish gate', detail: 'Only successful push to main', group: 'pipeline' },
    { id: 'ghcr', x: 1030, y: 260, label: 'GHCR package', detail: 'Docker image: latest + commit SHA', group: 'data' },
    { id: 'web', x: 700, y: 500, label: 'Website hosting', detail: 'Not configured by this workflow', group: 'edge' }
  ], [
    { from: 'event', to: 'checks', label: 'workflow trigger' }, { from: 'checks', to: 'gate', label: 'checks pass' },
    { from: 'gate', to: 'ghcr', label: 'build + push image' }
  ]);
}

renderSequences();
renderErds();
renderBonusArchitecture();
console.log('Rendered sequence diagrams and ERDs from their source files.');
