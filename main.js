const { Plugin, ItemView, WorkspaceLeaf, MarkdownRenderer, Notice, Setting, PluginSettingTab, Platform, setIcon } = require('obsidian');

const VIEW_TYPE = 'opencode-homeserver-view';

const ICONS = {
  plus: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
  paperclip: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>',
  'arrow-up': '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>',
  square: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/></svg>',
  file: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h8"/></svg>',
  bot: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect x="4" y="8" width="16" height="12" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>',
  copy: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  check: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  shield: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>',
  history: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>',
  'message-plus': '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M12 7v6"/><path d="M9 10h6"/></svg>',
  grip: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none"><circle cx="5" cy="5" r="1.6"/><circle cx="12" cy="5" r="1.6"/><circle cx="19" cy="5" r="1.6"/><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/><circle cx="5" cy="19" r="1.6"/><circle cx="12" cy="19" r="1.6"/><circle cx="19" cy="19" r="1.6"/></svg>',
  terminal: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m4 17 6-6-6-6"/><path d="M12 19h8"/></svg>',
  search: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  pen: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/></svg>',
  wrench: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  sparkles: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.6 5.6 1.9-5.6 1.9L12 18l-1.9-5.6-5.6-1.9 5.6-1.9z"/></svg>',
  chevron: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  x: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
};

const STYLES = `
.oc-view { display: flex; flex-direction: column; height: 100%; background: var(--background-primary); }
.oc-header { display: flex; gap: 8px; padding: 10px 14px; align-items: center; border-bottom: 1px solid var(--background-modifier-border); }
.oc-title { font-size: 13px; font-weight: 600; color: var(--text-normal); white-space: nowrap; }
.oc-status-wrap { margin-left: auto; display: inline-flex; align-items: center; gap: 6px; min-width: 0; }
.oc-status-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--text-faint); flex: 0 0 8px; }
.oc-status { font-size: 11px; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.oc-messages { flex: 1; overflow-y: auto; padding: 18px 16px 10px; display: flex; flex-direction: column; gap: 22px; }
.oc-messages, .oc-msg, .oc-body, .oc-worked, .oc-activity, .oc-step, .oc-step-body, .oc-step-input, .oc-step-output, .oc-perm-detail { -webkit-user-select: text; user-select: text; -webkit-touch-callout: default; }
.oc-view button, .oc-view select, .oc-view .oc-chip-x { -webkit-user-select: none; user-select: none; }
.oc-messages ::selection { background: var(--text-selection, rgba(125, 165, 255, 0.35)); }
.oc-empty { margin: auto; text-align: center; color: var(--text-muted); max-width: 240px; padding: 24px 0; }
.oc-empty-icon { width: 44px; height: 44px; margin: 0 auto 10px; border-radius: 50%; background: var(--background-modifier-hover); color: var(--text-muted); display: flex; align-items: center; justify-content: center; }
.oc-empty-icon svg { width: 22px; height: 22px; display: block; }
.oc-empty-title { font-size: 14px; font-weight: 600; color: var(--text-normal); margin-bottom: 4px; }
.oc-empty-hint { font-size: 12px; line-height: 1.5; }
.oc-group { display: flex; flex-direction: column; gap: 10px; }
.oc-msg { padding: 0; }
.oc-msg.user { align-self: stretch; background: var(--background-modifier-hover); border: 1px solid var(--background-modifier-border); color: var(--text-normal); padding: 12px 14px; border-radius: 12px; }
.oc-msg .oc-body { font-size: 15px; line-height: 1.65; color: var(--text-normal); overflow-wrap: anywhere; }
.oc-msg.user .oc-body { color: inherit; }
.oc-msg .oc-body p { margin: 0 0 8px; }
.oc-msg .oc-body p:last-child { margin-bottom: 0; }
.oc-msg .oc-body pre { overflow-x: auto; }
.oc-msg .oc-body > *:last-child { margin-bottom: 0; }
.oc-worked { display: flex; align-items: center; gap: 7px; color: var(--text-faint); font-size: 12px; margin-top: 10px; }
.oc-worked-icon { display: inline-flex; flex: 0 0 auto; }
.oc-worked-icon svg { width: 14px; height: 14px; display: block; }
.oc-activity { display: flex; align-items: center; gap: 8px; color: var(--text-muted); font-size: 12.5px; margin-bottom: 10px; min-width: 0; }
.oc-activity-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-spinner { width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--background-modifier-border); border-top-color: var(--interactive-accent); animation: oc-spin 0.8s linear infinite; flex: 0 0 14px; display: inline-block; box-sizing: border-box; }
@keyframes oc-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .oc-spinner { animation: none; } }
.oc-step { border: 1px solid var(--background-modifier-border); border-radius: 10px; padding: 8px 10px; margin-bottom: 8px; }
.oc-step-head { display: flex; align-items: center; gap: 8px; cursor: pointer; min-width: 0; }
.oc-step-static { cursor: default; }
.oc-step-icon { display: inline-flex; color: var(--text-muted); flex: 0 0 auto; }
.oc-step-icon svg { width: 15px; height: 15px; display: block; }
.oc-step-title { font-size: 13px; font-weight: 600; color: var(--text-normal); white-space: nowrap; flex: 0 0 auto; }
.oc-step-detail { font-size: 12px; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; font-family: var(--font-monospace); }
.oc-step-chevron { display: inline-flex; color: var(--text-faint); flex: 0 0 auto; margin-left: auto; transition: transform 0.15s ease; }
.oc-step-chevron svg { width: 14px; height: 14px; display: block; }
.oc-step.is-expanded .oc-step-chevron { transform: rotate(180deg); }
.oc-step-status { display: inline-flex; align-items: center; flex: 0 0 auto; color: var(--text-faint); margin-left: 6px; }
.oc-step-chevron + .oc-step-status { margin-left: 2px; }
.oc-step:not(.is-expanded) .oc-step-chevron { margin-left: auto; }
.oc-step-status svg { width: 15px; height: 15px; display: block; }
.oc-step-status-completed { color: var(--text-success); }
.oc-step-status-error { color: var(--text-error); }
.oc-step-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--text-faint); display: inline-block; }
.oc-step-body { display: none; margin-top: 8px; }
.oc-step.is-expanded .oc-step-body { display: block; }
.oc-step-input, .oc-step-output { font-family: var(--font-monospace); font-size: 12px; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; background: var(--background-primary); border: 1px solid var(--background-modifier-border); border-radius: 8px; padding: 8px; max-height: 260px; overflow-y: auto; color: var(--text-normal); }
.oc-step-input { margin-bottom: 8px; color: var(--text-muted); }
.oc-reasoning-body { font-family: inherit; font-size: 13px; line-height: 1.6; color: var(--text-muted); background: transparent; border: none; padding: 0; max-height: 300px; overflow-y: auto; }
.oc-msg-actions { display: flex; align-items: center; justify-content: flex-end; margin-top: 2px; }
.oc-copy-btn { width: 28px; height: 28px; border: none; border-radius: 6px; background: transparent; color: var(--text-faint); display: inline-flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; margin: 0; flex: 0 0 28px; box-shadow: none; }
.oc-copy-btn:hover { background: var(--background-modifier-hover); color: var(--text-normal); }
.oc-copy-btn svg { width: 14px; height: 14px; display: block; }
.oc-typing { display: inline-flex; gap: 4px; align-items: center; padding: 8px 0 2px; }
.oc-typing span { width: 6px; height: 6px; border-radius: 50%; background: var(--text-faint); animation: oc-blink 1.2s infinite; }
.oc-typing span:nth-child(2) { animation-delay: 0.15s; }
.oc-typing span:nth-child(3) { animation-delay: 0.3s; }
@keyframes oc-blink { 0%, 80%, 100% { opacity: 0.25; } 40% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .oc-typing span { animation: none; } }
.oc-bottom { display: flex; flex-direction: column; gap: 6px; padding: 6px 12px calc(10px + env(safe-area-inset-bottom, 0px)); }
.oc-composer-tools { display: flex; align-items: center; justify-content: flex-end; gap: 2px; }
.oc-tool-btn { width: 36px; height: 36px; border: none; border-radius: 8px; background: transparent; color: var(--text-muted); display: inline-flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; margin: 0; flex: 0 0 36px; box-shadow: none; }
.oc-tool-btn:hover { background: var(--background-modifier-hover); color: var(--text-normal); }
.oc-tool-btn svg { width: 17px; height: 17px; display: block; }
.oc-model-select { flex: 0 1 170px; min-width: 0; max-width: 52%; font-size: 13px; font-weight: 500; color: var(--text-muted); background: transparent; border: none; box-shadow: none; padding: 6px 4px; border-radius: 999px; }
.oc-model-select:hover { color: var(--text-normal); background: var(--background-modifier-hover); }
.oc-strength-select { flex-basis: 104px; max-width: 36%; }
.oc-model-select:disabled { opacity: 0.55; }
.oc-input-area { display: flex; flex-direction: column; gap: 2px; width: 100%; border: 1px solid var(--background-modifier-border); border-radius: 16px; background: var(--background-primary); padding: 6px 6px 4px; box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06); box-sizing: border-box; }
.oc-input-area:focus-within { border-color: var(--text-faint); }
.oc-view .oc-input-area textarea { width: 100%; resize: none; font-size: 14px; padding: 8px 10px; line-height: 1.45; box-sizing: border-box; border: none; background: transparent; box-shadow: none; color: var(--text-normal); }
.oc-view .oc-input-area textarea:focus { outline: none; box-shadow: none; }
.oc-actions { display: flex; gap: 4px; align-items: center; width: 100%; padding: 0 2px; box-sizing: border-box; }
.oc-actions .oc-send { margin-left: auto; }
.oc-attachments { display: flex; flex-wrap: wrap; gap: 6px; padding: 2px 6px 0; }
.oc-msg .oc-attachments { padding: 0 0 6px; margin-bottom: 0; }
.oc-chip { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 999px; border: 1px solid var(--background-modifier-border); background: var(--background-modifier-hover); color: var(--text-accent); font-size: 12px; font-weight: 500; line-height: 1.5; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-msg.user .oc-chip { background: transparent; border-color: var(--background-modifier-border); color: var(--text-accent); }
.oc-chip-x { cursor: pointer; opacity: 0.55; font-weight: 700; }
.oc-chip-x:hover { opacity: 1; }
.oc-mention-popup { display: none; border: 1px solid var(--background-modifier-border); border-radius: 12px; background: var(--background-primary); max-height: 280px; overflow-y: auto; padding: 6px; margin-bottom: 4px; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14); }
.oc-mention-item { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-radius: 8px; cursor: pointer; font-size: 12px; line-height: 1.4; }
.oc-mention-item.is-selected { background: var(--background-modifier-hover); }
.oc-mention-icon { display: flex; align-items: center; justify-content: center; width: 16px; height: 16px; flex: 0 0 16px; color: var(--text-muted); }
.oc-mention-icon svg { width: 16px; height: 16px; display: block; }
.oc-mention-name { color: var(--text-normal); font-weight: 600; white-space: nowrap; }
.oc-mention-path { color: var(--text-faint); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.oc-view .oc-icon-btn { width: 44px; height: 44px; min-width: 44px; min-height: 44px; border-radius: 50%; border: none; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; background: transparent; color: var(--text-normal); padding: 0; margin: 0; flex: 0 0 44px; overflow: hidden; box-sizing: border-box; box-shadow: none; }
.oc-view .oc-icon-btn:hover { background: var(--background-modifier-hover) !important; }
.oc-view .oc-icon-btn svg { width: 20px; height: 20px; display: block; color: currentColor; }
.oc-view .oc-icon-btn.oc-send { background: var(--background-modifier-hover) !important; color: var(--text-muted) !important; }
.oc-view .oc-icon-btn.oc-send-ready { background: var(--interactive-accent) !important; color: var(--text-on-accent) !important; }
.oc-view .oc-icon-btn.oc-send-ready:hover { background: var(--interactive-accent) !important; opacity: 0.88; }
.oc-view .oc-icon-btn.oc-stop { border-radius: 12px; background: var(--text-error) !important; color: white !important; }
.oc-view .oc-icon-btn.oc-stop:hover { opacity: 0.9; background: var(--text-error) !important; }
.oc-perms { display: flex; flex-direction: column; gap: 8px; }
.oc-perms:empty { display: none; }
.oc-perm-wrap { padding: 8px 12px 0; }
.oc-perm { background: var(--background-modifier-error); border: 1px solid var(--background-modifier-border); border-radius: 12px; padding: 10px 12px; }
.oc-perm-head { display: flex; align-items: center; gap: 7px; font-size: 13px; font-weight: 600; color: var(--text-normal); margin-bottom: 4px; }
.oc-perm-icon { display: inline-flex; color: var(--text-error); flex: 0 0 auto; }
.oc-perm-icon svg { width: 15px; height: 15px; display: block; }
.oc-perm-detail { font-size: 12px; line-height: 1.5; color: var(--text-muted); overflow-wrap: anywhere; margin-bottom: 8px; }
.oc-perm-actions { display: flex; gap: 6px; flex-wrap: wrap; }
body.is-mobile .oc-input-area textarea,
body.is-mobile .oc-model-select { font-size: 16px; }
`;

