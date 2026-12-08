import type { DashboardTVPayload } from '@/lib/types';

function safeJsonForScript(obj: unknown): string {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export interface TvHtmlOptions {
  initialData: DashboardTVPayload | null;
  initialError?: string | null;
  supabaseUrl: string;
  supabaseAnonKey: string;
}

export function renderSmartTvHtml(opts: TvHtmlOptions): string {
  const bootJson = safeJsonForScript({
    initialData: opts.initialData,
    initialError: opts.initialError || null,
    supabaseUrl: opts.supabaseUrl,
    supabaseAnonKey: opts.supabaseAnonKey,
  });

  // CSS 100% padrão CSS3: zero @layer, zero color-mix(), zero oklch(), zero @property, zero flex-gap, zero inset:, zero backdrop-filter
  const css = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:100%;height:100%;overflow:hidden;background:#09090B;color:#FAFAFA;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Inter,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;-webkit-user-select:none;user-select:none}
.mono{font-family:"SFMono-Regular",Consolas,"Liberation Mono",Menlo,monospace;font-variant-numeric:tabular-nums}

/* 6 Temas Base via CSS Custom Properties padrão (atualizados ao vivo por #tv-dynamic-theme) */
#tv-root{
  --tv-bg:#09090B;
  --tv-surface:rgba(15,15,19,0.96);
  --tv-surface-glass:rgba(16,16,21,0.74);
  --tv-surface-flat:#0F0F13;
  --tv-bezel:rgba(255,255,255,0.022);
  --tv-border:rgba(255,255,255,0.08);
  --tv-border-soft:rgba(255,255,255,0.055);
  --tv-border-strong:rgba(255,255,255,0.14);
  --tv-row-hover:rgba(255,255,255,0.03);
  --tv-track:rgba(255,255,255,0.075);
  --tv-primary:#0A66FF;
  --tv-secondary:#10B981;
  --tv-text:#FAFAFA;
  --tv-text-2:#E4E4E7;
  --tv-muted:#71717A;
  --tv-dim:#3F3F46;
  --tv-dot:rgba(255,255,255,0.07);
  position:fixed;top:0;right:0;bottom:0;left:0;
  display:-webkit-box;display:-webkit-flex;display:flex;
  -webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;
  overflow:hidden;background:var(--tv-bg);color:var(--tv-text)
}
#tv-root.cursor-hidden{cursor:none}

/* Ajustes específicos para o tema Claro (Dia) */
#tv-root.theme-arctic-light .hdr-logo{filter:brightness(0) saturate(100%) invert(11%) sepia(56%) saturate(4200%) hue-rotate(214deg) brightness(95%) contrast(103%)}
#tv-root.theme-arctic-light .ambient-wm{filter:invert(1);opacity:0.045}
#tv-root.theme-arctic-light .ambient-wm.subtle{opacity:0.025}
#tv-root.theme-arctic-light .tel-box,#tv-root.theme-arctic-light .tv-ticker{background:#FFFFFF;border-color:rgba(9,9,11,0.12)}
#tv-root.theme-arctic-light .pill-nt{background:rgba(9,9,11,0.05);border-color:rgba(9,9,11,0.12);color:#09090B}
#tv-root.theme-arctic-light .pill-am{background:rgba(217,119,6,0.1);border-color:rgba(217,119,6,0.3);color:#B45309}
#tv-root.theme-arctic-light .am{color:#D97706 !important}
#tv-root.theme-arctic-light .wh{color:#09090B !important}
#tv-root.theme-arctic-light .sla-box,#tv-root.theme-arctic-light .wow-card{background:#F8FAFC;border-color:rgba(9,9,11,0.09);color:#475569}
#tv-root.theme-arctic-light .sla-box.crit{background:rgba(245,158,11,0.1);border-color:rgba(217,119,6,0.3);color:#B45309}
#tv-root.theme-arctic-light .hdr-slide-tag{background:rgba(9,9,11,0.05);border-color:rgba(9,9,11,0.12);color:#475569}

/* Fundo limpo sem granulado com 8 estilos (4 estáticos + 4 animados GPU) */
.ambient-layer{position:fixed;top:0;right:0;bottom:0;left:0;pointer-events:none;z-index:0;overflow:hidden}
.ambient-gradient{position:absolute;top:0;right:0;bottom:0;left:0}
.ambient-dots{position:absolute;top:0;right:0;bottom:0;left:0;background-image:radial-gradient(var(--tv-dot) 1px,transparent 1px);background-size:28px 28px;opacity:0.55}
.ambient-grid{position:absolute;top:0;right:0;bottom:0;left:0;background-image:linear-gradient(var(--tv-dot) 1px,transparent 1px),linear-gradient(90deg,var(--tv-dot) 1px,transparent 1px);background-size:40px 40px;opacity:0.5}
.ambient-aurora-a{position:absolute;top:-18%;left:-10%;width:74vw;height:78vh;will-change:transform,opacity}
.ambient-aurora-b{position:absolute;right:-10%;bottom:-18%;width:70vw;height:74vh;will-change:transform,opacity}
.ambient-grid-flow{position:absolute;top:0;right:0;bottom:0;left:0;background-size:40px 40px;opacity:0.6}
.ambient-mesh{position:absolute;top:-18%;right:-18%;bottom:-18%;left:-18%;will-change:transform}
.ambient-beams{position:absolute;top:-10%;bottom:-10%;left:-25%;right:-25%;will-change:transform}
@-webkit-keyframes tvAuroraA{0%,100%{-webkit-transform:translate3d(-6%,-4%,0) scale(1);opacity:0.9}50%{-webkit-transform:translate3d(8%,6%,0) scale(1.12);opacity:1}}
@keyframes tvAuroraA{0%,100%{transform:translate3d(-6%,-4%,0) scale(1);opacity:0.9}50%{transform:translate3d(8%,6%,0) scale(1.12);opacity:1}}
@-webkit-keyframes tvAuroraB{0%,100%{-webkit-transform:translate3d(6%,5%,0) scale(1.06);opacity:0.85}50%{-webkit-transform:translate3d(-8%,-6%,0) scale(0.96);opacity:1}}
@keyframes tvAuroraB{0%,100%{transform:translate3d(6%,5%,0) scale(1.06);opacity:0.85}50%{transform:translate3d(-8%,-6%,0) scale(0.96);opacity:1}}
@-webkit-keyframes tvGridDrift{0%{background-position:0 0}100%{background-position:80px 80px}}
@keyframes tvGridDrift{0%{background-position:0 0}100%{background-position:80px 80px}}
@-webkit-keyframes tvMeshSweep{0%,100%{-webkit-transform:translate3d(-10%,-6%,0) rotate(-6deg) scale(1.1)}50%{-webkit-transform:translate3d(10%,6%,0) rotate(6deg) scale(1.18)}}
@keyframes tvMeshSweep{0%,100%{transform:translate3d(-10%,-6%,0) rotate(-6deg) scale(1.1)}50%{transform:translate3d(10%,6%,0) rotate(6deg) scale(1.18)}}
@-webkit-keyframes tvBeamsSlide{0%{-webkit-transform:translate3d(-22%,0,0) skewX(-24deg)}100%{-webkit-transform:translate3d(22%,0,0) skewX(-24deg)}}
@keyframes tvBeamsSlide{0%{transform:translate3d(-22%,0,0) skewX(-24deg)}100%{transform:translate3d(22%,0,0) skewX(-24deg)}}
.ambient-wm{position:absolute;top:50%;left:50%;width:58vw;max-width:960px;height:auto;-webkit-transform:translate(-50%,-50%);transform:translate(-50%,-50%);opacity:0.065;will-change:opacity}
.ambient-wm.subtle{opacity:0.032}
.ambient-wm.off{display:none}
@-webkit-keyframes wmPulse{0%,100%{opacity:0.055}50%{opacity:0.095}}
@keyframes wmPulse{0%,100%{opacity:0.055}50%{opacity:0.095}}
.ambient-wm.highlight{-webkit-animation:wmPulse 16s ease-in-out infinite;animation:wmPulse 16s ease-in-out infinite}

/* Barra superior de progresso do carrossel */
#carousel-bar{position:fixed;top:0;left:0;right:0;height:2px;background:rgba(255,255,255,0.04);z-index:40;display:none}
#carousel-bar-fill{height:100%;width:0%;background:#0A66FF}

/* Header */
.tv-header{position:relative;z-index:10;-webkit-flex-shrink:0;flex-shrink:0;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;border-bottom:1px solid var(--tv-border);padding:1.35vh 2.3vw}
.tv-header.compact{padding:0.9vh 2.3vw}
.tv-header.minimal{padding:1.05vh 2.3vw}
.hdr-left,.hdr-right{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center}
.hdr-logo{height:3.7vh;width:auto;display:block}
.tv-header.compact .hdr-logo{height:3vh}
.hdr-sep{width:1px;height:2.8vh;background:var(--tv-border);margin:0 1.25vw}
.hdr-title-row{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center}
.hdr-title{font-size:2vh;font-weight:600;letter-spacing:-0.02em;color:var(--tv-text)}
.tv-header.compact .hdr-title{font-size:1.75vh}
.hdr-slide-tag{margin-left:0.8vw;padding:0.25vh 0.55vw;border-radius:4px;border:1px solid var(--tv-border);background:var(--tv-row-hover);font-size:1.05vh;color:var(--tv-muted)}
.hdr-sub{font-size:1.2vh;color:var(--tv-muted);margin-top:0.2vh;letter-spacing:0.02em}

/* Readout de Sincronizacao */
.tel-box{position:relative;overflow:hidden;border-radius:8px;border:1px solid var(--tv-border);background:var(--tv-surface);margin-right:1.5vw}
.tel-inner{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center}
.tel-seg{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;padding:0.75vh 0.85vw;font-size:1.1vh;letter-spacing:0.13em;font-weight:500}
.tel-seg-right{border-left:1px solid var(--tv-border);padding:0.75vh 0.85vw;font-size:1.15vh;color:var(--tv-muted)}
.tel-bars{display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;-webkit-box-align:end;-webkit-align-items:flex-end;align-items:flex-end;height:1.35vh;margin-right:0.55vw}
.tel-bar{width:2px;border-radius:1px;margin-right:2px;background:#10B981}
.tel-bar:last-child{margin-right:0}
.tel-bar.b1{height:55%}.tel-bar.b2{height:100%}.tel-bar.b3{height:72%}
.tel-box.is-syncing .tel-bar{background:var(--tv-primary);-webkit-animation:barWave 0.9s ease-in-out infinite;animation:barWave 0.9s ease-in-out infinite}
.tel-box.is-syncing .tel-bar.b2{-webkit-animation-delay:0.18s;animation-delay:0.18s}
.tel-box.is-syncing .tel-bar.b3{-webkit-animation-delay:0.36s;animation-delay:0.36s}
.tel-box.is-error .tel-bar{background:#EF4444;height:40%}
.tel-box.is-standby .tel-bar{background:#71717A;height:40%}
.tel-rail{height:2px;width:100%;background:var(--tv-row-hover);overflow:hidden}
.tel-rail-fill{height:100%;width:45%;background:var(--tv-primary);display:none}
.tel-box.is-syncing .tel-rail-fill{display:block;-webkit-animation:railSweep 1.3s linear infinite;animation:railSweep 1.3s linear infinite}
@-webkit-keyframes barWave{0%,100%{-webkit-transform:scaleY(0.35);opacity:0.45}50%{-webkit-transform:scaleY(1);opacity:1}}
@keyframes barWave{0%,100%{transform:scaleY(0.35);opacity:0.45}50%{transform:scaleY(1);opacity:1}}
@-webkit-keyframes railSweep{0%{-webkit-transform:translateX(-110%)}100%{-webkit-transform:translateX(260%)}}
@keyframes railSweep{0%{transform:translateX(-110%)}100%{transform:translateX(260%)}}

/* Relógio */
.clock-wrap{text-align:right}
.clock-hm{font-size:3.5vh;font-weight:600;line-height:1;letter-spacing:-0.03em;color:var(--tv-text)}
.tv-header.compact .clock-hm{font-size:3vh}
.clock-sec{font-size:1.85vh;color:var(--tv-muted)}
.clock-date{font-size:1.15vh;color:var(--tv-muted);margin-top:0.35vh;text-transform:capitalize}

/* Corpo principal */
.tv-body{position:relative;z-index:10;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;min-height:0;padding:1.45vh 2.3vw}
.tv-body.density-compact{padding:1.1vh 1.8vw}
.tv-body.density-spacious{padding:1.9vh 2.9vw}

/* Faixa de KPIs */
.kpi-outer{-webkit-flex-shrink:0;flex-shrink:0;margin-bottom:1.4vh}
.kpi-outer.pos-bottom{margin-bottom:0;margin-top:1.4vh}
.kpi-outer.surf-bezel{background:var(--tv-bezel);border:1px solid var(--tv-border);padding:3px;border-radius:16px}
.kpi-outer.surf-glass{border:1px solid var(--tv-border);background:var(--tv-surface-glass);border-radius:14px;overflow:hidden}
.kpi-outer.surf-flat{border:1px solid var(--tv-border);background:var(--tv-surface-flat);border-radius:12px;overflow:hidden}
.kpi-outer.layout-minimal{background:transparent;border:none;border-top:1px solid var(--tv-border);border-bottom:1px solid var(--tv-border);border-radius:0;padding:0.4vh 0}
.kpi-grid{display:grid;width:100%;overflow:hidden}
.kpi-outer.surf-bezel:not(.layout-minimal) .kpi-grid{background:var(--tv-surface);border:1px solid var(--tv-border-soft);box-shadow:inset 0 1px 0 rgba(255,255,255,0.06);border-radius:13px}
.kpi-cell{padding:1.35vh 1.4vw;border-left:1px solid var(--tv-border);display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;min-width:0}
.kpi-cell:first-child{border-left:none}
.kpi-cell.is-strip{padding:0.95vh 1.15vw;-webkit-box-orient:horizontal;-webkit-flex-direction:row;flex-direction:row;-webkit-box-align:center;-webkit-align-items:center;align-items:center}
.kpi-cell.is-hero{padding:1.65vh 1.8vw}
.kpi-top{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between}
.kpi-label{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;font-size:1.2vh;font-weight:500;text-transform:uppercase;letter-spacing:0.12em;color:var(--tv-muted)}
.dot{display:inline-block;width:6px;height:6px;border-radius:50%;margin-right:6px;-webkit-flex-shrink:0;flex-shrink:0}
.kpi-num{font-size:7vh;font-weight:600;line-height:1;letter-spacing:-0.04em;color:var(--tv-text);margin-top:0.55vh}
.kpi-num.compact{font-size:5.6vh}
.kpi-num.hero{font-size:8.8vh}
.kpi-num.strip{font-size:3.8vh;margin-top:0.35vh}
.kpi-foot{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;margin-top:0.6vh;font-size:1.15vh;color:var(--tv-muted)}
.pill-em{padding:0.2vh 0.45vw;border-radius:5px;border:1px solid rgba(16,185,129,0.25);background:rgba(16,185,129,0.1);color:#34D399;font-size:1.15vh;font-weight:500}
.pill-am{padding:0.2vh 0.45vw;border-radius:5px;border:1px solid rgba(245,158,11,0.28);background:rgba(245,158,11,0.12);color:#FCD34D;font-size:1.1vh;font-weight:500}
.pill-bl{padding:0.2vh 0.45vw;border-radius:5px;border:1px solid rgba(10,102,255,0.3);background:rgba(10,102,255,0.12);color:#60A5FA;font-size:1.1vh;font-weight:500}
.pill-nt{padding:0.2vh 0.5vw;border-radius:5px;border:1px solid var(--tv-border);background:var(--tv-row-hover);color:var(--tv-text);font-size:1.25vh;font-weight:500}

/* Escalas de Fonte (Grande / Extra para TV distante) */
#tv-root.scale-large .kpi-num{font-size:7.8vh}
#tv-root.scale-large .kpi-num.compact{font-size:6.3vh}
#tv-root.scale-large .kpi-num.strip{font-size:4.3vh}
#tv-root.scale-large .card-title{font-size:2vh}
#tv-root.scale-large .tv-tbl td{font-size:1.82vh}
#tv-root.scale-large .list-name{font-size:1.7vh}
#tv-root.scale-large .metric-row{font-size:1.58vh}

#tv-root.scale-xlarge .kpi-num{font-size:8.6vh}
#tv-root.scale-xlarge .kpi-num.compact{font-size:7vh}
#tv-root.scale-xlarge .kpi-num.strip{font-size:4.8vh}
#tv-root.scale-xlarge .card-title{font-size:2.25vh}
#tv-root.scale-xlarge .tv-tbl td{font-size:2.05vh}
#tv-root.scale-xlarge .list-name{font-size:1.9vh}
#tv-root.scale-xlarge .metric-row{font-size:1.75vh}

/* Grid 12 Colunas dos Painéis */
.panels-wrap{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;min-height:0;display:grid;grid-template-columns:repeat(12,minmax(0,1fr));grid-auto-flow:dense;grid-gap:1.15vw;gap:1.15vw}
.tv-body.density-compact .panels-wrap{grid-gap:0.8vw;gap:0.8vw}
.tv-body.density-spacious .panels-wrap{grid-gap:1.6vw;gap:1.6vw}
.panels-wrap.rows-1{grid-template-rows:minmax(0,1fr)}
.panels-wrap.rows-2{grid-template-rows:repeat(2,minmax(0,1fr))}
.span-3{grid-column:span 3}.span-4{grid-column:span 4}.span-6{grid-column:span 6}.span-8{grid-column:span 8}.span-9{grid-column:span 9}.span-12{grid-column:span 12}
.rspan-1{grid-row:span 1}.rspan-2{grid-row:span 2}

/* Superfície dos Cards + 8 linhas superiores de ênfase */
.card-slot{min-height:0;min-width:0;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column}
.card-bezel{background:var(--tv-bezel);border:1px solid var(--tv-border);padding:3px;border-radius:16px;height:100%;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;min-height:0}
.card-inner{position:relative;-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;min-height:0;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;overflow:hidden;padding:1.45vh 1.35vw}
.card-bezel .card-inner{background:var(--tv-surface);border:1px solid var(--tv-border-soft);box-shadow:inset 0 1px 0 rgba(255,255,255,0.06);border-radius:13px}
.card-glass{height:100%;min-height:0;border-radius:14px;border:1px solid var(--tv-border);background:var(--tv-surface-glass);box-shadow:inset 0 1px 0 rgba(255,255,255,0.06);display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;overflow:hidden}
.card-flat{height:100%;min-height:0;border-radius:12px;border:1px solid var(--tv-border);background:var(--tv-surface-flat);display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;overflow:hidden}
.card-inner.var-compact{padding:1.1vh 1.05vw}
.card-inner.var-expanded{padding:1.9vh 1.65vw}
.card-accent{position:absolute;top:0;left:0;right:0;height:2px}
.acc-brand{background:linear-gradient(90deg,transparent,var(--tv-primary),transparent)}

.card-hdr{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;margin-bottom:0.9vh;-webkit-flex-shrink:0;flex-shrink:0}
.card-title{font-size:1.75vh;font-weight:600;letter-spacing:-0.015em;color:var(--tv-text)}
.var-compact .card-title{font-size:1.5vh}
.var-expanded .card-title{font-size:2.05vh}
.card-sub{font-size:1.1vh;color:var(--tv-muted);margin-top:0.2vh}
.card-tag{font-size:1.05vh;text-transform:uppercase;letter-spacing:0.1em;color:var(--tv-muted)}
.card-body{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;min-height:0;overflow:hidden;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column}

/* Tabelas */
.tv-tbl{width:100%;height:100%;border-collapse:collapse}
.tv-tbl th{font-size:1.05vh;font-weight:500;text-transform:uppercase;letter-spacing:0.08em;color:var(--tv-muted);border-bottom:1px solid var(--tv-border);padding-bottom:0.55vh;text-align:center}
.tv-tbl th.tl{text-align:left}.tv-tbl th.tr{text-align:right}
.tv-tbl td{font-size:1.6vh;border-bottom:1px solid var(--tv-border-soft);text-align:center;color:var(--tv-text-2);padding:0.15vh 0.25vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.var-compact .tv-tbl td{font-size:1.38vh}
.var-expanded .tv-tbl td{font-size:1.85vh}
.tv-tbl td.tl{text-align:left;max-width:11vw}.tv-tbl td.tr{text-align:right}
.tv-tbl tr.tot-row td{border-top:1px solid var(--tv-border-strong);border-bottom:none;background:var(--tv-row-hover);font-weight:600;color:var(--tv-text);font-size:1.65vh}
.tv-tbl tr.tot-row td.tl{padding-left:0.5vw}.tv-tbl tr.tot-row td.tr{padding-right:0.5vw}
.muted{color:var(--tv-muted) !important}.dim{color:var(--tv-dim) !important}.em{color:#34D399 !important;font-weight:600}.wh{color:var(--tv-text) !important;font-weight:600}.am{color:#FCD34D !important}.bl{color:#60A5FA !important}

/* Barras de progresso */
.bar-track{width:100%;height:5px;border-radius:99px;background:var(--tv-track);overflow:hidden}
.bar-fill{height:100%;border-radius:99px}
.conv-cell{display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:end;-webkit-justify-content:flex-end;justify-content:flex-end}
.conv-bar{width:2.8vw;height:4px;border-radius:99px;background:var(--tv-track);overflow:hidden;margin-right:0.5vw}
.conv-pct{min-width:3.2ch;text-align:right;font-size:1.2vh;color:var(--tv-muted)}

/* Ranking avatar */
.rank-badge{display:inline-block;width:2.2vh;height:2.2vh;line-height:2.1vh;text-align:center;border-radius:50%;border:1px solid var(--tv-border);background:var(--tv-row-hover);font-size:1vh;font-weight:600;color:var(--tv-muted);margin-right:0.45vw;vertical-align:middle}
.rank-badge.leader{border-color:var(--tv-primary);background:rgba(10,102,255,0.2);color:var(--tv-primary)}

/* Listas (Fila / SLA / Feed) */
.list-row{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;padding:0.72vh 0;border-bottom:1px solid var(--tv-border-soft);min-width:0}
.list-row:last-child{border-bottom:none}
.list-main{min-width:0;-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;padding-right:0.6vw}
.list-name{font-size:1.5vh;font-weight:500;color:var(--tv-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.list-meta{font-size:1.15vh;color:var(--tv-muted);margin-top:0.15vh;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.empty-state{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center;text-align:center}
.empty-ico{width:3.8vh;height:3.8vh;border-radius:50%;border:2px solid rgba(16,185,129,0.75);color:#34D399;font-size:2vh;line-height:3.3vh;margin-bottom:0.8vh}

/* SLA 3 caixas */
.sla-boxes{display:grid;grid-template-columns:repeat(3,1fr);grid-gap:0.45vw;gap:0.45vw;margin-bottom:0.8vh;-webkit-flex-shrink:0;flex-shrink:0}
.sla-box{border-radius:7px;border:1px solid var(--tv-border);background:var(--tv-row-hover);padding:0.45vh 0.4vw;text-align:center;font-size:1.1vh;color:var(--tv-muted)}
.sla-box.crit{border-color:rgba(245,158,11,0.28);background:rgba(245,158,11,0.08);color:#FCD34D}

/* Barras de progresso verticais (7d / WoW) */
.bars-area{position:relative;-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;min-height:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));grid-gap:0.65vw;gap:0.65vw;padding-top:1vh}
.day-col{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;-webkit-box-align:center;-webkit-align-items:center;align-items:center;height:100%;min-height:0}
.day-bars{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;width:100%;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:end;-webkit-align-items:flex-end;align-items:flex-end;-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center;min-height:0}
.bar-wrap{-webkit-box-flex:1;-webkit-flex:1 1 0;flex:1 1 0;height:100%;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:end;-webkit-justify-content:flex-end;justify-content:flex-end;margin:0 1.5px}
.bar-val{font-size:1.05vh;color:var(--tv-muted);margin-bottom:2px}
.bar-col{width:100%;border-radius:3px 3px 0 0;min-height:2px}
.day-lbl{font-size:1.15vh;color:var(--tv-muted);margin-top:0.5vh;text-align:center}
.day-lbl.today{color:var(--tv-primary);font-weight:600}
.day-rate{font-size:0.95vh;color:var(--tv-dim)}

/* Funil / LeadTime / iFood / Subpraças */
.metric-stack{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;padding:0.3vh 0}
.metric-item{margin-bottom:0.45vh}
.metric-item:last-child{margin-bottom:0}
.metric-row{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;font-size:1.38vh;margin-bottom:0.35vh}
.metric-name{color:var(--tv-text-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:0.6vw}

/* Mensal 3 linhas */
.month-rows{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;display:grid;grid-template-rows:repeat(3,1fr)}
.month-row{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;border-bottom:1px solid var(--tv-border-soft);padding:0.4vh 0}
.month-row:last-child{border-bottom:none}
.month-val{font-size:3.6vh;font-weight:600;line-height:1;color:var(--tv-text);text-align:right}

/* Heatmap 8 semanas */
.hm-wrap{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center}
.hm-row{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;margin-bottom:4px}
.hm-day{width:18px;font-size:1vh;color:var(--tv-muted);text-align:right;margin-right:6px;-webkit-flex-shrink:0;flex-shrink:0}
.hm-cells{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;display:grid;grid-gap:4px;gap:4px}
.hm-cell{height:2.1vh;border-radius:4px;font-size:0.95vh;line-height:2.1vh;text-align:center;color:rgba(255,255,255,0.9)}

/* WoW cards */
.wow-grid{display:grid;grid-template-columns:repeat(3,1fr);grid-gap:0.5vw;gap:0.5vw;margin-bottom:0.9vh;-webkit-flex-shrink:0;flex-shrink:0}
.wow-card{border-radius:8px;border:1px solid var(--tv-border);background:var(--tv-row-hover);padding:0.65vh 0.65vw}
.wow-lbl{font-size:0.95vh;text-transform:uppercase;color:var(--tv-muted)}
.wow-val{font-size:2.1vh;font-weight:600;color:var(--tv-text);margin-top:0.25vh}

/* Ticker Rodapé */
.tv-ticker{margin-top:1.25vh;-webkit-flex-shrink:0;flex-shrink:0;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;border-radius:10px;border:1px solid var(--tv-border);background:var(--tv-surface);padding:0.75vh 1.3vw;font-size:1.18vh;color:var(--tv-muted)}
.ticker-left{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;overflow:hidden;white-space:nowrap}
.t-sep{color:var(--tv-dim);margin:0 0.85vw}

/* Banner de celebração */
#celebration{position:fixed;top:2vh;left:50%;-webkit-transform:translateX(-50%);transform:translateX(-50%);z-index:60;padding:0.8vh 1.6vw;border-radius:8px;border:1px solid rgba(16,185,129,0.4);background:rgba(16,16,20,0.96);color:#34D399;font-size:1.6vh;font-weight:500;display:none;box-shadow:0 12px 32px rgba(0,0,0,0.6)}

/* Dock flutuante */
#tv-dock{position:fixed;bottom:16px;left:50%;-webkit-transform:translateX(-50%);transform:translateX(-50%);z-index:55;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;border-radius:12px;border:1px solid rgba(255,255,255,0.12);background:rgba(17,17,20,0.96);padding:6px 10px;opacity:0;pointer-events:none;transition:opacity 0.25s ease;box-shadow:0 16px 40px rgba(0,0,0,0.7)}
#tv-dock.visible{opacity:1;pointer-events:auto}
.dock-btn{background:transparent;border:none;color:#D4D4D8;font-size:12px;padding:6px 10px;border-radius:8px;cursor:pointer;text-decoration:none;font-family:inherit;margin:0 2px;white-space:nowrap}
.dock-btn:hover{background:rgba(255,255,255,0.08);color:#FFFFFF}
.dock-btn.primary{background:#0A66FF;color:#FFFFFF;font-weight:600}
.dock-sep{width:1px;height:14px;background:rgba(255,255,255,0.12);margin:0 4px}

/* Aviso de erro de rede não bloqueante */
#error-bar{position:fixed;top:0;left:50%;-webkit-transform:translateX(-50%);transform:translateX(-50%);z-index:70;background:rgba(127,29,29,0.95);border:1px solid rgba(248,113,113,0.4);color:#FECACA;font-size:12px;padding:6px 14px;border-radius:0 0 8px 8px;display:none}

/* Fallback Flexbox para Smart TVs muito antigas (2015-2016 sem CSS Grid) */
@supports not (display: grid){
  .kpi-grid,.panels-wrap,.sla-boxes,.wow-grid,.bars-area,.hm-cells{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-flex-wrap:wrap;flex-wrap:wrap}
  .kpi-cell{-webkit-box-flex:1;-webkit-flex:1 1 0;flex:1 1 0}
  .card-slot{padding:0.5vw}
  .span-3{width:25%}.span-4{width:33.33%}.span-6{width:50%}.span-8{width:66.66%}.span-9{width:75%}.span-12{width:100%}
  .sla-box,.wow-card,.day-col,.hm-cell{-webkit-box-flex:1;-webkit-flex:1 1 0;flex:1 1 0;margin:0 3px}
}
`;

  // Script 100% ES5 estrito (zero const/let/arrow/optional-chaining/nullish/template-literals/Object.hasOwn)
  const es5Script = `
(function() {
  var BOOT = window.__TV_BOOT__ || {};
  var state = {
    data: BOOT.initialData || null,
    error: BOOT.initialError || null,
    realtimeConnected: false,
    syncing: false,
    slide: 0,
    paused: false,
    soundOverride: null,
    queuePage: 0,
    prevLib: null,
    dockTimer: null,
    cursorHidden: true,
    ws: null,
    wsHeartbeat: null,
    wsReconnect: null,
    wsWatchdog: null,
    wsLastActivity: 0,
    wsRef: 1,
    lastConfigUpdatedAt: null,
    lastAppliedCss: '',
    carouselTimer: null
  };

  if (state.data && state.data.daySummary && state.data.daySummary.totais) {
    state.prevLib = state.data.daySummary.totais.lib;
  }

  var DAYS_PT = ['Domingo', 'Segunda-feira', 'Ter\\u00e7a-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'S\\u00e1bado'];
  var MONTHS_PT = ['Janeiro', 'Fevereiro', 'Mar\\u00e7o', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  var DAY_SHORT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

  var BASE_THEMES = {
    'entrego-blue': {
      bg: '#09090B', surface: 'rgba(15,15,19,0.96)', surfaceGlass: 'rgba(16,16,21,0.74)', surfaceFlat: '#0F0F13',
      bezel: 'rgba(255,255,255,0.022)', border: 'rgba(255,255,255,0.08)', borderSoft: 'rgba(255,255,255,0.055)', borderStrong: 'rgba(255,255,255,0.14)',
      rowHover: 'rgba(255,255,255,0.03)', track: 'rgba(255,255,255,0.075)', text: '#FAFAFA', text2: '#E4E4E7', muted: '#71717A', dim: '#3F3F46',
      dot: 'rgba(255,255,255,0.07)', defaultPrimary: '#0A66FF', defaultSecondary: '#10B981', isLight: false
    },
    'midnight-cobalt': {
      bg: '#060A14', surface: 'rgba(11,18,34,0.96)', surfaceGlass: 'rgba(11,18,34,0.76)', surfaceFlat: '#0B1222',
      bezel: 'rgba(148,163,184,0.04)', border: 'rgba(148,163,184,0.14)', borderSoft: 'rgba(148,163,184,0.08)', borderStrong: 'rgba(148,163,184,0.22)',
      rowHover: 'rgba(148,163,184,0.045)', track: 'rgba(148,163,184,0.1)', text: '#F8FAFC', text2: '#E2E8F0', muted: '#64748B', dim: '#334155',
      dot: 'rgba(148,163,184,0.1)', defaultPrimary: '#2563EB', defaultSecondary: '#38BDF8', isLight: false
    },
    'graphite': {
      bg: '#111215', surface: 'rgba(23,25,30,0.96)', surfaceGlass: 'rgba(23,25,30,0.78)', surfaceFlat: '#17191E',
      bezel: 'rgba(255,255,255,0.028)', border: 'rgba(255,255,255,0.09)', borderSoft: 'rgba(255,255,255,0.06)', borderStrong: 'rgba(255,255,255,0.16)',
      rowHover: 'rgba(255,255,255,0.035)', track: 'rgba(255,255,255,0.085)', text: '#F4F4F5', text2: '#E4E4E7', muted: '#8A8F98', dim: '#4B505A',
      dot: 'rgba(255,255,255,0.075)', defaultPrimary: '#0A66FF', defaultSecondary: '#10B981', isLight: false
    },
    'obsidian-emerald': {
      bg: '#070B09', surface: 'rgba(12,19,16,0.96)', surfaceGlass: 'rgba(12,19,16,0.76)', surfaceFlat: '#0C1310',
      bezel: 'rgba(167,243,208,0.03)', border: 'rgba(167,243,208,0.11)', borderSoft: 'rgba(167,243,208,0.07)', borderStrong: 'rgba(167,243,208,0.18)',
      rowHover: 'rgba(167,243,208,0.04)', track: 'rgba(167,243,208,0.085)', text: '#F0FDF4', text2: '#DCFCE7', muted: '#6B8F7E', dim: '#365043',
      dot: 'rgba(167,243,208,0.085)', defaultPrimary: '#10B981', defaultSecondary: '#34D399', isLight: false
    },
    'deep-violet': {
      bg: '#0A0814', surface: 'rgba(17,14,34,0.96)', surfaceGlass: 'rgba(17,14,34,0.78)', surfaceFlat: '#110E22',
      bezel: 'rgba(167,139,250,0.035)', border: 'rgba(167,139,250,0.14)', borderSoft: 'rgba(167,139,250,0.08)', borderStrong: 'rgba(167,139,250,0.24)',
      rowHover: 'rgba(167,139,250,0.045)', track: 'rgba(167,139,250,0.1)', text: '#F5F3FF', text2: '#EDE9FE', muted: '#8B83A8', dim: '#433A63',
      dot: 'rgba(167,139,250,0.1)', defaultPrimary: '#8B5CF6', defaultSecondary: '#34D399', isLight: false
    },
    'warm-slate': {
      bg: '#0E0C0A', surface: 'rgba(23,20,17,0.96)', surfaceGlass: 'rgba(23,20,17,0.78)', surfaceFlat: '#171411',
      bezel: 'rgba(251,191,36,0.03)', border: 'rgba(251,191,36,0.13)', borderSoft: 'rgba(251,191,36,0.075)', borderStrong: 'rgba(251,191,36,0.22)',
      rowHover: 'rgba(251,191,36,0.04)', track: 'rgba(251,191,36,0.09)', text: '#FAF8F5', text2: '#EAE4DB', muted: '#9A9082', dim: '#524B41',
      dot: 'rgba(251,191,36,0.09)', defaultPrimary: '#F59E0B', defaultSecondary: '#10B981', isLight: false
    },
    'monochrome-swiss': {
      bg: '#000000', surface: 'rgba(11,11,13,0.98)', surfaceGlass: 'rgba(14,14,17,0.8)', surfaceFlat: '#0B0B0D',
      bezel: 'rgba(255,255,255,0.025)', border: 'rgba(255,255,255,0.11)', borderSoft: 'rgba(255,255,255,0.07)', borderStrong: 'rgba(255,255,255,0.2)',
      rowHover: 'rgba(255,255,255,0.035)', track: 'rgba(255,255,255,0.09)', text: '#FFFFFF', text2: '#E5E5E5', muted: '#737373', dim: '#404040',
      dot: 'rgba(255,255,255,0.08)', defaultPrimary: '#FAFAFA', defaultSecondary: '#10B981', isLight: false
    },
    'arctic-light': {
      bg: '#F4F6FA', surface: '#FFFFFF', surfaceGlass: 'rgba(255,255,255,0.92)', surfaceFlat: '#FFFFFF',
      bezel: 'rgba(9,9,11,0.03)', border: 'rgba(9,9,11,0.1)', borderSoft: 'rgba(9,9,11,0.065)', borderStrong: 'rgba(9,9,11,0.18)',
      rowHover: 'rgba(9,9,11,0.035)', track: 'rgba(9,9,11,0.085)', text: '#09090B', text2: '#27272A', muted: '#64748B', dim: '#CBD5E1',
      dot: 'rgba(9,9,11,0.08)', defaultPrimary: '#0A66FF', defaultSecondary: '#059669', isLight: true
    }
  };

  var LEGACY_THEMES = {
    'carbon-amber': { preset: 'graphite', primary: '#F59E0B', secondary: '#10B981' },
    'violet-telemetry': { preset: 'entrego-blue', primary: '#8B5CF6', secondary: '#A78BFA' },
    'crimson-ops': { preset: 'entrego-blue', primary: '#F43F5E', secondary: '#FB7185' }
  };

  var HEX_RE = /^#[0-9a-fA-F]{6}$/;

  function hexToRgba(hex, alpha) {
    if (!hex || typeof hex !== 'string') return 'rgba(10,102,255,' + alpha + ')';
    var c = hex.replace('#', '');
    if (c.length !== 6) return 'rgba(10,102,255,' + alpha + ')';
    var r = parseInt(c.slice(0, 2), 16);
    var g = parseInt(c.slice(2, 4), 16);
    var b = parseInt(c.slice(4, 6), 16);
    if (isNaN(r) || isNaN(g) || isNaN(b)) return 'rgba(10,102,255,' + alpha + ')';
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  function esc(v) {
    if (v === null || v === undefined) return '';
    return String(v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function getSaoPauloParts(dateObj) {
    var ms = dateObj.getTime() - 3 * 3600 * 1000;
    var sp = new Date(ms);
    return {
      h: pad2(sp.getUTCHours()),
      m: pad2(sp.getUTCMinutes()),
      s: pad2(sp.getUTCSeconds()),
      hourNum: sp.getUTCHours(),
      minNum: sp.getUTCMinutes(),
      dayNum: sp.getUTCDate(),
      dow: sp.getUTCDay(),
      month: sp.getUTCMonth()
    };
  }

  function formatTimeSP(iso) {
    if (!iso) return '--:--';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '--:--';
    var p = getSaoPauloParts(d);
    return p.h + ':' + p.m;
  }

  function isBusinessHoursSP() {
    var p = getSaoPauloParts(new Date());
    if (p.dow === 0) return false;
    var mins = p.hourNum * 60 + p.minNum;
    return mins >= 540 && mins <= 1115;
  }

  function playChime() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx();
      var freqs = [587.33, 880];
      for (var i = 0; i < freqs.length; i++) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freqs[i];
        var start = ctx.currentTime + i * 0.11;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.08, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.42);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.44);
      }
    } catch (e) {}
  }

  function showCelebration(text) {
    var el = document.getElementById('celebration');
    if (!el) return;
    el.innerHTML = '&#10003; ' + esc(text);
    el.style.display = 'block';
    setTimeout(function() {
      el.style.display = 'none';
    }, 5500);
  }

  function getConfig() {
    var cfg = (state.data && state.data.tvConfig) ? state.data.tvConfig : {};
    var kpis = (cfg.kpis && cfg.kpis.length !== undefined) ? cfg.kpis : ['kpi_enviados', 'kpi_liberados', 'kpi_comecou_ontem', 'kpi_aguardando'];
    var s1 = (cfg.slide1Slots && cfg.slide1Slots.length) ? cfg.slide1Slots : [
      { id: 'panel_regioes', colSpan: 4, rowSpan: 1, variant: 'default', accent: 'brand' },
      { id: 'panel_atendentes', colSpan: 4, rowSpan: 1, variant: 'default', accent: 'brand' },
      { id: 'panel_sla_radar', colSpan: 4, rowSpan: 1, variant: 'default', accent: 'brand' }
    ];
    // Respeita estritamente array vazio [] para o Slide 2 nunca voltar sozinho
    var s2 = (cfg.slide2Slots && cfg.slide2Slots.length) ? cfg.slide2Slots : [];
    var mode = (cfg.mode === 'single' || s2.length === 0) ? 'single' : 'carousel';
    var rawTheme = cfg.themePreset || 'entrego-blue';
    var leg = LEGACY_THEMES[rawTheme] || null;
    var preset = BASE_THEMES[rawTheme] ? rawTheme : (leg ? leg.preset : 'entrego-blue');
    var base = BASE_THEMES[preset] || BASE_THEMES['entrego-blue'];
    var primary = (typeof cfg.primaryColor === 'string' && HEX_RE.test(cfg.primaryColor))
      ? cfg.primaryColor.toUpperCase()
      : (leg ? leg.primary : base.defaultPrimary);
    var secondary = (typeof cfg.secondaryColor === 'string' && HEX_RE.test(cfg.secondaryColor))
      ? cfg.secondaryColor.toUpperCase()
      : (leg ? leg.secondary : base.defaultSecondary);
    var rawPat = cfg.bgPattern === 'glow' ? 'gradient' : (cfg.bgPattern || 'clean');
    var bgPat = (rawPat === 'gradient' || rawPat === 'grid' || rawPat === 'dots' || rawPat === 'aurora' || rawPat === 'grid-flow' || rawPat === 'mesh-pulse' || rawPat === 'beams') ? rawPat : 'clean';
    var bgMotion = (cfg.bgMotion === 'slow' || cfg.bgMotion === 'fast') ? cfg.bgMotion : 'normal';
    var cardRadius = (cfg.cardRadius === 'sharp' || cfg.cardRadius === 'pill') ? cfg.cardRadius : 'rounded';
    var borderStyle = (cfg.borderStyle === 'subtle' || cfg.borderStyle === 'strong' || cfg.borderStyle === 'accent') ? cfg.borderStyle : 'normal';
    var tvTitle = (typeof cfg.tvTitle === 'string' && cfg.tvTitle.trim()) ? cfg.tvTitle.trim().slice(0, 48) : 'Controle de Libera\\u00e7\\u00e3o';
    var tvSubtitle = (typeof cfg.tvSubtitle === 'string' && cfg.tvSubtitle.trim()) ? cfg.tvSubtitle.trim().slice(0, 64) : 'Opera\\u00e7\\u00e3o Marketing \\u00b7 Entrego Itaim';
    return {
      mode: mode,
      carouselIntervalSec: cfg.carouselIntervalSec || 25,
      ambientIntensity: (cfg.ambientIntensity === 'highlight' || cfg.ambientIntensity === 'off') ? cfg.ambientIntensity : 'subtle',
      celebrationVisual: cfg.celebrationVisual !== false,
      celebrationSound: cfg.celebrationSound === true,
      showBottomTicker: cfg.showBottomTicker !== false,
      themePreset: preset,
      primaryColor: primary,
      secondaryColor: secondary,
      cardTopAccent: cfg.cardTopAccent !== false,
      bgPattern: bgPat,
      bgMotion: bgMotion,
      cardRadius: cardRadius,
      borderStyle: borderStyle,
      tvTitle: tvTitle,
      tvSubtitle: tvSubtitle,
      showClockSeconds: cfg.showClockSeconds !== false,
      fontScale: cfg.fontScale || 'normal',
      kpiLayout: cfg.kpiLayout || 'bento',
      kpiPosition: cfg.kpiPosition || 'top',
      surfaceStyle: cfg.surfaceStyle || 'bezel',
      density: cfg.density || 'balanced',
      headerStyle: cfg.headerStyle || 'editorial',
      kpis: kpis,
      slide1Slots: s1,
      slide2Slots: s2
    };
  }

  function getThemeMeta(cfg) {
    var base = BASE_THEMES[cfg.themePreset] || BASE_THEMES['entrego-blue'];
    return {
      base: base,
      primary: cfg.primaryColor || base.defaultPrimary,
      secondary: cfg.secondaryColor || base.defaultSecondary,
      isLight: base.isLight
    };
  }

  function applyThemeCss(cfg, theme) {
    var b = theme.base;
    var p = theme.primary;
    var s = theme.secondary;
    var gradAlpha = b.isLight ? 0.11 : 0.16;
    var secAlpha = b.isLight ? 0.09 : 0.14;

    var effBorder = b.border;
    var effBorderSoft = b.borderSoft;
    if (cfg.borderStyle === 'subtle') {
      effBorder = b.isLight ? 'rgba(9,9,11,0.06)' : 'rgba(255,255,255,0.045)';
      effBorderSoft = b.isLight ? 'rgba(9,9,11,0.04)' : 'rgba(255,255,255,0.03)';
    } else if (cfg.borderStyle === 'strong') {
      effBorder = b.isLight ? 'rgba(9,9,11,0.22)' : 'rgba(255,255,255,0.18)';
      effBorderSoft = b.isLight ? 'rgba(9,9,11,0.12)' : 'rgba(255,255,255,0.1)';
    } else if (cfg.borderStyle === 'accent') {
      effBorder = hexToRgba(p, b.isLight ? 0.35 : 0.34);
      effBorderSoft = hexToRgba(p, b.isLight ? 0.18 : 0.18);
    }

    var radOuter = cfg.cardRadius === 'sharp' ? '6px' : cfg.cardRadius === 'pill' ? '22px' : '16px';
    var radInner = cfg.cardRadius === 'sharp' ? '4px' : cfg.cardRadius === 'pill' ? '18px' : '13px';
    var durSec = cfg.bgMotion === 'slow' ? 34 : cfg.bgMotion === 'fast' ? 13 : 22;
    var durSecB = Math.round(durSec * 1.22);

    var rules = '' +
      'html,body{background:' + b.bg + ' !important;color:' + b.text + ' !important}' +
      '#tv-root{' +
      '--tv-bg:' + b.bg + ';--tv-surface:' + b.surface + ';--tv-surface-glass:' + b.surfaceGlass + ';--tv-surface-flat:' + b.surfaceFlat + ';' +
      '--tv-bezel:' + b.bezel + ';--tv-border:' + effBorder + ';--tv-border-soft:' + effBorderSoft + ';--tv-border-strong:' + b.borderStrong + ';' +
      '--tv-row-hover:' + b.rowHover + ';--tv-track:' + b.track + ';--tv-primary:' + p + ';--tv-secondary:' + s + ';' +
      '--tv-text:' + b.text + ';--tv-text-2:' + b.text2 + ';--tv-muted:' + b.muted + ';--tv-dim:' + b.dim + ';--tv-dot:' + b.dot + ';' +
      'background:' + b.bg + ' !important;color:' + b.text + ' !important}' +
      '.tv-header{border-bottom-color:' + effBorder + ' !important}' +
      '.hdr-title,.card-title,.kpi-num,.month-val,.wow-val,.clock-hm,.list-name{color:' + b.text + ' !important}' +
      '.hdr-sub,.card-sub,.card-tag,.kpi-label,.kpi-foot,.tv-tbl th,.list-meta,.clock-sec,.clock-date,.tv-ticker,.tel-seg-right,.bar-val,.day-lbl,.hm-day,.wow-lbl,.conv-pct,.muted{color:' + b.muted + ' !important}' +
      '.tv-tbl td,.metric-name{color:' + b.text2 + ' !important;border-bottom-color:' + effBorderSoft + ' !important}' +
      '.tv-tbl th{border-bottom-color:' + effBorder + ' !important}' +
      '.tv-tbl tr.tot-row td{border-top-color:' + b.borderStrong + ' !important;background:' + b.rowHover + ' !important;color:' + b.text + ' !important}' +
      '.kpi-outer.surf-bezel,.card-bezel{background:' + b.bezel + ' !important;border-color:' + effBorder + ' !important;border-radius:' + radOuter + ' !important}' +
      '.kpi-outer.surf-bezel:not(.layout-minimal) .kpi-grid,.card-bezel .card-inner{background:' + b.surface + ' !important;border-color:' + effBorderSoft + ' !important;border-radius:' + radInner + ' !important}' +
      '.kpi-outer.surf-glass,.card-glass{background:' + b.surfaceGlass + ' !important;border-color:' + effBorder + ' !important;border-radius:' + radOuter + ' !important}' +
      '.kpi-outer.surf-flat,.card-flat{background:' + b.surfaceFlat + ' !important;border-color:' + effBorder + ' !important;border-radius:' + radOuter + ' !important}' +
      '.kpi-cell{border-left-color:' + effBorder + ' !important}' +
      '.tel-box,.tv-ticker{background:' + b.surface + ' !important;border-color:' + effBorder + ' !important}' +
      '.tel-seg-right{border-left-color:' + effBorder + ' !important}' +
      '.bar-track,.conv-bar{background:' + b.track + ' !important}' +
      '.list-row,.month-row{border-bottom-color:' + effBorderSoft + ' !important}' +
      '.dim{color:' + b.dim + ' !important}' +
      '.wh{color:' + b.text + ' !important}' +
      '.em{color:' + s + ' !important}' +
      '.bl{color:' + p + ' !important}' +
      '.pill-em{background:' + hexToRgba(s, 0.12) + ' !important;border-color:' + hexToRgba(s, 0.3) + ' !important;color:' + s + ' !important}' +
      '.pill-bl{background:' + hexToRgba(p, 0.12) + ' !important;border-color:' + hexToRgba(p, 0.3) + ' !important;color:' + p + ' !important}' +
      '.acc-brand{background:linear-gradient(90deg,transparent,' + p + ',transparent) !important}' +
      '.rank-badge.leader{border-color:' + p + ' !important;background:' + hexToRgba(p, 0.2) + ' !important;color:' + p + ' !important}' +
      '.day-lbl.today{color:' + p + ' !important}' +
      '.tel-bar{background:' + s + '}' +
      '.tel-box.is-syncing .tel-bar,.tel-rail-fill,#carousel-bar-fill,.dock-btn.primary{background:' + p + ' !important}' +
      '.empty-ico{border-color:' + hexToRgba(s, 0.75) + ';color:' + s + '}' +
      '.ambient-dots{background-image:radial-gradient(' + b.dot + ' 1px,transparent 1px) !important}' +
      '.ambient-grid{background-image:linear-gradient(' + b.dot + ' 1px,transparent 1px),linear-gradient(90deg,' + b.dot + ' 1px,transparent 1px) !important}' +
      '.ambient-gradient{background:radial-gradient(ellipse 80% 52% at 50% 0%,' + hexToRgba(p, gradAlpha) + ' 0%,rgba(0,0,0,0) 72%) !important}' +
      '.ambient-aurora-a{background:radial-gradient(circle at center,' + hexToRgba(p, gradAlpha) + ' 0%,' + hexToRgba(p, gradAlpha * 0.35) + ' 38%,rgba(0,0,0,0) 70%);-webkit-animation:tvAuroraA ' + durSec + 's ease-in-out infinite;animation:tvAuroraA ' + durSec + 's ease-in-out infinite}' +
      '.ambient-aurora-b{background:radial-gradient(circle at center,' + hexToRgba(s, secAlpha) + ' 0%,' + hexToRgba(s, secAlpha * 0.35) + ' 38%,rgba(0,0,0,0) 70%);-webkit-animation:tvAuroraB ' + durSecB + 's ease-in-out infinite;animation:tvAuroraB ' + durSecB + 's ease-in-out infinite}' +
      '.ambient-grid-flow{background-image:linear-gradient(' + hexToRgba(p, b.isLight ? 0.11 : 0.12) + ' 1px,transparent 1px),linear-gradient(90deg,' + hexToRgba(p, b.isLight ? 0.11 : 0.12) + ' 1px,transparent 1px);-webkit-animation:tvGridDrift ' + durSec + 's linear infinite;animation:tvGridDrift ' + durSec + 's linear infinite}' +
      '.ambient-mesh{background:linear-gradient(125deg,rgba(0,0,0,0) 15%,' + hexToRgba(p, gradAlpha) + ' 38%,' + hexToRgba(s, secAlpha) + ' 58%,rgba(0,0,0,0) 82%);-webkit-animation:tvMeshSweep ' + durSec + 's ease-in-out infinite;animation:tvMeshSweep ' + durSec + 's ease-in-out infinite}' +
      '.ambient-beams{background:linear-gradient(90deg,rgba(0,0,0,0) 0%,' + hexToRgba(p, gradAlpha * 0.65) + ' 16%,rgba(0,0,0,0) 32%,' + hexToRgba(s, secAlpha * 0.6) + ' 52%,rgba(0,0,0,0) 68%,' + hexToRgba(p, gradAlpha * 0.6) + ' 84%,rgba(0,0,0,0) 100%);-webkit-animation:tvBeamsSlide ' + durSec + 's ease-in-out infinite alternate;animation:tvBeamsSlide ' + durSec + 's ease-in-out infinite alternate}';

    // Aplica diretamente no DOM + substitui nó <style> para forçar repaint imediato em qualquer Smart TV
    try {
      document.documentElement.style.backgroundColor = b.bg;
      document.body.style.backgroundColor = b.bg;
      var rootEl = document.getElementById('tv-root');
      if (rootEl) {
        rootEl.style.backgroundColor = b.bg;
        rootEl.style.color = b.text;
      }
    } catch (e) {}

    if (state.lastAppliedCss !== rules) {
      state.lastAppliedCss = rules;
      var oldEl = document.getElementById('tv-dynamic-theme');
      if (oldEl && oldEl.parentNode) {
        var nextEl = document.createElement('style');
        nextEl.id = 'tv-dynamic-theme';
        nextEl.appendChild(document.createTextNode(rules));
        oldEl.parentNode.replaceChild(nextEl, oldEl);
      }
    }
  }

  function applyRootClasses(cfg) {
    var root = document.getElementById('tv-root');
    if (!root) return;
    var cls = 'theme-' + cfg.themePreset + ' scale-' + cfg.fontScale;
    if (state.cursorHidden) cls += ' cursor-hidden';
    root.className = cls;
    var theme = getThemeMeta(cfg);
    applyThemeCss(cfg, theme);
    var barFill = document.getElementById('carousel-bar-fill');
    if (barFill) barFill.style.background = theme.primary;
  }

  function renderSparkline(values, color) {
    if (!values || values.length < 2) return '';
    var max = 1;
    for (var i = 0; i < values.length; i++) {
      if (values[i] > max) max = values[i];
    }
    var w = 72;
    var h = 24;
    var pts = [];
    for (var j = 0; j < values.length; j++) {
      var x = Math.round((j / (values.length - 1)) * (w - 4) + 2);
      var y = Math.round(h - 3 - (values[j] / max) * (h - 6));
      pts.push(x + ',' + y);
    }
    return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" style="display:block;overflow:visible">' +
      '<polyline fill="none" stroke="' + color + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" points="' + pts.join(' ') + '"></polyline>' +
      '</svg>';
  }

  function renderRadialGauge(percent, size, color, isLight) {
    var p = Math.max(0, Math.min(100, Number(percent) || 0));
    var r = (size - 6) / 2;
    var c = 2 * Math.PI * r;
    var off = c - (p / 100) * c;
    var track = isLight ? 'rgba(9,9,11,0.1)' : 'rgba(255,255,255,0.08)';
    var txt = isLight ? '#09090B' : '#FFFFFF';
    return '<div style="position:relative;width:' + size + 'px;height:' + size + 'px;flex-shrink:0">' +
      '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" style="-webkit-transform:rotate(-90deg);transform:rotate(-90deg)">' +
      '<circle cx="' + (size / 2) + '" cy="' + (size / 2) + '" r="' + r + '" fill="none" stroke="' + track + '" stroke-width="4.5"></circle>' +
      '<circle cx="' + (size / 2) + '" cy="' + (size / 2) + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"></circle>' +
      '</svg>' +
      '<div class="mono" style="position:absolute;top:0;right:0;bottom:0;left:0;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;-webkit-justify-content:center;justify-content:center;font-size:' + Math.round(size * 0.23) + 'px;font-weight:600;color:' + txt + '">' + p + '%</div>' +
      '</div>';
  }

  function renderDelta(atual, ontem) {
    var a = Number(atual) || 0;
    var o = Number(ontem) || 0;
    var diff = a - o;
    if (o === 0 && a === 0) return '<span class="mono muted">ontem: 0</span>';
    if (diff > 0) return '<span class="mono em">+' + diff + ' vs ontem</span>';
    return '<span class="mono muted">ontem: ' + o + '</span>';
  }

  function renderKpiCard(id, data, compact, layout, isHero, theme) {
    var ds = data.daySummary;
    var sd = data.sevenDays;
    var mo = data.monthly;
    var lt = data.leadTime || { sameDayPct: 0, avgDays: 0 };
    var sla = data.slaRadar || { total: 0, critico: 0, atencao: 0, avgAgeDays: 0 };
    var sparkEnv = [];
    var sparkRod = [];
    for (var i = 0; i < sd.serieDiaria.length; i++) {
      sparkEnv.push(sd.serieDiaria[i].env);
      sparkRod.push(sd.serieDiaria[i].rod);
    }

    var isStrip = layout === 'strip';
    var cellCls = 'kpi-cell' + (isStrip ? ' is-strip' : '') + (isHero ? ' is-hero' : '');
    var numCls = 'mono kpi-num' + (isStrip ? ' strip' : isHero ? ' hero' : compact ? ' compact' : '');

    if (id === 'kpi_enviados') {
      if (isStrip) {
        return '<div class="' + cellCls + '"><div><div class="kpi-label"><span class="dot" style="background:' + theme.primary + '"></span>Enviados</div><div class="' + numCls + '">' + ds.totais.env + '</div></div>' + renderSparkline(sparkEnv, theme.primary) + '</div>';
      }
      return '<div class="' + cellCls + '"><div class="kpi-top"><span class="kpi-label"><span class="dot" style="background:' + theme.primary + '"></span>Enviados</span>' + renderSparkline(sparkEnv, theme.primary) + '</div><div class="' + numCls + '">' + ds.totais.env + '</div><div class="kpi-foot"><span>Hoje</span>' + renderDelta(ds.totais.env, ds.comparativoOntem ? ds.comparativoOntem.env : 0) + '</div></div>';
    }

    if (id === 'kpi_liberados') {
      if (isStrip) {
        return '<div class="' + cellCls + '"><div><div class="kpi-label"><span class="dot" style="background:' + theme.secondary + '"></span>Liberados</div><div class="' + numCls + '">' + ds.totais.lib + '</div></div><span class="mono pill-em">' + ds.totais.taxaLib + '%</span></div>';
      }
      return '<div class="' + cellCls + '"><div class="kpi-top"><span class="kpi-label"><span class="dot" style="background:' + theme.secondary + '"></span>Liberados</span><span class="mono pill-em">' + ds.totais.taxaLib + '%</span></div><div class="' + numCls + '">' + ds.totais.lib + '</div><div style="margin-top:0.6vh"><div class="bar-track" style="height:4px;margin-bottom:0.45vh"><div class="bar-fill" style="width:' + Math.min(100, ds.totais.taxaLib) + '%;background:' + theme.secondary + '"></div></div><div class="kpi-foot" style="margin-top:0"><span>Taxa do dia</span>' + renderDelta(ds.totais.lib, ds.comparativoOntem ? ds.comparativoOntem.lib : 0) + '</div></div></div>';
    }

    if (id === 'kpi_comecou_ontem') {
      if (isStrip) {
        return '<div class="' + cellCls + '"><div><div class="kpi-label"><span class="dot" style="background:#A1A1AA"></span>Ontem</div><div class="' + numCls + '">' + ds.totais.rod + '</div></div>' + renderSparkline(sparkRod, '#71717A') + '</div>';
      }
      return '<div class="' + cellCls + '"><div class="kpi-top"><span class="kpi-label"><span class="dot" style="background:#A1A1AA"></span>Come\\u00e7ou Ontem</span>' + renderSparkline(sparkRod, '#71717A') + '</div><div class="' + numCls + '">' + ds.totais.rod + '</div><div class="kpi-foot"><span>Rodou ontem</span>' + renderDelta(ds.totais.rod, ds.comparativoOntem ? ds.comparativoOntem.rod : 0) + '</div></div>';
    }

    if (id === 'kpi_aguardando') {
      var hasQ = ds.totais.aguardando > 0;
      var badge = hasQ ? '<span class="mono pill-am">Em fila</span>' : '<span class="mono pill-em">Zerada</span>';
      if (isStrip) {
        return '<div class="' + cellCls + '"><div><div class="kpi-label"><span class="dot" style="background:' + (hasQ ? '#F59E0B' : theme.secondary) + '"></span>Fila Hoje</div><div class="' + numCls + '">' + ds.totais.aguardando + '</div></div>' + badge + '</div>';
      }
      return '<div class="' + cellCls + '"><div class="kpi-top"><span class="kpi-label"><span class="dot" style="background:' + (hasQ ? '#F59E0B' : theme.secondary) + '"></span>Fila Hoje</span>' + badge + '</div><div class="' + numCls + '">' + ds.totais.aguardando + '</div><div class="kpi-foot"><span>' + (hasQ ? 'Pendentes hoje' : 'Todos liberados') + '</span></div></div>';
    }

    if (id === 'kpi_eficiencia_7d') {
      return '<div class="' + cellCls + '" style="-webkit-box-orient:horizontal;-webkit-flex-direction:row;flex-direction:row;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between"><div><div class="kpi-label"><span class="dot" style="background:' + theme.secondary + '"></span>Efici\\u00eancia 7d</div><div class="mono wh" style="font-size:' + (isStrip ? '3.1vh' : '4.2vh') + ';font-weight:600;line-height:1;margin-top:0.6vh">' + sd.totais.lib + '<span class="muted" style="font-size:1.7vh;font-weight:400">/' + sd.totais.env + '</span></div>' + (isStrip ? '' : '<div class="muted" style="margin-top:0.6vh;font-size:1.15vh">Rodou 7d: <strong class="mono wh">' + sd.totais.rod + '</strong></div>') + '</div>' + renderRadialGauge(sd.totais.taxaLib, isStrip ? 46 : 64, theme.secondary, theme.isLight) + '</div>';
    }

    if (id === 'kpi_ritmo_mes') {
      return '<div class="' + cellCls + '"><div class="kpi-top"><span class="kpi-label"><span class="dot" style="background:' + theme.primary + '"></span>Ritmo do M\\u00eas</span><span class="mono muted" style="font-size:1.1vh">D' + mo.diasDecorridos + '/' + mo.diasNoMes + '</span></div><div class="' + numCls + '">' + mo.totais.lib + '</div>' + (isStrip ? '' : '<div class="kpi-foot"><span>' + mo.totais.env + ' env</span><span class="mono wh" style="font-weight:500">proj. ' + mo.projecao.lib + '</span></div>') + '</div>';
    }

    if (id === 'kpi_velocidade_d0') {
      return '<div class="' + cellCls + '" style="-webkit-box-orient:horizontal;-webkit-flex-direction:row;flex-direction:row;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between"><div><div class="kpi-label"><span class="dot" style="background:' + theme.secondary + '"></span>Velocidade D+0</div><div class="' + numCls + '">' + lt.sameDayPct + '<span class="muted" style="font-size:2.3vh">%</span></div>' + (isStrip ? '' : '<div class="muted" style="margin-top:0.5vh;font-size:1.15vh">M\\u00e9dia <span class="mono wh">' + lt.avgDays + 'd</span> \\u00b7 30d</div>') + '</div>' + (isStrip ? '' : renderRadialGauge(lt.sameDayPct, 60, theme.secondary, theme.isLight)) + '</div>';
    }

    if (id === 'kpi_sla_aberto') {
      var critTag = sla.critico > 0 ? '<span class="mono pill-am">' + sla.critico + ' &gt;72h</span>' : '';
      return '<div class="' + cellCls + '"><div class="kpi-top"><span class="kpi-label"><span class="dot" style="background:' + (sla.critico > 0 ? '#F59E0B' : theme.secondary) + '"></span>SLA Global</span>' + critTag + '</div><div class="' + numCls + '">' + sla.total + '</div>' + (isStrip ? '' : '<div class="kpi-foot"><span>m\\u00e9dia ' + sla.avgAgeDays + 'd espera</span><span class="mono">' + sla.atencao + ' em 1-2d</span></div>') + '</div>';
    }

    return '';
  }

  function wrapPanel(surface, accent, variant, innerHtml, showGlobalAccent) {
    var accHtml = (showGlobalAccent !== false && accent && accent !== 'none') ? '<div class="card-accent acc-brand"></div>' : '';
    var varCls = variant === 'compact' ? ' var-compact' : variant === 'expanded' ? ' var-expanded' : '';
    if (surface === 'bezel') {
      return '<div class="card-bezel"><div class="card-inner' + varCls + '">' + accHtml + innerHtml + '</div></div>';
    }
    var outerCls = surface === 'glass' ? 'card-glass' : 'card-flat';
    return '<div class="' + outerCls + '"><div class="card-inner' + varCls + '">' + accHtml + innerHtml + '</div></div>';
  }

  function renderPanel(slot, data, surface, theme, showGlobalAccent) {
    var id = slot.id;
    var variant = slot.variant || 'default';
    var accent = (showGlobalAccent !== false && slot.accent !== 'none') ? 'brand' : 'none';
    var isCompact = variant === 'compact';
    var isExpanded = variant === 'expanded';
    var ds = data.daySummary;
    var sd = data.sevenDays;
    var mo = data.monthly;
    var ifood = data.ifood;
    var funnel = data.stageFunnel || [];
    var recent = data.recentActivity || [];
    var hm = data.heatmap || [];
    var lt = data.leadTime || { avgDays: 0, sampleSize: 0, sameDayPct: 0, buckets: [] };
    var sla = data.slaRadar || { total: 0, hoje: 0, atencao: 0, critico: 0, avgAgeDays: 0, items: [] };
    var sub = data.subpracaModal || { topSubpracas: [], modais: [] };
    var wow = data.weekOverWeek || { current: { env: 0, lib: 0, rod: 0 }, previous: { env: 0, lib: 0, rod: 0 }, deltaPct: { env: null, lib: null, rod: null }, dailyPaired: [] };
    var i, rows, maxV, pct, barColor;

    if (id === 'panel_regioes') {
      rows = '';
      for (i = 0; i < ds.porRegiao.length; i++) {
        var r = ds.porRegiao[i];
        pct = r.env > 0 ? Math.round((r.lib / r.env) * 100) : 0;
        var active = r.env > 0 || r.lib > 0 || r.rod > 0;
        barColor = pct >= 70 ? theme.secondary : theme.primary;
        rows += '<tr>' +
          '<td class="tl' + (active ? '' : ' muted') + '">' + esc(r.rotulo) + '</td>' +
          '<td class="mono ' + (r.env ? 'wh' : 'dim') + '">' + r.env + '</td>' +
          '<td class="mono ' + (r.lib ? 'em' : 'dim') + '">' + r.lib + '</td>' +
          '<td class="mono ' + (r.rod ? '' : 'dim') + '">' + r.rod + '</td>' +
          '<td class="tr"><span class="conv-cell"><span class="conv-bar"><span class="bar-fill" style="display:block;width:' + pct + '%;background:' + barColor + '"></span></span><span class="mono conv-pct">' + (r.env ? pct + '%' : '\\u2014') + '</span></span></td>' +
          '</tr>';
      }
      rows += '<tr class="tot-row"><td class="tl">Total</td><td class="mono">' + ds.totais.env + '</td><td class="mono em">' + ds.totais.lib + '</td><td class="mono">' + ds.totais.rod + '</td><td class="tr mono em">' + ds.totais.taxaLib + '%</td></tr>';
      return wrapPanel(surface, accent, variant,
        '<div class="card-hdr"><h2 class="card-title">Por Regi\\u00e3o</h2><span class="mono card-tag">Hoje</span></div>' +
        '<div class="card-body"><table class="tv-tbl"><thead><tr><th class="tl">Regi\\u00e3o</th><th>Env</th><th>Lib</th><th>Ontem</th><th class="tr">Conv.</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      );
    }

    if (id === 'panel_atendentes') {
      var named = [];
      var outros = [];
      var hasAt = false;
      for (i = 0; i < ds.porAtendente.length; i++) {
        var at = ds.porAtendente[i];
        if (at.env > 0 || at.lib > 0) hasAt = true;
        if (at.rotulo === 'Outros') outros.push(at);
        else named.push(at);
      }
      named.sort(function(a, b) { return (b.lib - a.lib) || (b.env - a.env) || (b.rod - a.rod); });
      var ranked = named.concat(outros);
      rows = '';
      for (i = 0; i < ranked.length; i++) {
        var a = ranked[i];
        pct = a.env > 0 ? Math.round((a.lib / a.env) * 100) : 0;
        var isOutros = a.rotulo === 'Outros';
        var isLeader = i === 0 && hasAt && !isOutros;
        barColor = pct >= 70 ? theme.secondary : theme.primary;
        rows += '<tr>' +
          '<td class="tl"><span class="mono rank-badge' + (isLeader ? ' leader' : '') + '">' + (isOutros ? '\\u00b7' : (i + 1)) + '</span><span' + (isLeader ? ' class="wh"' : '') + '>' + esc(a.rotulo) + '</span></td>' +
          '<td class="mono ' + (a.env ? 'wh' : 'dim') + '">' + a.env + '</td>' +
          '<td class="mono ' + (a.lib ? 'em' : 'dim') + '">' + a.lib + '</td>' +
          '<td class="mono ' + (a.rod ? '' : 'dim') + '">' + a.rod + '</td>' +
          '<td class="tr"><span class="conv-cell"><span class="conv-bar"><span class="bar-fill" style="display:block;width:' + pct + '%;background:' + barColor + '"></span></span><span class="mono conv-pct">' + (a.env ? pct + '%' : '\\u2014') + '</span></span></td>' +
          '</tr>';
      }
      rows += '<tr class="tot-row"><td class="tl">Total</td><td class="mono">' + ds.totais.env + '</td><td class="mono em">' + ds.totais.lib + '</td><td class="mono">' + ds.totais.rod + '</td><td class="tr mono em">' + ds.totais.taxaLib + '%</td></tr>';
      return wrapPanel(surface, accent, variant,
        '<div class="card-hdr"><h2 class="card-title">Por Atendente</h2><span class="mono card-tag">Ranking</span></div>' +
        '<div class="card-body"><table class="tv-tbl"><thead><tr><th class="tl">Atendente</th><th>Env</th><th>Lib</th><th>Ontem</th><th class="tr">Conv.</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      );
    }

    if (id === 'panel_fila') {
      var fila = ds.filaAguardando || [];
      var perPage = isExpanded ? 9 : isCompact ? 5 : 7;
      var totalP = Math.max(1, Math.ceil(fila.length / perPage));
      var start = (state.queuePage % totalP) * perPage;
      var body = '';
      if (fila.length === 0) {
        body = '<div class="empty-state"><div class="empty-ico">&#10003;</div><div class="wh" style="font-size:1.7vh;font-weight:500">Fila de hoje zerada</div><div class="muted" style="font-size:1.2vh;margin-top:0.3vh">Todos os enviados de hoje j\\u00e1 liberados</div></div>';
      } else {
        for (i = start; i < Math.min(fila.length, start + perPage); i++) {
          var item = fila[i];
          body += '<div class="list-row"><div class="list-main"><div class="list-name"><span class="mono muted" style="font-size:1.15vh;margin-right:0.45vw">' + pad2(i + 1) + '</span>' + esc(item.lead_name) + '</div><div class="list-meta">' + esc(item.attendant) + ' \\u00b7 ' + esc(item.regiao) + '</div></div><span class="mono pill-nt" style="font-size:1vh">' + esc(item.etapa) + '</span></div>';
        }
      }
      return wrapPanel(surface, accent, variant,
        '<div class="card-hdr"><h2 class="card-title">Fila de Hoje</h2><span class="mono pill-nt">' + fila.length + '</span></div><div class="card-body">' + body + '</div>'
      );
    }

    if (id === 'panel_sla_radar') {
      var items = sla.items || [];
      var sp = isExpanded ? 8 : isCompact ? 4 : 6;
      var stp = Math.max(1, Math.ceil(items.length / sp));
      var sStart = (state.queuePage % stp) * sp;
      var sBody = '<div class="sla-boxes">' +
        '<div class="sla-box mono">Hoje <strong class="em">' + sla.hoje + '</strong></div>' +
        '<div class="sla-box mono">1-2d <strong class="bl">' + sla.atencao + '</strong></div>' +
        '<div class="sla-box crit mono">3+d <strong>' + sla.critico + '</strong></div>' +
        '</div>';
      if (items.length === 0) {
        sBody += '<div class="empty-state"><div class="empty-ico">&#10003;</div><div class="wh" style="font-size:1.55vh">Zero pend\\u00eancias na pipeline</div></div>';
      } else {
        for (i = sStart; i < Math.min(items.length, sStart + sp); i++) {
          var si = items[i];
          var pill = si.severity === 'critico' ? 'pill-am' : si.severity === 'atencao' ? 'pill-bl' : 'pill-em';
          var ageTxt = si.ageDays === 0 ? 'HOJE' : (si.ageDays + 'd');
          sBody += '<div class="list-row"><div class="list-main"><div class="list-name">' + esc(si.lead_name) + '</div><div class="list-meta">' + esc(si.attendant) + ' \\u00b7 ' + esc(si.regiao) + ' \\u00b7 ' + esc(si.etapa) + '</div></div><span class="mono ' + pill + '">' + ageTxt + '</span></div>';
        }
      }
      return wrapPanel(surface, accent, variant,
        '<div class="card-hdr"><div><h2 class="card-title">Radar de SLA \\u00b7 Fila Ativa</h2><div class="card-sub mono">Todas as datas \\u00b7 m\\u00e9dia ' + sla.avgAgeDays + 'd</div></div><span class="mono pill-nt">' + sla.total + '</span></div><div class="card-body">' + sBody + '</div>'
      );
    }

    if (id === 'panel_evolucao_7d') {
      maxV = 1;
      for (i = 0; i < sd.serieDiaria.length; i++) {
        var d0 = sd.serieDiaria[i];
        if (d0.env > maxV) maxV = d0.env;
        if (d0.lib > maxV) maxV = d0.lib;
        if (d0.rod > maxV) maxV = d0.rod;
      }
      var cols = '';
      for (i = 0; i < sd.serieDiaria.length; i++) {
        var d = sd.serieDiaria[i];
        var isToday = d.date === data.hoje;
        var rate = d.env > 0 ? Math.round((d.lib / d.env) * 100) : 0;
        var hEnv = Math.max(d.env > 0 ? 6 : 2, Math.round((d.env / maxV) * 82));
        var hLib = Math.max(d.lib > 0 ? 6 : 2, Math.round((d.lib / maxV) * 82));
        var hRod = Math.max(d.rod > 0 ? 6 : 2, Math.round((d.rod / maxV) * 82));
        cols += '<div class="day-col"><div class="day-bars">' +
          '<div class="bar-wrap"><span class="mono bar-val">' + (d.env || '') + '</span><div class="bar-col" style="height:' + hEnv + '%;background:' + theme.primary + ';opacity:' + (d.env ? 1 : 0.16) + '"></div></div>' +
          '<div class="bar-wrap"><span class="mono bar-val">' + (d.lib || '') + '</span><div class="bar-col" style="height:' + hLib + '%;background:' + theme.secondary + ';opacity:' + (d.lib ? 1 : 0.16) + '"></div></div>' +
          '<div class="bar-wrap"><span class="mono bar-val">' + (d.rod || '') + '</span><div class="bar-col" style="height:' + hRod + '%;background:#52525B;opacity:' + (d.rod ? 1 : 0.16) + '"></div></div>' +
          '</div><div class="mono day-lbl' + (isToday ? ' today' : '') + '">' + (isToday ? 'HOJE' : esc(d.label)) + '</div><div class="mono day-rate">' + (d.env > 0 ? rate + '%' : '\\u2014') + '</div></div>';
      }
      return wrapPanel(surface, accent, variant,
        '<div class="card-hdr"><div><h2 class="card-title">\\u00daltimos 7 Dias</h2><div class="card-sub mono">' + sd.totais.env + ' env \\u00b7 ' + sd.totais.lib + ' lib (' + sd.totais.taxaLib + '%) \\u00b7 ' + sd.totais.rod + ' rodou</div></div><div class="mono muted" style="font-size:1.05vh"><span style="color:' + theme.primary + '">&#9632;</span> Env &nbsp;<span style="color:' + theme.secondary + '">&#9632;</span> Lib &nbsp;<span style="color:#71717A">&#9632;</span> Rod</div></div><div class="card-body"><div class="bars-area">' + cols + '</div></div>'
      );
    }

    if (id === 'panel_comparativo_wow') {
      var pairs = wow.dailyPaired || [];
      maxV = 1;
      for (i = 0; i < pairs.length; i++) {
        if (pairs[i].atualLib > maxV) maxV = pairs[i].atualLib;
        if (pairs[i].anteriorLib > maxV) maxV = pairs[i].anteriorLib;
      }
      var cards = [
        { lbl: 'Enviados', cur: wow.current.env, d: wow.deltaPct.env },
        { lbl: 'Liberados', cur: wow.current.lib, d: wow.deltaPct.lib },
        { lbl: 'Rodou', cur: wow.current.rod, d: wow.deltaPct.rod }
      ];
      var wCards = '<div class="wow-grid">';
      for (i = 0; i < cards.length; i++) {
        var cc = cards[i];
        var dHtml = cc.d === null ? '' : '<span class="mono ' + (cc.d >= 0 ? 'em' : 'am') + '" style="font-size:1.05vh;margin-left:6px">' + (cc.d >= 0 ? '+' : '') + cc.d + '%</span>';
        wCards += '<div class="wow-card"><div class="mono wow-lbl">' + cc.lbl + '</div><div class="mono wow-val">' + cc.cur + dHtml + '</div></div>';
      }
      wCards += '</div>';
      var wCols = '';
      var prevBarCol = theme.isLight ? '#CBD5E1' : '#3F3F46';
      for (i = 0; i < pairs.length; i++) {
        var pp = pairs[i];
        var hPrev = Math.max(pp.anteriorLib > 0 ? 8 : 2, Math.round((pp.anteriorLib / maxV) * 85));
        var hCur = Math.max(pp.atualLib > 0 ? 8 : 2, Math.round((pp.atualLib / maxV) * 85));
        wCols += '<div class="day-col"><div class="day-bars"><div class="bar-wrap"><div class="bar-col" style="height:' + hPrev + '%;background:' + prevBarCol + '"></div></div><div class="bar-wrap"><div class="bar-col" style="height:' + hCur + '%;background:' + theme.primary + '"></div></div></div><div class="mono day-lbl">' + esc(pp.dayLabel) + '</div></div>';
      }
      return wrapPanel(surface, accent, variant,
        '<div class="card-hdr"><div><h2 class="card-title">Semana Atual vs Anterior</h2><div class="card-sub mono">Comparativo 7 dias (WoW)</div></div><div class="mono muted" style="font-size:1.05vh"><span style="color:' + theme.primary + '">&#9632;</span> Atual &nbsp;<span style="color:' + prevBarCol + '">&#9632;</span> Ant.</div></div><div class="card-body">' + wCards + '<div class="bars-area" style="padding-top:0.2vh">' + wCols + '</div></div>'
      );
    }

    if (id === 'panel_subpracas_modal') {
      var subs = (sub.topSubpracas || []).slice(0, isCompact ? 5 : 7);
      maxV = 1;
      for (i = 0; i < subs.length; i++) {
        var sv = subs[i].lib || subs[i].env;
        if (sv > maxV) maxV = sv;
      }
      var mTags = '';
      for (i = 0; i < Math.min(2, (sub.modais || []).length); i++) {
        var mm = sub.modais[i];
        mTags += '<span class="mono pill-nt" style="font-size:1.05vh;margin-left:5px"><span class="dot" style="background:' + mm.color + '"></span>' + esc(mm.modal) + ' ' + mm.pct + '%</span>';
      }
      var sList = '<div class="metric-stack">';
      for (i = 0; i < subs.length; i++) {
        var sItem = subs[i];
        var wPct = Math.max(4, Math.round(((sItem.lib || sItem.env) / maxV) * 100));
        sList += '<div class="metric-item"><div class="metric-row"><span class="metric-name">' + esc(sItem.subpraca) + '</span><span class="mono wh">' + sItem.lib + ' <span class="muted" style="font-weight:400">(' + sItem.taxaLib + '%)</span></span></div><div class="bar-track"><div class="bar-fill" style="width:' + wPct + '%;background:' + (sItem.taxaLib >= 70 ? theme.secondary : theme.primary) + '"></div></div></div>';
      }
      sList += '</div>';
      return wrapPanel(surface, accent, variant,
        '<div class="card-hdr"><div><h2 class="card-title">Subpra\\u00e7as &amp; Modal</h2><div class="card-sub mono">\\u00daltimos 30 dias</div></div><div>' + mTags + '</div></div><div class="card-body">' + sList + '</div>'
      );
    }

    if (id === 'panel_funil_etapas') {
      var stages = funnel.slice(0, isCompact ? 6 : 8);
      maxV = 1;
      var totF = 0;
      for (i = 0; i < funnel.length; i++) totF += funnel[i].count;
      for (i = 0; i < stages.length; i++) if (stages[i].count > maxV) maxV = stages[i].count;
      var fHtml = '<div class="metric-stack">';
      for (i = 0; i < stages.length; i++) {
        var st = stages[i];
        var fp = Math.max(3, Math.round((st.count / maxV) * 100));
        var isLib = String(st.name || '').toLowerCase().indexOf('liberado') >= 0;
        fHtml += '<div class="metric-item"><div class="metric-row"><span class="metric-name">' + esc(st.name) + '</span><span class="mono wh">' + st.count + ' <span class="muted" style="font-weight:400">(' + st.pct + '%)</span></span></div><div class="bar-track"><div class="bar-fill" style="width:' + fp + '%;background:' + (isLib ? theme.secondary : theme.primary) + '"></div></div></div>';
      }
      fHtml += '</div>';
      return wrapPanel(surface, accent, variant,
        '<div class="card-hdr"><h2 class="card-title">Funil Pipeline Status</h2><span class="mono card-tag">' + totF + ' neg\\u00f3cios</span></div><div class="card-body">' + fHtml + '</div>'
      );
    }

    if (id === 'panel_feed_recente') {
      var lim = isCompact ? 5 : isExpanded ? 9 : 7;
      var evHtml = '';
      for (i = 0; i < Math.min(lim, recent.length); i++) {
        var ev = recent[i];
        evHtml += '<div class="list-row"><div class="list-main"><div class="list-name"><span class="dot" style="background:' + (ev.isLiberadoHoje ? theme.secondary : theme.primary) + '"></span>' + esc(ev.lead_name) + '</div><div class="list-meta">' + esc(ev.attendant) + ' \\u00b7 ' + esc(ev.regiao) + ' \\u00b7 <span class="wh" style="font-weight:500">' + esc(ev.etapa) + '</span></div></div><span class="mono muted" style="font-size:1.15vh">' + formatTimeSP(ev.last_moved_at) + '</span></div>';
      }
      return wrapPanel(surface, accent, variant,
        '<div class="card-hdr"><h2 class="card-title">Movimenta\\u00e7\\u00f5es Recentes</h2><span class="mono card-tag">Ao vivo</span></div><div class="card-body">' + evHtml + '</div>'
      );
    }

    if (id === 'panel_ifood') {
      var cats = ifood.porCategoria || [];
      var iHtml = '<div class="metric-stack">';
      for (i = 0; i < cats.length; i++) {
        var c = cats[i];
        iHtml += '<div class="metric-item"><div class="metric-row"><span class="metric-name">' + esc(c.categoria) + '</span><span class="mono wh">' + c.count + ' <span class="muted" style="font-weight:400">(' + c.pct + '%)</span></span></div><div class="bar-track"><div class="bar-fill" style="width:' + Math.max(c.count > 0 ? 2 : 0, c.pct) + '%;background:' + c.cor + '"></div></div></div>';
      }
      iHtml += '</div>';
      return wrapPanel(surface, accent, variant,
        '<div class="card-hdr"><div><h2 class="card-title">Situa\\u00e7\\u00e3o iFood</h2><div class="card-sub">\\u00daltimos ' + ifood.days + ' dias</div></div><span class="mono pill-nt">' + ifood.total + '</span></div><div class="card-body">' + iHtml + '</div>'
      );
    }

    if (id === 'panel_mensal') {
      var mRows = [
        { lbl: 'Enviados', v: mo.totais.env, sub: mo.mediaDiaria.env + '/dia', proj: mo.projecao.env, col: theme.primary },
        { lbl: 'Liberados', v: mo.totais.lib, sub: mo.totais.taxaLib + '% conv.', proj: mo.projecao.lib, col: theme.secondary },
        { lbl: 'Rodaram', v: mo.totais.rod, sub: mo.mediaDiaria.rod + '/dia', proj: mo.projecao.rod, col: '#A1A1AA' }
      ];
      var mHtml = '<div class="month-rows">';
      for (i = 0; i < mRows.length; i++) {
        var mr = mRows[i];
        mHtml += '<div class="month-row"><div><div class="kpi-label"><span class="dot" style="background:' + mr.col + '"></span>' + mr.lbl + '</div><div class="mono muted" style="font-size:1.1vh;margin-top:0.3vh">' + mr.sub + '</div></div><div><div class="mono month-val">' + mr.v + '</div><div class="mono muted" style="font-size:1.05vh;text-align:right;margin-top:0.2vh">proj. <span class="wh" style="font-weight:500">' + mr.proj + '</span></div></div></div>';
      }
      mHtml += '</div>';
      return wrapPanel(surface, accent, variant,
        '<div class="card-hdr"><div><h2 class="card-title">Consolidado do M\\u00eas</h2><div class="card-sub mono">' + esc(mo.monthKey) + ' \\u00b7 Dia ' + mo.diasDecorridos + ' de ' + mo.diasNoMes + '</div></div>' + renderRadialGauge(mo.totais.taxaLib, 50, theme.secondary, theme.isLight) + '</div><div class="card-body">' + mHtml + '</div>'
      );
    }

    if (id === 'panel_leadtime') {
      var bks = lt.buckets || [];
      var lHtml = '<div class="metric-stack">';
      for (i = 0; i < bks.length; i++) {
        var b = bks[i];
        var bCol = i === 0 ? theme.secondary : i === 1 ? theme.primary : '#71717A';
        lHtml += '<div class="metric-item"><div class="metric-row"><span class="metric-name">' + esc(b.label) + '</span><span class="mono wh">' + b.count + ' <span class="muted" style="font-weight:400">(' + b.pct + '%)</span></span></div><div class="bar-track" style="height:6px"><div class="bar-fill" style="width:' + Math.max(b.count > 0 ? 3 : 0, b.pct) + '%;background:' + bCol + '"></div></div></div>';
      }
      lHtml += '</div>';
      return wrapPanel(surface, accent, variant,
        '<div class="card-hdr"><div><h2 class="card-title">Velocidade de Libera\\u00e7\\u00e3o</h2><div class="card-sub mono">30d \\u00b7 m\\u00e9dia ' + lt.avgDays + 'd (' + lt.sampleSize + ' amostras)</div></div>' + renderRadialGauge(lt.sameDayPct, 54, theme.secondary, theme.isLight) + '</div><div class="card-body">' + lHtml + '</div>'
      );
    }

    if (id === 'panel_heatmap') {
      var last56 = hm.slice(Math.max(0, hm.length - 56));
      var pad = last56.length ? last56[0].weekday : 0;
      var padded = [];
      for (i = 0; i < pad; i++) padded.push(null);
      for (i = 0; i < last56.length; i++) padded.push(last56[i]);
      var weeks = [];
      for (i = 0; i < padded.length; i += 7) {
        var sl = padded.slice(i, i + 7);
        while (sl.length < 7) sl.push(null);
        weeks.push(sl);
      }
      maxV = 1;
      var sumHm = 0;
      for (i = 0; i < last56.length; i++) {
        if (last56[i].lib > maxV) maxV = last56[i].lib;
        sumHm += last56[i].lib;
      }
      var emptyCellBg = theme.isLight ? 'rgba(9,9,11,0.06)' : 'rgba(255,255,255,0.04)';
      var hmHtml = '<div class="hm-wrap">';
      for (var dIdx = 0; dIdx < 7; dIdx++) {
        hmHtml += '<div class="hm-row"><span class="mono hm-day">' + DAY_SHORT[dIdx] + '</span><div class="hm-cells" style="grid-template-columns:repeat(' + weeks.length + ',minmax(0,1fr))">';
        for (var wIdx = 0; wIdx < weeks.length; wIdx++) {
          var cell = weeks[wIdx][dIdx];
          if (!cell) {
            hmHtml += '<div class="hm-cell"></div>';
          } else {
            var v = cell.lib;
            var ratio = v / maxV;
            var bg = v <= 0 ? emptyCellBg : ratio < 0.25 ? hexToRgba(theme.secondary, 0.24) : ratio < 0.5 ? hexToRgba(theme.secondary, 0.48) : ratio < 0.78 ? hexToRgba(theme.secondary, 0.72) : theme.secondary;
            hmHtml += '<div class="mono hm-cell" style="background:' + bg + '">' + (v > 0 ? v : '') + '</div>';
          }
        }
        hmHtml += '</div></div>';
      }
      hmHtml += '</div>';
      return wrapPanel(surface, accent, variant,
        '<div class="card-hdr"><div><h2 class="card-title">Mapa de Calor \\u00b7 Libera\\u00e7\\u00f5es</h2><div class="card-sub">\\u00daltimas 8 semanas</div></div><span class="mono pill-em">' + sumHm + ' lib</span></div><div class="card-body">' + hmHtml + '</div>'
      );
    }

    return '';
  }

  function renderApp() {
    var root = document.getElementById('tv-root');
    if (!root) return;

    var errBar = document.getElementById('error-bar');
    if (errBar) {
      if (state.error) {
        errBar.innerHTML = 'Aviso de rede: ' + esc(state.error) + ' \\u2014 tentando reconectar automaticamente';
        errBar.style.display = 'block';
      } else {
        errBar.style.display = 'none';
      }
    }

    if (!state.data) {
      root.innerHTML = '<div class="ambient-layer"></div>' +
        '<div style="position:relative;z-index:10;margin:auto;text-align:center">' +
        '<img src="/brand/entrego-dark.png" alt="EntreGO" style="height:44px;width:auto;margin:0 auto 20px;display:block" />' +
        '<div class="mono" style="font-size:13px;letter-spacing:0.14em;text-transform:uppercase;color:#A1A1AA">' +
        (state.error ? 'Reconectando \\u00b7 ' + esc(state.error) : 'Carregando painel...') +
        '</div></div>';
      return;
    }

    var cfg = getConfig();
    var theme = getThemeMeta(cfg);
    applyRootClasses(cfg);

    var data = state.data;
    var sync = data.syncState || {};
    var hasSecond = cfg.mode === 'carousel' && cfg.slide2Slots.length > 0;
    if (!hasSecond && state.slide !== 0) {
      state.slide = 0;
    }
    var activeSlide = hasSecond ? state.slide : 0;
    var slots = activeSlide === 0 ? cfg.slide1Slots : cfg.slide2Slots;

    var lastIso = (sync.last_webhook_at && (!sync.last_full_sync_at || sync.last_webhook_at > sync.last_full_sync_at))
      ? sync.last_webhook_at
      : sync.last_full_sync_at;

    var isSyncing = Boolean(state.syncing || sync.in_progress);
    var telCls = 'tel-box' + (state.error ? ' is-error' : isSyncing ? ' is-syncing' : state.realtimeConnected ? '' : ' is-standby');
    var telLabel = state.error ? 'RECONECTANDO' : isSyncing ? 'SINCRONIZANDO' : state.realtimeConnected ? 'AO VIVO' : 'ATIVO';
    var telColor = state.error ? '#EF4444' : isSyncing ? theme.primary : (theme.isLight ? '#09090B' : '#E4E4E7');

    var nowP = getSaoPauloParts(new Date());
    var dateStr = DAYS_PT[nowP.dow] + ', ' + nowP.dayNum + ' de ' + MONTHS_PT[nowP.month];

    var hdrCls = 'tv-header' + (cfg.headerStyle === 'compact' ? ' compact' : cfg.headerStyle === 'minimal' ? ' minimal' : '');
    var secHtml = cfg.showClockSeconds ? '<span class="clock-sec" id="tv-clock-sec">:' + nowP.s + '</span>' : '';
    var headerHtml = '<header class="' + hdrCls + '">' +
      '<div class="hdr-left">' +
      '<img src="/brand/entrego-dark.png" alt="EntreGO" class="hdr-logo" />' +
      (cfg.headerStyle !== 'minimal'
        ? '<div class="hdr-sep"></div><div><div class="hdr-title-row"><h1 class="hdr-title">' + esc(cfg.tvTitle) + '</h1><span class="mono hdr-slide-tag">' + (hasSecond ? ('SLIDE 0' + (activeSlide + 1) + ' / 02') : 'TELA \\u00daNICA') + '</span></div>' + (cfg.headerStyle === 'editorial' ? '<div class="hdr-sub">' + esc(cfg.tvSubtitle) + '</div>' : '') + '</div>'
        : '') +
      '</div>' +
      '<div class="hdr-right">' +
      '<div class="' + telCls + '"><div class="tel-inner">' +
      '<div class="tel-seg mono" style="color:' + telColor + '"><span class="tel-bars"><span class="tel-bar b1"></span><span class="tel-bar b2"></span><span class="tel-bar b3"></span></span>' + telLabel + '</div>' +
      '<div class="tel-seg-right mono"><span class="muted">SYNC </span><span class="wh" style="font-weight:500">' + formatTimeSP(lastIso) + '</span></div>' +
      '</div><div class="tel-rail"><div class="tel-rail-fill"></div></div></div>' +
      '<div class="clock-wrap"><div class="mono clock-hm" id="tv-clock-hm">' + nowP.h + ':' + nowP.m + secHtml + '</div>' +
      (cfg.headerStyle !== 'compact' ? '<div class="clock-date" id="tv-clock-date">' + dateStr + '</div>' : '') +
      '</div></div></header>';

    // KPI Block
    var kpiHtml = '';
    if (cfg.kpis.length > 0 && cfg.kpiPosition !== 'hidden') {
      var kCols = '';
      if (cfg.kpiLayout === 'hero-first' && cfg.kpis.length >= 2) {
        var rest = [];
        for (var kr = 1; kr < cfg.kpis.length; kr++) rest.push('1fr');
        kCols = '1.5fr ' + rest.join(' ');
      } else {
        kCols = 'repeat(' + cfg.kpis.length + ',minmax(0,1fr))';
      }
      var kCards = '';
      for (var ki = 0; ki < cfg.kpis.length; ki++) {
        kCards += renderKpiCard(cfg.kpis[ki], data, cfg.kpis.length >= 5, cfg.kpiLayout, cfg.kpiLayout === 'hero-first' && ki === 0, theme);
      }
      var kOuterCls = 'kpi-outer surf-' + cfg.surfaceStyle + (cfg.kpiLayout === 'minimal' ? ' layout-minimal' : '') + (cfg.kpiPosition === 'bottom' ? ' pos-bottom' : '');
      kpiHtml = '<div class="' + kOuterCls + '"><section class="kpi-grid" style="grid-template-columns:' + kCols + '">' + kCards + '</section></div>';
    }

    // 12-Col Panels Grid
    var totalCols = 0;
    var twoRows = false;
    for (var si = 0; si < slots.length; si++) {
      totalCols += slots[si].colSpan || 4;
      if (slots[si].rowSpan === 2) twoRows = true;
    }
    if (totalCols > 12) twoRows = true;

    var panelsHtml = '<div class="panels-wrap ' + (twoRows ? 'rows-2' : 'rows-1') + '">';
    for (var pi = 0; pi < slots.length; pi++) {
      var sl = slots[pi];
      var cSpan = sl.colSpan || 4;
      var rSpan = twoRows && sl.rowSpan === 2 ? 2 : 1;
      panelsHtml += '<div class="card-slot span-' + cSpan + ' rspan-' + rSpan + '">' + renderPanel(sl, data, cfg.surfaceStyle, theme, cfg.cardTopAccent) + '</div>';
    }
    panelsHtml += '</div>';

    // Bottom Ticker
    var tickerHtml = '';
    if (cfg.showBottomTicker && data.insights) {
      var ins = data.insights;
      var slaTot = data.slaRadar ? data.slaRadar.total : 0;
      var slaCrit = data.slaRadar ? data.slaRadar.critico : 0;
      var topAt = ins.topAttendant ? (esc(ins.topAttendant.name) + ' (' + ins.topAttendant.lib + ' lib)') : '\\u2014';
      var topReg = ins.topRegion ? esc(ins.topRegion.name) : '\\u2014';
      tickerHtml = '<footer class="tv-ticker mono">' +
        '<div class="ticker-left">' +
        '<span><span class="dot" style="background:' + theme.primary + '"></span>L\\u00edder: <strong class="wh">' + topAt + '</strong></span>' +
        '<span class="t-sep">|</span>' +
        '<span>Pra\\u00e7a: <strong class="wh">' + topReg + '</strong></span>' +
        '<span class="t-sep">|</span>' +
        '<span>D+0: <strong class="em">' + ins.sameDayRatePct + '%</strong> <span class="muted">(' + ins.avgLeadTimeDays + 'd)</span></span>' +
        '<span class="t-sep">|</span>' +
        '<span>SLA Ativo: <strong class="' + (slaCrit > 0 ? 'am' : 'em') + '">' + slaTot + '</strong></span>' +
        '</div>' +
        '<div style="flex-shrink:0" class="muted">Pipeline Status \\u00b7 <span class="wh" style="font-weight:500">' + (sync.total_leads || 0) + '</span> leads</div>' +
        '</footer>';
    }

    var wmCls = 'ambient-wm ' + cfg.ambientIntensity;
    var bodyCls = 'tv-body density-' + cfg.density;
    var patHtml = '';
    if (cfg.bgPattern === 'gradient') patHtml = '<div class="ambient-gradient"></div>';
    else if (cfg.bgPattern === 'grid') patHtml = '<div class="ambient-grid"></div>';
    else if (cfg.bgPattern === 'dots') patHtml = '<div class="ambient-dots"></div>';
    else if (cfg.bgPattern === 'aurora') patHtml = '<div class="ambient-aurora-a"></div><div class="ambient-aurora-b"></div>';
    else if (cfg.bgPattern === 'grid-flow') patHtml = '<div class="ambient-grid-flow"></div><div class="ambient-gradient"></div>';
    else if (cfg.bgPattern === 'mesh-pulse') patHtml = '<div class="ambient-mesh"></div>';
    else if (cfg.bgPattern === 'beams') patHtml = '<div class="ambient-beams"></div>';

    root.innerHTML =
      '<div class="ambient-layer">' + patHtml + '<img src="/brand/entrego-watermark.png" alt="" class="' + wmCls + '" /></div>' +
      headerHtml +
      '<div class="' + bodyCls + '">' +
      (cfg.kpiPosition === 'top' ? kpiHtml : '') +
      panelsHtml +
      (cfg.kpiPosition === 'bottom' ? kpiHtml : '') +
      tickerHtml +
      '</div>';

    updateDock();
  }

  function updateClockOnly() {
    var hmEl = document.getElementById('tv-clock-hm');
    var dtEl = document.getElementById('tv-clock-date');
    if (!hmEl) return;
    var cfg = getConfig();
    var p = getSaoPauloParts(new Date());
    var secPart = cfg.showClockSeconds ? '<span class="clock-sec" id="tv-clock-sec">:' + p.s + '</span>' : '';
    hmEl.innerHTML = p.h + ':' + p.m + secPart;
    if (dtEl) {
      dtEl.textContent = DAYS_PT[p.dow] + ', ' + p.dayNum + ' de ' + MONTHS_PT[p.month];
    }
  }

  function updateDock() {
    var dock = document.getElementById('tv-dock');
    if (!dock) return;
    var cfg = getConfig();
    var hasSecond = cfg.mode === 'carousel' && cfg.slide2Slots.length > 0;
    var effSound = state.soundOverride !== null ? state.soundOverride : cfg.celebrationSound;
    var html = '';
    if (hasSecond) {
      html += '<button class="dock-btn mono" data-act="slide">&lt; Slide 0' + (state.slide + 1) + '/02 &gt;</button>';
      html += '<button class="dock-btn" data-act="pause">' + (state.paused ? 'Retomar' : 'Pausar') + '</button>';
      html += '<span class="dock-sep"></span>';
    }
    html += '<button class="dock-btn" data-act="sound">Som: ' + (effSound ? 'ON' : 'OFF') + '</button>';
    html += '<button class="dock-btn" data-act="sync">' + (state.syncing ? 'Sincronizando...' : 'Sincronizar') + '</button>';
    html += '<span class="dock-sep"></span>';
    html += '<a class="dock-btn" href="/?tab=tv-builder">Configurar TV</a>';
    html += '<a class="dock-btn primary" href="/">Painel Admin</a>';
    dock.innerHTML = html;
  }

  function restartCarousel() {
    if (state.carouselTimer) {
      clearInterval(state.carouselTimer);
      state.carouselTimer = null;
    }
    var bar = document.getElementById('carousel-bar');
    var fill = document.getElementById('carousel-bar-fill');
    var cfg = getConfig();
    var hasSecond = cfg.mode === 'carousel' && cfg.slide2Slots.length > 0;
    if (!hasSecond || state.paused) {
      if (!hasSecond) state.slide = 0;
      if (bar) bar.style.display = 'none';
      return;
    }
    var sec = cfg.carouselIntervalSec || 25;
    function animateBar() {
      if (!bar || !fill) return;
      bar.style.display = 'block';
      fill.style.transition = 'none';
      fill.style.width = '0%';
      setTimeout(function() {
        fill.style.transition = 'width ' + sec + 's linear';
        fill.style.width = '100%';
      }, 40);
    }
    animateBar();
    state.carouselTimer = setInterval(function() {
      var curCfg = getConfig();
      if (curCfg.mode !== 'carousel' || curCfg.slide2Slots.length === 0) {
        state.slide = 0;
        restartCarousel();
        renderApp();
        return;
      }
      state.slide = state.slide === 0 ? 1 : 0;
      renderApp();
      animateBar();
    }, sec * 1000);
  }

  function applyIncomingConfig(rawCfg) {
    if (typeof rawCfg === 'string') {
      try { rawCfg = JSON.parse(rawCfg); } catch (e) { return; }
    }
    if (!rawCfg || typeof rawCfg !== 'object') return;
    if (!state.data) {
      fetchDashboard();
      return;
    }
    var prevStr = state.data.tvConfig ? JSON.stringify(state.data.tvConfig) : '';
    var nextStr = JSON.stringify(rawCfg);
    if (prevStr === nextStr) return;
    state.data.tvConfig = rawCfg;
    var parsed = getConfig();
    if (parsed.mode === 'single' || parsed.slide2Slots.length === 0) {
      state.slide = 0;
    }
    renderApp();
    restartCarousel();
  }

  function fetchTvConfigApiFallback() {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/tv-config?_t=' + (new Date().getTime()), true);
    xhr.timeout = 8000;
    xhr.onreadystatechange = function() {
      if (xhr.readyState !== 4) return;
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          var res = JSON.parse(xhr.responseText);
          if (res && res.updatedAt) state.lastConfigUpdatedAt = res.updatedAt;
          if (res && res.config) {
            applyIncomingConfig(res.config);
          }
        } catch (e) {}
      }
    };
    xhr.send();
  }

  // Consulta direta ao PostgREST do Supabase (zero consumo Vercel, zero cache CDN, ~600 bytes)
  function fetchTvConfigOnly() {
    if (!BOOT.supabaseUrl || !BOOT.supabaseAnonKey) {
      fetchTvConfigApiFallback();
      return;
    }
    try {
      var xhr = new XMLHttpRequest();
      var baseRest = String(BOOT.supabaseUrl);
      while (baseRest.length > 0 && baseRest.charAt(baseRest.length - 1) === '/') {
        baseRest = baseRest.slice(0, -1);
      }
      var restUrl = baseRest + '/rest/v1/tv_layout_config?id=eq.default&select=updated_at,config';
      xhr.open('GET', restUrl, true);
      xhr.setRequestHeader('apikey', BOOT.supabaseAnonKey);
      xhr.setRequestHeader('Authorization', 'Bearer ' + BOOT.supabaseAnonKey);
      xhr.timeout = 7000;
      xhr.onreadystatechange = function() {
        if (xhr.readyState !== 4) return;
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            var rows = JSON.parse(xhr.responseText);
            var row = (rows && rows.length) ? rows[0] : null;
            if (row && row.config) {
              if (!state.lastConfigUpdatedAt || row.updated_at !== state.lastConfigUpdatedAt) {
                state.lastConfigUpdatedAt = row.updated_at || null;
              }
              applyIncomingConfig(row.config);
            }
          } catch (e) {}
        } else {
          fetchTvConfigApiFallback();
        }
      };
      xhr.onerror = function() { fetchTvConfigApiFallback(); };
      xhr.ontimeout = function() { fetchTvConfigApiFallback(); };
      xhr.send();
    } catch (e) {
      fetchTvConfigApiFallback();
    }
  }

  function fetchDashboard() {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/dashboard?mode=tv&_t=' + (new Date().getTime()), true);
    xhr.timeout = 18000;
    xhr.onreadystatechange = function() {
      if (xhr.readyState !== 4) return;
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          var next = JSON.parse(xhr.responseText);
          var prevCfgStr = state.data && state.data.tvConfig ? JSON.stringify(state.data.tvConfig) : '';
          var nextCfgStr = next && next.tvConfig ? JSON.stringify(next.tvConfig) : '';
          var newLib = next && next.daySummary && next.daySummary.totais ? next.daySummary.totais.lib : 0;
          if (state.prevLib !== null && newLib > state.prevLib) {
            var diff = newLib - state.prevLib;
            var cfgNow = next.tvConfig || {};
            if (cfgNow.celebrationVisual !== false) {
              showCelebration('+' + diff + (diff === 1 ? ' cadastro liberado' : ' cadastros liberados'));
            }
            var effSound = state.soundOverride !== null ? state.soundOverride : cfgNow.celebrationSound === true;
            if (effSound) playChime();
          }
          state.prevLib = newLib;
          state.data = next;
          state.error = null;
          var parsedCfg = getConfig();
          if (parsedCfg.mode === 'single' || parsedCfg.slide2Slots.length === 0) {
            state.slide = 0;
          }
          renderApp();
          if (prevCfgStr !== nextCfgStr) restartCarousel();
        } catch (e) {
          state.error = 'Resposta inv\\u00e1lida';
          renderApp();
        }
      } else {
        state.error = 'HTTP ' + xhr.status;
        renderApp();
      }
    };
    xhr.onerror = function() {
      state.error = 'Sem conex\\u00e3o';
      renderApp();
    };
    xhr.ontimeout = function() {
      state.error = 'Tempo esgotado';
      renderApp();
    };
    xhr.send();
  }

  function triggerSync(force) {
    if (state.syncing) return;
    state.syncing = true;
    renderApp();
    var xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/sync', true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.timeout = 25000;
    xhr.onreadystatechange = function() {
      if (xhr.readyState !== 4) return;
      state.syncing = false;
      fetchDashboard();
    };
    xhr.onerror = function() {
      state.syncing = false;
      renderApp();
    };
    xhr.ontimeout = function() {
      state.syncing = false;
      renderApp();
    };
    xhr.send(JSON.stringify({ force: Boolean(force), cooldownSec: 120, mode: 'incremental' }));
  }

  function checkAutoSync() {
    if (document.hidden || state.syncing) return;
    if (!state.data || !state.data.syncState) return;
    if (state.data.syncState.in_progress) return;
    var last = state.data.syncState.last_full_sync_at;
    var age = last ? (new Date().getTime() - new Date(last).getTime()) : 9999999;
    var maxAgeMs = isBusinessHoursSP() ? 180000 : 600000;
    if (age > maxAgeMs) {
      triggerSync(false);
    }
  }

  function connectRealtime() {
    try {
      if (!window.WebSocket || !BOOT.supabaseUrl || !BOOT.supabaseAnonKey) return;
      var wsBase = BOOT.supabaseUrl.replace(/^https:/, 'wss:').replace(/^http:/, 'ws:');
      var wsUrl = wsBase + '/realtime/v1/websocket?apikey=' + encodeURIComponent(BOOT.supabaseAnonKey) + '&vsn=1.0.0';
      var ws = new WebSocket(wsUrl);
      state.ws = ws;

      ws.onopen = function() {
        state.wsLastActivity = new Date().getTime();
        var joinMsg = {
          topic: 'realtime:tv-smart-es5',
          event: 'phx_join',
          payload: {
            config: {
              broadcast: { ack: false, self: false },
              presence: { key: '' },
              postgres_changes: [
                { event: '*', schema: 'public', table: 'sync_state' },
                { event: '*', schema: 'public', table: 'tv_layout_config' }
              ]
            },
            access_token: BOOT.supabaseAnonKey
          },
          ref: String(state.wsRef++)
        };
        ws.send(JSON.stringify(joinMsg));
        if (state.wsHeartbeat) clearInterval(state.wsHeartbeat);
        state.wsHeartbeat = setInterval(function() {
          if (ws.readyState === 1) {
            var nowMs = new Date().getTime();
            // Detecta socket zumbi/meio-aberto (sem resposta há >42s) e reconecta na hora
            if (state.wsLastActivity && (nowMs - state.wsLastActivity > 42000)) {
              try { ws.close(); } catch (e) {}
              return;
            }
            ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(state.wsRef++) }));
          }
        }, 18000);
      };

      ws.onmessage = function(ev) {
        state.wsLastActivity = new Date().getTime();
        try {
          var msg = JSON.parse(ev.data);
          if (msg.event === 'phx_reply' && msg.payload && msg.payload.status === 'ok' && msg.topic === 'realtime:tv-smart-es5') {
            state.realtimeConnected = true;
            renderApp();
          } else if (msg.event === 'broadcast' && msg.payload && msg.payload.event === 'tv_config') {
            var bcCfg = msg.payload.payload ? (msg.payload.payload.config || msg.payload.payload) : null;
            if (bcCfg) applyIncomingConfig(bcCfg);
            else fetchTvConfigOnly();
          } else if (msg.event === 'postgres_changes' || msg.event === 'UPDATE' || msg.event === 'INSERT') {
            var pgData = (msg.payload && msg.payload.data) ? msg.payload.data : msg.payload;
            var pgTable = (pgData && pgData.table) ? pgData.table : '';
            var pgRecord = (pgData && pgData.record) ? pgData.record : null;
            if (pgTable === 'tv_layout_config') {
              if (pgRecord && pgRecord.config) {
                applyIncomingConfig(pgRecord.config);
              } else {
                fetchTvConfigOnly();
              }
            } else {
              fetchDashboard();
            }
          }
        } catch (e) {}
      };

      ws.onclose = function() {
        state.realtimeConnected = false;
        if (state.wsHeartbeat) { clearInterval(state.wsHeartbeat); state.wsHeartbeat = null; }
        renderApp();
        if (state.wsReconnect) clearTimeout(state.wsReconnect);
        state.wsReconnect = setTimeout(connectRealtime, 8000);
      };

      ws.onerror = function() {
        try { ws.close(); } catch (e) {}
      };
    } catch (e) {
      state.realtimeConnected = false;
    }
  }

  function showDockTemporarily() {
    var dock = document.getElementById('tv-dock');
    state.cursorHidden = false;
    applyRootClasses(getConfig());
    if (dock) dock.className = 'visible';
    if (state.dockTimer) clearTimeout(state.dockTimer);
    state.dockTimer = setTimeout(function() {
      if (dock) dock.className = '';
      state.cursorHidden = true;
      applyRootClasses(getConfig());
    }, 4000);
  }

  document.addEventListener('mousemove', showDockTemporarily);
  document.addEventListener('touchstart', showDockTemporarily);
  document.addEventListener('keydown', function(e) {
    showDockTemporarily();
    var code = e.keyCode || e.which;
    if (code === 37 || code === 39) {
      var cfg = getConfig();
      if (cfg.mode === 'carousel' && cfg.slide2Slots.length > 0) {
        state.slide = state.slide === 0 ? 1 : 0;
        renderApp();
        restartCarousel();
      }
    } else if (code === 32) {
      state.paused = !state.paused;
      updateDock();
      restartCarousel();
    }
  });

  document.addEventListener('click', function(e) {
    var target = e.target;
    while (target && target !== document) {
      if (target.getAttribute && target.getAttribute('data-act')) {
        var act = target.getAttribute('data-act');
        if (act === 'slide') {
          state.slide = state.slide === 0 ? 1 : 0;
          renderApp();
          restartCarousel();
        } else if (act === 'pause') {
          state.paused = !state.paused;
          updateDock();
          restartCarousel();
        } else if (act === 'sound') {
          var cfg = getConfig();
          var cur = state.soundOverride !== null ? state.soundOverride : cfg.celebrationSound;
          state.soundOverride = !cur;
          updateDock();
        } else if (act === 'sync') {
          triggerSync(true);
        }
        return;
      }
      target = target.parentNode;
    }
  });

  // Canal instantâneo cross-tab (<5ms) via BroadcastChannel + localStorage
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      var tvChannel = new BroadcastChannel('entrego-tv-config');
      tvChannel.onmessage = function(ev) {
        if (ev && ev.data && ev.data.type === 'tv_config' && ev.data.config) {
          applyIncomingConfig(ev.data.config);
        }
      };
    }
  } catch (e) {}

  try {
    window.addEventListener('storage', function(ev) {
      if (ev && ev.key === 'entrego_tv_cfg_ping' && ev.newValue) {
        try {
          var ping = JSON.parse(ev.newValue);
          if (ping && ping.config) applyIncomingConfig(ping.config);
        } catch (err) {}
      }
    });
  } catch (e) {}

  document.addEventListener('visibilitychange', function() {
    if (!document.hidden) {
      fetchTvConfigOnly();
    }
  });

  // Inicialização imediata com dados pré-carregados pelo servidor (0ms tela branca!)
  renderApp();
  restartCarousel();
  connectRealtime();

  if (!state.data) {
    fetchDashboard();
  }

  // Auto-sync incremental (~2s) logo após abrir a TV se a base estiver com >3 min
  setTimeout(checkAutoSync, 2200);

  setInterval(updateClockOnly, 1000);
  setInterval(function() {
    state.queuePage++;
    if (state.data) renderApp();
  }, 8000);

  // Watcher ultra-rápido direto no Supabase PostgREST (a cada 3.5s, 0 custo Vercel -> garantia absoluta zero F5)
  setInterval(function() {
    if (document.hidden) return;
    fetchTvConfigOnly();
  }, 3500);

  // Polling de segurança econômico dos leads (90s quando Realtime WS ativo, 30s quando em fallback)
  var pollTicks = 0;
  setInterval(function() {
    if (document.hidden) return;
    pollTicks++;
    if (state.realtimeConnected && (pollTicks % 3 !== 0)) return;
    fetchDashboard();
  }, 30000);

  // Checagem periódica de auto-sync incremental (a cada 60s -> dispara se >3min em horário comercial ou >10min fora)
  setInterval(checkAutoSync, 60000);
})();
`;

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<meta http-equiv="X-UA-Compatible" content="IE=edge" />
<title>EntreGO · Controle de Liberação TV</title>
<link rel="icon" href="/icon.png" />
<style>${css}</style>
<style id="tv-dynamic-theme"></style>
</head>
<body>
<div id="carousel-bar"><div id="carousel-bar-fill"></div></div>
<div id="error-bar"></div>
<div id="celebration"></div>
<div id="tv-root" class="cursor-hidden"></div>
<div id="tv-dock"></div>
<script>window.__TV_BOOT__ = ${bootJson};</script>
<script>${es5Script}</script>
</body>
</html>`;
}
