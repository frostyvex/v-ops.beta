// ==UserScript==
// @name         V-OPS Assistant Beta
// @namespace    https://frostyvex.github.io/vops-assistant
// @updateURL    https://frostyvex.github.io/v-ops.beta/assistant/vops-assistant.user.js
// @downloadURL  https://frostyvex.github.io/v-ops.beta/assistant/vops-assistant.user.js
// @version      0.1.3
// @description  Assistente Beta do V-OPS para a lista SharePoint MODEC MV23. Preenche somente campos de texto mapeados após comando; nunca salva ou envia.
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

  const VERSION = '0.1.3';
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
          observacoes: 'DADOS FICTÍCIOS. NÃO ENVIAR.',
          desembarque: 'DESEMBARQUE FICTÍCIO - NÃO ENVIAR'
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
      .result{margin-top:10px;background:#173b32;color:#c7f6e8;border-radius:8px;padding:8px;font-size:11px}.actions{display:flex;gap:8px;margin-top:10px}.btn{border:0;border-radius:9px;padding:9px 11px;font-weight:800;cursor:pointer;font-size:12px}.btn:disabled{opacity:.55;cursor:wait}.fill{background:#65DCC0;color:#211A2E;width:100%}.clear{background:#A78BFA;color:#211A2E}.close{background:#493c59;color:#fff}.fill-result{margin-top:8px;background:#30233e;border:1px solid #514064;border-radius:8px;padding:8px;color:#e8def6;font-size:11px;line-height:1.45}.empty{padding:14px;color:#e1d9ec}.hidden{display:none!important}
    </style>
    <div class="panel" role="status" aria-live="polite">
      <div class="head"><span class="brand">V-OPS Assistant</span><span class="beta">BETA 0.1.3 · TESTE</span></div>
      <div class="body" id="content"><div class="empty">Verificando se há um pacote fictício aguardando…</div></div>
    </div>`;

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function normalizeLabel(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\*/g, '')
      .replace(/\s+/g, ' ')
      .replace(/\s*:\s*$/, '')
      .trim()
      .toLocaleLowerCase('pt-BR');
  }

  function isVisibleElement(element) {
    if (!element || !element.isConnected) return false;
    const style = window.getComputedStyle(element);
    return style.display !== 'none' && style.visibility !== 'hidden' && element.getClientRects().length > 0;
  }

  function isTextEntry(element) {
    if (!element || element.disabled || element.readOnly) return false;
    if (element.tagName === 'TEXTAREA') return true;
    if (element.tagName !== 'INPUT') return false;
    return ['text', 'search', 'email', 'tel', 'url'].includes(String(element.type || 'text').toLowerCase());
  }

  const FIELD_CONTROL_SELECTOR = 'input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]), textarea, select, [role="combobox"], [contenteditable="true"]';

  function findControlForLabel(labelText) {
    const expected = normalizeLabel(labelText);

    // 1) Associação HTML padrão: <label for="...">.
    const labels = Array.from(document.querySelectorAll('label, [data-automation-id*="Label"], [class*="ms-Label"], [role="label"], span, div'))
      .filter(node => normalizeLabel(node.innerText || node.textContent) === expected && isVisibleElement(node));

    for (const label of labels) {
      const forId = label.htmlFor || label.getAttribute('for');
      if (forId) {
        const linked = document.getElementById(forId);
        if (linked && isVisibleElement(linked)) return linked;
      }

      // 2) Procura o controle no contêiner mais próximo que tenha apenas um campo.
      let parent = label;
      for (let depth = 0; parent && depth < 8; depth++, parent = parent.parentElement) {
        const controls = Array.from(parent.querySelectorAll(FIELD_CONTROL_SELECTOR)).filter(isVisibleElement);
        if (controls.length === 1) return controls[0];
        if (controls.length > 1) break;
      }
    }

    // 3) Alternativa para controles Fluent/SharePoint ligados por aria-label.
    const controls = Array.from(document.querySelectorAll(FIELD_CONTROL_SELECTOR)).filter(isVisibleElement);
    for (const control of controls) {
      const aria = normalizeLabel(control.getAttribute('aria-label'));
      const placeholder = normalizeLabel(control.getAttribute('placeholder'));
      const labelledBy = String(control.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean)
        .map(id => document.getElementById(id))
        .filter(Boolean)
        .map(node => normalizeLabel(node.innerText || node.textContent));
      if (aria === expected || placeholder === expected || labelledBy.includes(expected)) return control;
    }

    return null;
  }

  function setTextControlValue(control, value) {
    const prototype = Object.getPrototypeOf(control);
    const descriptor = Object.getOwnPropertyDescriptor(prototype, 'value');
    if (descriptor && typeof descriptor.set === 'function') descriptor.set.call(control, value);
    else control.value = value;

    // Dispara os eventos que os formulários React/Fluent usam para reconhecer alterações.
    control.dispatchEvent(new Event('input', { bubbles: true }));
    control.dispatchEvent(new Event('change', { bubbles: true }));
    control.style.outline = '2px solid #65DCC0';
    control.style.outlineOffset = '1px';
    control.setAttribute('data-vops-assistant-filled', 'true');
  }

  function fillMappedTextFields(fields) {
    const mappings = [
      { label: 'Preposto Responsável 1', key: 'preposto' },
      { label: 'Aeronave', key: 'aeronave' },
      { label: 'Nº Atendimento do Voo', key: 'atendimento' },
      { label: 'Cia Aérea', key: 'companhia' },
      { label: 'Tipo de Aeronave e Modelo', key: 'modelo' },
      { label: 'Desembarque', key: 'desembarque' },
      { label: 'Observações', key: 'observacoes' }
    ];

    const filled = [];
    const missing = [];
    const unsupported = [];

    for (const mapping of mappings) {
      const value = fields && fields[mapping.key];
      if (value == null || String(value).trim() === '') {
        missing.push(`${mapping.label} (sem dado no pacote)`);
        continue;
      }

      const control = findControlForLabel(mapping.label);
      if (!control) {
        missing.push(mapping.label);
        continue;
      }
      if (!isTextEntry(control)) {
        unsupported.push(mapping.label);
        continue;
      }

      setTextControlValue(control, String(value));
      filled.push(mapping.label);
    }

    return { total: mappings.length, filled, missing, unsupported };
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
      <div class="warning">DADOS FICTÍCIOS · PREENCHIMENTO SOB COMANDO · NÃO ENVIAR</div>
      <div class="muted">${match ? 'Lista MV23 reconhecida. O pacote de teste chegou ao formulário correto.' : 'A lista aberta não corresponde ao destino do pacote de teste MV23.'}</div>
      <div class="rows">${rows}</div>
      <div class="result">${match ? '✓ Comunicação V-OPS → assistente → SharePoint confirmada.' : '⚠ Confira se abriu a lista MV23 correta.'}<br>Os campos só serão alterados quando você clicar no botão abaixo. O assistente nunca clica em Salvar.</div>
      <div class="actions"><button class="btn fill" id="fill" ${match ? '' : 'disabled'}>Preencher 7 campos de texto</button></div>
      <div class="fill-result" id="fill-result">Pronto para preencher somente os 7 campos de texto mapeados. Datas, horários, menus de escolha, anexos e Salvar não serão alterados.</div>
      <div class="actions"><button class="btn clear" id="clear">Limpar dados de teste</button><button class="btn close" id="hide">Ocultar</button></div>`;

    root.getElementById('fill').addEventListener('click', () => {
      const button = root.getElementById('fill');
      const output = root.getElementById('fill-result');
      button.disabled = true;
      button.textContent = 'Preenchendo…';

      try {
        const result = fillMappedTextFields(payload.fields || {});
        const lines = [`Preenchidos: ${result.filled.length} de ${result.total} campos.`];
        if (result.filled.length) lines.push(`✓ ${result.filled.join(' · ')}`);
        if (result.missing.length) lines.push(`Não localizados/sem dado: ${result.missing.join(' · ')}`);
        if (result.unsupported.length) lines.push(`Tipo de controle não suportado: ${result.unsupported.join(' · ')}`);
        lines.push('Nenhum menu de escolha, data, horário ou anexo foi alterado. O botão Salvar não foi acionado.');
        output.textContent = lines.join('\n');
        output.style.whiteSpace = 'pre-line';
        button.textContent = result.filled.length ? 'Preenchimento executado' : 'Tentar preencher novamente';
      } catch (error) {
        output.textContent = `Não foi possível preencher: ${String(error?.message || error)}. Nenhum envio foi realizado.`;
        button.textContent = 'Tentar novamente';
      } finally {
        button.disabled = false;
      }
    });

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
