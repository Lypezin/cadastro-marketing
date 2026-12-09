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
  position:fixed;top:0;right:0;bottom:0;left:0;z-index:1;
  display:-webkit-box;display:-webkit-flex;display:flex;
  -webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;
  overflow:hidden;background:transparent;color:var(--tv-text)
}
#tv-root.cursor-hidden{cursor:none}

/* Ajustes específicos para o tema Claro (Dia) */
#tv-root.theme-arctic-light .hdr-logo{filter:brightness(0) saturate(100%) invert(11%) sepia(56%) saturate(4200%) hue-rotate(214deg) brightness(95%) contrast(103%)}
body.theme-arctic-light .ambient-wm,#tv-root.theme-arctic-light .ambient-wm{filter:invert(1);opacity:0.048}
body.theme-arctic-light .ambient-wm.subtle,#tv-root.theme-arctic-light .ambient-wm.subtle{opacity:0.026}
#tv-root.theme-arctic-light .tel-box,#tv-root.theme-arctic-light .tv-ticker{background:#FFFFFF;border-color:rgba(9,9,11,0.12)}
#tv-root.theme-arctic-light .pill-nt{background:rgba(9,9,11,0.05);border-color:rgba(9,9,11,0.12);color:#09090B}
#tv-root.theme-arctic-light .pill-am{background:rgba(217,119,6,0.1);border-color:rgba(217,119,6,0.3);color:#B45309}
#tv-root.theme-arctic-light .am{color:#D97706 !important}
#tv-root.theme-arctic-light .wh{color:#09090B !important}
#tv-root.theme-arctic-light .sla-box,#tv-root.theme-arctic-light .wow-card{background:#F8FAFC;border-color:rgba(9,9,11,0.09);color:#475569}
#tv-root.theme-arctic-light .sla-box.crit{background:rgba(245,158,11,0.1);border-color:rgba(217,119,6,0.3);color:#B45309}
#tv-root.theme-arctic-light .hdr-slide-tag{background:rgba(9,9,11,0.05);border-color:rgba(9,9,11,0.12);color:#475569}

/* Fundo persistente fora de #tv-root (zero granulado, zero reset a cada 8s) */
.ambient-layer{position:fixed;top:0;right:0;bottom:0;left:0;pointer-events:none;z-index:0;overflow:hidden}
.ambient-gradient{position:absolute;top:0;right:0;bottom:0;left:0}
.ambient-dots{position:absolute;top:0;right:0;bottom:0;left:0;background-image:radial-gradient(var(--tv-dot) 1px,transparent 1px);background-size:28px 28px;opacity:0.55}
.ambient-grid{position:absolute;top:0;right:0;bottom:0;left:0;background-image:linear-gradient(var(--tv-dot) 1px,transparent 1px),linear-gradient(90deg,var(--tv-dot) 1px,transparent 1px);background-size:40px 40px;opacity:0.5}
.ambient-canvas{position:absolute;top:0;left:0;width:100%;height:100%;display:block}
.ambient-svg{position:absolute;top:0;left:0;width:100%;height:100%;display:block}
@-webkit-keyframes tvBeamDash{0%{stroke-dashoffset:1000}100%{stroke-dashoffset:0}}
@keyframes tvBeamDash{0%{stroke-dashoffset:1000}100%{stroke-dashoffset:0}}
.tv-beam-anim{-webkit-animation:tvBeamDash 12s linear infinite;animation:tvBeamDash 12s linear infinite}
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

/* Faixa de KPIs (Cards individuais elevados em Bento/Hero; barra contínua em Faixa/Limpo) */
.kpi-outer{-webkit-flex-shrink:0;flex-shrink:0;margin-bottom:1.35vh}
.kpi-outer.pos-bottom{margin-bottom:0;margin-top:1.35vh}
.kpi-outer.layout-cards{background:transparent !important;border:none !important;padding:0 !important}
.kpi-outer.layout-ribbon.surf-bezel{background:var(--tv-bezel);border:1px solid var(--tv-border);padding:3px;border-radius:16px}
.kpi-outer.layout-ribbon.surf-glass{border:1px solid var(--tv-border);background:var(--tv-surface-glass);border-radius:14px;overflow:hidden}
.kpi-outer.layout-ribbon.surf-flat{border:1px solid var(--tv-border);background:var(--tv-surface-flat);border-radius:12px;overflow:hidden}
.kpi-outer.layout-minimal{background:transparent !important;border:none;border-top:1px solid var(--tv-border);border-bottom:1px solid var(--tv-border);border-radius:0 !important;padding:0.4vh 0}
.kpi-grid{display:grid;width:100%}
.kpi-outer.layout-cards .kpi-grid{grid-gap:0.95vw;gap:0.95vw}
.tv-body.density-compact .kpi-outer.layout-cards .kpi-grid{grid-gap:0.65vw;gap:0.65vw}
.tv-body.density-spacious .kpi-outer.layout-cards .kpi-grid{grid-gap:1.3vw;gap:1.3vw}
.kpi-outer.layout-ribbon{overflow:hidden}
.kpi-outer.layout-ribbon.surf-bezel .kpi-grid{background:var(--tv-surface);border:1px solid var(--tv-border-soft);box-shadow:inset 0 1px 0 rgba(255,255,255,0.06);border-radius:13px;overflow:hidden}

/* Card individual de KPI */
.kpi-card-bezel{background:var(--tv-bezel);border:1px solid var(--tv-border);padding:3px;border-radius:16px;min-width:0;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;box-shadow:0 10px 26px rgba(0,0,0,0.34)}
.kpi-card-inner{position:relative;-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;min-width:0;overflow:hidden;padding:1.35vh 1.35vw;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between}
.kpi-card-bezel .kpi-card-inner{background:var(--tv-surface);border:1px solid var(--tv-border-soft);box-shadow:inset 0 1px 0 rgba(255,255,255,0.08);border-radius:13px}
.kpi-card-glass{position:relative;min-width:0;border-radius:16px;border:1px solid var(--tv-border);background:var(--tv-surface-glass);box-shadow:inset 0 1px 0 rgba(255,255,255,0.11),0 8px 22px rgba(0,0,0,0.28);overflow:hidden;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column}
.kpi-card-flat{position:relative;min-width:0;border-radius:14px;border:1px solid var(--tv-border);background:var(--tv-surface-flat);overflow:hidden;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column}
.kpi-card-inner.is-hero{padding:1.5vh 1.65vw}
.kpi-card-inner.is-row{-webkit-box-orient:horizontal;-webkit-flex-direction:row;flex-direction:row;-webkit-box-align:center;-webkit-align-items:center;align-items:center}
.kpi-wash{position:absolute;top:0;left:0;right:0;height:55%;pointer-events:none}
.kpi-accent{position:absolute;top:0;left:0;right:0;height:2px;pointer-events:none}

