const { Plugin, ItemView, WorkspaceLeaf, MarkdownRenderer, Notice, Setting, PluginSettingTab, Platform, setIcon } = require('obsidian');

const VIEW_TYPE = 'opencode-homeserver-view';

const ICONS = {
  plus: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
  paperclip: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>',
  'arrow-up': '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>',
  square: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/></svg>',
  file: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h8"/></svg>',
};

const STYLES = `
.oc-view { display: flex; flex-direction: column; height: 100%; }
.oc-header { display: flex; gap: 8px; padding: 6px 10px; align-items: center; border-bottom: 1px solid var(--background-modifier-border); }
.oc-status { font-size: 11px; color: var(--text-muted); white-space: nowrap; }
.oc-messages { flex: 1; overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 10px; }
.oc-msg { padding: 8px 10px; border-radius: 8px; background: var(--background-secondary); }
.oc-msg.user { background: var(--background-modifier-hover); }
.oc-msg .oc-role { font-size: 11px; font-weight: 600; color: var(--text-muted); margin-bottom: 4px; text-transform: uppercase; }
.oc-msg .oc-body { font-size: 13px; line-height: 1.5; }
.oc-msg .oc-body p { margin: 0 0 6px; }
.oc-bottom { display: flex; flex-direction: column; gap: 8px; padding: 8px; border-top: 1px solid var(--background-modifier-border); }
.oc-pickers { display: flex; gap: 6px; align-items: center; flex-wrap: nowrap !important; width: 100%; }
.oc-pickers select { flex: 1 1 0; min-width: 0; font-size: 12px; }
.oc-history { max-width: none; }
.oc-input-area { display: flex; flex-direction: column; gap: 8px; width: 100%; }
.oc-view .oc-input-area textarea { width: 100%; resize: none; font-size: 14px; padding: 10px 12px; line-height: 1.4; box-sizing: border-box; }
.oc-actions { display: flex; gap: 6px; align-items: center; width: 100%; }
.oc-actions .oc-send { margin-left: auto; }
.oc-attachments { display: flex; flex-wrap: wrap; gap: 6px; }
.oc-msg .oc-attachments { margin-bottom: 6px; }
.oc-chip { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 10px; background: #dbeafe; color: #1e3a8a; font-size: 12px; font-weight: 600; line-height: 1.5; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-chip-x { cursor: pointer; opacity: 0.55; font-weight: 700; }
.oc-chip-x:hover { opacity: 1; }
.oc-mention-popup { display: none; border: 1px solid var(--background-modifier-border); border-radius: 8px; background: var(--background-primary); max-height: 280px; overflow-y: auto; padding: 4px; box-shadow: 0 4px 16px rgba(0,0,0,0.18); }
.oc-mention-item { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-radius: 6px; cursor: pointer; font-size: 12px; line-height: 1.4; }
.oc-mention-item.is-selected { background: var(--background-modifier-hover); }
.oc-mention-icon { display: flex; align-items: center; justify-content: center; width: 16px; height: 16px; flex: 0 0 16px; color: var(--text-muted); }
.oc-mention-icon svg { width: 16px; height: 16px; display: block; }
.oc-mention-name { color: var(--text-normal); font-weight: 600; white-space: nowrap; }
.oc-mention-path { color: var(--text-faint); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.oc-view .oc-icon-btn { width: 44px; height: 44px; min-width: 44px; min-height: 44px; border-radius: 50%; border: none; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; background: var(--background-modifier-hover); color: var(--text-normal); padding: 0; margin: 0; flex: 0 0 44px; overflow: hidden; box-sizing: border-box; }
.oc-view .oc-icon-btn:hover { background: var(--background-modifier-border); }
.oc-view .oc-icon-btn svg { width: 20px; height: 20px; display: block; color: currentColor; }
.oc-view .oc-icon-btn.oc-stop { border-radius: 8px; background: var(--text-error); color: white; }
.oc-view .oc-icon-btn.oc-stop:hover { opacity: 0.9; }
.oc-perm { background: var(--background-modifier-error); padding: 8px; border-radius: 6px; margin-top: 6px; }
.oc-perm button { margin-right: 6px; }
body.is-mobile .oc-input-area textarea,
body.is-mobile .oc-pickers select { font-size: 16px; }
`;

