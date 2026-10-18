/**
 * app.js — Manual SPA: Arquitectura FinTech del Futuro
 * ----------------------------------------------------
 * JavaScript vanilla ES6+ sin dependencias ni build step.
 * Routear hash SPA, copiar código, progreso de lectura,
 * inspector ISO 20022, diagrama de flujo animado, etc.
 */
(() => {
  "use strict";

  /* ============================================================
   * Constantes
   * ============================================================ */
  const THEME_KEY = "fintech_guide_theme";
  const PROGRESS_KEY = "fintech_read_sections";
  const TOTAL_SECTIONS = 4; // legacy-cloud, iso-20022, open-banking, agentic-banking

  /* Atajos DOM */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ============================================================
   * Helper: toast
   * ============================================================ */
  function toast(message, kind = "ok") {
    const t = $("#toast");
    const msg = $("#toast-msg");
    if (!t || !msg) return;
    msg.textContent = message;
    t.classList.remove("ok", "err");
    t.classList.add(kind === "err" ? "err" : "ok");
    t.classList.add("show");
    clearTimeout(toast._tm);
    toast._tm = setTimeout(() => t.classList.remove("show"), 2200);
  }

  /* ============================================================
   * 1. Theme (dark/light)
   * ============================================================ */
  function initTheme() {
    const root = document.documentElement;
    const icon = $("#theme-icon");
    const text = $("#theme-text");
    const btn = $("#theme-toggle-btn");
    if (!root) return;

    const saved = localStorage.getItem(THEME_KEY);
    const prefersLight = window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: light)").matches;
    const initial = saved || (prefersLight ? "light" : "dark");
    root.setAttribute("data-theme", initial);
    updateThemeUI(initial);

    if (btn) {
      btn.addEventListener("click", () => {
        const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
        const next = current === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        localStorage.setItem(THEME_KEY, next);
        updateThemeUI(next);
      });
    }

    function updateThemeUI(theme) {
      if (icon) icon.textContent = theme === "dark" ? "☀️" : "🌙";
      if (text) text.textContent = theme === "dark" ? "Modo Claro" : "Modo Oscuro";
    }
  }

  /* ============================================================
   * 2. Navigación (hash SPA)
   * ============================================================ */
  function initNavigation() {
    const navItems = $$(".nav-item");
    const sections = $$(".doc-section");
    if (!navItems.length || !sections.length) return;

    function activateSection(id, updateHash = true) {
      const target = $(`#${id}`);
      if (!target) return;
      sections.forEach(s => s.classList.remove("active"));
      navItems.forEach(n => n.classList.remove("active"));

      target.classList.add("active");
      const navMatch = navItems.find(n =>
        n.getAttribute("data-target") === id
      );
      if (navMatch) {
        navMatch.classList.add("active");
        const txt = $(".nav-text", navMatch);
        const crumb = $("#current-crumb");
        if (txt && crumb) crumb.textContent = txt.textContent;
      }

      if (updateHash && location.hash !== `#${id}`) {
        history.pushState(null, "", `#${id}`);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
      saveProgress(id);
      cerrarSidebarMovil();
    }

    navItems.forEach(item => {
      item.addEventListener("click", e => {
        e.preventDefault();
        const target = item.getAttribute("data-target");
        if (target) activateSection(target);
      });
    });

    window.addEventListener("popstate", () => {
      const id = location.hash.replace("#", "");
      if (id) activateSection(id, false);
      else activateSection("introduccion", false);
    });

    // Activación inicial
    const initial = location.hash.replace("#", "") || "introduccion";
    activateSection(initial, false);

    // Exponer para otros módulos
    window.__activateSection = activateSection;
  }

  /* ============================================================
   * 3. Búsqueda en sidebar
   * ============================================================ */
  function initSearch() {
    const input = $("#search-input");
    if (!input) return;

    let debounce = null;
    function filtrar() {
      const q = input.value.trim().toLowerCase();
      $$(".nav-group").forEach(group => {
        let visible = 0;
        $$(".nav-item", group).forEach(item => {
          const txt = (item.textContent || "").toLowerCase();
          const match = !q || txt.includes(q);
          item.style.display = match ? "" : "none";
          if (match) visible++;
        });
        group.style.display = visible > 0 ? "" : "none";
      });
    }

    input.addEventListener("input", () => {
      clearTimeout(debounce);
      debounce = setTimeout(filtrar, 150);
    });
    input.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        input.value = "";
        filtrar();
        input.blur();
      }
    });
  }

  /* ============================================================
   * 4. Copiar código
   * ============================================================ */
  function initCodeCopy() {
    const buttons = $$(".copy-btn");
    if (!buttons.length) return;

    buttons.forEach(btn => {
      btn.addEventListener("click", async () => {
        const wrapper = btn.closest(".code-wrapper");
        if (!wrapper) return;
        const codeEl = $("code", wrapper);
        if (!codeEl) return;
        const text = codeEl.innerText;

        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
          } else {
            const ta = document.createElement("textarea");
            ta.value = text;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            document.body.removeChild(ta);
          }
          btn.textContent = "✓ ¡Copiado!";
          btn.style.background = "var(--copy-success, #1f9d55)";
          toast("Código copiado");
          setTimeout(() => {
            btn.textContent = "📋 Copiar";
            btn.style.background = "";
          }, 1800);
        } catch (err) {
          btn.textContent = "❌ Error";
          toast("No se pudo copiar el código", "err");
          setTimeout(() => { btn.textContent = "📋 Copiar"; }, 1800);
        }
      });
    });
  }

  /* ============================================================
   * 5. Progreso de lectura
   * ============================================================ */
  function leerProgreso() {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function guardarProgreso(arr) {
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(arr)); } catch (e) {}
  }

  function saveProgress(sectionId) {
    if (sectionId === "introduccion" || sectionId === "herramientas") return;
    const read = leerProgreso();
    if (!read.includes(sectionId)) {
      read.push(sectionId);
      guardarProgreso(read);
    }
    updateProgressUI();
  }

  function updateProgressUI() {
    const read = leerProgreso();
    const pct = Math.round((read.length / TOTAL_SECTIONS) * 100);
    const val = $("#progress-val");
    const fill = $("#progress-fill");
    if (val) val.textContent = pct + "%";
    if (fill) fill.style.width = pct + "%";

    // Marcar botones ya leídos
    $$(".completion-btn").forEach(btn => {
      const sec = btn.getAttribute("data-section");
      if (sec && read.includes(sec)) {
        btn.classList.add("completed");
        btn.textContent = "✓ Sección Leída y Completada";
        btn.disabled = true;
      }
    });
  }

  function initProgressTracking() {
    const buttons = $$(".completion-btn");
    if (!buttons.length) { updateProgressUI(); return; }

    buttons.forEach(btn => {
      btn.addEventListener("click", () => {
        const sec = btn.getAttribute("data-section");
        if (!sec) return;
        const read = leerProgreso();
        if (!read.includes(sec)) {
          read.push(sec);
          guardarProgreso(read);
        }
        btn.classList.add("completed");
        btn.textContent = "✓ Sección Leída y Completada";
        btn.disabled = true;
        updateProgressUI();
        toast("Sección marcada como completada");
      });
    });

    updateProgressUI();
  }

  /* ============================================================
   * 6. Inspector ISO 20022
   * ============================================================ */
  const MESSAGES = {
    "pacs.008": {
      name: "pacs.008 — FIToFI Customer Credit Transfer",
      purpose: "Transferencia de crédito iniciada por el cliente entre instituciones financieras.",
      usage: "Núcleo de los pagos instantáneos: el banco ordenante envía fondos al banco beneficiario vía el rail de compensación.",
      payload: `<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pacs.008.001.08">
  <FIToFICstmrCdtTrf>
    <GrpHdr>
      <MsgId>MSG-2026-08-11-0001</MsgId>
      <CreDtTm>2026-08-11T10:15:30Z</CreDtTm>
      <NbOfTxs>1</NbOfTxs>
      <SttlmInf>
        <SttlmMtd>TR</SttlmMtd>
      </SttlmInf>
    </GrpHdr>
    <CdtTrfTxInf>
      <PmtId>
        <InstrId>INSTR-001</InstrId>
        <EndToEndId>E2E-20260811-01</EndToEndId>
        <TxId>Tx-0001</TxId>
      </PmtId>
      <IntrBkSttlmAmt Ccy="EUR">1250.75</IntrBkSttlmAmt>
      <ChrgBr>SLEV</ChrgBr>
      <Dbtr>
        <Nm>Acme Corp</Nm>
      </Dbtr>
      <Cdtr>
        <Nm>Globex LLC</Nm>
      </Cdtr>
      <CdtrAgt>
        <FinInstnId>
          <BICFI>GLOBESMMXXX</BICFI>
        </FinInstnId>
      </CdtrAgt>
    </CdtTrfTxInf>
  </FIToFICstmrCdtTrf>
</Document>`
    },
    "camt.053": {
      name: "camt.053 — Bank to Customer Statement",
      purpose: "Estado de cuenta bancario enviado al cliente con movimientos del período.",
      usage: "Conciliación nocturna: el banco entrega un extracto con saldos y transacciones al cliente corporativo.",
      payload: `<Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.08">
  <BkToCstAcctRpt>
    <GrpHdr>
      <MsgId>RPT-2026-08-10</MsgId>
      <CreDtTm>2026-08-11T02:00:00Z</CreDtTm>
      <MsgRcpt>
        <Nm>Acme Corp</Nm>
      </MsgRcpt>
    </GrpHdr>
    <Rpt>
      <Acct>
        <Id>
          <IBAN>DE89370400440532013000</IBAN>
        </Id>
        <Ccy>EUR</Ccy>
      </Acct>
      <Bal>
        <Tp>
          <CdOrPrtry><Cd>OPBD</Cd></CdOrPrtry>
        </Tp>
        <Amt Ccy="EUR">45000.00</Amt>
      </Bal>
      <Ntry>
        <Amt Ccy="EUR">-1250.75</Amt>
        <CdtDbtInd>DBIT</CdtDbtInd>
        <Sts>BOOK</Sts>
        <NtryDtls>
          <TxDtls>
            <RltdPties>
              <Cdtr><Nm>Globex LLC</Nm></Cdtr>
            </RltdPties>
          </TxDtls>
        </NtryDtls>
      </Ntry>
    </Rpt>
  </BkToCstAcctRpt>
</Document>`
    },
    "pain.001": {
      name: "pain.001 — Customer Credit Transfer Initiation",
      purpose: "Iniciación de una transferencia de crédito por parte del cliente hacia su banco.",
      usage: "El cliente corporativo ordena un pago batch; el banco valida y ejecuta vía pacs.008.",
      payload: `<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.09">
  <CstmrCdtTrfInitn>
    <GrpHdr>
      <MsgId>PAIN-2026-08-11-01</MsgId>
      <CreDtTm>2026-08-11T09:00:00Z</CreDtTm>
      <NbOfTxs>2</NbOfTxs>
      <CtrlSum>2500.50</CtrlSum>
      <InitgPty><Nm>Acme Treasury</Nm></InitgPty>
    </GrpHdr>
    <PmtInf>
      <PmtInfId>PMT-INF-001</PmtInfId>
      <PmtMtd>TRF</PmtMtd>
      <ReqdExctnDt>2026-08-12</ReqdExctnDt>
      <Dbtr>
        <Nm>Acme Corp</Nm>
      </Dbtr>
      <DbtrAcct>
        <Id><IBAN>DE89370400440532013000</IBAN></Id>
      </DbtrAcct>
      <CdtTrfTxInf>
        <PmtId><EndToEndId>E2E-001</EndToEndId></PmtId>
        <Amt>
          <InstdAmt Ccy="EUR">1250.75</InstdAmt>
        </Amt>
        <Cdtr>
          <Nm>Globex LLC</Nm>
        </Cdtr>
        <CdtrAcct>
          <Id><IBAN>FR7630004000011234567890123</IBAN></Id>
        </CdtrAcct>
      </CdtTrfTxInf>
    </PmtInf>
  </CstmrCdtTrfInitn>
</Document>`
    }
  };

  function escapeXml(str) {
    return str
      .replace(/&/g, String.fromCharCode(38) + "amp;")
      .replace(/</g, String.fromCharCode(38) + "lt;")
      .replace(/>/g, String.fromCharCode(38) + "gt;");
  }

  function highlightXml(xml) {
    let s = escapeXml(xml);
    // Comentarios
    s = s.replace(/(<!--[\s\S]*?-->)/g, '<span class="iso-comment">$1</span>');
    // Nombres de etiquetas (apertura y cierre)
    s = s.replace(/(<\/?)([A-Za-z][\w.]*)/g,
      '$1<span class="iso-tag">$2</span>');
    // Valores de atributos
    s = s.replace(/([A-Za-z:]+=)(")([^"]*)(")/g,
      '$1<span class="iso-attr">$2$3$2</span>');
    return s;
  }

  function renderIso(key) {
    const data = MESSAGES[key];
    const viewer = $("#iso-payload-viewer");
    const meta = $("#iso-meta");
    if (!data || !viewer || !meta) return;

    viewer.innerHTML = `<pre><code>${highlightXml(data.payload)}</code></pre>`;
    meta.innerHTML =
      `<div class="iso-meta-row"><span class="iso-meta-label">Mensaje:</span> <span class="iso-meta-val">${data.name}</span></div>` +
      `<div class="iso-meta-row"><span class="iso-meta-label">Propósito:</span> <span class="iso-meta-val">${data.purpose}</span></div>` +
      `<div class="iso-meta-row"><span class="iso-meta-label">Uso:</span> <span class="iso-meta-val">${data.usage}</span></div>`;
  }

  function initIsoInspector() {
    const select = $("#iso-message-select");
    if (!select) return; // HTML aún no presente
    const first = select.querySelector("option");
    if (first) select.value = first.value;
    renderIso(select.value);
    select.addEventListener("change", () => renderIso(select.value));
  }

  /* ============================================================
   * 7. Diagrama de flujo animado
   * ============================================================ */
  let flowTimer = null;

  function initFlowDiagram() {
    const diagram = $("#flow-diagram");
    if (!diagram) return;
    const playBtn = $("#flow-play-btn");
    const resetBtn = $("#flow-reset-btn");
    const nodes = $$(".flow-node", diagram);

    function reset() {
      if (flowTimer) { clearInterval(flowTimer); flowTimer = null; }
      nodes.forEach(n => n.classList.remove("active"));
    }

    function play() {
      reset();
      let i = 0;
      flowTimer = setInterval(() => {
        if (i >= nodes.length) {
          clearInterval(flowTimer);
          flowTimer = null;
          return;
        }
        nodes[i].classList.add("active");
        i++;
      }, 700);
    }

    // Auto-play solo en desktop
    if (playBtn) {
      playBtn.addEventListener("click", play);
    } else {
      // Auto-play si no hay botón
      play();
    }
    if (resetBtn) resetBtn.addEventListener("click", reset);
  }

  /* ============================================================
   * 8. Menú móvil
   * ============================================================ */
  function cerrarSidebarMovil() {
    const sidebar = $(".sidebar");
    if (sidebar && window.innerWidth <= 900) {
      sidebar.classList.remove("mobile-open");
    }
  }

  function initMobileMenu() {
    const toggle = $("#mobile-toggle-btn");
    const sidebar = $(".sidebar");
    if (!toggle || !sidebar) return;

    toggle.addEventListener("click", e => {
      e.stopPropagation();
      sidebar.classList.toggle("mobile-open");
    });

    // Click fuera del sidebar
    document.addEventListener("click", e => {
      if (!sidebar.classList.contains("mobile-open")) return;
      if (sidebar.contains(e.target) || toggle.contains(e.target)) return;
      sidebar.classList.remove("mobile-open");
    });

    // Escape cierra
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" &&
        sidebar.classList.contains("mobile-open")) {
        sidebar.classList.remove("mobile-open");
      }
    });
  }

  /* ============================================================
   * 9. Atajos de teclado
   * ============================================================ */
  function initShortcuts() {
    document.addEventListener("keydown", e => {
      // "/" — enfocar búsqueda
      if (e.key === "/" &&
          document.activeElement.tagName !== "INPUT" &&
          document.activeElement.tagName !== "TEXTAREA") {
        const input = $("#search-input");
        if (input) {
          e.preventDefault();
          input.focus();
        }
      }
      // Alt+T — alternar tema
      if (e.altKey && (e.key === "t" || e.key === "T")) {
        const btn = $("#theme-toggle-btn");
        if (btn) {
          e.preventDefault();
          btn.click();
        }
      }
    });
  }

  /* ============================================================
   * Bootstrap
   * ============================================================ */
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initNavigation();
    initSearch();
    initCodeCopy();
    initProgressTracking();
    initIsoInspector();
    initFlowDiagram();
    initMobileMenu();
    initShortcuts();
  });
})();
