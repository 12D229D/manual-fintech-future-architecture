# Manual: Arquitectura FinTech & Banca de Agentes

Manual SPA (Single Page Application) interactivo sobre la **Transformación de la
Arquitectura FinTech y la Banca de Agentes del Futuro**: de mainframes legacy en
COBOL a microservicios event-driven en la nube, el estándar de mensajería financiera
**ISO 20022**, Open Banking (PSD2/PSD3) con seguridad FAPI, y la integración de
**Agentes Autónomos de IA** en serviços financieros.

Construido 100 % con HTML5 semántico + CSS3 Vanilla + JavaScript ES6+, **sin
dependencias, sin `node_modules` y sin build step**. Incluye dos componentes
interactivos únicos: un **Inspector de mensajes ISO 20022** y un **diagrama animado
del flujo de un pago** event-driven.

## ✨ Características

- **SPA con 6 secciones** navegables por `#hash` (deep-linking) sin recarga de página.
- **Tema claro/oscuro persistente** (clave `localStorage`: `fintech_guide_theme`),
  respeta `prefers-color-scheme` del sistema.
- **Design system HSL empresarial oscuro** (base `hsl(220 25% 9%)`) con acentos teal
  y violeta, glassmorphism en la topbar, fuentes *Outfit* / *Inter* / *Fira Code*.
- **Buscador en vivo** del sidebar con filtro de nav-items (atajo `/`).
- **Copia de bloques de código** con un click + toast de confirmación.
- **Progreso de lectura** por capítulo persistente (clave `fintech_read_sections`)
  con barra visual en el sidebar.
- **Inspector ISO 20022**: selector de mensaje (`pacs.008`, `camt.053`, `pain.001`)
  con payload XML resaltado sintácticamente y metadatos (nombre, propósito, uso).
- **Diagrama de flujo animado**: visualiza el viaje de un pago instantâneo desde la
  app del usuario → API Gateway → Kafka → agente antifraude → core bancario, con
  botones Play/Reset y animación escalonada de nodos.
- **Sidebar colapsable** en móvil (`< 992px`) con botón hamburguesa.
- **Atajos de teclado**: `/` buscar, `Esc` limpiar/cerrar, `Alt+T` alternar tema.

## 🗂 Estructura

```
manual-fintech-future-architecture/
├── index.html       # SPA por secciones (#hash), sidebar + inspector + diagrama
├── css/
│   └── style.css    # Design tokens HSL empresariales, dark/light, .iso-inspector, .flow-diagram
├── js/
│   └── app.js       # initTheme, initNavigation, initSearch, initCodeCopy,
│                    #   initProgressTracking, initIsoInspector, initFlowDiagram,
│                    #   initMobileMenu, initShortcuts
├── README.md        # Este documento
└── plan.md          # Bitácora y plan de desarrollo
```

## 🚀 Cómo ejecutar (sin build, sin dependencias)

### Opción A — servidor estático (recomendado)
```bash
cd manual-fintech-future-architecture
python -m http.server 8000
# Abrir: http://localhost:8000
```

### Opción B — Node con `serve`
```bash
cd manual-fintech-future-architecture
npx serve -l 8000
```

### Opción C — abrir directamente
Doble clic en `index.html` (funciona, pero el ruteo por `#hash` y la persistencia
de `localStorage` son más fiables bajo un origen `http://`).

## 📑 Tabla de navegación (#hash)

| #hash               | Sección                                | Contenido clave                                                                                  |
|---------------------|----------------------------------------|--------------------------------------------------------------------------------------------------|
| `#introduccion`     | Introducción                           | Resumen del manual, tarjetas de los 4 pilares, héroe con badges.                                 |
| `#legacy-cloud`     | Capítulo 01 — Legacy → Cloud-Native    | Mainframes COBOL, microservicios event-driven, Kafka, Saga/CQRS, **diagrama de flujo animado**.  |
| `#iso-20022`        | Capítulo 02 — ISO 20022 & Rieles       | Estructura de mensajes, **Inspector ISO 20022** (pacs.008/camt.053/pain.001), FedNow/PIX/SEPA.  |
| `#open-banking`     | Capítulo 03 — Open Banking & PSD2/PSD3 | TPP (AISP/PISP), FAPI, JAR, PAR, mTLS certificate-bound tokens, SCA.                            |
| `#agentic-banking`  | Capítulo 04 — Banca de Agentes IA      | Patrón ReAct, autorización delegada, casos de uso (conciliación, tesorería, antifraude, riesgo).|
| `#herramientas`     | Recursos & Referencias                 | Enlaces a CNCF, iso20022.org, OpenID FAPI, Berlin Group, Model Context Protocol.                 |

## ⌨️ Atajos de teclado

| Atajo | Acción |
|-------|--------|
| `/` | Enfocar el buscador del sidebar |
| `Esc` | Limpiar la búsqueda / cerrar el sidebar móvil |
| `Alt` + `T` | Alternar tema claro/oscuro |

## 🧩 Componentes interactivos

### Inspector ISO 20022 (capítulo 02)
Desplegable para inspeccionar la estructura XML simplificada de tres mensajes clave:
- **`pacs.008`** — Customer Credit Transfer (instrucción de transferencia cliente-a-cliente).
- **`camt.053`** — Bank-to-Customer Statement (extracto bancario).
- **`pain.001`** — Customer Payment Initiation (iniciación de pago).

Carga el primero por defecto; al cambiar el `<select>` se renderizan el payload
(resaltado: tags, atributos, comentarios) y metadatos (nombre, propósito, uso).

### Diagrama de flujo (capítulo 01)
Cinco nodos encadenados (App → API Gateway → Kafka → Agente antifraude → Core bancario)
con botones **▶ Play** (animación secuencial de activación cada ~700ms) y **↺ Reset**
(limpia todos los estados `.active`). Ilustra cómo fluye un pago instantáneo en una
arquitectura event-driven.

## 🔐 Privacidad

Manual 100% client-side: sin llamadas a red, sin analítica, sin dependencias
externas (sólo Google Fonts por CDN). El tema y el progreso se guardan en
`localStorage` del propio navegador. Los payloads ISO 20022 son **mocados**,
simplificados para fines didácticos — no se envían a ningún backend.

## 📄 Licencia

Proyecto bajo licencia MIT. Documentación mantenida por IGD con asistencia de IA.