const DEFAULTS = {
  serverUrl: 'http://127.0.0.1:4096',
  username: 'opencode',
  password: '',
  directory: '/home/po/vaults/cegep',
  model: '',
  strength: '',
  customCommands: '',
};

function joinUrl(base, path) {
  const b = (base || '').replace(/\/+$/, '');
  const p = path.startsWith('/') ? path : '/' + path;
  return b + p;
}

function parseCustomCommandsText(raw) {
  const out = [];
  for (const line of String(raw || '').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq < 1) continue;
    const name = t.slice(0, eq).trim().replace(/^\//, '').toLowerCase();
    const template = t.slice(eq + 1).trim();
    if (name && template && !/\s/.test(name)) out.push({ name, template });
  }
  return out;
}

class OpencodePlugin extends Plugin {
  async onload() {
    await this.loadSettings();
    this.injectStyles();
    this.registerView(VIEW_TYPE, (leaf) => new OpencodeView(leaf, this));
    this.addRibbonIcon('bot', 'OpenCode', () => this.activateView());
    this.addCommand({ id: 'open-opencode', name: 'Open OpenCode (homeserver)', callback: () => this.focusPanel() });
    this.addCommand({ id: 'focus-opencode-input', name: 'OpenCode: Focus chat input', callback: () => this.focusPanel() });
    this.addCommand({ id: 'new-opencode-chat', name: 'OpenCode: New chat', callback: async () => {
      const view = await this.openView();
      if (view) await view.newSession();
    } });
    this.addCommand({ id: 'stop-opencode-reply', name: 'OpenCode: Stop reply', callback: () => {
      const view = this.getViewIfOpen();
      if (view && view.isBusy) view.stop();
      else new Notice('OpenCode: nothing to stop');
    } });
    this.addCommand({ id: 'ask-about-selection', name: 'OpenCode: Ask about selection', callback: async () => {
      const selection = this.activeEditorSelection();
      const view = await this.openView();
      if (!view) return;
      if (selection) {
        const cur = view.inputEl.value || '';
        view.inputEl.value = cur ? cur.replace(/\s+$/, '') + '\n' + selection : selection;
        view.updateSendState();
      } else {
        new Notice('OpenCode: no text selected');
      }
      view.inputEl.focus();
    } });
    this.addCommand({ id: 'attach-active-note', name: 'OpenCode: Attach active note', callback: async () => {
      const file = this.app.workspace.getActiveFile();
      const view = await this.openView();
      if (!view) return;
      if (file) view.addAttachment(file);
      else new Notice('OpenCode: no active note');
      view.inputEl.focus();
    } });
    this.addCommand({ id: 'open-opencode-history', name: 'OpenCode: Chat history', callback: async () => {
      const view = await this.openView();
      if (view && view.sessionsEl && view.sessionsEl.style.display === 'none') view.renderSessions();
    } });
    this.addCommand({ id: 'copy-last-opencode-reply', name: 'OpenCode: Copy last reply', callback: async () => {
      const view = this.getViewIfOpen();
      const msg = view && [...view.messages].reverse().find(m => m.role === 'assistant' && m.text);
      if (msg) await view.copyText(msg.text, null);
      else new Notice('OpenCode: no reply to copy');
    } });
    for (const c of parseCustomCommandsText(this.settings.customCommands)) {
      this.addCommand({ id: 'custom-' + c.name, name: 'OpenCode: /' + c.name, callback: async () => {
        const selection = this.activeEditorSelection();
        const view = await this.openView();
        if (!view) return;
        view.inputEl.value = c.template.includes('{text}') ? c.template.split('{text}').join(selection) : c.template;
        view.updateSendState();
        view.inputEl.focus();
      } });
    }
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

  async openView() {
    await this.activateView();
    const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
    return leaves && leaves[0] ? leaves[0].view : null;
  }

  async focusPanel() {
    const view = await this.openView();
    if (!view) return;
    const focus = () => {
      if (!view.inputEl) return;
      view.inputEl.focus();
      try {
        const len = (view.inputEl.value || '').length;
        view.inputEl.setSelectionRange(len, len);
      } catch (e) { /* ignore */ }
    };
    focus();
    window.setTimeout(focus, 100);
  }

  getViewIfOpen() {
    const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
    return leaves && leaves[0] ? leaves[0].view : null;
  }

  activeEditorSelection() {
    try {
      const leaf = this.app.workspace.activeLeaf;
      const editor = leaf && leaf.view && leaf.view.editor;
      if (editor && editor.getSelection) return editor.getSelection() || '';
    } catch (e) { /* ignore */ }
    return '';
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
    this.commandItems = [];
    this.commandIndex = 0;
    this.commandAt = 0;
    this.commandQuery = '';
    this.serverCommands = [];
    this.serverSkills = [];
    this.defaultModel = null;
    this.sessions = [];
    this.turnStartedAt = null;
    this.forceScroll = false;
    this.expandedSteps = new Set();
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
    header.createSpan({ cls: 'oc-title', text: 'OpenCode' });
    const statusWrap = header.createSpan({ cls: 'oc-status-wrap' });
    this.statusDotEl = statusWrap.createSpan({ cls: 'oc-status-dot' });
    this.statusEl = statusWrap.createSpan({ cls: 'oc-status', text: 'connecting...' });

    // messages
    this.messagesEl = root.createDiv({ cls: 'oc-messages' });
    this.permEl = root.createDiv({ cls: 'oc-perms oc-perm-wrap' });

    // bottom controls: tools row above the composer, like Copilot
    const bottom = root.createDiv({ cls: 'oc-bottom' });
    const tools = bottom.createDiv({ cls: 'oc-composer-tools' });
    this.historyBtn = tools.createEl('button', { cls: 'oc-tool-btn', attr: { title: 'Chat history', 'aria-label': 'Chat history' } });
    this.historyBtn.innerHTML = ICONS.history;
    this.historyBtn.addEventListener('click', () => this.toggleSessions());
    this.newBtn = tools.createEl('button', { cls: 'oc-tool-btn', attr: { title: 'New chat', 'aria-label': 'New chat' } });
    this.newBtn.innerHTML = ICONS['message-plus'];
    this.newBtn.addEventListener('click', () => this.newSession());

    this.sessionsEl = bottom.createDiv({ cls: 'oc-mention-popup oc-sessions-popup' });
    this.sessionsEl.style.display = 'none';
    this.sessionsEl.addEventListener('mousedown', (e) => e.preventDefault());
    this.installSessionsOutsideCloser();

    // input
    const inputArea = bottom.createDiv({ cls: 'oc-input-area oc-composer' });
    inputArea.style.display = 'flex';
    inputArea.style.flexDirection = 'column';
    inputArea.style.gap = '8px';
    inputArea.style.width = '100%';
    this.mentionEl = inputArea.createDiv({ cls: 'oc-mention-popup' });
    this.mentionEl.style.display = 'none';
    this.mentionEl.addEventListener('mousedown', (e) => e.preventDefault());
    this.commandEl = inputArea.createDiv({ cls: 'oc-mention-popup oc-command-popup' });
    this.commandEl.style.display = 'none';
    this.commandEl.addEventListener('mousedown', (e) => e.preventDefault());
    this.attachEl = inputArea.createDiv({ cls: 'oc-attachments' });
    this.attachEl.style.display = 'none';
    this.attachEl.style.flexWrap = 'wrap';
    this.attachEl.style.gap = '6px';
    this.inputEl = inputArea.createEl('textarea');
    this.inputEl.placeholder = 'Ask anything · @ to add context · / for commands';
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
    this.inputEl.addEventListener('input', () => {
      this.updateMention();
      this.updateCommand();
      this.updateSendState();
    });
    this.inputEl.addEventListener('keydown', (e) => this.onInputKeydown(e));
    this.inputEl.addEventListener('blur', () => {
      window.setTimeout(() => { this.closeMention(); this.closeCommand(); }, 150);
    });

    const actions = inputArea.createDiv({ cls: 'oc-actions' });
    actions.style.display = 'flex';
    actions.style.gap = '6px';
    actions.style.alignItems = 'center';
    actions.style.width = '100%';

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

    this.modelSelect = actions.createEl('select', { cls: 'oc-model-select', attr: { title: 'Model', 'aria-label': 'Model' } });
    this.modelSelect.createEl('option', { value: '', text: 'default model' });
    this.modelSelect.addEventListener('change', () => this.changeModel());

    this.strengthSelect = actions.createEl('select', { cls: 'oc-model-select oc-strength-select', attr: { title: 'Strength (reasoning effort)', 'aria-label': 'Strength (reasoning effort)' } });
    this.strengthSelect.createEl('option', { value: '', text: 'default' });
    this.strengthSelect.disabled = true;
    this.strengthSelect.addEventListener('change', () => this.changeStrength());

    this.sendBtn = actions.createEl('button', { cls: 'oc-icon-btn oc-send', attr: { title: 'Send', 'aria-label': 'Send' } });
    this.styleIconButton(this.sendBtn);
    this.sendBtn.style.marginLeft = 'auto';
    this.applyIcon(this.sendBtn, 'arrow-up', 'Send');
    this.sendBtn.addEventListener('click', () => { if (this.isBusy) this.stop(); else this.send(); });

    await this.refreshModels();
    await this.refreshCommands();
    await this.refreshSkills();
    await this.testConnection();
    await this.newSession();
    await this.refreshSessions();
  }

  async onClose() {
    if (this.pollTimer) { clearInterval(this.pollTimer); this.pollTimer = null; }
    this.removeSessionsOutsideCloser();
  }

  installSessionsOutsideCloser() {
    if (!this.sessionsEl || this._onSessionsOutsideClick) return;
    this._onSessionsOutsideClick = (e) => {
      if (!this.sessionsEl || this.sessionsEl.style.display === 'none') return;
      const t = e.target;
      if (t && (this.sessionsEl.contains(t) || (this.historyBtn && this.historyBtn.contains(t)))) return;
      this.sessionsEl.style.display = 'none';
    };
    document.addEventListener('click', this._onSessionsOutsideClick, true);
  }

  removeSessionsOutsideCloser() {
    if (!this._onSessionsOutsideClick) return;
    document.removeEventListener('click', this._onSessionsOutsideClick, true);
    this._onSessionsOutsideClick = null;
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
      if (this.statusDotEl) this.statusDotEl.style.background = 'var(--text-success)';
    } catch (e) {
      this.statusEl.setText('error: ' + e.message);
      this.statusEl.style.color = 'var(--text-error)';
      if (this.statusDotEl) this.statusDotEl.style.background = 'var(--text-error)';
    }
  }