.kpi-cell{padding:1.1vh 1.25vw;border-left:1px solid var(--tv-border);display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;min-width:0}
.kpi-cell:first-child{border-left:none}
.kpi-cell.is-strip{padding:0.9vh 1.15vw;-webkit-box-orient:horizontal;-webkit-flex-direction:row;flex-direction:row;-webkit-box-align:center;-webkit-align-items:center;align-items:center}
.kpi-top{position:relative;z-index:2;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between}
.kpi-label{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;font-size:1.18vh;font-weight:600;text-transform:uppercase;letter-spacing:0.11em;color:var(--tv-muted)}
.dot{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:7px;-webkit-flex-shrink:0;flex-shrink:0}
.kpi-num{position:relative;z-index:2;font-size:6.6vh;font-weight:700;line-height:1;letter-spacing:-0.04em;color:var(--tv-text);margin-top:0.65vh}
.kpi-num.compact{font-size:5.4vh}
.kpi-num.hero{font-size:8.4vh}
.kpi-num.strip{font-size:3.7vh;margin-top:0.35vh}
.kpi-foot{position:relative;z-index:2;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;margin-top:0.75vh;font-size:1.15vh;color:var(--tv-muted)}
.delta-pos{padding:0.18vh 0.45vw;border-radius:5px;font-size:1.08vh;font-weight:600}
.delta-neu{padding:0.18vh 0.45vw;border-radius:5px;font-size:1.08vh;font-weight:500;border:1px solid var(--tv-border-soft);background:var(--tv-row-hover);color:var(--tv-muted)}
.pill-em{padding:0.24vh 0.5vw;border-radius:6px;border:1px solid rgba(16,185,129,0.28);background:rgba(16,185,129,0.12);color:#34D399;font-size:1.15vh;font-weight:600;white-space:nowrap}
.pill-am{padding:0.24vh 0.5vw;border-radius:6px;border:1px solid rgba(245,158,11,0.3);background:rgba(245,158,11,0.13);color:#FCD34D;font-size:1.1vh;font-weight:600;white-space:nowrap}
.pill-bl{padding:0.24vh 0.5vw;border-radius:6px;border:1px solid rgba(10,102,255,0.32);background:rgba(10,102,255,0.13);color:#60A5FA;font-size:1.1vh;font-weight:600;white-space:nowrap}
.pill-nt{padding:0.24vh 0.55vw;border-radius:6px;border:1px solid var(--tv-border);background:var(--tv-row-hover);color:var(--tv-text);font-size:1.18vh;font-weight:600;white-space:nowrap}

/* Escalas de Fonte (Grande / Extra para TV distante) */
#tv-root.scale-large .kpi-num{font-size:7.3vh}
#tv-root.scale-large .kpi-num.compact{font-size:6vh}
#tv-root.scale-large .kpi-num.strip{font-size:4.2vh}
#tv-root.scale-large .card-title{font-size:2vh}
#tv-root.scale-large .tv-tbl td{font-size:1.8vh}
#tv-root.scale-large .list-name{font-size:1.68vh}
#tv-root.scale-large .metric-row{font-size:1.58vh}

#tv-root.scale-xlarge .kpi-num{font-size:8.2vh}
#tv-root.scale-xlarge .kpi-num.compact{font-size:6.8vh}
#tv-root.scale-xlarge .kpi-num.strip{font-size:4.7vh}
#tv-root.scale-xlarge .card-title{font-size:2.22vh}
#tv-root.scale-xlarge .tv-tbl td{font-size:2vh}
#tv-root.scale-xlarge .list-name{font-size:1.85vh}
#tv-root.scale-xlarge .metric-row{font-size:1.72vh}

/* Modo Sala — TV <= 40 polegadas (leitura de 3 a 5 metros de distância) */
#tv-root.scale-tv40 .tv-header{padding:0.9vh 1.6vw}
#tv-root.scale-tv40 .hdr-logo{height:3.6vh}
#tv-root.scale-tv40 .hdr-title{font-size:2.55vh}
#tv-root.scale-tv40 .hdr-sub,#tv-root.scale-tv40 .card-sub,#tv-root.scale-tv40 .conv-bar{display:none}
#tv-root.scale-tv40 .hdr-slide-tag{font-size:1.35vh;padding:0.3vh 0.65vw}
#tv-root.scale-tv40 .tel-seg,#tv-root.scale-tv40 .tel-seg-right{font-size:1.4vh;padding:0.65vh 0.8vw}
#tv-root.scale-tv40 .clock-hm{font-size:4.5vh}
#tv-root.scale-tv40 .clock-sec{font-size:2.3vh}
#tv-root.scale-tv40 .clock-date{font-size:1.4vh}
#tv-root.scale-tv40 .tv-body{padding:1.1vh 1.5vw}
#tv-root.scale-tv40 .kpi-outer{margin-bottom:1.1vh}
#tv-root.scale-tv40 .kpi-card-inner{padding:1.25vh 1.25vw}
#tv-root.scale-tv40 .kpi-label{font-size:1.68vh;letter-spacing:0.08em}
#tv-root.scale-tv40 .kpi-num{font-size:9vh;margin-top:0.45vh}
#tv-root.scale-tv40 .kpi-num.compact{font-size:7.6vh}
#tv-root.scale-tv40 .kpi-num.hero{font-size:10.2vh}
#tv-root.scale-tv40 .kpi-num.strip{font-size:5.4vh}
#tv-root.scale-tv40 .kpi-foot{font-size:1.5vh;margin-top:0.5vh}
#tv-root.scale-tv40 .delta-pos,#tv-root.scale-tv40 .delta-neu,#tv-root.scale-tv40 .pill-em,#tv-root.scale-tv40 .pill-am,#tv-root.scale-tv40 .pill-bl,#tv-root.scale-tv40 .pill-nt,#tv-root.scale-tv40 .hdr-pill{font-size:1.42vh;padding:0.28vh 0.6vw}
#tv-root.scale-tv40 .card-inner{padding:1.25vh 1.25vw}
#tv-root.scale-tv40 .card-hdr{padding-bottom:0.7vh;margin-bottom:0.8vh}
#tv-root.scale-tv40 .card-title{font-size:2.6vh}
#tv-root.scale-tv40 .tv-tbl th{font-size:1.42vh;padding-bottom:0.6vh}
#tv-root.scale-tv40 .tv-tbl td{font-size:2.42vh;padding:0.25vh 0.4vw}
#tv-root.scale-tv40 .tv-tbl td.tl{max-width:22vw}
#tv-root.scale-tv40 .tv-tbl tr.tot-row td{font-size:2.45vh}
#tv-root.scale-tv40 .conv-pct{font-size:2.05vh;font-weight:700}
#tv-root.scale-tv40 .rank-badge{width:3vh;height:3vh;line-height:2.85vh;font-size:1.45vh}
#tv-root.scale-tv40 .leader-tag{font-size:1.2vh;padding:0.15vh 0.45vw}
#tv-root.scale-tv40 .list-name{font-size:2.2vh}
#tv-root.scale-tv40 .list-meta{font-size:1.55vh}
#tv-root.scale-tv40 .metric-row{font-size:2.1vh}
#tv-root.scale-tv40 .metric-pct-pill{font-size:1.55vh}
#tv-root.scale-tv40 .sla-box-lbl,#tv-root.scale-tv40 .wow-lbl{font-size:1.3vh}
#tv-root.scale-tv40 .sla-box-val,#tv-root.scale-tv40 .wow-val{font-size:2.8vh}
#tv-root.scale-tv40 .month-val{font-size:4.5vh}
#tv-root.scale-tv40 .day-lbl{font-size:1.55vh}
#tv-root.scale-tv40 .bar-val{font-size:1.45vh}
#tv-root.scale-tv40 .tv-ticker{font-size:1.55vh;padding:0.7vh 1.2vw;margin-top:1vh}

/* Grid 12 Colunas dos Painéis */
.panels-wrap{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;min-height:0;display:grid;grid-template-columns:repeat(12,minmax(0,1fr));grid-auto-flow:dense;grid-gap:1.1vw;gap:1.1vw}
.tv-body.density-compact .panels-wrap{grid-gap:0.75vw;gap:0.75vw}
.tv-body.density-spacious .panels-wrap{grid-gap:1.5vw;gap:1.5vw}
.panels-wrap.rows-1{grid-template-rows:minmax(0,1fr)}
.panels-wrap.rows-2{grid-template-rows:repeat(2,minmax(0,1fr))}
.span-3{grid-column:span 3}.span-4{grid-column:span 4}.span-6{grid-column:span 6}.span-8{grid-column:span 8}.span-9{grid-column:span 9}.span-12{grid-column:span 12}
.rspan-1{grid-row:span 1}.rspan-2{grid-row:span 2}

/* Auto-escalonamento dinâmico para 2 linhas (4 a 6 cards simultâneos 100% visíveis sem corte) */
.tv-body.has-two-rows .kpi-outer{margin-bottom:0.85vh}
.tv-body.has-two-rows .kpi-outer.pos-bottom{margin-bottom:0;margin-top:0.85vh}
.tv-body.has-two-rows .kpi-card-inner{padding:0.9vh 1.1vw}
.tv-body.has-two-rows .kpi-num{font-size:5.1vh;margin-top:0.35vh}
.tv-body.has-two-rows .kpi-num.compact{font-size:4.3vh}
.tv-body.has-two-rows .kpi-num.hero{font-size:6.1vh}
.tv-body.has-two-rows .kpi-foot{margin-top:0.4vh;font-size:1.05vh}
.tv-body.has-two-rows .tv-ticker{margin-top:0.75vh;padding:0.55vh 1.1vw;font-size:1.08vh}
.tv-body.has-two-rows .panels-wrap{grid-gap:0.85vw;gap:0.85vw}

.panels-wrap.rows-2 .card-slot.rspan-1 .card-inner{padding:0.9vh 0.95vw}
.panels-wrap.rows-2 .card-slot.rspan-1 .card-hdr{padding-bottom:0.48vh;margin-bottom:0.52vh}
.panels-wrap.rows-2 .card-slot.rspan-1 .hdr-pip{height:1.45vh;margin-right:0.5vw}
.panels-wrap.rows-2 .card-slot.rspan-1 .card-title{font-size:1.42vh}
.panels-wrap.rows-2 .card-slot.rspan-1 .card-sub{display:none}
.panels-wrap.rows-2 .card-slot.rspan-1 .hdr-pill{font-size:0.9vh;padding:0.15vh 0.4vw}
.panels-wrap.rows-2 .card-slot.rspan-1 .tv-tbl th{font-size:0.88vh;padding:0 0.25vw 0.35vh}
.panels-wrap.rows-2 .card-slot.rspan-1 .tv-tbl td{font-size:1.22vh;padding:0.1vh 0.25vw}
.panels-wrap.rows-2 .card-slot.rspan-1 .tv-tbl tr.tot-row td{font-size:1.26vh;padding-top:0.24vh;padding-bottom:0.24vh}
.panels-wrap.rows-2 .card-slot.rspan-1 .rank-badge{width:1.8vh;height:1.8vh;line-height:1.7vh;font-size:0.85vh;margin-right:0.35vw}
.panels-wrap.rows-2 .card-slot.rspan-1 .leader-tag{font-size:0.74vh;padding:0.08vh 0.28vw}
.panels-wrap.rows-2 .card-slot.rspan-1 .conv-bar{width:2.1vw;height:4px;margin-right:0.35vw}
.panels-wrap.rows-2 .card-slot.rspan-1 .conv-pct{font-size:1.05vh}
.panels-wrap.rows-2 .card-slot.rspan-1 .list-tile{padding:0.42vh 0.65vw 0.42vh 0.8vw;margin-bottom:0.35vh}
.panels-wrap.rows-2 .card-slot.rspan-1 .list-name{font-size:1.24vh}
.panels-wrap.rows-2 .card-slot.rspan-1 .list-meta{font-size:0.96vh;margin-top:0.1vh}
.panels-wrap.rows-2 .card-slot.rspan-1 .metric-tile{padding:0.34vh 0.65vw;margin-bottom:0.32vh}
.panels-wrap.rows-2 .card-slot.rspan-1 .metric-row{font-size:1.18vh;margin-bottom:0.26vh}
.panels-wrap.rows-2 .card-slot.rspan-1 .metric-pct-pill{font-size:0.94vh;padding:0.08vh 0.32vw}
.panels-wrap.rows-2 .card-slot.rspan-1 .bar-track{height:5px}
.panels-wrap.rows-2 .card-slot.rspan-1 .sla-boxes,.panels-wrap.rows-2 .card-slot.rspan-1 .wow-grid{margin-bottom:0.48vh;grid-gap:0.4vw;gap:0.4vw}
.panels-wrap.rows-2 .card-slot.rspan-1 .sla-box,.panels-wrap.rows-2 .card-slot.rspan-1 .wow-card{padding:0.36vh 0.4vw}
.panels-wrap.rows-2 .card-slot.rspan-1 .sla-box-lbl,.panels-wrap.rows-2 .card-slot.rspan-1 .wow-lbl{font-size:0.8vh}
.panels-wrap.rows-2 .card-slot.rspan-1 .sla-box-val,.panels-wrap.rows-2 .card-slot.rspan-1 .wow-val{font-size:1.62vh;margin-top:0.12vh}
.panels-wrap.rows-2 .card-slot.rspan-1 .month-rows{grid-gap:0.4vh;gap:0.4vh}
.panels-wrap.rows-2 .card-slot.rspan-1 .month-tile{padding:0.42vh 0.72vw 0.42vh 0.88vw}
.panels-wrap.rows-2 .card-slot.rspan-1 .month-val{font-size:2.35vh}
.panels-wrap.rows-2 .card-slot.rspan-1 .hm-row{margin-bottom:2px}
.panels-wrap.rows-2 .card-slot.rspan-1 .hm-day{font-size:0.86vh;width:14px;margin-right:5px}
.panels-wrap.rows-2 .card-slot.rspan-1 .hm-cells{grid-gap:3px;gap:3px}
.panels-wrap.rows-2 .card-slot.rspan-1 .hm-cell{height:1.42vh;line-height:1.42vh;font-size:0.8vh;border-radius:3px}
.panels-wrap.rows-2 .card-slot.rspan-1 .day-lbl{font-size:0.96vh;margin-top:0.3vh}
.panels-wrap.rows-2 .card-slot.rspan-1 .day-rate{font-size:0.84vh}
.panels-wrap.rows-2 .card-slot.rspan-1 .bar-val{font-size:0.88vh}
#tv-root.scale-large .panels-wrap.rows-2 .card-slot.rspan-1 .tv-tbl td,#tv-root.scale-xlarge .panels-wrap.rows-2 .card-slot.rspan-1 .tv-tbl td{font-size:1.34vh}
#tv-root.scale-large .panels-wrap.rows-2 .card-slot.rspan-1 .card-title,#tv-root.scale-xlarge .panels-wrap.rows-2 .card-slot.rspan-1 .card-title{font-size:1.58vh}
#tv-root.scale-large .panels-wrap.rows-2 .card-slot.rspan-1 .list-name,#tv-root.scale-xlarge .panels-wrap.rows-2 .card-slot.rspan-1 .list-name{font-size:1.38vh}
#tv-root.scale-large .panels-wrap.rows-2 .card-slot.rspan-1 .metric-row,#tv-root.scale-xlarge .panels-wrap.rows-2 .card-slot.rspan-1 .metric-row{font-size:1.32vh}

/* Superfície dos Cards com profundidade real */
.card-slot{min-height:0;min-width:0;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column}
.card-bezel{background:var(--tv-bezel);border:1px solid var(--tv-border);padding:3px;border-radius:16px;height:100%;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;min-height:0;box-shadow:0 14px 34px rgba(0,0,0,0.42)}
.card-inner{position:relative;-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;min-height:0;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;overflow:hidden;padding:1.5vh 1.4vw}
.card-bezel .card-inner{background:var(--tv-surface);border:1px solid var(--tv-border-soft);box-shadow:inset 0 1px 0 rgba(255,255,255,0.08);border-radius:13px}
.card-glass{height:100%;min-height:0;border-radius:14px;border:1px solid var(--tv-border);background:var(--tv-surface-glass);box-shadow:inset 0 1px 0 rgba(255,255,255,0.12),0 10px 28px rgba(0,0,0,0.3);display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;overflow:hidden}
.card-flat{height:100%;min-height:0;border-radius:12px;border:1px solid var(--tv-border);background:var(--tv-surface-flat);display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;overflow:hidden}
.card-inner.var-compact{padding:1.1vh 1.05vw}
.card-inner.var-expanded{padding:1.85vh 1.65vw}
.card-accent{position:absolute;top:0;left:0;right:0;height:2px;pointer-events:none;z-index:3}
.card-top-sheen{position:absolute;top:0;left:0;right:0;height:18%;pointer-events:none;z-index:1}
.acc-brand{background:linear-gradient(90deg,transparent,var(--tv-primary),transparent)}

.card-hdr{position:relative;z-index:2;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;padding-bottom:0.9vh;margin-bottom:1vh;border-bottom:1px solid var(--tv-border-soft);-webkit-flex-shrink:0;flex-shrink:0}
.var-compact .card-hdr{padding-bottom:0.65vh;margin-bottom:0.75vh}
.card-hdr-left{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;min-width:0}
.hdr-pip{width:3px;height:1.9vh;border-radius:99px;margin-right:0.65vw;-webkit-flex-shrink:0;flex-shrink:0;background:var(--tv-primary)}
.card-title{font-size:1.78vh;font-weight:600;letter-spacing:-0.015em;color:var(--tv-text);line-height:1.15}
.var-compact .card-title{font-size:1.5vh}
.var-expanded .card-title{font-size:2.05vh}
.card-sub{font-size:1.1vh;color:var(--tv-muted);margin-top:0.22vh}
.hdr-pill{padding:0.24vh 0.55vw;border-radius:6px;border:1px solid var(--tv-border);background:var(--tv-row-hover);font-size:1.05vh;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;color:var(--tv-muted);white-space:nowrap;-webkit-flex-shrink:0;flex-shrink:0}
.card-body{position:relative;z-index:2;-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;min-height:0;overflow:hidden;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column}

/* Tabelas de precisão */
.tv-tbl{width:100%;height:100%;border-collapse:collapse}
.tv-tbl th{font-size:1.02vh;font-weight:600;text-transform:uppercase;letter-spacing:0.09em;color:var(--tv-muted);border-bottom:1px solid var(--tv-border);padding:0 0.35vw 0.65vh;text-align:center}
.tv-tbl th.tl{text-align:left;padding-left:0.45vw}.tv-tbl th.tr{text-align:right;padding-right:0.45vw}
.tv-tbl td{font-size:1.6vh;border-bottom:1px solid var(--tv-border-soft);text-align:center;color:var(--tv-text-2);padding:0.2vh 0.35vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.var-compact .tv-tbl td{font-size:1.38vh}
.var-expanded .tv-tbl td{font-size:1.85vh}
.tv-tbl td.tl{text-align:left;max-width:14.5vw;padding-left:0.45vw}.tv-tbl td.tr{text-align:right;padding-right:0.45vw}
.tv-tbl tr.tbl-row-dim td{opacity:0.42}
.tv-tbl tr.tbl-row-leader td,.tv-tbl tr.tbl-row-top td{font-weight:600}
.leader-tag{display:inline-block;margin-left:0.45vw;padding:0.12vh 0.35vw;border-radius:4px;font-size:0.88vh;font-weight:700;letter-spacing:0.08em;vertical-align:middle}
.tv-tbl tr.tot-row td{border-top:1px solid var(--tv-border-strong);border-bottom:none;background:var(--tv-row-hover);font-weight:700;color:var(--tv-text);font-size:1.65vh;padding-top:0.45vh;padding-bottom:0.45vh}
.tv-tbl tr.tot-row td.tl{padding-left:0.55vw}.tv-tbl tr.tot-row td.tr{padding-right:0.55vw}
.muted{color:var(--tv-muted) !important}.dim{color:var(--tv-dim) !important}.em{color:#34D399 !important;font-weight:600}.wh{color:var(--tv-text) !important;font-weight:600}.am{color:#FCD34D !important}.bl{color:#60A5FA !important}

/* Barras de progresso */
.bar-track{width:100%;height:7px;border-radius:99px;background:var(--tv-track);overflow:hidden}
.bar-fill{height:100%;border-radius:99px}
.conv-cell{display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:end;-webkit-justify-content:flex-end;justify-content:flex-end}
.conv-bar{width:3.2vw;height:6px;border-radius:99px;background:var(--tv-track);overflow:hidden;margin-right:0.5vw}
.conv-pct{min-width:3.4ch;text-align:right;font-size:1.25vh;font-weight:600;color:var(--tv-muted)}

/* Ranking avatar */
.rank-badge{display:inline-block;width:2.35vh;height:2.35vh;line-height:2.2vh;text-align:center;border-radius:50%;border:1px solid var(--tv-border);background:var(--tv-row-hover);font-size:1.05vh;font-weight:700;color:var(--tv-muted);margin-right:0.5vw;vertical-align:middle}
.rank-badge.leader{border-color:var(--tv-primary);background:rgba(10,102,255,0.22);color:var(--tv-primary)}

/* Listas em Tiles Elevados (Fila / SLA / Feed) */
.list-stack{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;min-height:0;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;-webkit-box-pack:start;-webkit-justify-content:flex-start;justify-content:flex-start}
.list-tile{position:relative;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;padding:0.78vh 0.85vw 0.78vh 1vw;margin-bottom:0.6vh;border-radius:9px;border:1px solid var(--tv-border-soft);background:var(--tv-row-hover);min-width:0;overflow:hidden}
.var-compact .list-tile{padding:0.55vh 0.7vw 0.55vh 0.85vw;margin-bottom:0.45vh}
.list-tile:last-child{margin-bottom:0}
.tile-stripe{position:absolute;top:0;bottom:0;left:0;width:3px}
.list-main{min-width:0;-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;padding-right:0.65vw}
.list-name{font-size:1.5vh;font-weight:600;color:var(--tv-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.list-meta{font-size:1.15vh;color:var(--tv-muted);margin-top:0.2vh;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.empty-state{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center;text-align:center}
.empty-ico{width:4.4vh;height:4.4vh;border-radius:50%;border:2px solid rgba(16,185,129,0.75);color:#34D399;font-size:2.2vh;line-height:3.9vh;margin-bottom:0.9vh}

/* SLA & LeadTime mini-resumo de 3 caixas */
.sla-boxes{display:grid;grid-template-columns:repeat(3,1fr);grid-gap:0.55vw;gap:0.55vw;margin-bottom:0.95vh;-webkit-flex-shrink:0;flex-shrink:0}
.sla-box{border-radius:9px;border:1px solid var(--tv-border);border-top-width:2px;background:var(--tv-row-hover);padding:0.65vh 0.55vw;text-align:center}
.sla-box-lbl{font-size:0.95vh;text-transform:uppercase;letter-spacing:0.08em;color:var(--tv-muted)}
.sla-box-val{font-size:2.15vh;font-weight:700;line-height:1.15;margin-top:0.25vh;color:var(--tv-text)}
.sla-box.crit{border-color:rgba(245,158,11,0.3);border-top-color:#F59E0B;background:rgba(245,158,11,0.09)}

/* Barras de progresso verticais (7d / WoW) com linhas de referência e destaque em HOJE */
.bars-area{position:relative;-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;min-height:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));grid-gap:0.55vw;gap:0.55vw;padding-top:0.8vh}
.bars-gridlines{position:absolute;top:0.8vh;left:0;right:0;bottom:3.4vh;pointer-events:none;z-index:0}
.bars-gline{position:absolute;left:0;right:0;border-top:1px dashed var(--tv-border-soft)}
.day-col{position:relative;z-index:1;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;-webkit-box-align:center;-webkit-align-items:center;align-items:center;height:100%;min-height:0;padding:0.45vh 0.3vw 0.45vh;border-radius:9px;border:1px solid transparent}
.day-col.is-today{border-color:var(--tv-border)}
.day-bars{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;width:100%;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:end;-webkit-align-items:flex-end;align-items:flex-end;-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center;min-height:0}
.bar-wrap{-webkit-box-flex:1;-webkit-flex:1 1 0;flex:1 1 0;height:100%;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:end;-webkit-justify-content:flex-end;justify-content:flex-end;margin:0 2px}
.bar-val{font-size:1.08vh;font-weight:600;color:var(--tv-muted);margin-bottom:3px}
.bar-col{width:100%;border-radius:5px 5px 1px 1px;min-height:3px}
.day-lbl{font-size:1.15vh;font-weight:600;color:var(--tv-muted);margin-top:0.55vh;text-align:center}
.day-lbl.today{color:var(--tv-primary);font-weight:700}
.day-rate{font-size:0.98vh;font-weight:500;color:var(--tv-muted);margin-top:0.15vh}

/* Funil / LeadTime / iFood / Subpraças em Tiles Estruturados (zero vazio preto) */
.metric-stack{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;min-height:0;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between}
.metric-tile{-webkit-box-flex:1;-webkit-flex:1 1 0;flex:1 1 0;min-height:0;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center;padding:0.75vh 0.9vw;margin-bottom:0.65vh;border-radius:10px;border:1px solid var(--tv-border-soft);background:var(--tv-row-hover)}
.var-compact .metric-tile{padding:0.48vh 0.7vw;margin-bottom:0.45vh}
.metric-tile:last-child{margin-bottom:0}
.metric-row{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;font-size:1.42vh;margin-bottom:0.55vh}
.var-compact .metric-row{font-size:1.28vh;margin-bottom:0.38vh}
.metric-name{font-weight:500;color:var(--tv-text-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:0.6vw}
.metric-right{display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-flex-shrink:0;flex-shrink:0}
.metric-pct-pill{margin-left:0.45vw;padding:0.12vh 0.4vw;border-radius:5px;border:1px solid var(--tv-border-soft);background:var(--tv-row-hover);font-size:1.1vh;font-weight:600;color:var(--tv-muted)}

/* Mensal 3 tiles */
.month-rows{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;display:grid;grid-template-rows:repeat(3,1fr);grid-gap:0.75vh;gap:0.75vh}
.month-tile{position:relative;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center;padding:0.85vh 1vw 0.85vh 1.15vw;border-radius:10px;border:1px solid var(--tv-border-soft);background:var(--tv-row-hover);overflow:hidden}
.month-top{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between}
.month-val{font-size:3.6vh;font-weight:700;line-height:1;color:var(--tv-text);text-align:right}

/* Heatmap 8 semanas */
.hm-wrap{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-orient:vertical;-webkit-flex-direction:column;flex-direction:column;-webkit-box-pack:center;-webkit-justify-content:center;justify-content:center}
.hm-row{display:-webkit-box;display:-webkit-flex;display:flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;margin-bottom:5px}
.hm-day{width:18px;font-size:1.05vh;font-weight:600;color:var(--tv-muted);text-align:right;margin-right:7px;-webkit-flex-shrink:0;flex-shrink:0}
.hm-cells{-webkit-box-flex:1;-webkit-flex:1 1 auto;flex:1 1 auto;display:grid;grid-gap:5px;gap:5px}
.hm-cell{height:2.4vh;border-radius:5px;font-size:1.02vh;font-weight:600;line-height:2.4vh;text-align:center;color:rgba(255,255,255,0.95)}
.hm-legend{display:-webkit-inline-box;display:-webkit-inline-flex;display:inline-flex;-webkit-box-align:center;-webkit-align-items:center;align-items:center;font-size:1vh;color:var(--tv-muted)}
.hm-swatch{display:inline-block;width:10px;height:10px;border-radius:3px;margin:0 2px}

/* WoW cards */
.wow-grid{display:grid;grid-template-columns:repeat(3,1fr);grid-gap:0.55vw;gap:0.55vw;margin-bottom:0.9vh;-webkit-flex-shrink:0;flex-shrink:0}
.wow-card{border-radius:9px;border:1px solid var(--tv-border);border-top-width:2px;background:var(--tv-row-hover);padding:0.7vh 0.7vw}
.wow-lbl{font-size:0.95vh;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;color:var(--tv-muted)}
.wow-val{font-size:2.25vh;font-weight:700;color:var(--tv-text);margin-top:0.25vh}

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
  .kpi-cell,.kpi-card-bezel,.kpi-card-glass,.kpi-card-flat{-webkit-box-flex:1;-webkit-flex:1 1 0;flex:1 1 0;margin:0 4px}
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
    lastPriorityConfigTs: 0,
    lastAppliedCss: '',
    ambientSig: '',
    ambientRaf: null,
    ambientTimer: null,
    ambientResizeFn: null,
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

  function hexToRgb(hex) {
    if (!hex || typeof hex !== 'string') return { r: 10, g: 102, b: 255 };
    var c = hex.replace('#', '');
    if (c.length !== 6) return { r: 10, g: 102, b: 255 };
    var r = parseInt(c.slice(0, 2), 16);
    var g = parseInt(c.slice(2, 4), 16);
    var b = parseInt(c.slice(4, 6), 16);
    if (isNaN(r) || isNaN(g) || isNaN(b)) return { r: 10, g: 102, b: 255 };
    return { r: r, g: g, b: b };
  }

  function mixRgb(a, b, t) {
    return {
      r: Math.round(a.r + (b.r - a.r) * t),
      g: Math.round(a.g + (b.g - a.g) * t),
      b: Math.round(a.b + (b.b - a.b) * t)
    };
  }

  function rgbAlpha(c, alpha) {
    var a = alpha < 0 ? 0 : alpha > 1 ? 1 : alpha;
    return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + a.toFixed(3) + ')';
  }

  function contrastText(hex) {
    var rgb = hexToRgb(hex);
    var lum = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
    return lum > 0.65 ? '#09090B' : '#FFFFFF';
  }

  function readableAccent(hex, isLight) {
    var rgb = hexToRgb(hex);
    var lum = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
    if (!isLight && lum < 0.45) {
      var lifted = mixRgb(rgb, { r: 255, g: 255, b: 255 }, 0.42);
      return 'rgb(' + lifted.r + ',' + lifted.g + ',' + lifted.b + ')';
    }
    if (isLight && lum > 0.62) {
      var darkened = mixRgb(rgb, { r: 9, g: 9, b: 11 }, 0.42);
      return 'rgb(' + darkened.r + ',' + darkened.g + ',' + darkened.b + ')';
    }
    return hex;
  }

  function hexToRgba(hex, alpha) {
    var rgb = hexToRgb(hex);
    return 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',' + alpha + ')';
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

  function formatMinDur(min) {
    if (min === null || min === undefined || isNaN(min)) return '\\u2014';
    if (min < 1) return '<1m';
    if (min < 60) return Math.round(min) + 'm';
    var h = Math.floor(min / 60);
    var m = Math.round(min % 60);
    return m > 0 ? (h + 'h ' + m + 'm') : (h + 'h');
  }

  function getScaleCapEs5(fontScale) {
    if (fontScale === 'tv40') return { maxKpis: 4, maxPanels: 3, maxCols: 12, maxRows: 1 };
    if (fontScale === 'xlarge') return { maxKpis: 4, maxPanels: 4, maxCols: 24, maxRows: 2 };
    if (fontScale === 'large') return { maxKpis: 5, maxPanels: 4, maxCols: 24, maxRows: 2 };
    return { maxKpis: 6, maxPanels: 6, maxCols: 24, maxRows: 2 };
  }

  function simulateGridRowsEs5(slots) {
    if (!slots || !slots.length) return { totalCells: 0, rows: 1, hasRowSpan2: false };
    var occupied = [];
    var totalCells = 0;
    var hasRowSpan2 = false;
    var usedRows = 1;
    function ensureR(r) {
      while (occupied.length <= r) {
        var rowArr = [];
        for (var ci = 0; ci < 12; ci++) rowArr.push(false);
        occupied.push(rowArr);
      }
    }
    for (var i = 0; i < slots.length; i++) {
      var sl = slots[i];
      var cs = sl.colSpan || 4;
      if (cs < 1) cs = 1;
      if (cs > 12) cs = 12;
      var rs = sl.rowSpan === 2 ? 2 : 1;
      if (rs === 2) hasRowSpan2 = true;
      totalCells += cs * rs;
      var placed = false;
      for (var r = 0; !placed && r < 12; r++) {
        for (var c = 0; c <= 12 - cs; c++) {
          var ok = true;
          for (var dr = 0; dr < rs && ok; dr++) {
            ensureR(r + dr);
            for (var dc = 0; dc < cs; dc++) {
              if (occupied[r + dr][c + dc]) { ok = false; break; }
            }
          }
          if (ok) {
            for (var dr2 = 0; dr2 < rs; dr2++) {
              for (var dc2 = 0; dc2 < cs; dc2++) {
                occupied[r + dr2][c + dc2] = true;
              }
            }
            if (r + rs > usedRows) usedRows = r + rs;
            placed = true;
            break;
          }
        }
      }
    }
    return { totalCells: totalCells, rows: usedRows, hasRowSpan2: hasRowSpan2 };
  }

  function autoBalanceSlotsEs5(slots, maxRows) {
    var n = slots.length;
    if (n === 0) return [];
    var spans = [];
    var isW = function(id) { return id === 'panel_evolucao_7d' || id === 'panel_heatmap'; };
    if (n === 1) spans = [12];
    else if (n === 2) {
      if (isW(slots[0].id) && !isW(slots[1].id)) spans = [8, 4];
      else if (isW(slots[1].id) && !isW(slots[0].id)) spans = [4, 8];
      else spans = [6, 6];
    } else if (n === 3) spans = [4, 4, 4];
    else if (n === 4) spans = maxRows === 1 ? [3, 3, 3, 3] : [6, 6, 6, 6];
    else if (n === 5) spans = [4, 4, 4, 6, 6];
    else spans = [4, 4, 4, 4, 4, 4];

    var out = [];
    for (var i = 0; i < n; i++) {
      var s = slots[i];
      out.push({
        id: s.id,
        colSpan: spans[i] || 4,
        rowSpan: 1,
        variant: s.variant || 'default',
        accent: s.accent === 'none' ? 'none' : 'brand'
      });
    }
    return out;
  }

  function normalizeSlotsEs5(rawSlots, maxPanels, maxRows) {
    if (!rawSlots || !rawSlots.length) return [];
    var trimmed = rawSlots.slice(0, maxPanels);
    var usage = simulateGridRowsEs5(trimmed);
    if (usage.rows > maxRows || usage.totalCells > maxRows * 12 || (maxRows === 1 && usage.hasRowSpan2)) {
      return autoBalanceSlotsEs5(trimmed, maxRows);
    }
    return trimmed;
  }

  function getConfig() {
    var cfg = (state.data && state.data.tvConfig) ? state.data.tvConfig : {};
    var fontScale = (cfg.fontScale === 'large' || cfg.fontScale === 'xlarge' || cfg.fontScale === 'tv40') ? cfg.fontScale : 'normal';
    var cap = getScaleCapEs5(fontScale);
    var kpis = (cfg.kpis && cfg.kpis.length !== undefined) ? cfg.kpis.slice(0, cap.maxKpis) : ['kpi_enviados', 'kpi_liberados', 'kpi_comecou_ontem', 'kpi_aguardando'];
    var kpiSlots = [];
    if (cfg.kpiSlots && cfg.kpiSlots.length) {
      for (var ksi = 0; ksi < cfg.kpiSlots.length && kpiSlots.length < cap.maxKpis; ksi++) {
        var rawK = cfg.kpiSlots[ksi];
        if (!rawK || !rawK.id) continue;
        kpiSlots.push({
          id: rawK.id,
          size: (rawK.size === 'md' || rawK.size === 'lg') ? rawK.size : 'sm',
          style: (rawK.style === 'compact' || rawK.style === 'highlight') ? rawK.style : 'default',
          accent: rawK.accent === 'none' ? 'none' : 'brand',
          colorMode: (rawK.colorMode === 'primary' || rawK.colorMode === 'secondary' || rawK.colorMode === 'amber' || rawK.colorMode === 'neutral') ? rawK.colorMode : 'auto',
          showMeta: rawK.showMeta !== false,
          customLabel: (typeof rawK.customLabel === 'string' && rawK.customLabel.trim()) ? rawK.customLabel.trim().slice(0, 28) : ''
        });
      }
    } else {
      for (var kfi = 0; kfi < kpis.length && kpiSlots.length < cap.maxKpis; kfi++) {
        kpiSlots.push({ id: kpis[kfi], size: 'sm', style: 'default', accent: 'brand', colorMode: 'auto', showMeta: true, customLabel: '' });
      }
    }
    var rawS1 = (cfg.slide1Slots && cfg.slide1Slots.length) ? cfg.slide1Slots : [
      { id: 'panel_regioes', colSpan: 4, rowSpan: 1, variant: 'default', accent: 'brand' },
      { id: 'panel_atendentes', colSpan: 4, rowSpan: 1, variant: 'default', accent: 'brand' },
      { id: 'panel_sla_radar', colSpan: 4, rowSpan: 1, variant: 'default', accent: 'brand' }
    ];
    var s1 = normalizeSlotsEs5(rawS1, cap.maxPanels, cap.maxRows);
    // Respeita estritamente array vazio [] para o Slide 2 nunca voltar sozinho
    var rawS2 = (cfg.slide2Slots && cfg.slide2Slots.length) ? cfg.slide2Slots : [];
    var s2 = normalizeSlotsEs5(rawS2, cap.maxPanels, cap.maxRows);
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
    var bgPat = (
      rawPat === 'gradient' ||
      rawPat === 'grid' ||
      rawPat === 'dots' ||
      rawPat === 'silk' ||
      rawPat === 'aurora' ||
      rawPat === 'beams' ||
      rawPat === 'constellation' ||
      rawPat === 'grid-flow' ||
      rawPat === 'mesh-pulse'
    ) ? rawPat : 'clean';
    var bgMotion = (cfg.bgMotion === 'slow' || cfg.bgMotion === 'fast') ? cfg.bgMotion : 'normal';
    var bgIntensity = (cfg.bgIntensity === 'subtle' || cfg.bgIntensity === 'vivid') ? cfg.bgIntensity : 'balanced';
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
      bgIntensity: bgIntensity,
      cardRadius: cardRadius,
      borderStyle: borderStyle,
      tvTitle: tvTitle,
      tvSubtitle: tvSubtitle,
      showClockSeconds: cfg.showClockSeconds !== false,
      fontScale: fontScale,
      kpiLayout: cfg.kpiLayout || 'bento',
      kpiPosition: cfg.kpiPosition || 'top',
      surfaceStyle: cfg.surfaceStyle || 'bezel',
      density: cfg.density || 'balanced',
      headerStyle: cfg.headerStyle || 'editorial',
      kpis: kpis,
      kpiSlots: kpiSlots,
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
    var radTile = cfg.cardRadius === 'sharp' ? '4px' : cfg.cardRadius === 'pill' ? '14px' : '10px';
    var glassBg = b.isLight ? 'rgba(255,255,255,0.82)' : hexToRgba(b.surfaceFlat, 0.64);
    var tileBg = b.isLight ? 'rgba(15,23,42,0.03)' : 'rgba(255,255,255,0.028)';
    var cardShadow = b.isLight ? '0 4px 18px rgba(15,23,42,0.06)' : '0 14px 34px rgba(0,0,0,0.42)';
    var kpiShadow = b.isLight ? '0 4px 14px rgba(15,23,42,0.05)' : '0 10px 26px rgba(0,0,0,0.34)';
    var insetSpec = b.isLight ? 'inset 0 1px 0 rgba(255,255,255,0.9)' : 'inset 0 1px 0 rgba(255,255,255,0.08)';
    var leaderRowBg = hexToRgba(p, b.isLight ? 0.08 : 0.11);
    var primaryContrast = contrastText(p);
    var pText = readableAccent(p, b.isLight);
    var sText = readableAccent(s, b.isLight);
    var staticMult = cfg.bgIntensity === 'subtle' ? 0.7 : cfg.bgIntensity === 'vivid' ? 1.38 : 1.0;

    var rules = '' +
      'html,body{background:' + b.bg + ' !important;color:' + b.text + ' !important}' +
      '#carousel-bar{background:' + effBorderSoft + ' !important}' +
      '#tv-root{' +
      '--tv-bg:' + b.bg + ';--tv-surface:' + b.surface + ';--tv-surface-glass:' + glassBg + ';--tv-surface-flat:' + b.surfaceFlat + ';' +
      '--tv-bezel:' + b.bezel + ';--tv-border:' + effBorder + ';--tv-border-soft:' + effBorderSoft + ';--tv-border-strong:' + b.borderStrong + ';' +
      '--tv-row-hover:' + b.rowHover + ';--tv-track:' + b.track + ';--tv-primary:' + p + ';--tv-secondary:' + s + ';' +
      '--tv-text:' + b.text + ';--tv-text-2:' + b.text2 + ';--tv-muted:' + b.muted + ';--tv-dim:' + b.dim + ';--tv-dot:' + b.dot + ';' +
      'background:transparent !important;color:' + b.text + ' !important}' +
      '.tv-header{border-bottom-color:' + effBorder + ' !important}' +
      '.hdr-title,.card-title,.kpi-num,.month-val,.wow-val,.clock-hm,.list-name,.sla-box-val{color:' + b.text + ' !important}' +
      '.hdr-sub,.card-sub,.kpi-label,.kpi-foot,.tv-tbl th,.list-meta,.clock-sec,.clock-date,.tv-ticker,.tel-seg-right,.bar-val,.day-lbl,.day-rate,.hm-day,.wow-lbl,.sla-box-lbl,.conv-pct,.muted{color:' + b.muted + ' !important}' +
      '.tv-tbl td,.metric-name{color:' + b.text2 + ' !important;border-bottom-color:' + effBorderSoft + ' !important}' +
      '.tv-tbl th{border-bottom-color:' + effBorder + ' !important}' +
      '.tv-tbl tr.tbl-row-leader td,.tv-tbl tr.tbl-row-top td{background:' + leaderRowBg + ' !important}' +
      '.tv-tbl tr.tot-row td{border-top-color:' + b.borderStrong + ' !important;background:' + tileBg + ' !important;color:' + b.text + ' !important}' +
      '.card-hdr{border-bottom-color:' + effBorderSoft + ' !important}' +
      '.hdr-pip{background:' + p + ' !important}' +
      '.hdr-pill{border-color:' + effBorder + ' !important;background:' + tileBg + ' !important;color:' + b.muted + ' !important}' +
      '.card-top-sheen{background:linear-gradient(180deg,' + hexToRgba(p, b.isLight ? 0.05 : 0.065) + ' 0%,rgba(0,0,0,0) 100%) !important}' +
      '.kpi-outer.layout-ribbon.surf-bezel,.kpi-card-bezel,.card-bezel{background:' + b.bezel + ' !important;border-color:' + effBorder + ' !important;border-radius:' + radOuter + ' !important}' +
      '.card-bezel{box-shadow:' + cardShadow + ' !important}' +
      '.kpi-card-bezel{box-shadow:' + kpiShadow + ' !important}' +
      '.kpi-outer.layout-ribbon.surf-bezel .kpi-grid,.kpi-card-bezel .kpi-card-inner,.card-bezel .card-inner{background:' + b.surface + ' !important;border-color:' + effBorderSoft + ' !important;border-radius:' + radInner + ' !important;box-shadow:' + insetSpec + ' !important}' +
      '.kpi-outer.layout-ribbon.surf-glass,.kpi-card-glass,.card-glass{background:' + glassBg + ' !important;border-color:' + effBorder + ' !important;border-radius:' + radOuter + ' !important;box-shadow:' + insetSpec + ',' + kpiShadow + ' !important}' +
      '.kpi-outer.layout-ribbon.surf-flat,.kpi-card-flat,.card-flat{background:' + b.surfaceFlat + ' !important;border-color:' + effBorder + ' !important;border-radius:' + radOuter + ' !important;box-shadow:none !important}' +
      '.kpi-cell{border-left-color:' + effBorder + ' !important}' +
      '.metric-tile,.list-tile,.month-tile,.sla-box,.wow-card{background:' + tileBg + ' !important;border-color:' + effBorderSoft + ' !important;border-radius:' + radTile + ' !important}' +
      '.sla-box.crit{border-color:rgba(245,158,11,0.32) !important;border-top-color:#F59E0B !important;background:rgba(245,158,11,0.1) !important}' +
      '.metric-pct-pill,.delta-neu{border-color:' + effBorderSoft + ' !important;background:' + b.rowHover + ' !important;color:' + b.muted + ' !important}' +
      '.delta-pos{background:' + hexToRgba(s, 0.14) + ' !important;border:1px solid ' + hexToRgba(s, 0.3) + ' !important;color:' + sText + ' !important}' +
      '.day-col.is-today{background:' + hexToRgba(p, b.isLight ? 0.06 : 0.08) + ' !important;border-color:' + hexToRgba(p, 0.25) + ' !important}' +
      '.bars-gline{border-top-color:' + effBorderSoft + ' !important}' +
      '.leader-tag{background:' + hexToRgba(p, 0.2) + ' !important;color:' + pText + ' !important;border:1px solid ' + hexToRgba(p, 0.38) + ' !important}' +
      '.tel-box,.tv-ticker{background:' + b.surface + ' !important;border-color:' + effBorder + ' !important}' +
      '.tel-seg-right{border-left-color:' + effBorder + ' !important}' +
      '.bar-track,.conv-bar{background:' + b.track + ' !important}' +
      '.dim{color:' + b.dim + ' !important}' +
      '.wh{color:' + b.text + ' !important}' +
      '.em{color:' + sText + ' !important}' +
      '.bl{color:' + pText + ' !important}' +
      '.pill-em{background:' + hexToRgba(s, 0.14) + ' !important;border-color:' + hexToRgba(s, 0.34) + ' !important;color:' + sText + ' !important}' +
      '.pill-bl{background:' + hexToRgba(p, 0.16) + ' !important;border-color:' + hexToRgba(p, 0.38) + ' !important;color:' + pText + ' !important}' +
      '.acc-brand{background:linear-gradient(90deg,transparent,' + p + ',transparent) !important}' +
      '.rank-badge.leader{border-color:' + p + ' !important;background:' + p + ' !important;color:' + primaryContrast + ' !important}' +
      '.day-lbl.today{color:' + pText + ' !important}' +
      '.tel-bar{background:' + s + '}' +
      '.tel-box.is-syncing .tel-bar,.tel-rail-fill,#carousel-bar-fill{background:' + p + ' !important}' +
      '.dock-btn.primary{background:' + p + ' !important;color:' + primaryContrast + ' !important}' +
      '.empty-ico{border-color:' + hexToRgba(s, 0.75) + ';color:' + s + '}' +
      '.ambient-dots{background-image:radial-gradient(' + b.dot + ' 1px,transparent 1px) !important;opacity:' + Math.min(0.85, 0.55 * staticMult).toFixed(2) + ' !important}' +
      '.ambient-grid{background-image:linear-gradient(' + b.dot + ' 1px,transparent 1px),linear-gradient(90deg,' + b.dot + ' 1px,transparent 1px) !important;opacity:' + Math.min(0.85, 0.5 * staticMult).toFixed(2) + ' !important}' +
      '.ambient-gradient{background:radial-gradient(ellipse 80% 52% at 50% 0%,' + hexToRgba(p, Math.min(0.32, gradAlpha * staticMult)) + ' 0%,rgba(0,0,0,0) 72%) !important}';

    // Aplica diretamente no DOM + substitui nó <style> para forçar repaint imediato em qualquer Smart TV
    try {
      document.documentElement.style.backgroundColor = b.bg;
      document.body.style.backgroundColor = b.bg;
      document.body.className = 'theme-' + cfg.themePreset;
      var rootEl = document.getElementById('tv-root');
      if (rootEl) {
        rootEl.style.backgroundColor = 'transparent';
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

  var TV_BEAM_PATHS = [
    { d: 'M-120 760 C 260 660, 520 340, 1560 120', dur: 11.5, delay: -1.8, sec: false, w: 1.8 },
    { d: 'M-100 620 C 340 540, 620 260, 1560 40', dur: 13.8, delay: -6.2, sec: true, w: 1.5 },
    { d: 'M-140 860 C 320 720, 740 480, 1580 260', dur: 12.6, delay: -4.1, sec: false, w: 1.6 },
    { d: 'M-80 420 C 360 390, 760 220, 1560 -40', dur: 15.2, delay: -9.4, sec: true, w: 1.4 },
    { d: 'M-120 220 C 300 320, 720 460, 1580 780', dur: 14.0, delay: -3.2, sec: false, w: 1.7 },
    { d: 'M-100 80 C 380 220, 820 380, 1560 640', dur: 12.2, delay: -7.5, sec: true, w: 1.5 },
    { d: 'M80 -80 C 360 260, 640 540, 1340 980', dur: 16.0, delay: -5.0, sec: false, w: 1.4 },
    { d: 'M340 -80 C 600 220, 860 520, 1540 940', dur: 13.0, delay: -10.8, sec: true, w: 1.5 },
    { d: 'M-120 510 C 420 470, 880 510, 1580 390', dur: 11.0, delay: -2.4, sec: false, w: 1.6 },
    { d: 'M-100 920 C 420 790, 920 620, 1560 460', dur: 14.6, delay: -8.1, sec: true, w: 1.4 },
    { d: 'M180 980 C 520 640, 860 340, 1360 -80', dur: 12.8, delay: -6.7, sec: false, w: 1.7 },
    { d: 'M540 980 C 820 680, 1060 380, 1520 -60', dur: 15.6, delay: -11.3, sec: true, w: 1.3 }
  ];

  function buildTvBeamsSvg(primary, secondary, motion, intensity, isLight) {
    var speed = motion === 'slow' ? 0.55 : motion === 'fast' ? 1.75 : 1.0;
    var mult = intensity === 'subtle' ? 0.65 : intensity === 'vivid' ? 1.42 : 1.0;
    var railOp = Math.min(0.24, (isLight ? 0.085 : 0.075) * mult).toFixed(3);
    var pulseOp = Math.min(0.95, (isLight ? 0.55 : 0.72) * mult).toFixed(3);
    var haloOp = Math.min(0.45, (isLight ? 0.18 : 0.24) * mult).toFixed(3);
    var railCol = isLight ? '#0F172A' : '#FFFFFF';
    var pRgb = hexToRgb(primary);
    var glowBg = 'radial-gradient(ellipse 68% 48% at 50% 42%,' + rgbAlpha(pRgb, (isLight ? 0.06 : 0.11) * mult) + ' 0%,rgba(0,0,0,0) 72%)';
    var rails = '';
    var halos = '';
    var beams = '';
    for (var i = 0; i < TV_BEAM_PATHS.length; i++) {
      var b = TV_BEAM_PATHS[i];
      var dSec = (b.dur / speed).toFixed(2) + 's';
      var dlSec = (b.delay / speed).toFixed(2) + 's';
      var animCss = 'stroke-dasharray:145 855;-webkit-animation-duration:' + dSec + ';animation-duration:' + dSec + ';-webkit-animation-delay:' + dlSec + ';animation-delay:' + dlSec;
      var col = b.sec ? secondary : primary;
      var gradUrl = b.sec ? 'url(#tv-beam-gs)' : 'url(#tv-beam-gp)';
      rails += '<path d="' + b.d + '" stroke="' + railCol + '" stroke-opacity="' + railOp + '" stroke-width="1"></path>';
      halos += '<path d="' + b.d + '" stroke="' + col + '" stroke-opacity="' + haloOp + '" stroke-width="' + (b.w * 3.2).toFixed(1) + '" stroke-linecap="round" pathLength="1000" class="tv-beam-anim" style="' + animCss + '"></path>';
      beams += '<path d="' + b.d + '" stroke="' + gradUrl + '" stroke-opacity="' + pulseOp + '" stroke-width="' + b.w + '" stroke-linecap="round" pathLength="1000" class="tv-beam-anim" style="' + animCss + '"></path>';
    }
    return '<div class="ambient-gradient" style="background:' + glowBg + '"></div>' +
      '<svg class="ambient-svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none">' +
      '<defs>' +
      '<linearGradient id="tv-beam-gp" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="' + primary + '" stop-opacity="0.12"></stop><stop offset="50%" stop-color="' + primary + '" stop-opacity="1"></stop><stop offset="100%" stop-color="' + secondary + '" stop-opacity="0.4"></stop></linearGradient>' +
      '<linearGradient id="tv-beam-gs" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="' + secondary + '" stop-opacity="0.12"></stop><stop offset="50%" stop-color="' + secondary + '" stop-opacity="1"></stop><stop offset="100%" stop-color="' + primary + '" stop-opacity="0.4"></stop></linearGradient>' +
      '</defs>' + rails + halos + beams + '</svg>';
  }

  function cancelAmbientLoop() {
    if (state.ambientRaf && window.cancelAnimationFrame) {
      window.cancelAnimationFrame(state.ambientRaf);
    }
    state.ambientRaf = null;
    if (state.ambientTimer) {
      clearTimeout(state.ambientTimer);
      state.ambientTimer = null;
    }
    if (state.ambientResizeFn) {
      window.removeEventListener('resize', state.ambientResizeFn);
      state.ambientResizeFn = null;
    }
  }

  function startTvCanvasBg(canvas, pattern, primary, secondary, motion, intensity, isLight) {
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var pRgb = hexToRgb(primary);
    var sRgb = hexToRgb(secondary);
    var mRgb = mixRgb(pRgb, sRgb, 0.5);
    var speed = motion === 'slow' ? 0.55 : motion === 'fast' ? 1.75 : 1.0;
    var mult = intensity === 'subtle' ? 0.65 : intensity === 'vivid' ? 1.42 : 1.0;
    var isFluid = (pattern === 'silk' || pattern === 'aurora' || pattern === 'mesh-pulse');
    var width = 640;
    var height = 360;

    function resizeCanvas() {
      var vw = window.innerWidth || 1280;
      var vh = window.innerHeight || 720;
      if (isFluid) {
        var sFluid = Math.min(0.55, 960 / vw, 540 / vh);
        width = Math.max(320, Math.round(vw * sFluid));
        height = Math.max(180, Math.round(vh * sFluid));
      } else {
        var dpr = Math.min(window.devicePixelRatio || 1, 1.25);
        var sGeo = Math.min(dpr, 1280 / vw, 720 / vh);
        width = Math.max(360, Math.round(vw * sGeo));
        height = Math.max(240, Math.round(vh * sGeo));
      }
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    }

    resizeCanvas();
    state.ambientResizeFn = resizeCanvas;
    window.addEventListener('resize', resizeCanvas);

    // Partículas determinísticas para Rede Logística
    var nodes = [];
    if (pattern === 'constellation') {
      var seed = 1337;
      for (var ni = 0; ni < 46; ni++) {
        seed = (seed * 16807) % 2147483647;
        var r1 = (seed - 1) / 2147483646;
        seed = (seed * 16807) % 2147483647;
        var r2 = (seed - 1) / 2147483646;
        seed = (seed * 16807) % 2147483647;
        var r3 = (seed - 1) / 2147483646;
        seed = (seed * 16807) % 2147483647;
        var r4 = (seed - 1) / 2147483646;
        var ang = r1 * Math.PI * 2;
        var spd = 0.00018 + r2 * 0.00028;
        nodes.push({
          x: r3,
          y: r4,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          rad: 1.5 + r1 * 2.1,
          phase: r2 * Math.PI * 2,
          sec: (ni % 3 === 1)
        });
      }
    }

    var orbs = [
      { cx: 0.26, cy: 0.28, rx: 0.2, ry: 0.16, fx: 0.34, fy: 0.27, px: 0.2, py: 1.1, rad: 0.58, col: pRgb, a: 0.34 },
      { cx: 0.74, cy: 0.72, rx: 0.22, ry: 0.18, fx: 0.29, fy: 0.38, px: 2.3, py: 0.4, rad: 0.62, col: sRgb, a: 0.30 },
      { cx: 0.78, cy: 0.24, rx: 0.18, ry: 0.17, fx: 0.41, fy: 0.24, px: 4.1, py: 2.2, rad: 0.50, col: mRgb, a: 0.26 },
      { cx: 0.22, cy: 0.78, rx: 0.17, ry: 0.15, fx: 0.26, fy: 0.33, px: 1.5, py: 3.8, rad: 0.52, col: sRgb, a: 0.22 },
      { cx: 0.52, cy: 0.46, rx: 0.24, ry: 0.14, fx: 0.21, fy: 0.44, px: 3.1, py: 1.7, rad: 0.54, col: pRgb, a: 0.24 },
      { cx: 0.48, cy: 0.16, rx: 0.26, ry: 0.12, fx: 0.36, fy: 0.19, px: 5.2, py: 0.9, rad: 0.46, col: mRgb, a: 0.20 }
    ];

    var lanes = [-5, -2, 0, 2, 5, 8];
    var t = 12.5;
    var lastTime = new Date().getTime();
    var alive = true;

    function drawFrame(time, dt) {
      var i, j, k;
      if (pattern === 'silk') {
        ctx.clearRect(0, 0, width, height);
        ctx.globalCompositeOperation = isLight ? 'source-over' : 'lighter';
        var bgG = ctx.createRadialGradient(width * 0.5, height * 0.42, 0, width * 0.5, height * 0.5, Math.max(width, height) * 0.68);
        bgG.addColorStop(0, rgbAlpha(pRgb, (isLight ? 0.08 : 0.14) * mult));
        bgG.addColorStop(0.52, rgbAlpha(sRgb, (isLight ? 0.05 : 0.08) * mult));
        bgG.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = bgG;
        ctx.fillRect(0, 0, width, height);
        var layers = 7;
        var step = Math.max(8, Math.round(width / 76));
        for (i = 0; i < layers; i++) {
          var frac = i / (layers - 1);
          var col = mixRgb(pRgb, sRgb, frac);
          var baseY = height * (0.24 + frac * 0.58);
          var amp1 = height * (0.065 + (i % 3) * 0.022);
          var amp2 = height * (0.032 + ((i + 1) % 2) * 0.018);
          var freq1 = 0.0026 + i * 0.00045;
          var freq2 = 0.0052 - i * 0.00035;
          var ph1 = time * (0.52 + i * 0.08) + i * 1.15;
          var ph2 = -time * (0.38 + i * 0.06) + i * 2.1;
          ctx.beginPath();
          for (var x = -step; x <= width + step; x += step) {
            var env = 0.55 + 0.45 * Math.sin((x / width) * Math.PI);
            var y = baseY + (Math.sin(x * freq1 + ph1) * amp1 + Math.cos(x * freq2 + ph2) * amp2) * env;
            if (x === -step) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.save();
          ctx.lineTo(width + step, height + 20);
          ctx.lineTo(-step, height + 20);
          ctx.closePath();
          var fg = ctx.createLinearGradient(0, baseY - amp1 * 1.4, 0, baseY + height * 0.36);
          fg.addColorStop(0, rgbAlpha(col, (isLight ? 0.14 : 0.19) * mult));
          fg.addColorStop(0.45, rgbAlpha(col, (isLight ? 0.05 : 0.065) * mult));
          fg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = fg;
          ctx.fill();
          ctx.restore();
          ctx.strokeStyle = rgbAlpha(col, (isLight ? 0.16 : 0.22) * mult);
          ctx.lineWidth = 4.5;
          ctx.stroke();
          ctx.strokeStyle = rgbAlpha(col, (isLight ? 0.34 : 0.48) * mult);
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';
        return;
      }

      if (pattern === 'aurora') {
        ctx.clearRect(0, 0, width, height);
        ctx.globalCompositeOperation = isLight ? 'source-over' : 'lighter';
        var maxD = Math.max(width, height);
        var lScale = isLight ? 0.62 : 1.0;
        for (i = 0; i < orbs.length; i++) {
          var o = orbs[i];
          var ox = (o.cx + Math.sin(time * o.fx + o.px) * o.rx) * width;
          var oy = (o.cy + Math.cos(time * o.fy + o.py) * o.ry) * height;
          var or = maxD * o.rad;
          var og = ctx.createRadialGradient(ox, oy, 0, ox, oy, or);
          og.addColorStop(0, rgbAlpha(o.col, o.a * lScale * mult));
          og.addColorStop(0.42, rgbAlpha(o.col, o.a * 0.42 * lScale * mult));
          og.addColorStop(0.75, rgbAlpha(o.col, o.a * 0.1 * lScale * mult));
          og.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = og;
          ctx.fillRect(0, 0, width, height);
        }
        ctx.globalCompositeOperation = 'source-over';
        return;
      }

      if (pattern === 'constellation') {
        ctx.clearRect(0, 0, width, height);
        var amb = ctx.createRadialGradient(width * 0.5, height * 0.45, 0, width * 0.5, height * 0.45, Math.max(width, height) * 0.65);
        amb.addColorStop(0, rgbAlpha(pRgb, (isLight ? 0.06 : 0.095) * mult));
        amb.addColorStop(0.55, rgbAlpha(sRgb, (isLight ? 0.03 : 0.05) * mult));
        amb.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = amb;
        ctx.fillRect(0, 0, width, height);

        var ms = dt * 60 * speed;
        for (i = 0; i < nodes.length; i++) {
          var nd = nodes[i];
          nd.x += nd.vx * ms;
          nd.y += nd.vy * ms;
          if (nd.x < -0.04) nd.x = 1.04;
          if (nd.x > 1.04) nd.x = -0.04;
          if (nd.y < -0.04) nd.y = 1.04;
          if (nd.y > 1.04) nd.y = -0.04;
        }
        var maxDist = Math.min(width, height) * 0.3;
        var maxSq = maxDist * maxDist;
        var pSt = isLight ? pRgb : mixRgb(pRgb, { r: 255, g: 255, b: 255 }, 0.32);
        var sSt = isLight ? sRgb : mixRgb(sRgb, { r: 255, g: 255, b: 255 }, 0.25);
        var mSt = mixRgb(pSt, sSt, 0.5);
        ctx.lineWidth = 1.25;
        for (i = 0; i < nodes.length; i++) {
          var na = nodes[i];
          var ax = na.x * width;
          var ay = na.y * height;
          for (j = i + 1; j < nodes.length; j++) {
            var nb = nodes[j];
            var dx = ax - nb.x * width;
            var dy = ay - nb.y * height;
            var dSq = dx * dx + dy * dy;
            if (dSq < maxSq) {
              var rat = 1 - Math.sqrt(dSq) / maxDist;
              var lCol = (na.sec && nb.sec) ? sSt : (na.sec || nb.sec) ? mSt : pSt;
              ctx.strokeStyle = rgbAlpha(lCol, Math.pow(rat, 1.5) * (isLight ? 0.36 : 0.52) * mult);
              ctx.beginPath();
              ctx.moveTo(ax, ay);
              ctx.lineTo(nb.x * width, nb.y * height);
              ctx.stroke();
            }
          }
        }
        for (i = 0; i < nodes.length; i++) {
          var nc = nodes[i];
          var nx = nc.x * width;
          var ny = nc.y * height;
          var pls = 0.78 + 0.22 * Math.sin(time * 1.6 + nc.phase);
          var nCol = nc.sec ? sSt : pSt;
          var hg = ctx.createRadialGradient(nx, ny, 0, nx, ny, nc.rad * 5.8);
          hg.addColorStop(0, rgbAlpha(nCol, (isLight ? 0.3 : 0.48) * pls * mult));
          hg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = hg;
          ctx.beginPath();
          ctx.arc(nx, ny, nc.rad * 5.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = rgbAlpha(nCol, (isLight ? 0.78 : 0.96) * pls * mult);
          ctx.beginPath();
          ctx.arc(nx, ny, nc.rad * 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
        return;
      }

      if (pattern === 'grid-flow') {
        ctx.clearRect(0, 0, width, height);
        var hY = height * 0.36;
        var vpX = width * 0.5;
        var fH = height - hY;
        var pLn = isLight ? pRgb : mixRgb(pRgb, { r: 255, g: 255, b: 255 }, 0.34);
        var sLn = isLight ? sRgb : mixRgb(sRgb, { r: 255, g: 255, b: 255 }, 0.22);
        var gg = ctx.createRadialGradient(vpX, hY, 0, vpX, hY, width * 0.65);
        gg.addColorStop(0, rgbAlpha(pLn, (isLight ? 0.2 : 0.36) * mult));
        gg.addColorStop(0.38, rgbAlpha(sLn, (isLight ? 0.1 : 0.16) * mult));
        gg.addColorStop(0.75, 'rgba(0,0,0,0)');
        ctx.fillStyle = gg;
        ctx.fillRect(0, 0, width, height);

        var hl = ctx.createLinearGradient(0, hY, width, hY);
        hl.addColorStop(0, 'rgba(0,0,0,0)');
        hl.addColorStop(0.22, rgbAlpha(pLn, (isLight ? 0.28 : 0.48) * mult));
        hl.addColorStop(0.5, rgbAlpha(sLn, (isLight ? 0.4 : 0.68) * mult));
        hl.addColorStop(0.78, rgbAlpha(pLn, (isLight ? 0.28 : 0.48) * mult));
        hl.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.strokeStyle = hl;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, hY);
        ctx.lineTo(width, hY);
        ctx.stroke();

        var cols = 18;
        ctx.lineWidth = 1.15;
        for (i = -cols; i <= cols; i++) {
          var bx = vpX + i * (width / 11);
          var dfc = Math.abs(i) / cols;
          var al = (1 - dfc * 0.52) * (isLight ? 0.28 : 0.44) * mult;
          var mg = ctx.createLinearGradient(vpX, hY, bx, height);
          mg.addColorStop(0, rgbAlpha(pLn, al * 0.22));
          mg.addColorStop(0.35, rgbAlpha(pLn, al * 0.85));
          mg.addColorStop(1, rgbAlpha(pLn, al));
          ctx.strokeStyle = mg;
          ctx.beginPath();
          ctx.moveTo(vpX + i * (width / 120), hY);
          ctx.lineTo(bx, height);
          ctx.stroke();
        }
        var rows = 14;
        var off = (time * 0.22) % 1;
        for (i = 0; i < rows; i++) {
          var raw = (i + off) / rows;
          var dep = Math.pow(raw, 2.35);
          var ry = hY + dep * fH;
          ctx.strokeStyle = rgbAlpha(i % 4 === 0 ? sLn : pLn, Math.sin(raw * Math.PI) * (isLight ? 0.34 : 0.5) * mult);
          ctx.lineWidth = 0.95 + dep * 1.25;
          ctx.beginPath();
          ctx.moveTo(0, ry);
          ctx.lineTo(width, ry);
          ctx.stroke();
        }
        for (k = 0; k < lanes.length; k++) {
          var ln = lanes[k];
          var prg = (time * (0.28 + (k % 3) * 0.06) + k * 0.19) % 1;
          var ldep = Math.pow(prg, 2.35);
          var lx0 = vpX + ln * (width / 120);
          var lx1 = vpX + ln * (width / 11);
          var lpx = lx0 + (lx1 - lx0) * ldep;
          var lpy = hY + ldep * fH;
          var lCol2 = k % 2 === 0 ? sLn : pLn;
          var lpr = 2.4 + ldep * 3.6;
          var lpg = ctx.createRadialGradient(lpx, lpy, 0, lpx, lpy, lpr * 5);
          lpg.addColorStop(0, rgbAlpha(lCol2, (isLight ? 0.52 : 0.82) * mult));
          lpg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = lpg;
          ctx.beginPath();
          ctx.arc(lpx, lpy, lpr * 5, 0, Math.PI * 2);
          ctx.fill();
        }
        return;
      }

      if (pattern === 'mesh-pulse') {
        ctx.clearRect(0, 0, width, height);
        ctx.globalCompositeOperation = isLight ? 'source-over' : 'lighter';
        var ls = isLight ? 0.65 : 1.0;
        var diag = Math.sqrt(width * width + height * height) * 1.25;
        function cone(cx, cy, ang, spr, len, col, al) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(ang - spr) * len, cy + Math.sin(ang - spr) * len);
          ctx.lineTo(cx + Math.cos(ang + spr) * len, cy + Math.sin(ang + spr) * len);
          ctx.closePath();
          var cg = ctx.createLinearGradient(cx, cy, cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
          cg.addColorStop(0, rgbAlpha(col, al * ls * mult));
          cg.addColorStop(0.45, rgbAlpha(col, al * 0.48 * ls * mult));
          cg.addColorStop(0.85, rgbAlpha(col, al * 0.08 * ls * mult));
          cg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = cg;
          ctx.fill();
          ctx.restore();
        }
        var a1 = 0.66 + Math.sin(time * 0.42) * 0.22;
        var a2 = Math.PI - 0.66 + Math.cos(time * 0.36 + 0.8) * 0.22;
        var a3 = Math.PI * 0.5 + Math.sin(time * 0.28 + 1.9) * 0.32;
        cone(width * 0.08, -height * 0.12, a1, 0.34, diag, pRgb, 0.28);
        cone(width * 0.08, -height * 0.12, a1, 0.14, diag * 0.92, pRgb, 0.22);
        cone(width * 0.92, -height * 0.12, a2, 0.34, diag, sRgb, 0.26);
        cone(width * 0.92, -height * 0.12, a2, 0.14, diag * 0.92, sRgb, 0.20);
        cone(width * 0.5, -height * 0.15, a3, 0.26, diag * 0.85, mRgb, 0.15);
        ctx.globalCompositeOperation = 'source-over';
      }
    }

    // Desenha frame inicial imediatamente (0ms)
    drawFrame(t, 0.016);

    function step() {
      if (!alive || !canvas.parentNode) return;
      var now = new Date().getTime();
      if (!document.hidden) {
        var dt = Math.min(0.05, Math.max(0.008, (now - lastTime) / 1000));
        lastTime = now;
        t += dt * speed;
        drawFrame(t, dt);
      } else {
        lastTime = now;
      }
      if (window.requestAnimationFrame) {
        state.ambientRaf = window.requestAnimationFrame(step);
      } else {
        state.ambientTimer = setTimeout(step, 33);
      }
    }

    if (window.requestAnimationFrame) {
      state.ambientRaf = window.requestAnimationFrame(step);
    } else {
      state.ambientTimer = setTimeout(step, 33);
    }
  }

  function syncAmbientLayer(cfg, theme) {
    var ambEl = document.getElementById('tv-ambient');
    if (!ambEl) return;
    var sig = [
      cfg.bgPattern,
      cfg.bgMotion,
      cfg.bgIntensity,
      cfg.themePreset,
      theme.primary,
      theme.secondary,
      cfg.ambientIntensity
    ].join('|');
    if (state.ambientSig === sig) return;
    state.ambientSig = sig;
    cancelAmbientLoop();

    var wmCls = 'ambient-wm ' + cfg.ambientIntensity;
    var wmHtml = '<img src="/brand/entrego-watermark.png" alt="" class="' + wmCls + '" />';
    var pat = cfg.bgPattern;
    var isCanvasPat = (pat === 'silk' || pat === 'aurora' || pat === 'constellation' || pat === 'grid-flow' || pat === 'mesh-pulse');

    if (pat === 'gradient') {
      ambEl.innerHTML = '<div class="ambient-gradient"></div>' + wmHtml;
    } else if (pat === 'grid') {
      ambEl.innerHTML = '<div class="ambient-grid"></div>' + wmHtml;
    } else if (pat === 'dots') {
      ambEl.innerHTML = '<div class="ambient-dots"></div>' + wmHtml;
    } else if (pat === 'beams') {
      ambEl.innerHTML = buildTvBeamsSvg(theme.primary, theme.secondary, cfg.bgMotion, cfg.bgIntensity, theme.isLight) + wmHtml;
    } else if (isCanvasPat) {
      ambEl.innerHTML = '<canvas id="tv-bg-canvas" class="ambient-canvas"></canvas>' + wmHtml;
      var cvs = document.getElementById('tv-bg-canvas');
      startTvCanvasBg(cvs, pat, theme.primary, theme.secondary, cfg.bgMotion, cfg.bgIntensity, theme.isLight);
    } else {
      ambEl.innerHTML = wmHtml;
    }
  }

  function renderSparkline(values, color) {
    if (!values || values.length < 2) return '';
    var max = 1;
    for (var i = 0; i < values.length; i++) {
      if (values[i] > max) max = values[i];
    }
    var w = 92;
    var h = 30;
    var pts = [];
    var lastX = 2;
    var lastY = h - 4;
    for (var j = 0; j < values.length; j++) {
      var x = Math.round((j / (values.length - 1)) * (w - 8) + 4);
      var y = Math.round(h - 4 - (values[j] / max) * (h - 9));
      pts.push(x + ',' + y);
      lastX = x;
      lastY = y;
    }
    var areaPts = '4,' + (h - 2) + ' ' + pts.join(' ') + ' ' + lastX + ',' + (h - 2);
    return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" style="display:block;overflow:visible;-webkit-flex-shrink:0;flex-shrink:0">' +
      '<polygon fill="' + color + '" fill-opacity="0.16" points="' + areaPts + '"></polygon>' +
      '<polyline fill="none" stroke="' + color + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="' + pts.join(' ') + '"></polyline>' +
      '<circle cx="' + lastX + '" cy="' + lastY + '" r="5.5" fill="' + color + '" fill-opacity="0.22"></circle>' +
      '<circle cx="' + lastX + '" cy="' + lastY + '" r="2.8" fill="' + color + '"></circle>' +
      '</svg>';
  }

  function renderRadialGauge(percent, size, color, isLight) {
    var p = Math.max(0, Math.min(100, Number(percent) || 0));
    var r = (size - 8) / 2;
    var c = 2 * Math.PI * r;
    var off = c - (p / 100) * c;
    var track = isLight ? 'rgba(9,9,11,0.1)' : 'rgba(255,255,255,0.09)';
    var innerTrack = isLight ? 'rgba(9,9,11,0.04)' : 'rgba(255,255,255,0.03)';
    var txt = isLight ? '#09090B' : '#FFFFFF';
    return '<div style="position:relative;width:' + size + 'px;height:' + size + 'px;-webkit-flex-shrink:0;flex-shrink:0">' +
      '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" style="-webkit-transform:rotate(-90deg);transform:rotate(-90deg)">' +
      '<circle cx="' + (size / 2) + '" cy="' + (size / 2) + '" r="' + (r - 5) + '" fill="' + innerTrack + '"></circle>' +
      '<circle cx="' + (size / 2) + '" cy="' + (size / 2) + '" r="' + r + '" fill="none" stroke="' + track + '" stroke-width="5.5"></circle>' +
      '<circle cx="' + (size / 2) + '" cy="' + (size / 2) + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"></circle>' +
      '</svg>' +
      '<div class="mono" style="position:absolute;top:0;right:0;bottom:0;left:0;display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center;-webkit-justify-content:center;justify-content:center;font-size:' + Math.round(size * 0.24) + 'px;font-weight:700;color:' + txt + '">' + p + '%</div>' +
      '</div>';
  }

  function renderDelta(atual, ontem) {
    var a = Number(atual) || 0;
    var o = Number(ontem) || 0;
    var diff = a - o;
    if (o === 0 && a === 0) return '<span class="mono delta-neu">ontem: 0</span>';
    if (diff > 0) return '<span class="mono delta-pos">+' + diff + ' vs ontem</span>';
    return '<span class="mono delta-neu">ontem: ' + o + '</span>';
  }

  function wrapKpiCard(surface, layout, isHero, isRow, accentColor, showAccent, isLight, kStyle, innerHtml) {
    var isHighlight = (kStyle === 'highlight') || isHero;
    if (layout === 'strip' || layout === 'minimal') {
      var cellCls = 'kpi-cell' + (layout === 'strip' ? ' is-strip' : '');
      var extraBg = (kStyle === 'highlight') ? ('background:' + hexToRgba(accentColor, isLight ? 0.08 : 0.12) + ';') : '';
      var rowStyle = (isRow && layout !== 'strip') ? '-webkit-box-orient:horizontal;-webkit-flex-direction:row;flex-direction:row;-webkit-box-align:center;-webkit-align-items:center;align-items:center;-webkit-box-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;' : '';
      var stAttr = (extraBg || rowStyle) ? (' style="' + extraBg + rowStyle + '"') : '';
      return '<div class="' + cellCls + '"' + stAttr + '>' + innerHtml + '</div>';
    }
    var washAlpha = isHighlight ? (isLight ? 0.11 : 0.18) : (isLight ? 0.05 : 0.075);
    var washHtml = '<div class="kpi-wash" style="background:linear-gradient(180deg,' + hexToRgba(accentColor, washAlpha) + ' 0%,rgba(0,0,0,0) 100%)"></div>';
    var accHtml = showAccent ? '<div class="kpi-accent" style="background:linear-gradient(90deg,transparent,' + accentColor + ',transparent)"></div>' : '';
    var padStyle = kStyle === 'compact' ? ' style="padding:0.95vh 1.05vw"' : '';
    var hlBorder = (kStyle === 'highlight') ? (' style="border-color:' + hexToRgba(accentColor, isLight ? 0.45 : 0.48) + '"') : '';
    var innerCls = 'kpi-card-inner' + (isHero ? ' is-hero' : '') + (isRow ? ' is-row' : '');
    if (surface === 'bezel') {
      return '<div class="kpi-card-bezel"' + hlBorder + '><div class="' + innerCls + '"' + padStyle + '>' + accHtml + washHtml + innerHtml + '</div></div>';
    }
    var shellCls = surface === 'glass' ? 'kpi-card-glass' : 'kpi-card-flat';
    return '<div class="' + shellCls + '"' + hlBorder + '><div class="' + innerCls + '"' + padStyle + '>' + accHtml + washHtml + innerHtml + '</div></div>';
  }

  function resolveKpiColor(colorMode, autoColor, theme) {
    if (colorMode === 'primary') return theme.primary;
    if (colorMode === 'secondary') return theme.secondary;
    if (colorMode === 'amber') return '#F59E0B';
    if (colorMode === 'neutral') return '#94A3B8';
    return autoColor;
  }

  function renderKpiCard(kSlot, data, compact, layout, isHero, theme, surface, showGlobalAccent) {
    var id = (typeof kSlot === 'string') ? kSlot : kSlot.id;
    var kStyle = (typeof kSlot === 'object' && kSlot.style) ? kSlot.style : 'default';
    var colorMode = (typeof kSlot === 'object' && kSlot.colorMode) ? kSlot.colorMode : 'auto';
    var showMeta = (typeof kSlot === 'object') ? (kSlot.showMeta !== false) : true;
    var customLbl = (typeof kSlot === 'object' && kSlot.customLabel) ? esc(kSlot.customLabel) : '';
    var showAccent = (showGlobalAccent !== false) && ((typeof kSlot !== 'object') || kSlot.accent !== 'none');

    var ds = data.daySummary;
    var sd = data.sevenDays;
    var mo = data.monthly;
    var lt = data.leadTime || { sameDayPct: 0, avgDays: 0, sampleSize: 0 };
    var sla = data.slaRadar || { total: 0, critico: 0, atencao: 0, avgAgeDays: 0 };
    var attTime = data.attendantTime || { teamAvgWaitMin: null, teamAvgRespMin: null, fastestAttendant: null, totalConversations: 0 };
    var sparkEnv = [];
    var sparkRod = [];
    for (var i = 0; i < sd.serieDiaria.length; i++) {
      sparkEnv.push(sd.serieDiaria[i].env);
      sparkRod.push(sd.serieDiaria[i].rod);
    }

    var isStrip = layout === 'strip';
    var isComp = compact || kStyle === 'compact';
    var numCls = 'mono kpi-num' + (isStrip ? ' strip' : isHero ? ' hero' : isComp ? ' compact' : '');

    if (id === 'kpi_enviados') {
      var cEnv = resolveKpiColor(colorMode, theme.primary, theme);
      var lEnv = customLbl || 'Enviados';
      if (isStrip) {
        return wrapKpiCard(surface, layout, isHero, true, cEnv, showAccent, theme.isLight, kStyle,
          '<div><div class="kpi-label"><span class="dot" style="background:' + cEnv + '"></span>' + lEnv + '</div><div class="' + numCls + '">' + ds.totais.env + '</div></div>' + (showMeta ? renderSparkline(sparkEnv, cEnv) : '')
        );
      }
      return wrapKpiCard(surface, layout, isHero, false, cEnv, showAccent, theme.isLight, kStyle,
        '<div class="kpi-top"><span class="kpi-label"><span class="dot" style="background:' + cEnv + '"></span>' + lEnv + '</span>' + (showMeta ? renderSparkline(sparkEnv, cEnv) : '') + '</div><div class="' + numCls + '">' + ds.totais.env + '</div><div class="kpi-foot"><span>Hoje \\u00b7 DT a enviar</span>' + renderDelta(ds.totais.env, ds.comparativoOntem ? ds.comparativoOntem.env : 0) + '</div>'
      );
    }

    if (id === 'kpi_liberados') {
      var cLib = resolveKpiColor(colorMode, theme.secondary, theme);
      var lLib = customLbl || 'Liberados';
      if (isStrip) {
        return wrapKpiCard(surface, layout, isHero, true, cLib, showAccent, theme.isLight, kStyle,
          '<div><div class="kpi-label"><span class="dot" style="background:' + cLib + '"></span>' + lLib + '</div><div class="' + numCls + '">' + ds.totais.lib + '</div></div><span class="mono pill-em">' + ds.totais.taxaLib + '%</span>'
        );
      }
      var barLib = showMeta ? '<div class="bar-track" style="height:6px;margin-bottom:0.55vh"><div class="bar-fill" style="width:' + Math.min(100, ds.totais.taxaLib) + '%;background:linear-gradient(90deg,' + hexToRgba(cLib, 0.7) + ',' + cLib + ')"></div></div>' : '';
      return wrapKpiCard(surface, layout, isHero, false, cLib, showAccent, theme.isLight, kStyle,
        '<div class="kpi-top"><span class="kpi-label"><span class="dot" style="background:' + cLib + '"></span>' + lLib + '</span><span class="mono pill-em">' + ds.totais.taxaLib + '% conv.</span></div><div class="' + numCls + '">' + ds.totais.lib + '</div><div style="position:relative;z-index:2;margin-top:0.65vh">' + barLib + '<div class="kpi-foot" style="margin-top:0"><span>Taxa do dia</span>' + renderDelta(ds.totais.lib, ds.comparativoOntem ? ds.comparativoOntem.lib : 0) + '</div></div>'
      );
    }

    if (id === 'kpi_comecou_ontem') {
      var cRod = resolveKpiColor(colorMode, '#94A3B8', theme);
      var lRod = customLbl || (isStrip ? 'Ontem' : 'Come\\u00e7ou Ontem');
      if (isStrip) {
        return wrapKpiCard(surface, layout, isHero, true, cRod, showAccent, theme.isLight, kStyle,
          '<div><div class="kpi-label"><span class="dot" style="background:' + cRod + '"></span>' + lRod + '</div><div class="' + numCls + '">' + ds.totais.rod + '</div></div>' + (showMeta ? renderSparkline(sparkRod, cRod) : '')
        );
      }
      return wrapKpiCard(surface, layout, isHero, false, cRod, showAccent, theme.isLight, kStyle,
        '<div class="kpi-top"><span class="kpi-label"><span class="dot" style="background:' + cRod + '"></span>' + lRod + '</span>' + (showMeta ? renderSparkline(sparkRod, cRod) : '') + '</div><div class="' + numCls + '">' + ds.totais.rod + '</div><div class="kpi-foot"><span>Rodaram ontem</span>' + renderDelta(ds.totais.rod, ds.comparativoOntem ? ds.comparativoOntem.rod : 0) + '</div>'
      );
    }

    if (id === 'kpi_aguardando') {
      var hasQ = ds.totais.aguardando > 0;
      var qCol = resolveKpiColor(colorMode, hasQ ? '#F59E0B' : theme.secondary, theme);
      var lFila = customLbl || 'Fila Hoje';
      var badge = hasQ ? '<span class="mono pill-am">Em fila</span>' : '<span class="mono pill-em">Zerada</span>';
      if (isStrip) {
        return wrapKpiCard(surface, layout, isHero, true, qCol, showAccent, theme.isLight, kStyle,
          '<div><div class="kpi-label"><span class="dot" style="background:' + qCol + '"></span>' + lFila + '</div><div class="' + numCls + '">' + ds.totais.aguardando + '</div></div>' + badge
        );
      }
      return wrapKpiCard(surface, layout, isHero, false, qCol, showAccent, theme.isLight, kStyle,
        '<div class="kpi-top"><span class="kpi-label"><span class="dot" style="background:' + qCol + '"></span>' + lFila + '</span>' + badge + '</div><div class="' + numCls + '">' + ds.totais.aguardando + '</div><div class="kpi-foot"><span>' + (hasQ ? 'Pendentes hoje' : 'Todos liberados') + '</span><span class="mono delta-neu">' + ds.totais.env + ' env</span></div>'
      );
    }

    if (id === 'kpi_eficiencia_7d') {
      var cEf = resolveKpiColor(colorMode, theme.secondary, theme);
      var lEf = customLbl || 'Efici\\u00eancia 7d';
      return wrapKpiCard(surface, layout, isHero, true, cEf, showAccent, theme.isLight, kStyle,
        '<div style="position:relative;z-index:2;min-width:0"><div class="kpi-label"><span class="dot" style="background:' + cEf + '"></span>' + lEf + '</div><div class="mono wh" style="font-size:' + (isStrip ? '3.2vh' : '4.6vh') + ';font-weight:700;line-height:1;letter-spacing:-0.03em;margin-top:0.65vh">' + sd.totais.lib + '<span class="muted" style="font-size:1.9vh;font-weight:500">/' + sd.totais.env + '</span></div>' + (isStrip ? '' : '<div class="muted" style="margin-top:0.7vh;font-size:1.15vh">Rodou 7d: <strong class="mono wh">' + sd.totais.rod + '</strong></div>') + '</div>' + (showMeta ? renderRadialGauge(sd.totais.taxaLib, isStrip ? 48 : 70, cEf, theme.isLight) : '<span class="mono pill-em">' + sd.totais.taxaLib + '%</span>')
      );
    }

    if (id === 'kpi_ritmo_mes') {
      var cMes = resolveKpiColor(colorMode, theme.primary, theme);
      var lMes = customLbl || (isStrip ? 'M\\u00eas' : 'Ritmo do M\\u00eas');
      if (isStrip) {
        return wrapKpiCard(surface, layout, isHero, true, cMes, showAccent, theme.isLight, kStyle,
          '<div><div class="kpi-label"><span class="dot" style="background:' + cMes + '"></span>' + lMes + '</div><div class="' + numCls + '">' + mo.totais.lib + '</div></div><span class="mono pill-bl">proj. ' + mo.projecao.lib + '</span>'
        );
      }
      return wrapKpiCard(surface, layout, isHero, false, cMes, showAccent, theme.isLight, kStyle,
        '<div class="kpi-top"><span class="kpi-label"><span class="dot" style="background:' + cMes + '"></span>' + lMes + '</span><span class="mono hdr-pill">D' + mo.diasDecorridos + '/' + mo.diasNoMes + '</span></div><div class="' + numCls + '">' + mo.totais.lib + '</div><div class="kpi-foot"><span>' + mo.totais.env + ' env</span><span class="mono pill-bl">proj. ' + mo.projecao.lib + '</span></div>'
      );
    }

    if (id === 'kpi_velocidade_d0') {
      var cD0 = resolveKpiColor(colorMode, theme.secondary, theme);
      var lD0 = customLbl || 'Velocidade D+0';
      if (isStrip) {
        return wrapKpiCard(surface, layout, isHero, true, cD0, showAccent, theme.isLight, kStyle,
          '<div><div class="kpi-label"><span class="dot" style="background:' + cD0 + '"></span>' + lD0 + '</div><div class="' + numCls + '">' + lt.sameDayPct + '<span class="muted" style="font-size:1.8vh">%</span></div></div><span class="mono pill-em">' + lt.avgDays + 'd m\\u00e9dia</span>'
        );
      }
      var barD0 = showMeta ? '<div class="bar-track" style="height:6px;margin-bottom:0.55vh"><div class="bar-fill" style="width:' + Math.min(100, lt.sameDayPct) + '%;background:linear-gradient(90deg,' + hexToRgba(cD0, 0.7) + ',' + cD0 + ')"></div></div>' : '';
      return wrapKpiCard(surface, layout, isHero, false, cD0, showAccent, theme.isLight, kStyle,
        '<div class="kpi-top"><span class="kpi-label"><span class="dot" style="background:' + cD0 + '"></span>' + lD0 + '</span><span class="mono pill-em">m\\u00e9dia ' + lt.avgDays + 'd</span></div><div class="' + numCls + '">' + lt.sameDayPct + '<span class="muted" style="font-size:2.6vh;font-weight:500">%</span></div><div style="position:relative;z-index:2;margin-top:0.65vh">' + barD0 + '<div class="kpi-foot" style="margin-top:0"><span>Liberados no mesmo dia</span><span class="mono delta-neu">30d \\u00b7 ' + (lt.sampleSize || 0) + ' lib</span></div></div>'
      );
    }

    if (id === 'kpi_sla_aberto') {
      var sCol = resolveKpiColor(colorMode, sla.critico > 0 ? '#F59E0B' : theme.secondary, theme);
      var lSla = customLbl || 'SLA Global';
      var critTag = sla.critico > 0 ? '<span class="mono pill-am">' + sla.critico + ' &gt;72h</span>' : '<span class="mono pill-em">Em dia</span>';
      if (isStrip) {
        return wrapKpiCard(surface, layout, isHero, true, sCol, showAccent, theme.isLight, kStyle,
          '<div><div class="kpi-label"><span class="dot" style="background:' + sCol + '"></span>' + lSla + '</div><div class="' + numCls + '">' + sla.total + '</div></div>' + critTag
        );
      }
      return wrapKpiCard(surface, layout, isHero, false, sCol, showAccent, theme.isLight, kStyle,
        '<div class="kpi-top"><span class="kpi-label"><span class="dot" style="background:' + sCol + '"></span>' + lSla + '</span>' + critTag + '</div><div class="' + numCls + '">' + sla.total + '</div><div class="kpi-foot"><span>m\\u00e9dia ' + sla.avgAgeDays + 'd espera</span><span class="mono delta-neu">' + sla.atencao + ' em 1-2d</span></div>'
      );
    }

    if (id === 'kpi_tempo_medio') {
      var wMin = attTime.teamAvgWaitMin;
      var autoTm = (wMin !== null && wMin <= 12) ? theme.secondary : (wMin !== null && wMin > 30) ? '#F59E0B' : theme.primary;
      var cTm = resolveKpiColor(colorMode, autoTm, theme);
      var lTm = customLbl || 'Tempo M\\u00e9dio';
      var fastTag = attTime.fastestAttendant ? ('<span class="mono pill-em">' + esc(attTime.fastestAttendant.nome) + ' ' + formatMinDur(attTime.fastestAttendant.avgWaitMin) + '</span>') : '<span class="mono hdr-pill">DataCrazy</span>';
      if (isStrip) {
        return wrapKpiCard(surface, layout, isHero, true, cTm, showAccent, theme.isLight, kStyle,
          '<div><div class="kpi-label"><span class="dot" style="background:' + cTm + '"></span>' + lTm + '</div><div class="' + numCls + '">' + formatMinDur(wMin) + '</div></div>' + fastTag
        );
      }
      return wrapKpiCard(surface, layout, isHero, false, cTm, showAccent, theme.isLight, kStyle,
        '<div class="kpi-top"><span class="kpi-label"><span class="dot" style="background:' + cTm + '"></span>' + lTm + '</span>' + fastTag + '</div><div class="' + numCls + '">' + formatMinDur(wMin) + '</div><div class="kpi-foot"><span>1\\u00ba atendimento equipe</span><span class="mono delta-neu">resp. ' + formatMinDur(attTime.teamAvgRespMin) + '</span></div>'
      );
    }

    return '';
  }

  function wrapPanel(surface, accent, variant, innerHtml, showGlobalAccent) {
    var hasAcc = (showGlobalAccent !== false && accent && accent !== 'none');
    var accHtml = hasAcc ? '<div class="card-accent acc-brand"></div><div class="card-top-sheen"></div>' : '';
    var varCls = variant === 'compact' ? ' var-compact' : variant === 'expanded' ? ' var-expanded' : '';
    if (surface === 'bezel') {
      return '<div class="card-bezel"><div class="card-inner' + varCls + '">' + accHtml + innerHtml + '</div></div>';
    }
    var outerCls = surface === 'glass' ? 'card-glass' : 'card-flat';
    return '<div class="' + outerCls + '"><div class="card-inner' + varCls + '">' + accHtml + innerHtml + '</div></div>';
  }

  function renderPanelHdr(title, subtitle, rightHtml) {
    return '<div class="card-hdr"><div class="card-hdr-left"><span class="hdr-pip"></span><div style="min-width:0"><h2 class="card-title">' + title + '</h2>' + (subtitle ? '<div class="card-sub mono">' + subtitle + '</div>' : '') + '</div></div>' + (rightHtml || '') + '</div>';
  }

  function renderPanel(slot, data, surface, theme, showGlobalAccent, isHalfHeight) {
    var id = slot.id;
    var variant = slot.variant || 'default';
    var accent = (showGlobalAccent !== false && slot.accent !== 'none') ? 'brand' : 'none';
    var isCompact = variant === 'compact';
    var isExpanded = variant === 'expanded';
    var halfH = Boolean(isHalfHeight);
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
    var attTime = data.attendantTime || { teamAvgWaitMin: null, teamAvgRespMin: null, totalConversations: 0, attendants: [] };
    var i, rows, maxV, pct, barColor;

    if (id === 'panel_tempo_atendentes') {
      var atList = (attTime.attendants || []).slice(0, halfH ? 4 : (isCompact ? 5 : 6));
      maxV = 15;
      for (i = 0; i < atList.length; i++) {
        if (atList[i].avgWaitMin !== null && atList[i].avgWaitMin > maxV) maxV = atList[i].avgWaitMin;
      }
      var tHtml = '';
      if (!atList.length) {
        tHtml = '<div class="empty-state"><div class="wh" style="font-size:1.6vh">Sem conversas recentes</div><div class="muted" style="font-size:1.2vh;margin-top:0.3vh">Aguardando atendimentos no DataCrazy</div></div>';
      } else {
        tHtml = '<div class="metric-stack">';
        for (i = 0; i < atList.length; i++) {
          var atItem = atList[i];
          var wv = atItem.avgWaitMin;
          var wBarPct = wv !== null ? Math.max(8, Math.min(100, Math.round((wv / maxV) * 100))) : 0;
          var tCol = (wv === null) ? '#71717A' : (wv <= 12) ? theme.secondary : (wv <= 30) ? theme.primary : '#F59E0B';
          var tPill = (wv === null) ? 'metric-pct-pill' : (wv <= 12) ? 'pill-em' : (wv <= 30) ? 'pill-bl' : 'pill-am';
          var isFast = (i === 0 && wv !== null);
          var subMeta = 'Resp. ' + formatMinDur(atItem.avgRespMin) + ' \\u00b7 ' + atItem.activeChats + ' chats' + (atItem.pendingChats > 0 ? (' (' + atItem.pendingChats + ' pend.)') : '');
          tHtml += '<div class="metric-tile">' +
            '<div class="metric-row" style="margin-bottom:0.4vh">' +
            '<span class="metric-name"><span class="mono rank-badge' + (isFast ? ' leader' : '') + '">' + (i + 1) + '</span><span class="wh">' + esc(atItem.nome) + '</span>' + (isFast ? '<span class="mono leader-tag">R\\u00c1PIDO</span>' : '') + '</span>' +
            '<span class="metric-right"><span class="mono muted" style="font-size:1.15vh;margin-right:0.5vw">' + subMeta + '</span><span class="mono ' + tPill + '">' + formatMinDur(wv) + '</span></span>' +
            '</div>' +
            '<div class="bar-track" style="height:7px"><div class="bar-fill" style="width:' + wBarPct + '%;background:' + tCol + '"></div></div>' +
            '</div>';
        }
        tHtml += '</div>';
      }
      var tHdrRight = '<span class="mono pill-bl">M\\u00e9dia ' + formatMinDur(attTime.teamAvgWaitMin) + '</span>';
      return wrapPanel(surface, accent, variant,
        renderPanelHdr('Tempo M\\u00e9dio \\u00b7 Atendentes', '1\\u00ba atendimento e resposta (DataCrazy)', tHdrRight) +
        '<div class="card-body">' + tHtml + '</div>'
      );
    }

    if (id === 'panel_regioes') {
      var topRegIdx = -1;
      var topRegVal = 0;
      for (i = 0; i < ds.porRegiao.length; i++) {
        var rv = ds.porRegiao[i].lib * 1000 + ds.porRegiao[i].env;
        if (rv > topRegVal && ds.porRegiao[i].rotulo !== 'Sem regi\\u00e3o') {
          topRegVal = rv;
          topRegIdx = i;
        }
      }
      rows = '';
      for (i = 0; i < ds.porRegiao.length; i++) {
        var r = ds.porRegiao[i];
        pct = r.env > 0 ? Math.round((r.lib / r.env) * 100) : 0;
        var active = r.env > 0 || r.lib > 0 || r.rod > 0;
        var isTopReg = i === topRegIdx && active;
        barColor = pct >= 70 ? theme.secondary : theme.primary;
        var rowCls = isTopReg ? ' class="tbl-row-top"' : (!active ? ' class="tbl-row-dim"' : '');
        rows += '<tr' + rowCls + '>' +
          '<td class="tl' + (isTopReg ? ' wh' : active ? '' : ' muted') + '">' + (isTopReg ? '<span class="dot" style="background:' + theme.primary + '"></span>' : '') + esc(r.rotulo) + '</td>' +
          '<td class="mono ' + (r.env ? 'wh' : 'dim') + '">' + r.env + '</td>' +
          '<td class="mono ' + (r.lib ? 'em' : 'dim') + '">' + r.lib + '</td>' +
          '<td class="mono ' + (r.rod ? '' : 'dim') + '">' + r.rod + '</td>' +
          '<td class="tr"><span class="conv-cell"><span class="conv-bar"><span class="bar-fill" style="display:block;width:' + pct + '%;background:' + barColor + '"></span></span><span class="mono conv-pct' + (pct >= 70 ? ' em' : '') + '">' + (r.env ? pct + '%' : '\\u2014') + '</span></span></td>' +
          '</tr>';
      }
      rows += '<tr class="tot-row"><td class="tl">Total Geral</td><td class="mono">' + ds.totais.env + '</td><td class="mono em">' + ds.totais.lib + '</td><td class="mono">' + ds.totais.rod + '</td><td class="tr"><span class="mono pill-em">' + ds.totais.taxaLib + '%</span></td></tr>';
      return wrapPanel(surface, accent, variant,
        renderPanelHdr('Por Regi\\u00e3o', '', '<span class="mono hdr-pill">Hoje · ' + ds.totais.env + ' env</span>') +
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
        var isAtActive = a.env > 0 || a.lib > 0 || a.rod > 0;
        var isLeader = i === 0 && hasAt && !isOutros;
        barColor = pct >= 70 ? theme.secondary : theme.primary;
        var atRowCls = isLeader ? ' class="tbl-row-leader"' : (!isAtActive ? ' class="tbl-row-dim"' : '');
        rows += '<tr' + atRowCls + '>' +
          '<td class="tl"><span class="mono rank-badge' + (isLeader ? ' leader' : '') + '">' + (isOutros ? '\\u00b7' : (i + 1)) + '</span><span' + (isLeader ? ' class="wh"' : '') + '>' + esc(a.rotulo) + '</span>' + (isLeader ? '<span class="mono leader-tag">L\\u00cdDER</span>' : '') + '</td>' +
          '<td class="mono ' + (a.env ? 'wh' : 'dim') + '">' + a.env + '</td>' +
          '<td class="mono ' + (a.lib ? 'em' : 'dim') + '">' + a.lib + '</td>' +
          '<td class="mono ' + (a.rod ? '' : 'dim') + '">' + a.rod + '</td>' +
          '<td class="tr"><span class="conv-cell"><span class="conv-bar"><span class="bar-fill" style="display:block;width:' + pct + '%;background:' + barColor + '"></span></span><span class="mono conv-pct' + (pct >= 70 ? ' em' : '') + '">' + (a.env ? pct + '%' : '\\u2014') + '</span></span></td>' +
          '</tr>';
      }
      rows += '<tr class="tot-row"><td class="tl">Total Equipe</td><td class="mono">' + ds.totais.env + '</td><td class="mono em">' + ds.totais.lib + '</td><td class="mono">' + ds.totais.rod + '</td><td class="tr"><span class="mono pill-em">' + ds.totais.taxaLib + '%</span></td></tr>';
      return wrapPanel(surface, accent, variant,
        renderPanelHdr('Por Atendente', '', '<span class="mono hdr-pill">Ranking Hoje</span>') +
        '<div class="card-body"><table class="tv-tbl"><thead><tr><th class="tl">Atendente</th><th>Env</th><th>Lib</th><th>Ontem</th><th class="tr">Conv.</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      );
    }

    if (id === 'panel_fila') {
      var fila = ds.filaAguardando || [];
      var perPage = halfH ? 3 : (isExpanded ? 8 : isCompact ? 4 : 6);
      var totalP = Math.max(1, Math.ceil(fila.length / perPage));
      var curPage = (state.queuePage % totalP) + 1;
      var start = (curPage - 1) * perPage;
      var body = '';
      if (fila.length === 0) {
        body = '<div class="empty-state"><div class="empty-ico">&#10003;</div><div class="wh" style="font-size:1.75vh;font-weight:600">Fila de hoje zerada</div><div class="muted" style="font-size:1.25vh;margin-top:0.35vh">Todos os enviados de hoje j\\u00e1 liberados</div></div>';
      } else {
        body = '<div class="list-stack">';
        for (i = start; i < Math.min(fila.length, start + perPage); i++) {
          var item = fila[i];
          body += '<div class="list-tile"><span class="tile-stripe" style="background:' + theme.primary + '"></span><div class="list-main"><div class="list-name"><span class="mono muted" style="font-size:1.15vh;margin-right:0.45vw">#' + pad2(i + 1) + '</span>' + esc(item.lead_name) + '</div><div class="list-meta">' + esc(item.attendant) + ' \\u00b7 ' + esc(item.regiao) + '</div></div><span class="mono pill-nt" style="font-size:1.05vh">' + esc(item.etapa) + '</span></div>';
        }
        body += '</div>';
      }
      var fBadge = totalP > 1 ? '<span class="mono hdr-pill" style="margin-right:0.4vw">P\\u00e1g ' + curPage + '/' + totalP + '</span>' : '';
      return wrapPanel(surface, accent, variant,
        renderPanelHdr('Fila de Hoje', 'Pendentes aguardando libera\\u00e7\\u00e3o', '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">' + fBadge + '<span class="mono ' + (fila.length > 0 ? 'pill-am' : 'pill-em') + '">' + fila.length + '</span></div>') +
        '<div class="card-body">' + body + '</div>'
      );
    }

    if (id === 'panel_sla_radar') {
      var items = sla.items || [];
      var sp = halfH ? 2 : (isExpanded ? 7 : isCompact ? 3 : 5);
      var stp = Math.max(1, Math.ceil(items.length / sp));
      var sPage = (state.queuePage % stp) + 1;
      var sStart = (sPage - 1) * sp;
      var sBody = '<div class="sla-boxes">' +
        '<div class="sla-box" style="border-top-color:' + theme.secondary + '"><div class="mono sla-box-lbl">Hoje</div><div class="mono sla-box-val em">' + sla.hoje + '</div></div>' +
        '<div class="sla-box" style="border-top-color:' + theme.primary + '"><div class="mono sla-box-lbl">1-2 dias</div><div class="mono sla-box-val bl">' + sla.atencao + '</div></div>' +
        '<div class="sla-box crit"><div class="mono sla-box-lbl">3+ dias</div><div class="mono sla-box-val am">' + sla.critico + '</div></div>' +
        '</div>';
      if (items.length === 0) {
        sBody += '<div class="empty-state"><div class="empty-ico">&#10003;</div><div class="wh" style="font-size:1.6vh">Zero pend\\u00eancias na pipeline</div></div>';
      } else {
        sBody += '<div class="list-stack">';
        for (i = sStart; i < Math.min(items.length, sStart + sp); i++) {
          var si = items[i];
          var stripeCol = si.severity === 'critico' ? '#F59E0B' : si.severity === 'atencao' ? theme.primary : theme.secondary;
          var pill = si.severity === 'critico' ? 'pill-am' : si.severity === 'atencao' ? 'pill-bl' : 'pill-em';
          var ageTxt = si.ageDays === 0 ? 'HOJE' : (si.ageDays + 'd');
          sBody += '<div class="list-tile"><span class="tile-stripe" style="background:' + stripeCol + '"></span><div class="list-main"><div class="list-name">' + esc(si.lead_name) + '</div><div class="list-meta">' + esc(si.attendant) + ' \\u00b7 ' + esc(si.regiao) + ' \\u00b7 ' + esc(si.etapa) + '</div></div><span class="mono ' + pill + '">' + ageTxt + '</span></div>';
        }
        sBody += '</div>';
      }
      var sPagePill = stp > 1 ? '<span class="mono hdr-pill" style="margin-right:0.4vw">' + sPage + '/' + stp + '</span>' : '';
      return wrapPanel(surface, accent, variant,
        renderPanelHdr('Radar de SLA', 'Todas as datas \\u00b7 m\\u00e9dia ' + sla.avgAgeDays + 'd espera', '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">' + sPagePill + '<span class="mono pill-nt">' + sla.total + ' ativos</span></div>') +
        '<div class="card-body">' + sBody + '</div>'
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
      var gradEnv = 'linear-gradient(180deg,' + theme.primary + ',' + hexToRgba(theme.primary, 0.55) + ')';
      var gradLib = 'linear-gradient(180deg,' + theme.secondary + ',' + hexToRgba(theme.secondary, 0.55) + ')';
      var gradRod = theme.isLight ? '#94A3B8' : 'linear-gradient(180deg,#71717A,rgba(113,113,122,0.45))';
      for (i = 0; i < sd.serieDiaria.length; i++) {
        var d = sd.serieDiaria[i];
        var isToday = d.date === data.hoje;
        var rate = d.env > 0 ? Math.round((d.lib / d.env) * 100) : 0;
        var hEnv = Math.max(d.env > 0 ? 7 : 2, Math.round((d.env / maxV) * 84));
        var hLib = Math.max(d.lib > 0 ? 7 : 2, Math.round((d.lib / maxV) * 84));
        var hRod = Math.max(d.rod > 0 ? 7 : 2, Math.round((d.rod / maxV) * 84));
        cols += '<div class="day-col' + (isToday ? ' is-today' : '') + '"><div class="day-bars">' +
          '<div class="bar-wrap"><span class="mono bar-val">' + (d.env || '') + '</span><div class="bar-col" style="height:' + hEnv + '%;background:' + gradEnv + ';opacity:' + (d.env ? 1 : 0.16) + '"></div></div>' +
          '<div class="bar-wrap"><span class="mono bar-val">' + (d.lib || '') + '</span><div class="bar-col" style="height:' + hLib + '%;background:' + gradLib + ';opacity:' + (d.lib ? 1 : 0.16) + '"></div></div>' +
          '<div class="bar-wrap"><span class="mono bar-val">' + (d.rod || '') + '</span><div class="bar-col" style="height:' + hRod + '%;background:' + gradRod + ';opacity:' + (d.rod ? 1 : 0.16) + '"></div></div>' +
          '</div><div class="mono day-lbl' + (isToday ? ' today' : '') + '">' + (isToday ? 'HOJE' : esc(d.label)) + '</div><div class="mono day-rate">' + (d.env > 0 ? rate + '%' : '\\u2014') + '</div></div>';
      }
      var glines = '<div class="bars-gridlines"><div class="bars-gline" style="top:25%"></div><div class="bars-gline" style="top:50%"></div><div class="bars-gline" style="top:75%"></div></div>';
      return wrapPanel(surface, accent, variant,
        renderPanelHdr('\\u00daltimos 7 Dias', sd.totais.env + ' env \\u00b7 ' + sd.totais.lib + ' lib (' + sd.totais.taxaLib + '%) \\u00b7 ' + sd.totais.rod + ' rodou', '<span class="mono hdr-pill"><span style="color:' + theme.primary + '">&#9632;</span> Env &nbsp;<span style="color:' + theme.secondary + '">&#9632;</span> Lib &nbsp;<span style="color:#71717A">&#9632;</span> Rod</span>') +
        '<div class="card-body"><div class="bars-area">' + glines + cols + '</div></div>'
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
        { lbl: 'Enviados', cur: wow.current.env, d: wow.deltaPct.env, col: theme.primary },
        { lbl: 'Liberados', cur: wow.current.lib, d: wow.deltaPct.lib, col: theme.secondary },
        { lbl: 'Rodou', cur: wow.current.rod, d: wow.deltaPct.rod, col: '#94A3B8' }
      ];
      var wCards = '<div class="wow-grid">';
      for (i = 0; i < cards.length; i++) {
        var cc = cards[i];
        var dHtml = cc.d === null ? '' : '<span class="mono ' + (cc.d >= 0 ? 'pill-em' : 'pill-am') + '" style="font-size:0.95vh;margin-left:6px;padding:0.12vh 0.35vw">' + (cc.d >= 0 ? '+' : '') + cc.d + '%</span>';
        wCards += '<div class="wow-card" style="border-top-color:' + cc.col + '"><div class="mono wow-lbl">' + cc.lbl + '</div><div class="mono wow-val">' + cc.cur + dHtml + '</div></div>';
      }
      wCards += '</div>';
      var wCols = '';
      var prevBarCol = theme.isLight ? '#CBD5E1' : '#3F3F46';
      var curBarGrad = 'linear-gradient(180deg,' + theme.primary + ',' + hexToRgba(theme.primary, 0.55) + ')';
      for (i = 0; i < pairs.length; i++) {
        var pp = pairs[i];
        var hPrev = Math.max(pp.anteriorLib > 0 ? 8 : 2, Math.round((pp.anteriorLib / maxV) * 84));
        var hCur = Math.max(pp.atualLib > 0 ? 8 : 2, Math.round((pp.atualLib / maxV) * 84));
        wCols += '<div class="day-col"><div class="day-bars"><div class="bar-wrap"><span class="mono bar-val">' + (pp.anteriorLib || '') + '</span><div class="bar-col" style="height:' + hPrev + '%;background:' + prevBarCol + '"></div></div><div class="bar-wrap"><span class="mono bar-val">' + (pp.atualLib || '') + '</span><div class="bar-col" style="height:' + hCur + '%;background:' + curBarGrad + '"></div></div></div><div class="mono day-lbl">' + esc(pp.dayLabel) + '</div></div>';
      }
      var wGlines = '<div class="bars-gridlines"><div class="bars-gline" style="top:33%"></div><div class="bars-gline" style="top:66%"></div></div>';
      return wrapPanel(surface, accent, variant,
        renderPanelHdr('Semana Atual vs Anterior', 'Comparativo 7 dias (WoW)', '<span class="mono hdr-pill"><span style="color:' + theme.primary + '">&#9632;</span> Atual &nbsp;<span style="color:' + prevBarCol + '">&#9632;</span> Ant.</span>') +
        '<div class="card-body">' + wCards + '<div class="bars-area" style="padding-top:0.2vh">' + wGlines + wCols + '</div></div>'
      );
    }

    if (id === 'panel_subpracas_modal') {
      var subs = (sub.topSubpracas || []).slice(0, halfH ? 4 : (isCompact ? 5 : 6));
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
        var sBar = sItem.taxaLib >= 70 ? theme.secondary : theme.primary;
        sList += '<div class="metric-tile"><div class="metric-row"><span class="metric-name"><span class="mono muted" style="font-size:1.1vh;margin-right:0.45vw">#' + (i + 1) + '</span>' + esc(sItem.subpraca) + '</span><span class="metric-right"><span class="mono wh">' + sItem.lib + '</span><span class="mono metric-pct-pill">' + sItem.taxaLib + '%</span></span></div><div class="bar-track"><div class="bar-fill" style="width:' + wPct + '%;background:linear-gradient(90deg,' + hexToRgba(sBar, 0.7) + ',' + sBar + ')"></div></div></div>';
      }
      sList += '</div>';
      return wrapPanel(surface, accent, variant,
        renderPanelHdr('Subpra\\u00e7as &amp; Modal', '\\u00daltimos 30 dias', '<div>' + mTags + '</div>') +
        '<div class="card-body">' + sList + '</div>'
      );
    }

    if (id === 'panel_funil_etapas') {
      var stages = funnel.slice(0, halfH ? 4 : (isCompact ? 5 : 7));
      maxV = 1;
      var totF = 0;
      for (i = 0; i < funnel.length; i++) totF += funnel[i].count;
      for (i = 0; i < stages.length; i++) if (stages[i].count > maxV) maxV = stages[i].count;
      var fHtml = '<div class="metric-stack">';
      for (i = 0; i < stages.length; i++) {
        var st = stages[i];
        var fp = Math.max(3, Math.round((st.count / maxV) * 100));
        var isLib = String(st.name || '').toLowerCase().indexOf('liberado') >= 0;
        var fBar = isLib ? theme.secondary : theme.primary;
        fHtml += '<div class="metric-tile"><div class="metric-row"><span class="metric-name">' + esc(st.name) + '</span><span class="metric-right"><span class="mono wh">' + st.count + '</span><span class="mono metric-pct-pill">' + st.pct + '%</span></span></div><div class="bar-track"><div class="bar-fill" style="width:' + fp + '%;background:linear-gradient(90deg,' + hexToRgba(fBar, 0.7) + ',' + fBar + ')"></div></div></div>';
      }
      fHtml += '</div>';
      return wrapPanel(surface, accent, variant,
        renderPanelHdr('Funil Pipeline Status', 'Distribui\\u00e7\\u00e3o por etapa', '<span class="mono pill-nt">' + totF + ' neg\\u00f3cios</span>') +
        '<div class="card-body">' + fHtml + '</div>'
      );
    }

    if (id === 'panel_feed_recente') {
      var lim = halfH ? 3 : (isCompact ? 4 : isExpanded ? 8 : 6);
      var evHtml = '<div class="list-stack">';
      for (i = 0; i < Math.min(lim, recent.length); i++) {
        var ev = recent[i];
        var evCol = ev.isLiberadoHoje ? theme.secondary : theme.primary;
        evHtml += '<div class="list-tile"><span class="tile-stripe" style="background:' + evCol + '"></span><div class="list-main"><div class="list-name">' + esc(ev.lead_name) + '</div><div class="list-meta">' + esc(ev.attendant) + ' \\u00b7 ' + esc(ev.regiao) + ' \\u00b7 <span class="wh" style="font-weight:500">' + esc(ev.etapa) + '</span></div></div><span class="mono ' + (ev.isLiberadoHoje ? 'pill-em' : 'hdr-pill') + '">' + formatTimeSP(ev.last_moved_at) + '</span></div>';
      }
      evHtml += '</div>';
      return wrapPanel(surface, accent, variant,
        renderPanelHdr('Movimenta\\u00e7\\u00f5es Recentes', '\\u00daltimos cards atualizados', '<span class="mono pill-em">Ao vivo</span>') +
        '<div class="card-body">' + evHtml + '</div>'
      );
    }

    if (id === 'panel_ifood') {
      var cats = ifood.porCategoria || [];
      var iHtml = '<div class="metric-stack">';
      for (i = 0; i < cats.length; i++) {
        var c = cats[i];
        iHtml += '<div class="metric-tile"><div class="metric-row"><span class="metric-name"><span class="dot" style="background:' + c.cor + '"></span>' + esc(c.categoria) + '</span><span class="metric-right"><span class="mono wh">' + c.count + '</span><span class="mono metric-pct-pill">' + c.pct + '%</span></span></div><div class="bar-track"><div class="bar-fill" style="width:' + Math.max(c.count > 0 ? 3 : 0, c.pct) + '%;background:' + c.cor + '"></div></div></div>';
      }
      iHtml += '</div>';
      return wrapPanel(surface, accent, variant,
        renderPanelHdr('Situa\\u00e7\\u00e3o iFood', '\\u00daltimos ' + ifood.days + ' dias', '<span class="mono pill-nt">' + ifood.total + ' leads</span>') +
        '<div class="card-body">' + iHtml + '</div>'
      );
    }

    if (id === 'panel_mensal') {
      var mRows = [
        { lbl: 'Enviados', v: mo.totais.env, sub: mo.mediaDiaria.env + '/dia', proj: mo.projecao.env, col: theme.primary },
        { lbl: 'Liberados', v: mo.totais.lib, sub: mo.totais.taxaLib + '% conv.', proj: mo.projecao.lib, col: theme.secondary },
        { lbl: 'Rodaram', v: mo.totais.rod, sub: mo.mediaDiaria.rod + '/dia', proj: mo.projecao.rod, col: '#94A3B8' }
      ];
      var mHtml = '<div class="month-rows">';
      for (i = 0; i < mRows.length; i++) {
        var mr = mRows[i];
        var mPct = mr.proj > 0 ? Math.min(100, Math.round((mr.v / mr.proj) * 100)) : 0;
        mHtml += '<div class="month-tile"><span class="tile-stripe" style="background:' + mr.col + '"></span><div class="month-top"><div><div class="kpi-label"><span class="dot" style="background:' + mr.col + '"></span>' + mr.lbl + '</div><div class="mono muted" style="font-size:1.15vh;margin-top:0.35vh">' + mr.sub + '</div></div><div><div class="mono month-val">' + mr.v + '</div><div class="mono muted" style="font-size:1.05vh;text-align:right;margin-top:0.25vh">proj. <strong class="wh">' + mr.proj + '</strong></div></div></div><div class="bar-track" style="height:5px;margin-top:0.75vh"><div class="bar-fill" style="width:' + mPct + '%;background:' + mr.col + '"></div></div></div>';
      }
      mHtml += '</div>';
      return wrapPanel(surface, accent, variant,
        renderPanelHdr('Consolidado do M\\u00eas', esc(mo.monthKey) + ' \\u00b7 Dia ' + mo.diasDecorridos + ' de ' + mo.diasNoMes, renderRadialGauge(mo.totais.taxaLib, halfH ? 36 : 52, theme.secondary, theme.isLight)) +
        '<div class="card-body">' + mHtml + '</div>'
      );
    }

    if (id === 'panel_leadtime') {
      var bks = lt.buckets || [];
      var ltSummary = '<div class="sla-boxes">' +
        '<div class="sla-box" style="border-top-color:' + theme.secondary + '"><div class="mono sla-box-lbl">Mesmo dia</div><div class="mono sla-box-val em">' + lt.sameDayPct + '%</div></div>' +
        '<div class="sla-box" style="border-top-color:' + theme.primary + '"><div class="mono sla-box-lbl">M\\u00e9dia</div><div class="mono sla-box-val">' + lt.avgDays + 'd</div></div>' +
        '<div class="sla-box"><div class="mono sla-box-lbl">Amostras</div><div class="mono sla-box-val">' + lt.sampleSize + '</div></div>' +
        '</div>';
      var lHtml = '<div class="metric-stack">';
      for (i = 0; i < bks.length; i++) {
        var b = bks[i];
        var bCol = i === 0 ? theme.secondary : i === 1 ? theme.primary : i === 2 ? '#94A3B8' : '#71717A';
        var bPillCls = i === 0 ? 'pill-em' : i === 1 ? 'pill-bl' : 'metric-pct-pill';
        lHtml += '<div class="metric-tile"><div class="metric-row"><span class="metric-name"><span class="dot" style="background:' + bCol + '"></span>' + esc(b.label) + '</span><span class="metric-right"><span class="mono wh" style="font-size:1.65vh">' + b.count + '</span><span class="mono ' + bPillCls + '" style="margin-left:0.5vw">' + b.pct + '%</span></span></div><div class="bar-track" style="height:8px"><div class="bar-fill" style="width:' + Math.max(b.count > 0 ? 4 : 0, b.pct) + '%;background:linear-gradient(90deg,' + hexToRgba(bCol, 0.72) + ',' + bCol + ')"></div></div></div>';
      }
      lHtml += '</div>';
      return wrapPanel(surface, accent, variant,
        renderPanelHdr('Velocidade de Libera\\u00e7\\u00e3o', 'Tempo envio \\u2192 liberado (30 dias)', renderRadialGauge(lt.sameDayPct, halfH ? 36 : 54, theme.secondary, theme.isLight)) +
        '<div class="card-body">' + ((isCompact || halfH) ? '' : ltSummary) + lHtml + '</div>'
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
      var emptyCellBg = theme.isLight ? 'rgba(9,9,11,0.06)' : 'rgba(255,255,255,0.045)';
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
            var cellTxt = (theme.isLight && ratio < 0.55) ? '#09090B' : 'rgba(255,255,255,0.95)';
            hmHtml += '<div class="mono hm-cell" style="background:' + bg + ';color:' + cellTxt + '">' + (v > 0 ? v : '') + '</div>';
          }
        }
        hmHtml += '</div></div>';
      }
      hmHtml += '</div>';
      var hmLeg = '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">' +
        '<span class="mono hm-legend" style="margin-right:0.65vw">Menos <span class="hm-swatch" style="background:' + emptyCellBg + '"></span><span class="hm-swatch" style="background:' + hexToRgba(theme.secondary, 0.35) + '"></span><span class="hm-swatch" style="background:' + hexToRgba(theme.secondary, 0.68) + '"></span><span class="hm-swatch" style="background:' + theme.secondary + '"></span> Mais</span>' +
        '<span class="mono pill-em">' + sumHm + ' lib</span></div>';
      return wrapPanel(surface, accent, variant,
        renderPanelHdr('Mapa de Calor \\u00b7 Libera\\u00e7\\u00f5es', '\\u00daltimas 8 semanas', hmLeg) +
        '<div class="card-body">' + hmHtml + '</div>'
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
      root.innerHTML = '<div style="position:relative;z-index:10;margin:auto;text-align:center">' +
        '<img src="/brand/entrego-dark.png" alt="EntreGO" style="height:44px;width:auto;margin:0 auto 20px;display:block" />' +
        '<div class="mono" style="font-size:13px;letter-spacing:0.14em;text-transform:uppercase;color:#A1A1AA">' +
        (state.error ? 'Reconectando \\u00b7 ' + esc(state.error) : 'Carregando painel...') +
        '</div></div>';
      return;
    }

    var cfg = getConfig();
    var theme = getThemeMeta(cfg);
    applyRootClasses(cfg);
    syncAmbientLayer(cfg, theme);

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

    // KPI Block (com suporte completo a largura, cor, estilo e título individual por kpiSlot)
    var kpiHtml = '';
    var kSlots = (cfg.kpiSlots && cfg.kpiSlots.length) ? cfg.kpiSlots : [];
    if (kSlots.length > 0 && cfg.kpiPosition !== 'hidden') {
      var hasCustomSize = false;
      for (var kci = 0; kci < kSlots.length; kci++) {
        if (kSlots[kci].size && kSlots[kci].size !== 'sm') hasCustomSize = true;
      }
      var kCols = '';
      if (hasCustomSize) {
        var colArr = [];
        for (var ksz = 0; ksz < kSlots.length; ksz++) {
          colArr.push(kSlots[ksz].size === 'lg' ? '1.8fr' : kSlots[ksz].size === 'md' ? '1.35fr' : '1fr');
        }
        kCols = colArr.join(' ');
      } else if (cfg.kpiLayout === 'hero-first' && kSlots.length >= 2) {
        var rest = [];
        for (var kr = 1; kr < kSlots.length; kr++) rest.push('1fr');
        kCols = '1.5fr ' + rest.join(' ');
      } else {
        kCols = 'repeat(' + kSlots.length + ',minmax(0,1fr))';
      }
      var kCards = '';
      for (var ki = 0; ki < kSlots.length; ki++) {
        kCards += renderKpiCard(kSlots[ki], data, kSlots.length >= 5, cfg.kpiLayout, cfg.kpiLayout === 'hero-first' && ki === 0, theme, cfg.surfaceStyle, cfg.cardTopAccent);
      }
      var kModeCls = (cfg.kpiLayout === 'strip') ? 'layout-ribbon' : (cfg.kpiLayout === 'minimal') ? 'layout-minimal' : 'layout-cards';
      var kOuterCls = 'kpi-outer ' + kModeCls + ' surf-' + cfg.surfaceStyle + (cfg.kpiPosition === 'bottom' ? ' pos-bottom' : '');
      kpiHtml = '<div class="' + kOuterCls + '"><section class="kpi-grid" style="grid-template-columns:' + kCols + '">' + kCards + '</section></div>';
    }

    // 12-Col Panels Grid (com auto-detecção real de linhas e proteção contra 3ª linha cortada)
    var gridUsage = simulateGridRowsEs5(slots);
    var twoRows = gridUsage.rows > 1 || gridUsage.hasRowSpan2;

    var panelsHtml = '<div class="panels-wrap ' + (twoRows ? 'rows-2' : 'rows-1') + '">';
    for (var pi = 0; pi < slots.length; pi++) {
      var sl = slots[pi];
      var cSpan = sl.colSpan || 4;
      var rSpan = twoRows && sl.rowSpan === 2 ? 2 : 1;
      var isHalfH = Boolean(twoRows && rSpan === 1);
      panelsHtml += '<div class="card-slot span-' + cSpan + ' rspan-' + rSpan + '">' + renderPanel(sl, data, cfg.surfaceStyle, theme, cfg.cardTopAccent, isHalfH) + '</div>';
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

    var bodyCls = 'tv-body density-' + cfg.density + (twoRows ? ' has-two-rows' : '');

    root.innerHTML =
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

  function applyIncomingConfig(rawCfg, isPriority) {
    if (typeof rawCfg === 'string') {
      try { rawCfg = JSON.parse(rawCfg); } catch (e) { return; }
    }
    if (!rawCfg || typeof rawCfg !== 'object') return;
    if (isPriority) {
      state.lastPriorityConfigTs = new Date().getTime();
    }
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

  function fetchTvConfigApiFallback(reqStartTs) {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/api/tv-config?_t=' + (new Date().getTime()), true);
    xhr.timeout = 8000;
    xhr.onreadystatechange = function() {
      if (xhr.readyState !== 4) return;
      if (reqStartTs && reqStartTs < state.lastPriorityConfigTs) return;
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          var res = JSON.parse(xhr.responseText);
          if (res && res.updatedAt) state.lastConfigUpdatedAt = res.updatedAt;
          if (res && res.config) {
            applyIncomingConfig(res.config, false);
          }
        } catch (e) {}
      }
    };
    xhr.send();
  }

  // Consulta direta ao PostgREST do Supabase (zero consumo Vercel, zero cache CDN, ~600 bytes)
  function fetchTvConfigOnly() {
    var reqStartTs = new Date().getTime();
    if (!BOOT.supabaseUrl || !BOOT.supabaseAnonKey) {
      fetchTvConfigApiFallback(reqStartTs);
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
        if (reqStartTs < state.lastPriorityConfigTs) return;
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            var rows = JSON.parse(xhr.responseText);
            var row = (rows && rows.length) ? rows[0] : null;
            if (row && row.config) {
              if (!state.lastConfigUpdatedAt || row.updated_at !== state.lastConfigUpdatedAt) {
                state.lastConfigUpdatedAt = row.updated_at || null;
              }
              applyIncomingConfig(row.config, false);
            }
          } catch (e) {}
        } else {
          fetchTvConfigApiFallback(reqStartTs);
        }
      };
      xhr.onerror = function() { fetchTvConfigApiFallback(reqStartTs); };
      xhr.ontimeout = function() { fetchTvConfigApiFallback(reqStartTs); };
      xhr.send();
    } catch (e) {
      fetchTvConfigApiFallback(reqStartTs);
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
            if (bcCfg) applyIncomingConfig(bcCfg, true);
            else fetchTvConfigOnly();
          } else if (msg.event === 'postgres_changes' || msg.event === 'UPDATE' || msg.event === 'INSERT') {
            var pgData = (msg.payload && msg.payload.data) ? msg.payload.data : msg.payload;
            var pgTable = (pgData && pgData.table) ? pgData.table : '';
            var pgRecord = (pgData && pgData.record) ? pgData.record : null;
            if (pgTable === 'tv_layout_config') {
              if (pgRecord && pgRecord.config) {
                applyIncomingConfig(pgRecord.config, true);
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

  function setCursorHiddenClass(hidden) {
    state.cursorHidden = hidden;
    var root = document.getElementById('tv-root');
    if (!root) return;
    var cur = root.className || '';
    var hasCls = cur.indexOf('cursor-hidden') >= 0;
    if (hidden && !hasCls) {
      root.className = (cur ? cur + ' ' : '') + 'cursor-hidden';
    } else if (!hidden && hasCls) {
      root.className = cur.replace('cursor-hidden', '').replace('  ', ' ').trim();
    }
  }

  function showDockTemporarily() {
    var dock = document.getElementById('tv-dock');
    setCursorHiddenClass(false);
    if (dock) dock.className = 'visible';
    if (state.dockTimer) clearTimeout(state.dockTimer);
    state.dockTimer = setTimeout(function() {
      if (dock) dock.className = '';
      setCursorHiddenClass(true);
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
          applyIncomingConfig(ev.data.config, true);
        }
      };
    }
  } catch (e) {}

  try {
    window.addEventListener('storage', function(ev) {
      if (ev && ev.key === 'entrego_tv_cfg_ping' && ev.newValue) {
        try {
          var ping = JSON.parse(ev.newValue);
          if (ping && ping.config) applyIncomingConfig(ping.config, true);
        } catch (err) {}
      }
    });
  } catch (e) {}

  document.addEventListener('visibilitychange', function() {
    if (!document.hidden) {
      fetchTvConfigOnly();
    }
  });

  function activeSlideHasPagination() {
    if (!state.data) return false;
    var cfg = getConfig();
    var hasSecond = cfg.mode === 'carousel' && cfg.slide2Slots.length > 0;
    var slots = (hasSecond && state.slide === 1) ? cfg.slide2Slots : cfg.slide1Slots;
    for (var i = 0; i < slots.length; i++) {
      var sl = slots[i];
      var v = sl.variant || 'default';
      if (sl.id === 'panel_fila') {
        var fila = (state.data.daySummary && state.data.daySummary.filaAguardando) ? state.data.daySummary.filaAguardando : [];
        var perP = v === 'expanded' ? 8 : v === 'compact' ? 4 : 6;
        if (fila.length > perP) return true;
      } else if (sl.id === 'panel_sla_radar') {
        var items = (state.data.slaRadar && state.data.slaRadar.items) ? state.data.slaRadar.items : [];
        var sp = v === 'expanded' ? 7 : v === 'compact' ? 3 : 5;
        if (items.length > sp) return true;
      }
    }
    return false;
  }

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
    if (!document.hidden && activeSlideHasPagination()) {
      state.queuePage++;
      renderApp();
    }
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
<div id="tv-ambient" class="ambient-layer"></div>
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
