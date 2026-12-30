// ==UserScript==
// @name         V-OPS Assistant Beta
// @namespace    https://frostyvex.github.io/vops-assistant
// @version      0.1.2
// @description  Protótipo DEMO de comunicação entre o V-OPS Beta e a lista SharePoint MODEC MV23. Não preenche nem envia formulários.
// @match        https://frostyvex.github.io/*
// @match        https://modec.sharepoint.com/teams/TT-Jacarepagu-MV23/*
// @run-at       document-idle
// @noframes
// @inject-into  content
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_info
// @grant        GM.getValue
// @grant        GM.setValue
// @grant        GM.deleteValue
// ==/UserScript==
(function () {
  'use strict';

  const VERSION = '0.1.2';
  const STORE_KEY = 'vops-assistant-demo-payload-v1';
  const BETA_PAGE = document.querySelector('meta[name="vops-assistant-beta"][content="true"]') !== null;
  const SHAREPOINT_HOST = location.hostname === 'modec.sharepoint.com';
  const MV23_LIST_ID = '7DF668AF-10ED-41F0-B197-60DA80BCE846';
  const MAX_AGE_MS = 15 * 60 * 1000;

  async function gmGet(key, fallback) {
    if (typeof GM_getValue === 'function') return GM_getValue(key, fallback);
    if (typeof GM !== 'undefined' && typeof GM.getValue === 'function') return await GM.getValue(key, fallback);
    throw new Error('Armazenamento do gerenciador indisponível.');
  }

  async function gmSet(key, value) {
    if (typeof GM_setValue === 'function') return GM_setValue(key, value);
    if (typeof GM !== 'undefined' && typeof GM.setValue === 'function') return await GM.setValue(key, value);
    throw new Error('Armazenamento do gerenciador indisponível.');
  }

  async function gmDelete(key) {
    if (typeof GM_deleteValue === 'function') return GM_deleteValue(key);
    if (typeof GM !== 'undefined' && typeof GM.deleteValue === 'function') return await GM.deleteValue(key);
    throw new Error('Armazenamento do gerenciador indisponível.');
  }

  function emit(name, detail) {
    try { window.dispatchEvent(new CustomEvent(name, { detail: JSON.stringify(detail || {}) })); } catch (_) {}
  }

  function parseDetail(event) {
    try { return typeof event.detail === 'string' ? JSON.parse(event.detail) : (event.detail || {}); }
    catch (_) { return {}; }
  }

  function handlerName() {
    try {
      if (typeof GM_info !== 'undefined' && GM_info.scriptHandler) return GM_info.scriptHandler;
      if (typeof GM !== 'undefined' && GM.info && GM.info.scriptHandler) return GM.info.scriptHandler;
    } catch (_) {}
    return 'gerenciador de scripts';
  }

  function normalizeListId(value) {
    return String(value || '').replace(/[{}]/g, '').trim().toUpperCase();
  }

  function safeDecode(value) {
    let result = String(value || '');
    for (let i = 0; i < 2; i++) {
      try {
        const decoded = decodeURIComponent(result);
        if (decoded === result) break;
        result = decoded;
      } catch (_) {
        break;
      }
    }
    return result;
  }

  // Reconhece o formulário clássico e o formulário moderno da lista MV23.
  // O caminho exato da lista limita a execução; outros formulários do site não são afetados.
  function isTargetSharePointForm() {
    if (!SHAREPOINT_HOST) return false;

    const path = safeDecode(location.pathname).replace(/\\/g, '/');
    const isLegacyForm = /^\/teams\/TT-Jacarepagu-MV23\/_layouts\/15\/listform\.aspx$/i.test(path);
    const isModernNewForm = /^\/teams\/TT-Jacarepagu-MV23\/Lists\/Status de Voos\/NewForm\.aspx$/i.test(path);
    if (!isLegacyForm && !isModernNewForm) return false;

    const params = new URL(location.href).searchParams;
    const listId = params.get('ListId');
    if (listId && normalizeListId(listId) !== MV23_LIST_ID) return false;

    // No formulário moderno, o SharePoint pode identificar a lista pelo parâmetro "id"
    // em vez de disponibilizar ListId. Quando presente, conferimos também esse caminho.
    const listPath = params.get('id');
    if (isModernNewForm && listPath) {
      const normalizedPath = safeDecode(listPath).toLowerCase().replace(/\\/g, '/');
      if (!normalizedPath.includes('/teams/tt-jacarepagu-mv23/lists/status de voos')) return false;
    }

    return true;
  }

  if (BETA_PAGE) {
    window.addEventListener('vops-assistant-ping', () => {
      emit('vops-assistant-pong', { ok: true, version: VERSION, manager: handlerName() });
    });

    window.addEventListener('vops-assistant-send-demo', async event => {
      const payload = parseDetail(event);
      if (payload.schema !== 'vops-assistant-demo/1' || payload.mode !== 'DEMO') {
        emit('vops-assistant-demo-saved', { ok: false, error: 'Somente pacotes DEMO são aceitos nesta versão.' });
        return;
      }
      if (payload.target?.unit !== 'MV23' || normalizeListId(payload.target?.listId) !== MV23_LIST_ID) {
        emit('vops-assistant-demo-saved', { ok: false, error: 'Destino de teste não reconhecido.' });
        return;
      }

      const safePayload = {
        schema: 'vops-assistant-demo/1',
        mode: 'DEMO',
        createdAt: Date.now(),
        expiresAt: Date.now() + MAX_AGE_MS,
        target: { company: 'MODEC', unit: 'MV23', listId: MV23_LIST_ID },
        fields: {
          atendimento: 'DEMO-VOPS-0001',
          dataVoo: '2099-01-01',
          unidade: 'MV23 - FPSP',
          aeronave: 'DEMO-000',
          modelo: 'DADO FICTÍCIO',
          companhia: 'TESTE',
          vooDe: '00:00',
          checkin: '00:00',
          decolagem: '00:00',
          preposto: 'USUÁRIO DE TESTE',
          observacoes: 'DADOS FICTÍCIOS. NÃO ENVIAR.'
        }
      };

      try {
        await gmSet(STORE_KEY, safePayload);
        emit('vops-assistant-demo-saved', { ok: true, version: VERSION, expiresAt: safePayload.expiresAt });
      } catch (error) {
        emit('vops-assistant-demo-saved', { ok: false, error: String(error?.message || error) });
      }
    });

    window.addEventListener('vops-assistant-clear-demo', async () => {
      try {
        await gmDelete(STORE_KEY);
        emit('vops-assistant-demo-cleared', { ok: true });
      } catch (error) {
        emit('vops-assistant-demo-saved', { ok: false, error: String(error?.message || error) });
      }
    });
    return;
  }

  if (!isTargetSharePointForm()) return;

  async function readPayload() {
    try {
      const payload = await gmGet(STORE_KEY, null);
      if (!payload || payload.schema !== 'vops-assistant-demo/1' || payload.mode !== 'DEMO') return null;
      if (!payload.expiresAt || Date.now() > Number(payload.expiresAt)) {
        await gmDelete(STORE_KEY);
        return null;
      }
      return payload;
    } catch (_) {
      return null;
    }
  }

  const shadowHost = document.createElement('div');
  shadowHost.id = 'vops-assistant-beta-host';
  shadowHost.style.cssText = 'position:fixed;z-index:2147483647;right:12px;bottom:12px;width:min(370px,calc(100vw - 24px));font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;';
  (document.body || document.documentElement).appendChild(shadowHost);
  const root = shadowHost.attachShadow({ mode: 'open' });

  root.innerHTML = `
    <style>
      *{box-sizing:border-box}.panel{background:#211A2E;color:#fff;border:1px solid #A78BFA;border-radius:16px;box-shadow:0 12px 36px #0005;overflow:hidden;font-size:13px}
      .head{padding:12px 14px;background:linear-gradient(110deg,#5426A8,#7041C6);display:flex;align-items:center;justify-content:space-between;gap:8px}
      .brand{font-weight:800;font-size:14px}.beta{font-size:10px;border:1px solid #ffffff80;border-radius:999px;padding:3px 7px}
      .body{padding:13px 14px}.warning{background:#513d1d;color:#ffe5b5;border:1px solid #97713a;padding:8px 9px;border-radius:9px;font-weight:800;font-size:11px;letter-spacing:.02em}
      .muted{color:#d1c6e1;font-size:11px;margin:8px 0}.rows{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px}.item{background:#342747;border:1px solid #514064;border-radius:8px;padding:7px;min-width:0}.k{color:#c0afd9;font-size:10px}.v{font-weight:700;overflow-wrap:anywhere;font-size:12px;margin-top:2px}
      .result{margin-top:10px;background:#173b32;color:#c7f6e8;border-radius:8px;padding:8px;font-size:11px}.actions{display:flex;gap:8px;margin-top:10px}.btn{border:0;border-radius:9px;padding:9px 11px;font-weight:800;cursor:pointer;font-size:12px}.clear{background:#A78BFA;color:#211A2E}.close{background:#493c59;color:#fff}.empty{padding:14px;color:#e1d9ec}.hidden{display:none!important}
    </style>
    <div class="panel" role="status" aria-live="polite">
      <div class="head"><span class="brand">V-OPS Assistant</span><span class="beta">BETA 0.1.2 · TESTE</span></div>
      <div class="body" id="content"><div class="empty">Verificando se há um pacote fictício aguardando…</div></div>
    </div>`;

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  async function render() {
    const box = root.getElementById('content');
    const payload = await readPayload();

    if (!payload) {
      box.innerHTML = '<div class="empty">Nenhum pacote fictício disponível ou o pacote expirou. Volte ao V-OPS Beta, envie novamente o teste e retorne a esta página.</div>';
      return;
    }

    const match = isTargetSharePointForm() && normalizeListId(payload.target?.listId) === MV23_LIST_ID;
    const rows = Object.entries(payload.fields || {}).map(([key, value]) =>
      `<div class="item"><div class="k">${esc(key)}</div><div class="v">${esc(value)}</div></div>`
    ).join('');

    box.innerHTML = `
      <div class="warning">DADOS FICTÍCIOS · NÃO PREENCHER · NÃO ENVIAR</div>
      <div class="muted">${match ? 'Lista MV23 reconhecida. O pacote de teste chegou ao formulário correto.' : 'A lista aberta não corresponde ao destino do pacote de teste MV23.'}</div>
      <div class="rows">${rows}</div>
      <div class="result">${match ? '✓ Comunicação V-OPS → assistente → SharePoint confirmada.' : '⚠ Confira se abriu a lista MV23 correta.'}<br>Este protótipo não altera os campos da página.</div>
      <div class="actions"><button class="btn clear" id="clear">Limpar dados de teste</button><button class="btn close" id="hide">Ocultar</button></div>`;

    root.getElementById('clear').addEventListener('click', async () => {
      await gmDelete(STORE_KEY);
      box.innerHTML = '<div class="empty">Pacote fictício removido. Nenhuma informação foi enviada.</div>';
    });
    root.getElementById('hide').addEventListener('click', () => shadowHost.remove());
  }

  render();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
  window.addEventListener('focus', render);
})();