  async refreshModels() {
    try {
      const r = await this.req('GET', '/api/model');
      this.models = (r && r.data) || [];
      // clear
      while (this.modelSelect.options.length > 1) this.modelSelect.remove(1);
      for (const m of this.models) {
        const opt = this.modelSelect.createEl('option', { value: m.providerID + '/' + m.id, text: m.name || m.id });
        opt.title = m.providerID + '/' + m.id;
      }
      if (this.plugin.settings.model) this.modelSelect.value = this.plugin.settings.model;
      try {
        const dir = encodeURIComponent(this.plugin.settings.directory || '');
        const d = await this.req('GET', '/api/model/default?location%5Bdirectory%5D=' + dir);
        this.defaultModel = (d && d.data) || null;
      } catch (e) {
        this.defaultModel = null;
      }
      this.refreshStrengthPicker();
    } catch (e) {
      new Notice('OpenCode: could not load models: ' + e.message);
    }
  }

  selectedModelEntry() {
    const val = (this.modelSelect && this.modelSelect.value) || '';
    let providerID = '';
    let id = '';
    if (val) {
      const parts = val.split('/');
      providerID = parts[0];
      id = parts.slice(1).join('/');
    } else if (this.defaultModel) {
      providerID = this.defaultModel.providerID || '';
      id = this.defaultModel.modelID || this.defaultModel.id || '';
    }
    return (this.models || []).find(m => m.providerID === providerID && m.id === id) || null;
  }