const DEFAULTS = {
  serverUrl: 'http://127.0.0.1:4096',
  username: 'opencode',
  password: '',
  directory: '/home/po/vaults/cegep',
  model: '',
};

function joinUrl(base, path) {
  const b = (base || '').replace(/\/+$/, '');
  const p = path.startsWith('/') ? path : '/' + path;
  return b + p;
}

class OpencodePlugin extends Plugin {
  async onload() {
    await this.loadSettings();
    this.injectStyles();
    this.registerView(VIEW_TYPE, (leaf) => new OpencodeView(leaf, this));
    this.addRibbonIcon('bot', 'OpenCode', () => this.activateView());
    this.addCommand({ id: 'open-opencode', name: 'Open OpenCode (homeserver)', callback: () => this.activateView() });
    this.addSettingTab(new OpencodeSettingTab(this.app, this));
  }

  injectStyles() {
    const id = 'opencode-homeserver-styles';
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('style');
      el.id = id;
      document.head.appendChild(el);
    }
    el.textContent = STYLES;
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULTS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }

  async activateView() {
    const { workspace } = this.app;
    let leaf = workspace.getLeavesOfType(VIEW_TYPE)[0];
    if (!leaf) {
      leaf = workspace.getRightLeaf(false);
      await leaf.setViewState({ type: VIEW_TYPE, active: true });
    }
    workspace.revealLeaf(leaf);
  }
}

