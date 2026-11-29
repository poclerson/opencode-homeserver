const { Plugin, ItemView, WorkspaceLeaf, MarkdownRenderer, Notice, Setting, PluginSettingTab } = require('obsidian');

const VIEW_TYPE = 'opencode-homeserver-view';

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
    this.registerView(VIEW_TYPE, (leaf) => new OpencodeView(leaf, this));
    this.addRibbonIcon('bot', 'OpenCode', () => this.activateView());
    this.addCommand({ id: 'open-opencode', name: 'Open OpenCode (homeserver)', callback: () => this.activateView() });
    this.addSettingTab(new OpencodeSettingTab(this.app, this));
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
  }

  getViewType() { return VIEW_TYPE; }
  getDisplayText() { return 'OpenCode'; }
  getIcon() { return 'bot'; }

  async onOpen() {
    const root = this.containerEl.children[1];
    root.empty();
    root.addClass('oc-view');

    // header
    const header = root.createDiv({ cls: 'oc-header' });
    this.statusEl = header.createSpan({ cls: 'oc-status', text: 'connecting...' });

    this.modelSelect = header.createEl('select');
    this.modelSelect.createEl('option', { value: '', text: 'default model' });
    this.modelSelect.addEventListener('change', () => this.changeModel());

    const newBtn = header.createEl('button', { text: 'New' });
    newBtn.addEventListener('click', () => this.newSession());

    const attachBtn = header.createEl('button', { text: 'Attach note' });
    attachBtn.addEventListener('click', () => this.attachCurrentNote());

    // messages
    this.messagesEl = root.createDiv({ cls: 'oc-messages' });
    this.permEl = root.createDiv({ cls: 'oc-perms' });

    // input
    const inputRow = root.createDiv({ cls: 'oc-input-row' });
    this.inputEl = inputRow.createEl('textarea');
    this.inputEl.placeholder = 'Message the agent...';
    this.inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); this.send(); }
    });
    const sendBtn = inputRow.createEl('button', { text: 'Send' });
    sendBtn.addEventListener('click', () => this.send());

    await this.refreshModels();
    await this.testConnection();
    await this.newSession();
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

  async newSession() {
    if (this.pollTimer) { clearInterval(this.pollTimer); this.pollTimer = null; }
    this.messages = [];
    this.shownPerms = new Set();
    this.permEl.empty();
    this.renderMessages();
    this.isBusy = false;
    try {
      const r = await this.req('POST', '/api/session', { location: { directory: this.plugin.settings.directory } });
      this.sessionId = r.data.id;
      new Notice('OpenCode: new session');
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

  async attachCurrentNote() {
    const file = this.app.workspace.getActiveFile();
    if (!file) { new Notice('No active note'); return; }
    const content = await this.app.vault.read(file);
    const prefix = 'Context from note "' + file.basename + '":\n\n```\n' + content + '\n```\n\n';
    this.inputEl.value = prefix + this.inputEl.value;
  }

  async send() {
    const text = (this.inputEl.value || '').trim();
    if (!text) return;
    if (!this.sessionId) await this.newSession();
    if (!this.sessionId) return;

    this.messages.push({ role: 'user', text });
    this.messages.push({ role: 'assistant', text: '' });
    this.renderMessages();
    this.inputEl.value = '';
    this.isBusy = true;
    this.setBusy(true);

    try {
      await this.req('POST', '/api/session/' + this.sessionId + '/prompt', { text });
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

  setBusy(busy) {
    this.inputEl.disabled = busy;
  }

  renderMessages() {
    const el = this.messagesEl;
    el.empty();
    for (const m of this.messages) {
      const msgEl = el.createDiv({ cls: 'oc-msg ' + m.role });
      msgEl.createDiv({ cls: 'oc-role', text: m.role });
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