  refreshStrengthPicker() {
    if (!this.strengthSelect) return;
    const entry = this.selectedModelEntry();
    const variants = (entry && Array.isArray(entry.variants)) ? entry.variants : [];
    const current = this.plugin.settings.strength || '';
    const keep = variants.some(v => v.id === current);
    if (!keep && current && this.plugin.settings) this.plugin.settings.strength = '';
    this.strengthSelect.empty();
    const def = this.strengthSelect.createEl('option', { value: '', text: variants.length ? 'default' : '—' });
    this.strengthSelect.disabled = !variants.length;
    for (const v of variants) {
      this.strengthSelect.createEl('option', { value: v.id, text: v.id });
    }
    this.strengthSelect.value = keep ? current : '';
  }

  async changeStrength() {
    if (!this.strengthSelect || !this.modelSelect) return;
    this.plugin.settings.strength = this.strengthSelect.value || '';
    await this.plugin.saveSettings();
    if (!this.sessionId || !this.modelSelect.value) return;
    const [providerID, ...rest] = this.modelSelect.value.split('/');
    const id = rest.join('/');
    try {
      await this.req('POST', '/api/session/' + this.sessionId + '/model', { model: { providerID, id, variant: this.plugin.settings.strength || undefined } });
    } catch (e) {
      new Notice('OpenCode: ' + e.message);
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
      if (this.plugin.settings.model) {
        const parts = this.plugin.settings.model.split('/');
        const providerID = parts[0];
        const modelId = parts.slice(1).join('/');
        if (providerID && modelId) {
          const entry = (this.models || []).find(m => m.providerID === providerID && m.id === modelId);
          if (entry && Array.isArray(entry.variants) && this.plugin.settings.strength && !entry.variants.some(v => v.id === this.plugin.settings.strength)) {
            this.plugin.settings.strength = '';
          }
          if (this.refreshStrengthPicker) this.refreshStrengthPicker();
          try {
            await this.req('POST', '/api/session/' + this.sessionId + '/model', { model: { providerID, id: modelId, variant: this.plugin.settings.strength || undefined } });
          } catch (e) {
            new Notice('OpenCode: could not set model: ' + e.message);
          }
        }
      }
      new Notice('OpenCode: new session');
      if (autoAttach && Platform.isIosApp) {
        const file = this.app.workspace.getActiveFile();
        if (file) this.addAttachment(file);
      }
      await this.refreshSessions();
    } catch (e) {
      new Notice('OpenCode: ' + e.message);
    }
    if (this.inputEl) this.inputEl.focus();
  }

  async refreshCommands() {
    try {
      const dir = encodeURIComponent(this.plugin.settings.directory || '');
      const r = await this.req('GET', '/api/command?location%5Bdirectory%5D=' + dir);
      this.serverCommands = (r && r.data) || [];
    } catch (e) {
      this.serverCommands = [];
    }
  }

  async refreshSkills() {
    try {
      const dir = encodeURIComponent(this.plugin.settings.directory || '');
      const r = await this.req('GET', '/api/skill?location%5Bdirectory%5D=' + dir);
      this.serverSkills = ((r && r.data) || []).map(s => ({
        id: s.id,
        name: String(s.name || s.id || ''),
        description: s.description || '',
      })).filter(s => s.name);
    } catch (e) {
      this.serverSkills = [];
    }
  }

  parseCustomCommands() {
    return parseCustomCommandsText(this.plugin.settings && this.plugin.settings.customCommands);
  }

  slashCommands(query) {
    const q = (query || '').toLowerCase();
    const byName = new Map();
    const add = (cmd) => { if (!byName.has(cmd.name)) byName.set(cmd.name, cmd); };
    add({ name: 'new', desc: 'Start a new chat', kind: 'action', action: 'new' });
    add({ name: 'stop', desc: 'Stop the current reply', kind: 'action', action: 'stop' });
    for (const c of this.parseCustomCommands()) add({ name: c.name, desc: 'Custom command', kind: 'prompt', template: c.template });
    for (const s of this.serverSkills || []) add({ name: String(s.name).toLowerCase(), desc: s.description || 'Skill', kind: 'skill', skillId: s.id });
    for (const c of this.serverCommands || []) add({ name: String(c.name).toLowerCase(), desc: c.description || 'Server command', kind: 'server' });
    let list = [...byName.values()];
    if (q) {
      list = list.filter(c => c.name.includes(q));
      list.sort((a, b) => {
        const as = a.name.startsWith(q) ? 0 : 1;
        const bs = b.name.startsWith(q) ? 0 : 1;
        return as !== bs ? as - bs : a.name.localeCompare(b.name);
      });
    }
    return list.slice(0, 10);
  }