class OpencodeView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.sessionId = null;
    this.messages = [];
    this.models = [];
    this.pollTimer = null;
    this.isBusy = false;
    this.shownPerms = new Set();
    this.attachments = [];
    this.mentionItems = [];
    this.mentionIndex = 0;
    this.mentionAt = 0;
    this.mentionQuery = '';
  }

  getViewType() { return VIEW_TYPE; }
  getDisplayText() { return 'OpenCode'; }
  getIcon() { return 'bot'; }

  async onOpen() {
    const root = this.containerEl.children[1];
    root.empty();
    root.addClass('oc-view');

    // status
    const header = root.createDiv({ cls: 'oc-header' });
    this.statusEl = header.createSpan({ cls: 'oc-status', text: 'connecting...' });

    // messages
    this.messagesEl = root.createDiv({ cls: 'oc-messages' });
    this.permEl = root.createDiv({ cls: 'oc-perms' });

    // bottom controls
    const bottom = root.createDiv({ cls: 'oc-bottom' });
    bottom.style.display = 'flex';
    bottom.style.flexDirection = 'column';
    bottom.style.gap = '8px';
    bottom.style.padding = '8px';
    bottom.style.borderTop = '1px solid var(--background-modifier-border)';
    const pickers = bottom.createDiv({ cls: 'oc-pickers' });
    pickers.style.display = 'flex';
    pickers.style.gap = '6px';
    pickers.style.alignItems = 'center';
    pickers.style.flexWrap = 'nowrap';
    pickers.style.width = '100%';
    this.modelSelect = pickers.createEl('select');
    this.modelSelect.createEl('option', { value: '', text: 'default model' });
    this.modelSelect.style.flex = '1 1 0';
    this.modelSelect.style.minWidth = '0';
    this.modelSelect.style.width = '0';
    this.modelSelect.addEventListener('change', () => this.changeModel());

    this.historySelect = pickers.createEl('select', { cls: 'oc-history' });
    this.historySelect.createEl('option', { value: '', text: 'chats' });
    this.historySelect.style.flex = '1 1 0';
    this.historySelect.style.minWidth = '0';
    this.historySelect.style.width = '0';
    this.historySelect.addEventListener('change', () => this.switchSession(this.historySelect.value));

    // input
    const inputArea = bottom.createDiv({ cls: 'oc-input-area' });
    inputArea.style.display = 'flex';
    inputArea.style.flexDirection = 'column';
    inputArea.style.gap = '8px';
    inputArea.style.width = '100%';
    this.mentionEl = inputArea.createDiv({ cls: 'oc-mention-popup' });
    this.mentionEl.style.display = 'none';
    this.mentionEl.addEventListener('mousedown', (e) => e.preventDefault());
    this.attachEl = inputArea.createDiv({ cls: 'oc-attachments' });
    this.attachEl.style.display = 'none';
    this.attachEl.style.flexWrap = 'wrap';
    this.attachEl.style.gap = '6px';
    this.inputEl = inputArea.createEl('textarea');
    this.inputEl.placeholder = 'Message the agent...';
    const isPhone = !!Platform.isPhone;
    const rows = isPhone ? 2 : 4;
    const fontSize = Platform.isMobile ? 16 : 14;
    const inputHeight = Math.round(fontSize * 1.4 * rows + 22);
    this.inputEl.rows = rows;
    this.inputEl.style.width = '100%';
    this.inputEl.style.height = inputHeight + 'px';
    this.inputEl.style.minHeight = inputHeight + 'px';
    this.inputEl.style.maxHeight = inputHeight + 'px';
    this.inputEl.style.padding = '10px 12px';
    this.inputEl.style.boxSizing = 'border-box';
    this.inputEl.style.fontSize = fontSize + 'px';
    this.inputEl.style.lineHeight = '1.4';
    this.inputEl.style.resize = 'none';
    this.inputEl.addEventListener('input', () => this.updateMention());
    this.inputEl.addEventListener('keydown', (e) => this.onInputKeydown(e));
    this.inputEl.addEventListener('blur', () => {
      window.setTimeout(() => this.closeMention(), 150);
    });

    const actions = inputArea.createDiv({ cls: 'oc-actions' });
    actions.style.display = 'flex';
    actions.style.gap = '6px';
    actions.style.alignItems = 'center';
    actions.style.width = '100%';

    this.newBtn = actions.createEl('button', { cls: 'oc-icon-btn', attr: { title: 'New chat', 'aria-label': 'New chat' } });
    this.styleIconButton(this.newBtn);
    this.applyIcon(this.newBtn, 'plus', '+');
    this.newBtn.addEventListener('click', () => this.newSession());

    if (!Platform.isMacOS) {
      this.attachBtn = actions.createEl('button', { cls: 'oc-icon-btn', attr: { title: 'Link file', 'aria-label': 'Link file' } });
      this.styleIconButton(this.attachBtn);
      this.applyIcon(this.attachBtn, 'paperclip', '@');
      this.attachBtn.addEventListener('click', () => {
        this.inputEl.focus();
        const pos = this.inputEl.selectionStart == null ? this.inputEl.value.length : this.inputEl.selectionStart;
        const value = this.inputEl.value;
        this.inputEl.value = value.slice(0, pos) + '@' + value.slice(pos);
        this.inputEl.setSelectionRange(pos + 1, pos + 1);
        this.openMention('', pos);
      });
    }

    this.sendBtn = actions.createEl('button', { cls: 'oc-icon-btn oc-send', attr: { title: 'Send', 'aria-label': 'Send' } });
    this.styleIconButton(this.sendBtn);
    this.sendBtn.style.marginLeft = 'auto';
    this.applyIcon(this.sendBtn, 'arrow-up', 'Send');
    this.sendBtn.addEventListener('click', () => { if (this.isBusy) this.stop(); else this.send(); });

    await this.refreshModels();
    await this.testConnection();
    await this.newSession();
    await this.refreshSessions();
  }

  async onClose() {
    if (this.pollTimer) { clearInterval(this.pollTimer); this.pollTimer = null; }
  }

  // ---------- HTTP ----------
  async req(method, path, body) {
    const s = this.plugin.settings;
    const url = joinUrl(s.serverUrl, path);
    const opts = {
      url,
      method,
      headers: { 'Authorization': 'Basic ' + btoa(s.username + ':' + s.password) },
      throw: false,
    };
    if (body !== undefined) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    const res = await requestUrl(opts);
    let json = null;
    try { json = res.json; } catch (e) { json = null; }
    if (res.status >= 400) {
      throw new Error((json && (json.error?.message || json.message)) || ('HTTP ' + res.status));
    }
    return json;
  }

  async testConnection() {
    try {
      const r = await this.req('GET', '/api/project');
      this.statusEl.setText('connected');
      this.statusEl.style.color = 'var(--text-success)';
    } catch (e) {
      this.statusEl.setText('error: ' + e.message);
      this.statusEl.style.color = 'var(--text-error)';
    }
  }

  async refreshModels() {
    try {
      const r = await this.req('GET', '/api/model');
      this.models = (r && r.data) || [];
      // clear
      while (this.modelSelect.options.length > 1) this.modelSelect.remove(1);
      for (const m of this.models) {
        const opt = this.modelSelect.createEl('option', { value: m.providerID + '/' + m.id, text: (m.name || m.id) + '  (' + m.providerID + ')' });
      }
      if (this.plugin.settings.model) this.modelSelect.value = this.plugin.settings.model;
    } catch (e) {
      new Notice('OpenCode: could not load models: ' + e.message);
    }
  }

  async newSession(autoAttach = true) {
    if (this.pollTimer) { clearInterval(this.pollTimer); this.pollTimer = null; }
    this.messages = [];
    this.shownPerms = new Set();
    this.permEl.empty();
    this.renderMessages();
    this.isBusy = false;
    if (autoAttach) {
      this.attachments = [];
      this.renderAttachments();
    }
    try {
      const r = await this.req('POST', '/api/session', { location: { directory: this.plugin.settings.directory } });
      this.sessionId = r.data.id;
      new Notice('OpenCode: new session');
      if (autoAttach && Platform.isIosApp) {
        const file = this.app.workspace.getActiveFile();
        if (file) this.addAttachment(file);
      }
      await this.refreshSessions();
      if (this.historySelect) this.historySelect.value = this.sessionId;
    } catch (e) {
      new Notice('OpenCode: ' + e.message);
    }
  }

  async changeModel() {
    if (!this.sessionId) return;
    const val = this.modelSelect.value;
    if (!val) return;
    const [providerID, ...rest] = val.split('/');
    const id = rest.join('/');
    try {
      await this.req('POST', '/api/session/' + this.sessionId + '/model', { model: { providerID, id } });
      this.plugin.settings.model = val;
      await this.plugin.saveSettings();
    } catch (e) {
      new Notice('OpenCode: ' + e.message);
    }
  }

  notePath(file) {
    const dir = (this.plugin.settings.directory || '').replace(/\/+$/, '');
    const rel = (file.path || file.name || '').replace(/^\/+/, '');
    return dir ? dir + '/' + rel : rel;
  }

  addAttachment(file) {
    const path = this.notePath(file);
    if (!path) return;
    if (this.attachments.some(a => a.path === path)) return;
    const name = file.name || file.basename || path.split('/').pop();
    this.attachments.push({ path, name });
    this.renderAttachments();
  }

  removeAttachment(path) {
    this.attachments = this.attachments.filter(a => a.path !== path);
    this.renderAttachments();
  }

  renderAttachments() {
    if (!this.attachEl) return;
    this.attachEl.empty();
    this.attachEl.style.display = this.attachments.length ? 'flex' : 'none';
    for (const a of this.attachments) {
      const chip = this.attachEl.createDiv({ cls: 'oc-chip' });
      chip.createSpan({ text: '@' + a.name });
      chip.title = a.path;
      const x = chip.createSpan({ cls: 'oc-chip-x', text: '×' });
      x.addEventListener('click', (e) => { e.stopPropagation(); this.removeAttachment(a.path); });
    }
  }

  splitAttachments(text) {
    const lines = (text || '').split('\n');
    const attachments = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i].trim();
      if (!line) { i++; continue; }
      if (line.startsWith('@') && line.indexOf('/') > 0) {
        const path = line.slice(1);
        attachments.push({ path, name: path.split('/').pop() });
        i++;
        continue;
      }
      break;
    }
    while (i < lines.length && !lines[i].trim()) i++;
    return { attachments, text: lines.slice(i).join('\n') };
  }

  renderChips(container, attachments) {
    if (!attachments || attachments.length === 0) return;
    const wrap = container.createDiv({ cls: 'oc-attachments' });
    for (const a of attachments) {
      const chip = wrap.createDiv({ cls: 'oc-chip' });
      const path = a.path || a.uri || '';
      const name = a.name || path.split('/').pop();
      chip.createSpan({ text: '@' + name });
      if (path) chip.title = path;
    }
  }

  onInputKeydown(e) {
    const open = this.mentionEl && this.mentionEl.style.display !== 'none';
    if (open) {
      if (e.key === 'Escape') { e.preventDefault(); this.closeMention(); return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); this.moveMention(1); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); this.moveMention(-1); return; }
      if (e.key === 'Tab') { e.preventDefault(); this.selectMention(this.mentionItems[this.mentionIndex]); return; }
      if (e.key === 'Enter' && !(e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        this.selectMention(this.mentionItems[this.mentionIndex]);
        return;
      }
    }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); this.send(); }
  }

  moveMention(delta) {
    if (!this.mentionItems.length) return;
    this.mentionIndex = (this.mentionIndex + delta + this.mentionItems.length) % this.mentionItems.length;
    this.renderMention();
  }

  updateMention() {
    const value = this.inputEl.value;
    const pos = this.inputEl.selectionStart == null ? value.length : this.inputEl.selectionStart;
    const before = value.slice(0, pos);
    const at = before.lastIndexOf('@');
    if (at < 0) { this.closeMention(); return; }
    if (at > 0 && !/\s/.test(before[at - 1])) { this.closeMention(); return; }
    const query = before.slice(at + 1);
    if (/\s/.test(query)) { this.closeMention(); return; }
    this.openMention(query, at);
  }

  openMention(query, at) {
    if (!this.mentionEl) return;
    const q = query || '';
    if (q !== this.mentionQuery) {
      this.mentionQuery = q;
      this.mentionIndex = 0;
    }
    this.mentionItems = this.mentionFiles(q);
    this.mentionAt = at;
    if (this.mentionIndex >= this.mentionItems.length) this.mentionIndex = 0;
    this.renderMention();
  }

  closeMention() {
    if (!this.mentionEl) return;
    this.mentionEl.style.display = 'none';
    this.mentionItems = [];
    this.mentionIndex = 0;
    this.mentionQuery = '';
  }

  mentionFiles(query) {
    const q = (query || '').toLowerCase();
    const all = this.app.vault.getFiles();
    let list;
    if (!q) {
      let recent = [];
      try { recent = this.app.workspace.getLastOpenFiles() || []; } catch (e) { recent = []; }
      if (recent.length) {
        const byPath = new Map(all.map(f => [f.path, f]));
        list = recent.map(p => byPath.get(p)).filter(Boolean);
      } else {
        list = all.slice();
      }
    } else {
      list = all.filter(f => (f.name + ' ' + f.path).toLowerCase().includes(q));
      list.sort((a, b) => {
        const an = a.name.toLowerCase();
        const bn = b.name.toLowerCase();
        const as = an.startsWith(q) ? 0 : 1;
        const bs = bn.startsWith(q) ? 0 : 1;
        if (as !== bs) return as - bs;
        return an.localeCompare(bn);
      });
    }
    return list.slice(0, 10);
  }

  renderMention() {
    if (!this.mentionEl) return;
    this.mentionEl.empty();
    if (!this.mentionItems.length) {
      this.mentionEl.style.display = 'none';
      return;
    }
    this.mentionEl.style.display = 'block';
    for (let i = 0; i < this.mentionItems.length; i++) {
      const file = this.mentionItems[i];
      const item = this.mentionEl.createDiv({ cls: 'oc-mention-item' + (i === this.mentionIndex ? ' is-selected' : '') });
      const icon = item.createSpan({ cls: 'oc-mention-icon' });
      icon.innerHTML = ICONS.file;
      item.createSpan({ cls: 'oc-mention-name', text: '@' + (file.name || file.path) });
      item.createSpan({ cls: 'oc-mention-path', text: file.path });
      item.addEventListener('mousedown', (e) => e.preventDefault());
      item.addEventListener('click', () => this.selectMention(file));
    }
    const selected = this.mentionEl.children[this.mentionIndex];
    if (selected && selected.scrollIntoView) selected.scrollIntoView({ block: 'nearest' });
  }

  selectMention(file) {
    if (!file) return;
    const value = this.inputEl.value;
    const pos = this.inputEl.selectionStart == null ? value.length : this.inputEl.selectionStart;
    const at = this.mentionAt;
    if (at >= 0 && at <= pos) {
      this.inputEl.value = value.slice(0, at) + value.slice(pos);
      this.inputEl.setSelectionRange(at, at);
    }
    this.addAttachment(file);
    this.closeMention();
    this.inputEl.focus();
  }

  async send() {
    const text = (this.inputEl.value || '').trim();
    const attachments = this.attachments.slice();
    if (!text && attachments.length === 0) return;
    if (!this.sessionId) await this.newSession(false);
    if (!this.sessionId) return;

    const refs = attachments.map(a => '@' + a.path).join('\n');
    const promptText = refs ? refs + (text ? '\n\n' + text : '') : text;

    this.messages.push({ role: 'user', text, attachments });
    this.messages.push({ role: 'assistant', text: '' });
    this.renderMessages();
    this.inputEl.value = '';
    this.attachments = [];
    this.renderAttachments();
    this.isBusy = true;
    this.setBusy(true);

    try {
      await this.req('POST', '/api/session/' + this.sessionId + '/prompt', { prompt: { text: promptText } });
      this.startPolling();
    } catch (e) {
      this.messages[this.messages.length - 1].text = 'Error: ' + e.message;
      this.isBusy = false;
      this.setBusy(false);
      this.renderMessages();
    }
  }

  startPolling() {
    if (this.pollTimer) clearInterval(this.pollTimer);
    let lastCount = 0;
    let stableTicks = 0;
    this.pollTimer = setInterval(async () => {
      try {
        const r = await this.req('GET', '/api/session/' + this.sessionId + '/message');
        const msgs = (r && r.data) || [];
        // find assistant messages
        const assistants = msgs.filter(m => m.type === 'assistant');
        if (assistants.length > 0) {
          const last = assistants[assistants.length - 1];
          const text = (last.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
          this.messages[this.messages.length - 1].text = text;
          this.renderMessages();
        }
        // surface permission requests as they arrive
        await this.checkPermissions();
        // check for idle/completion
        const idle = msgs.find(m => m.type === 'idle');
        const lastAssistant = assistants[assistants.length - 1];
        const done = !!idle || (lastAssistant && (lastAssistant.finish || lastAssistant.time?.completed));
        if (done) {
          // permission requests?
          await this.checkPermissions();
          clearInterval(this.pollTimer);
          this.pollTimer = null;
          this.isBusy = false;
          this.setBusy(false);
          await this.refreshSessions();
        }
      } catch (e) {
        // ignore transient
      }
    }, 800);
  }

  async checkPermissions() {
    try {
      const r = await this.req('GET', '/api/session/' + this.sessionId + '/permission');
      const reqs = (r && r.data) || [];
      for (const pr of reqs) {
        if (pr.sessionID !== this.sessionId) continue;
        if (this.shownPerms.has(pr.id)) continue;
        this.shownPerms.add(pr.id);
        this.showPermission(pr);
      }
    } catch (e) { /* ignore */ }
  }

  showPermission(pr) {
    const container = this.permEl;
    const el = container.createDiv({ cls: 'oc-perm' });
    el.createDiv({ text: 'Permission: ' + pr.action + ' — ' + (pr.resources || []).join(', ') });
    const allow = el.createEl('button', { text: 'Allow once' });
    const always = el.createEl('button', { text: 'Always' });
    const reject = el.createEl('button', { text: 'Reject' });
    allow.addEventListener('click', () => this.replyPerm(pr.id, 'once', el));
    always.addEventListener('click', () => this.replyPerm(pr.id, 'always', el));
    reject.addEventListener('click', () => this.replyPerm(pr.id, 'reject', el));
  }

  async replyPerm(requestId, decision, el) {
    try {
      await this.req('POST', '/api/session/' + this.sessionId + '/permission/' + requestId + '/reply', { decision });
      el.remove();
    } catch (e) {
      new Notice('OpenCode: ' + e.message);
    }
  }

  styleIconButton(btn) {
    btn.style.width = '44px';
    btn.style.height = '44px';
    btn.style.minWidth = '44px';
    btn.style.minHeight = '44px';
    btn.style.maxWidth = '44px';
    btn.style.maxHeight = '44px';
    btn.style.borderRadius = '50%';
    btn.style.padding = '0';
    btn.style.margin = '0';
    btn.style.display = 'inline-flex';
    btn.style.alignItems = 'center';
    btn.style.justifyContent = 'center';
    btn.style.flex = '0 0 44px';
    btn.style.boxSizing = 'border-box';
    btn.style.overflow = 'hidden';
    btn.style.border = 'none';
    btn.style.background = 'var(--background-modifier-hover)';
    btn.style.color = 'var(--text-normal)';
  }

  applyIcon(btn, name, fallback) {
    btn.empty();
    if (ICONS[name]) {
      btn.innerHTML = ICONS[name];
      const svg = btn.querySelector('svg');
      if (svg) {
        svg.setAttribute('width', '20');
        svg.setAttribute('height', '20');
        svg.style.width = '20px';
        svg.style.height = '20px';
        svg.style.display = 'block';
      }
      return;
    }
    try {
      setIcon(btn, name);
      if (btn.querySelector && btn.querySelector('svg')) return;
    } catch (e) {
      // ignore
    }
    btn.setText(fallback);
  }

  setBusy(busy) {
    this.inputEl.disabled = busy;
    this.isBusy = busy;
    if (!this.sendBtn) return;
    if (busy) {
      this.sendBtn.addClass('oc-stop');
      this.sendBtn.removeClass('oc-send');
      this.sendBtn.style.borderRadius = '8px';
      this.sendBtn.style.background = 'var(--text-error)';
      this.sendBtn.style.color = 'white';
      this.applyIcon(this.sendBtn, 'square', '■');
      this.sendBtn.setAttribute('title', 'Stop');
      this.sendBtn.setAttribute('aria-label', 'Stop');
    } else {
      this.sendBtn.removeClass('oc-stop');
      this.sendBtn.addClass('oc-send');
      this.sendBtn.style.borderRadius = '50%';
      this.sendBtn.style.background = 'var(--background-modifier-hover)';
      this.sendBtn.style.color = 'var(--text-normal)';
      this.applyIcon(this.sendBtn, 'arrow-up', 'Send');
      this.sendBtn.setAttribute('title', 'Send');
      this.sendBtn.setAttribute('aria-label', 'Send');
    }
  }

  async stop() {
    if (!this.sessionId) return;
    try {
      await this.req('POST', '/api/session/' + this.sessionId + '/interrupt');
    } catch (e) {
      new Notice('OpenCode: ' + e.message);
    }
    if (this.pollTimer) { clearInterval(this.pollTimer); this.pollTimer = null; }
    this.isBusy = false;
    this.setBusy(false);
  }

  async refreshSessions() {
    if (!this.historySelect) return;
    try {
      const r = await this.req('GET', '/api/session');
      const sessions = (r && r.data) || [];
      const dir = this.plugin.settings.directory;
      let list = sessions.filter(s => !dir || (s.location && s.location.directory === dir));
      if (list.length === 0) list = sessions;
      list.sort((a, b) => (b.time && b.time.updated || 0) - (a.time && a.time.updated || 0));
      this.historySelect.empty();
      this.historySelect.createEl('option', { value: '', text: 'chats' });
      for (const s of list) {
        this.historySelect.createEl('option', { value: s.id, text: (s.title || s.id) });
      }
      if (this.sessionId) this.historySelect.value = this.sessionId;
    } catch (e) {
      // ignore transient errors
    }
  }

  async switchSession(id) {
    if (!id || id === this.sessionId) return;
    if (this.pollTimer) { clearInterval(this.pollTimer); this.pollTimer = null; }
    this.sessionId = id;
    this.messages = [];
    this.shownPerms = new Set();
    this.permEl.empty();
    this.isBusy = false;
    this.setBusy(false);
    try {
      const r = await this.req('GET', '/api/session/' + id + '/message');
      const msgs = (r && r.data) || [];
      for (const m of msgs) {
        if (m.type === 'user') {
          const files = (m.files || []).map(f => ({ path: f.uri, name: f.name || (f.uri || '').split('/').pop() }));
          const parsed = this.splitAttachments(m.text || '');
          this.messages.push({ role: 'user', text: parsed.text, attachments: files.concat(parsed.attachments) });
        } else if (m.type === 'assistant') {
          const text = (m.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
          this.messages.push({ role: 'assistant', text });
        }
      }
      const assistants = msgs.filter(m => m.type === 'assistant');
      const lastAssistant = assistants.length ? assistants[assistants.length - 1] : null;
      const busy = !!lastAssistant && !lastAssistant.finish && !(lastAssistant.time && lastAssistant.time.completed);
      this.isBusy = busy;
      this.setBusy(busy);
      if (busy) this.startPolling();
    } catch (e) {
      new Notice('OpenCode: ' + e.message);
    }
    this.renderMessages();
    await this.refreshSessions();
    if (this.historySelect) this.historySelect.value = this.sessionId;
  }

  renderMessages() {
    const el = this.messagesEl;
    el.empty();
    for (const m of this.messages) {
      const msgEl = el.createDiv({ cls: 'oc-msg ' + m.role });
      msgEl.createDiv({ cls: 'oc-role', text: m.role });
      if (m.role === 'user') this.renderChips(msgEl, m.attachments);
      const body = msgEl.createDiv({ cls: 'oc-body' });
      if (m.role === 'assistant' && m.text) {
        try {
          MarkdownRenderer.render(this.app, m.text, body, '', this);
        } catch (e) {
          body.setText(m.text);
        }
      } else {
        body.setText(m.text);
      }
    }
    el.scrollTop = el.scrollHeight;
  }
}

class OpencodeSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl('h2', { text: 'OpenCode (homeserver)' });

    new Setting(containerEl).setName('Server URL').addText(t => {
      t.setValue(this.plugin.settings.serverUrl).onChange(async (v) => { this.plugin.settings.serverUrl = v; await this.plugin.saveSettings(); });
    });
    new Setting(containerEl).setName('Username').addText(t => {
      t.setValue(this.plugin.settings.username).onChange(async (v) => { this.plugin.settings.username = v; await this.plugin.saveSettings(); });
    });
    new Setting(containerEl).setName('Password').addText(t => {
      t.inputEl.type = 'password';
      t.setValue(this.plugin.settings.password).onChange(async (v) => { this.plugin.settings.password = v; await this.plugin.saveSettings(); });
    });
    new Setting(containerEl).setName('Vault directory on server').addText(t => {
      t.setValue(this.plugin.settings.directory).onChange(async (v) => { this.plugin.settings.directory = v; await this.plugin.saveSettings(); });
    });
    new Setting(containerEl).setName('Default model').addText(t => {
      t.setPlaceholder('provider/model').setValue(this.plugin.settings.model).onChange(async (v) => { this.plugin.settings.model = v; await this.plugin.saveSettings(); });
    });
  }
}

module.exports = OpencodePlugin;