  updateCommand() {
    if (!this.commandEl || !this.inputEl) return;
    const value = this.inputEl.value || '';
    const pos = this.inputEl.selectionStart == null ? value.length : this.inputEl.selectionStart;
    const before = value.slice(0, pos);
    const m = before.match(/(?:^|\n)\/([^\s/]*)$/);
    if (!m) { this.closeCommand(); return; }
    const at = pos - m[0].length + (m[0].startsWith('\n') ? 1 : 0);
    const query = m[1];
    const items = this.slashCommands(query);
    if (!items.length) { this.closeCommand(); return; }
    if (query !== this.commandQuery) this.commandIndex = 0;
    this.commandQuery = query;
    this.commandAt = at;
    this.commandItems = items;
    if (this.commandIndex >= items.length) this.commandIndex = 0;
    this.renderCommand();
  }

  closeCommand() {
    if (!this.commandEl) return;
    this.commandEl.style.display = 'none';
    this.commandItems = [];
    this.commandIndex = 0;
    this.commandQuery = '';
  }

  moveCommand(delta) {
    if (!this.commandItems.length) return;
    this.commandIndex = (this.commandIndex + delta + this.commandItems.length) % this.commandItems.length;
    this.renderCommand();
  }

  renderCommand() {
    if (!this.commandEl) return;
    this.commandEl.empty();
    if (!this.commandItems.length) {
      this.commandEl.style.display = 'none';
      return;
    }
    this.commandEl.style.display = 'block';
    for (let i = 0; i < this.commandItems.length; i++) {
      const cmd = this.commandItems[i];
      const item = this.commandEl.createDiv({ cls: 'oc-mention-item' + (i === this.commandIndex ? ' is-selected' : '') });
      item.createSpan({ cls: 'oc-mention-name', text: '/' + cmd.name });
      item.createSpan({ cls: 'oc-mention-path', text: cmd.desc });
      item.addEventListener('mousedown', (e) => e.preventDefault());
      item.addEventListener('click', () => this.selectCommand(cmd));
    }
    const selected = this.commandEl.children[this.commandIndex];
    if (selected && selected.scrollIntoView) selected.scrollIntoView({ block: 'nearest' });
  }

  selectCommand(cmd) {
    if (!cmd || !this.inputEl) return;
    const value = this.inputEl.value || '';
    const pos = this.inputEl.selectionStart == null ? value.length : this.inputEl.selectionStart;
    const at = this.commandAt;
    const argsAfter = value.slice(pos).trim();
    this.closeCommand();
    if (cmd.kind === 'action') {
      if (at >= 0 && at <= pos) {
        this.inputEl.value = value.slice(0, at) + value.slice(pos);
        this.inputEl.setSelectionRange(at, at);
      }
      this.updateSendState();
      if (cmd.action === 'new') this.newSession();
      else if (cmd.action === 'stop') this.stop();
      return;
    }
    if (cmd.kind === 'prompt') {
      const expanded = cmd.template.includes('{text}')
        ? cmd.template.split('{text}').join(argsAfter)
        : cmd.template + (argsAfter ? ' ' + argsAfter : '');
      this.inputEl.value = value.slice(0, at) + expanded + value.slice(pos);
      const caret = at + expanded.length;
      this.inputEl.setSelectionRange(caret, caret);
      this.updateSendState();
      this.inputEl.focus();
      return;
    }
    // server command / skill: complete "/name " and dispatch on send
    this.inputEl.value = value.slice(0, at) + '/' + cmd.name + ' ' + value.slice(pos);
    const caret = at + cmd.name.length + 2;
    this.inputEl.setSelectionRange(caret, caret);
    this.updateSendState();
    this.inputEl.focus();
  }

  async runServerCommand(name, args, attachments, displayText) {
    if (!this.sessionId) await this.newSession(false);
    if (!this.sessionId) return;
    this.messages.push({ role: 'user', text: displayText, attachments: attachments || [] });
    this.messages.push({ role: 'assistant', text: '' });
    this.forceScroll = true;
    this.isBusy = true;
    this.turnStartedAt = Date.now();
    this.renderMessages();
    this.inputEl.value = '';
    this.attachments = [];
    this.renderAttachments();
    this.setBusy(true);
    try {
      await this.req('POST', '/api/session/' + this.sessionId + '/command', { name, text: args || '' });
      this.startPolling();
    } catch (e) {
      this.messages[this.messages.length - 1].text = 'Error: ' + e.message;
      this.isBusy = false;
      this.setBusy(false);
      this.renderMessages();
    }
  }

  async runSkillPrompt(skill, args, attachments, displayText) {
    if (!this.sessionId) await this.newSession(false);
    if (!this.sessionId) return;
    const refs = (attachments || []).map(a => '@' + a.path).join('\n');
    const promptText = refs ? refs + (args ? '\n\n' + args : '') : (args || '');
    this.messages.push({ role: 'user', text: displayText, attachments: attachments || [] });
    this.messages.push({ role: 'assistant', text: '' });
    this.forceScroll = true;
    this.isBusy = true;
    this.turnStartedAt = Date.now();
    this.renderMessages();
    this.inputEl.value = '';
    this.attachments = [];
    this.renderAttachments();
    this.setBusy(true);
    try {
      await this.req('POST', '/api/session/' + this.sessionId + '/prompt', { text: promptText, skills: [{ id: skill.id }] });
      this.startPolling();
    } catch (e) {
      this.messages[this.messages.length - 1].text = 'Error: ' + e.message;
      this.isBusy = false;
      this.setBusy(false);
      this.renderMessages();
    }
  }

  toggleSessions() {
    if (!this.sessionsEl) return;
    if (this.sessionsEl.style.display !== 'none') {
      this.sessionsEl.style.display = 'none';
      return;
    }
    this.renderSessions();
  }

  renderSessions() {
    if (!this.sessionsEl) return;
    this.sessionsEl.empty();
    if (!this.sessions || !this.sessions.length) {
      this.sessionsEl.style.display = 'block';
      const item = this.sessionsEl.createDiv({ cls: 'oc-mention-item' });
      item.createSpan({ cls: 'oc-mention-name', text: 'No chats yet' });
      return;
    }
    this.sessionsEl.style.display = 'block';
    for (const s of this.sessions) {
      const item = this.sessionsEl.createDiv({ cls: 'oc-mention-item' + (s.id === this.sessionId ? ' is-selected' : '') });
      item.createSpan({ cls: 'oc-mention-name', text: s.title || 'Untitled chat' });
      let when = '';
      try { when = s.time && s.time.updated ? new Date(s.time.updated).toLocaleDateString() : ''; } catch (e) { when = ''; }
      item.createSpan({ cls: 'oc-mention-path', text: when });
      item.addEventListener('mousedown', (e) => e.preventDefault());
      item.addEventListener('click', () => {
        this.sessionsEl.style.display = 'none';
        this.switchSession(s.id);
      });
    }
  }

  formatDuration(ms) {
    const total = Math.max(0, Math.round(ms / 1000));
    if (total < 60) return total + 's';
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    if (mins < 60) return secs ? mins + 'm ' + secs + 's' : mins + 'm';
    const hrs = Math.floor(mins / 60);
    return hrs + 'h ' + (mins % 60) + 'm';
  }

  async changeModel() {
    if (!this.sessionId) return;
    const val = this.modelSelect.value;
    if (!val) return;
    const [providerID, ...rest] = val.split('/');
    const id = rest.join('/');
    const entry = (this.models || []).find(m => m.providerID === providerID && m.id === id);
    const variants = (entry && Array.isArray(entry.variants)) ? entry.variants : [];
    if (this.plugin.settings.strength && !variants.some(v => v.id === this.plugin.settings.strength)) {
      this.plugin.settings.strength = '';
    }
    this.refreshStrengthPicker();
    try {
      await this.req('POST', '/api/session/' + this.sessionId + '/model', { model: { providerID, id, variant: this.plugin.settings.strength || undefined } });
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
    this.updateSendState();
  }

  updateSendState() {
    if (!this.sendBtn) return;
    const hasText = !!(this.inputEl && this.inputEl.value && this.inputEl.value.trim());
    const hasFiles = !!(this.attachments && this.attachments.length);
    this.sendBtn.classList.toggle('oc-send-ready', hasText || hasFiles);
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
    const commandOpen = this.commandEl && this.commandEl.style.display !== 'none';
    if (commandOpen) {
      if (e.key === 'Escape') { e.preventDefault(); this.closeCommand(); return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); this.moveCommand(1); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); this.moveCommand(-1); return; }
      if (e.key === 'Tab') { e.preventDefault(); this.selectCommand(this.commandItems[this.commandIndex]); return; }
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.selectCommand(this.commandItems[this.commandIndex]);
        return;
      }
    }
    const open = this.mentionEl && this.mentionEl.style.display !== 'none';
    if (open) {
      if (e.key === 'Escape') { e.preventDefault(); this.closeMention(); return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); this.moveMention(1); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); this.moveMention(-1); return; }
      if (e.key === 'Tab') { e.preventDefault(); this.selectMention(this.mentionItems[this.mentionIndex]); return; }
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.selectMention(this.mentionItems[this.mentionIndex]);
        return;
      }
    }
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.send(); }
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
    let text = (this.inputEl.value || '').trim();
    const attachments = this.attachments.slice();
    if (!text && attachments.length === 0) return;

    const slash = text.match(/^\/([A-Za-z0-9_-]+)(?:\s+([\s\S]*))?$/);
    if (slash) {
      const name = slash[1].toLowerCase();
      const args = (slash[2] || '').trim();
      if (name === 'new') {
        this.inputEl.value = '';
        this.updateSendState();
        await this.newSession();
        return;
      }
      if (name === 'stop') {
        this.inputEl.value = '';
        this.updateSendState();
        this.stop();
        return;
      }
      const custom = this.parseCustomCommands().find(c => c.name === name);
      const skill = !custom ? (this.serverSkills || []).find(s => String(s.name).toLowerCase() === name) : null;
      if (custom && !attachments.length) {
        text = custom.template.includes('{text}')
          ? custom.template.split('{text}').join(args)
          : custom.template + (args ? ' ' + args : '');
      } else if (skill) {
        await this.runSkillPrompt(skill, args, attachments, text);
        return;
      } else if (!custom && (this.serverCommands || []).some(c => String(c.name).toLowerCase() === name)) {
        await this.runServerCommand(name, args, attachments, text);
        return;
      }
    }

    if (!this.sessionId) await this.newSession(false);
    if (!this.sessionId) return;

    const refs = attachments.map(a => '@' + a.path).join('\n');
    const promptText = refs ? refs + (text ? '\n\n' + text : '') : text;

    this.messages.push({ role: 'user', text, attachments });
    this.messages.push({ role: 'assistant', text: '' });
    this.forceScroll = true;
    this.isBusy = true;
    this.turnStartedAt = Date.now();
    this.renderMessages();
    this.inputEl.value = '';
    this.attachments = [];
    this.renderAttachments();
    this.setBusy(true);

    try {
      await this.req('POST', '/api/session/' + this.sessionId + '/prompt', { text: promptText });
      this.startPolling();
    } catch (e) {
      this.messages[this.messages.length - 1].text = 'Error: ' + e.message;
      this.isBusy = false;
      this.setBusy(false);
      this.renderMessages();
    }
  }

  chronological(msgs) {
    // GET /api/session/{id}/message returns newest-first (descending time.created).
    // Normalize to oldest-first so rendering and "last assistant" logic are chronological.
    return (msgs || [])
      .map((m, i) => ({ m, i, c: (m.time && m.time.created) || 0 }))
      .sort((a, b) => (a.c !== b.c ? a.c - b.c : b.i - a.i))
      .map(d => d.m);
  }

  isTerminalFinish(finish) {
    return !!finish && finish !== 'tool-calls';
  }

  turnErrorText(msgs) {
    const list = msgs || [];
    const assistants = list.filter(m => m.type === 'assistant');
    const last = assistants[assistants.length - 1];
    const lastCreated = (last && last.time && last.time.created) || 0;
    let failedIdle = null;
    for (let i = list.length - 1; i >= 0; i--) {
      const m = list[i];
      if (m.type === 'idle' && m.outcome === 'failed') {
        const created = (m.time && m.time.created) || 0;
        if (lastCreated) {
          if (created >= lastCreated - 1000) { failedIdle = m; break; }
        } else if (!this.turnStartedAt || created >= this.turnStartedAt - 5000) {
          failedIdle = m;
          break;
        }
      }
    }
    const err = (last && last.error) || (failedIdle && failedIdle.error);
    const msg = (err && err.data && err.data.message) || (err && err.message) || (typeof err === 'string' ? err : '');
    if (msg) return 'Error: ' + msg;
    if ((last && last.finish === 'error') || failedIdle) return 'Error: the agent turn failed';
    return '';
  }

  startPolling() {
    if (this.pollTimer) clearInterval(this.pollTimer);
    let lastCount = 0;
    let stableTicks = 0;
    this.pollTimer = setInterval(async () => {
      try {
        const r = await this.req('GET', '/api/session/' + this.sessionId + '/message');
        const msgs = this.chronological((r && r.data) || []);
        // find assistant messages
        const assistants = msgs.filter(m => m.type === 'assistant');
        const lastAssistant = assistants[assistants.length - 1];
        const errText = this.turnErrorText(msgs);
        if (assistants.length > 0) {
          let lastUserIdx = -1;
          msgs.forEach((mm, i) => { if (mm.type === 'user') lastUserIdx = i; });
          let turnAsst = msgs.slice(lastUserIdx + 1).filter(mm => mm.type === 'assistant');
          if (!turnAsst.length) turnAsst = assistants.slice(-1);
          const placeholder = this.messages[this.messages.length - 1];
          const steps = [];
          let fullText = '';
          for (const a of turnAsst) {
            for (const s of this.stepsFromContent(a.content, a.id)) {
              steps.push(s);
              if (s.kind === 'text') fullText += s.text;
            }
          }
          if (steps.length) placeholder.steps = steps;
          if (fullText) {
            placeholder.text = fullText;
          } else if (errText) {
            placeholder.text = errText;
          }
          this.renderMessages();
        } else if (errText) {
          this.messages[this.messages.length - 1].text = errText;
          this.renderMessages();
        }
        // surface permission requests as they arrive
        await this.checkPermissions();
        // done only on a terminal finish (stop/length/error/...), never on a
        // mid-turn 'tool-calls' step; a failed turn with no assistant counts too
        const done = (!!lastAssistant && this.isTerminalFinish(lastAssistant.finish)) || (!assistants.length && !!errText);
        if (done) {
          // permission requests?
          await this.checkPermissions();
          clearInterval(this.pollTimer);
          this.pollTimer = null;
          if (this.turnStartedAt && this.messages.length) {
            this.messages[this.messages.length - 1].durationMs = Date.now() - this.turnStartedAt;
            this.turnStartedAt = null;
          }
          this.isBusy = false;
          this.setBusy(false);
          this.renderMessages();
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
    const head = el.createDiv({ cls: 'oc-perm-head' });
    const icon = head.createSpan({ cls: 'oc-perm-icon' });
    icon.innerHTML = ICONS.shield;
    head.createSpan({ text: 'Permission requested' });
    el.createDiv({ cls: 'oc-perm-detail', text: pr.action + ' — ' + (pr.resources || []).join(', ') });
    const actions = el.createDiv({ cls: 'oc-perm-actions' });
    const allow = actions.createEl('button', { cls: 'mod-cta', text: 'Allow once' });
    const always = actions.createEl('button', { text: 'Always' });
    const reject = actions.createEl('button', { text: 'Reject' });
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
    btn.style.background = 'transparent';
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
      this.sendBtn.style.background = '';
      this.sendBtn.style.color = '';
      this.updateSendState();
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
    this.turnStartedAt = null;
    this.isBusy = false;
    this.setBusy(false);
  }

  async refreshSessions() {
    try {
      const r = await this.req('GET', '/api/session');
      const sessions = (r && r.data) || [];
      const dir = this.plugin.settings.directory;
      let list = sessions.filter(s => !dir || (s.location && s.location.directory === dir));
      if (list.length === 0) list = sessions;
      list.sort((a, b) => (b.time && b.time.updated || 0) - (a.time && a.time.updated || 0));
      this.sessions = list;
      if (this.sessionsEl && this.sessionsEl.style.display !== 'none') this.renderSessions();
    } catch (e) {
      // ignore transient errors
    }
  }

  async switchSession(id) {
    if (!id || id === this.sessionId) return;
    this.forceScroll = true;
    if (this.pollTimer) { clearInterval(this.pollTimer); this.pollTimer = null; }
    this.sessionId = id;
    this.messages = [];
    this.shownPerms = new Set();
    this.permEl.empty();
    this.isBusy = false;
    this.setBusy(false);
    try {
      const r = await this.req('GET', '/api/session/' + id + '/message');
      const msgs = this.chronological((r && r.data) || []);
      for (const m of msgs) {
        if (m.type === 'user') {
          const files = (m.files || []).map(f => ({ path: f.uri, name: f.name || (f.uri || '').split('/').pop() }));
          const parsed = this.splitAttachments(m.text || '');
          this.messages.push({ role: 'user', text: parsed.text, attachments: files.concat(parsed.attachments) });
        } else if (m.type === 'assistant') {
          const steps = this.stepsFromContent(m.content, m.id);
          const rawText = steps.filter(s => s.kind === 'text').map(s => s.text).join('');
          const text = rawText || this.turnErrorText([m]);
          const durationMs = (m.time && m.time.completed && m.time.created) ? m.time.completed - m.time.created : undefined;
          this.messages.push({ role: 'assistant', text, steps: steps.length ? steps : undefined, durationMs });
        }
      }
      const assistants = msgs.filter(m => m.type === 'assistant');
      const lastAssistant = assistants.length ? assistants[assistants.length - 1] : null;
      const busy = !!lastAssistant && !this.isTerminalFinish(lastAssistant.finish);
      this.isBusy = busy;
      this.setBusy(busy);
      if (busy) this.startPolling();
    } catch (e) {
      new Notice('OpenCode: ' + e.message);
    }
    this.renderMessages();
    await this.refreshSessions();
  }

  iconSpan(container, cls, name) {
    const span = container.createSpan({ cls });
    span.innerHTML = ICONS[name] || '';
    return span;
  }

  async copyText(text, btn) {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch (e) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        ta.remove();
      } catch (e2) {
        ok = false;
      }
    }
    if (!ok) {
      new Notice('OpenCode: could not copy');
      return;
    }
    new Notice('OpenCode: copied');
    if (btn) {
      btn.innerHTML = ICONS.check;
      window.setTimeout(() => { btn.innerHTML = ICONS.copy; }, 1200);
    }
  }

  summarizeToolInput(name, input) {
    const pick = (keys) => {
      for (const k of keys) {
        const v = input ? input[k] : null;
        if (typeof v === 'string' && v) return v;
      }
      return '';
    };
    let raw = '';
    if (name === 'read' || name === 'edit' || name === 'write') raw = pick(['filePath', 'path']);
    else if (name === 'shell' || name === 'bash') raw = pick(['command']);
    else if (name === 'grep') { const p = pick(['pattern']); const path = pick(['path']); raw = p + (path ? ' in ' + path : ''); }
    else if (name === 'glob' || name === 'list') raw = pick(['pattern', 'path']);
    else if (name === 'skill') raw = pick(['id', 'name']);
    else if (name === 'webfetch') raw = pick(['url']);
    else if (name === 'websearch') raw = pick(['query']);
    else if (name === 'task') raw = pick(['description', 'prompt']);
    else {
      raw = pick(['command', 'filePath', 'path', 'url', 'query', 'pattern', 'id', 'course_id', 'range', 'name']);
      if (!raw && input && typeof input === 'object') {
        const vals = Object.values(input).filter(v => typeof v === 'string');
        raw = vals[0] || '';
      }
    }
    let detail = String(raw || '').replace(/\s+/g, ' ').trim();
    if ((name === 'read' || name === 'edit' || name === 'write') && detail) detail = detail.split('/').pop();
    if (detail.length > 90) detail = detail.slice(0, 90) + '…';
    return { detail, detailFull: String(raw || '').trim() };
  }

  toolIconFor(name) {
    const n = String(name || '').toLowerCase();
    if (n === 'shell' || n === 'bash' || n.includes('exec')) return 'terminal';
    if (n === 'read' || n === 'write') return 'file';
    if (n === 'edit' || n === 'patch' || n === 'apply_patch') return 'pen';
    if (n === 'grep' || n === 'glob' || n === 'search' || n.includes('search')) return 'search';
    if (n === 'skill') return 'sparkles';
    if (n === 'task') return 'bot';
    return 'wrench';
  }

  stepsFromContent(content, assistantId) {
    const steps = [];
    (content || []).forEach((part, idx) => {
      const baseId = (assistantId || 'msg') + ':' + idx;
      if (part.type === 'text' && part.text) {
        steps.push({ kind: 'text', text: part.text });
      } else if (part.type === 'reasoning' && part.text) {
        steps.push({ kind: 'reasoning', id: baseId, text: part.text });
      } else if (part.type === 'tool') {
        const st = part.state || {};
        const status = st.status || (part.time && part.time.completed ? 'completed' : (part.time && part.time.ran ? 'running' : 'pending'));
        const summary = this.summarizeToolInput(part.name || 'tool', st.input || {});
        const output = Array.isArray(st.content)
          ? st.content.filter(c => c.type === 'text' && c.text).map(c => c.text).join('\n')
          : '';
        steps.push({
          kind: 'tool',
          id: part.id || baseId,
          name: part.name || 'tool',
          status,
          detail: summary.detail,
          detailFull: summary.detailFull,
          output,
        });
      }
    });
    return steps;
  }

  toggleStep(id, el) {
    if (!this.expandedSteps) this.expandedSteps = new Set();
    if (this.expandedSteps.has(id)) this.expandedSteps.delete(id);
    else this.expandedSteps.add(id);
    el.classList.toggle('is-expanded', this.expandedSteps.has(id));
  }

  activityText(m) {
    const steps = m.steps || [];
    for (let i = steps.length - 1; i >= 0; i--) {
      const s = steps[i];
      if (s.kind === 'tool' && s.status === 'running') {
        return 'Running ' + s.name + (s.detail ? ' — ' + s.detail.slice(0, 60) : '') + '…';
      }
    }
    const last = steps[steps.length - 1];
    if (last) {
      if (last.kind === 'reasoning') return 'Thinking…';
      if (last.kind === 'tool' && last.status === 'pending') return 'Preparing ' + last.name + '…';
      if (last.kind === 'tool') return 'Working…';
    }
    return 'Working…';
  }

  renderStep(container, step) {
    if (!this.expandedSteps) this.expandedSteps = new Set();
    if (step.kind === 'text') {
      const body = container.createDiv({ cls: 'oc-body' });
      try {
        MarkdownRenderer.render(this.app, step.text, body, '', this);
      } catch (e) {
        body.setText(step.text);
      }
      return;
    }
    if (step.kind === 'reasoning') {
      if (!step.text) return;
      const expanded = this.expandedSteps.has(step.id);
      const el = container.createDiv({ cls: 'oc-step oc-step-reasoning' + (expanded ? ' is-expanded' : '') });
      const head = el.createDiv({ cls: 'oc-step-head' });
      this.iconSpan(head.createSpan({ cls: 'oc-step-icon' }), '', 'sparkles');
      head.createSpan({ cls: 'oc-step-title', text: 'Thinking' });
      head.createSpan({ cls: 'oc-step-detail', text: step.text.replace(/\s+/g, ' ').trim() });
      const chev = head.createSpan({ cls: 'oc-step-chevron' });
      chev.innerHTML = ICONS.chevron;
      head.addEventListener('click', () => this.toggleStep(step.id, el));
      el.createDiv({ cls: 'oc-step-body oc-reasoning-body', text: step.text });
      return;
    }
    if (step.kind === 'tool') {
      const status = step.status || 'pending';
      const expanded = this.expandedSteps.has(step.id);
      const expandable = !!(step.output || step.detailFull);
      const el = container.createDiv({ cls: 'oc-step oc-step-tool' + (expanded ? ' is-expanded' : '') });
      const head = el.createDiv({ cls: 'oc-step-head' + (expandable ? '' : ' oc-step-static') });
      this.iconSpan(head.createSpan({ cls: 'oc-step-icon' }), '', this.toolIconFor(step.name));
      head.createSpan({ cls: 'oc-step-title', text: step.name });
      if (step.detail) head.createSpan({ cls: 'oc-step-detail', text: step.detail });
      if (expandable) {
        const chev = head.createSpan({ cls: 'oc-step-chevron' });
        chev.innerHTML = ICONS.chevron;
        head.addEventListener('click', () => this.toggleStep(step.id, el));
      }
      const statusEl = head.createSpan({ cls: 'oc-step-status oc-step-status-' + status });
      if (!expandable) statusEl.style.marginLeft = 'auto';
      if (status === 'running') statusEl.createSpan({ cls: 'oc-spinner' });
      else if (status === 'completed') statusEl.innerHTML = ICONS.check;
      else if (status === 'error') statusEl.innerHTML = ICONS.x;
      else statusEl.createSpan({ cls: 'oc-step-dot' });
      if (expandable) {
        const body = el.createDiv({ cls: 'oc-step-body' });
        if (step.detailFull && step.detailFull !== step.detail) body.createDiv({ cls: 'oc-step-input', text: step.detailFull });
        if (step.output) body.createDiv({ cls: 'oc-step-output', text: step.output });
      }
    }
  }

  renderMessages() {
    const el = this.messagesEl;
    if (!el) return;
    const prevTop = el.scrollTop || 0;
    const pinned = this.forceScroll || (el.scrollHeight - el.scrollTop - el.clientHeight < 80);
    this.forceScroll = false;
    el.empty();
    if (!this.messages.length) {
      const empty = el.createDiv({ cls: 'oc-empty' });
      this.iconSpan(empty.createDiv({ cls: 'oc-empty-icon' }), '', 'bot');
      empty.createDiv({ cls: 'oc-empty-title', text: 'New conversation' });
      empty.createDiv({ cls: 'oc-empty-hint', text: 'Message the agent — type @ to link a vault file.' });
      return;
    }
    let group = null;
    let prevRole = null;
    this.messages.forEach((m, idx) => {
      if (m.role !== prevRole) {
        group = el.createDiv({ cls: 'oc-group oc-group-' + m.role });
        prevRole = m.role;
      }
      const msgEl = group.createDiv({ cls: 'oc-msg oc-msg-' + m.role + ' ' + m.role });
      if (m.role === 'user') this.renderChips(msgEl, m.attachments);
      const isLast = idx === this.messages.length - 1;
      if (m.role === 'assistant' && m.steps && m.steps.length) {
        if (isLast && this.isBusy) {
          const act = msgEl.createDiv({ cls: 'oc-activity' });
          act.createSpan({ cls: 'oc-spinner' });
          let actText = this.activityText(m);
          if (this.turnStartedAt) actText += ' · ' + this.formatDuration(Date.now() - this.turnStartedAt);
          act.createSpan({ cls: 'oc-activity-text', text: actText });
        }
        for (const step of m.steps) this.renderStep(msgEl, step);
      } else if (m.role === 'assistant' && !m.text && isLast && this.isBusy) {
        const typing = msgEl.createDiv({ cls: 'oc-typing' });
        typing.createSpan();
        typing.createSpan();
        typing.createSpan();
      } else if (m.role === 'assistant' || m.text) {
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
      if (m.role === 'assistant' && m.durationMs) {
        const worked = msgEl.createDiv({ cls: 'oc-worked' });
        this.iconSpan(worked.createSpan({ cls: 'oc-worked-icon' }), '', 'grip');
        worked.createSpan({ text: 'Worked for ' + this.formatDuration(m.durationMs) });
      }
      if (m.role === 'assistant' && m.text) {
        const actions = msgEl.createDiv({ cls: 'oc-msg-actions' });
        const copyBtn = actions.createEl('button', { cls: 'oc-copy-btn', attr: { title: 'Copy reply', 'aria-label': 'Copy reply' } });
        copyBtn.innerHTML = ICONS.copy;
        copyBtn.addEventListener('click', () => this.copyText(m.text, copyBtn));
      }
    });
    el.scrollTop = pinned ? el.scrollHeight : prevTop;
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
    new Setting(containerEl).setName('Custom slash commands').setDesc('One per line: name = prompt. Use {text} for the text after the command. Example: summarize = Summarize this: {text}').addTextArea(t => {
      t.setPlaceholder('summarize = Summarize this: {text}').setValue(this.plugin.settings.customCommands || '').onChange(async (v) => { this.plugin.settings.customCommands = v; await this.plugin.saveSettings(); });
    });
  }
}

module.exports = OpencodePlugin;