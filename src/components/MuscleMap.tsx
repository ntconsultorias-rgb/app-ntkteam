"use client";

type Props = {
  genero: "m" | "f";
  gruposAtivos: string[];
  className?: string;
};

// Mapeamento de grupo muscular → zonas do SVG
const GRUPO_ZONAS: Record<string, string[]> = {
  "Peito":               ["chest"],
  "Deltóide":            ["sh-f-l", "sh-f-r", "sh-r-l", "sh-r-r"],
  "Deltóide lateral":    ["sh-f-l", "sh-f-r", "sh-r-l", "sh-r-r"],
  "Deltóide anterior":   ["sh-f-l", "sh-f-r"],
  "Bíceps":              ["bi-l", "bi-r"],
  "Tríceps":             ["tri-l", "tri-r"],
  "Abdômen":             ["abs"],
  "Latíssimo":           ["lat-l", "lat-r"],
  "Upper back":          ["trap", "lat-l", "lat-r"],
  "Quadríceps":          ["quad-l", "quad-r"],
  "Posterior de coxa":   ["ham-l", "ham-r"],
  "Glúteo máximo":       ["glute-l", "glute-r"],
  "Glúteo médio":        ["glute-l", "glute-r"],
  "Panturrilha":         ["calf-l", "calf-r"],
};

const ACTIVE_COLOR   = "#f97316";
const BODY_FILL      = "#1e1e1e";
const BODY_STROKE    = "#3a3a3a";
const SW             = 0.6; // strokeWidth

export default function MuscleMap({ genero, gruposAtivos, className }: Props) {
  // Calcular zonas ativas
  const activeZones = new Set<string>();
  gruposAtivos.forEach(g => (GRUPO_ZONAS[g] ?? []).forEach(z => activeZones.add(z)));

  const zc = (id: string) => activeZones.has(id) ? ACTIVE_COLOR : "transparent";
  const zo = (id: string) => activeZones.has(id) ? 0.9 : 0;

  // Proporções por gênero
  const shW  = genero === "m" ? 46 : 40;   // largura do torso superior
  const shX  = genero === "m" ? 27 : 30;   // x do torso superior
  const hipW = genero === "m" ? 42 : 50;   // largura do quadril
  const hipX = genero === "m" ? 29 : 25;   // x do quadril

  // Centros das colunas de perna (frente)
  const fLC = hipX + 9;           // left center
  const fRC = hipX + hipW - 9;    // right center

  // Back view offset = 100
  const B = 100;
  const bHipX = B + hipX;
  const bShX  = B + shX;
  const bLC = bHipX + 9;
  const bRC = bHipX + hipW - 9;

  // Posições dos braços (fixas, independente do gênero)
  const armW   = genero === "m" ? 13 : 11;
  const leftArmX  = 12;
  const rightArmX = 75;

  return (
    <svg viewBox="0 0 200 220" className={className} xmlns="http://www.w3.org/2000/svg">
      {/* Rótulos */}
      <text x="50"  y="214" textAnchor="middle" fontSize="6.5" fill="#555" fontFamily="sans-serif">Frente</text>
      <text x="150" y="214" textAnchor="middle" fontSize="6.5" fill="#555" fontFamily="sans-serif">Costas</text>
      {/* Divisor */}
      <line x1="100" y1="4" x2="100" y2="208" stroke="#2a2a2a" strokeWidth="0.8" strokeDasharray="2,3"/>

      {/* ══════════════ FRENTE ══════════════ */}

      {/* Cabeça */}
      <circle cx="50" cy="14" r="11" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Pescoço */}
      <rect x="45" y="24" width="10" height="7" rx="3" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Torso superior */}
      <rect x={shX} y="29" width={shW} height="28" rx="7" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Caps de ombro */}
      <ellipse cx="23" cy="38" rx="9" ry="8" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      <ellipse cx="77" cy="38" rx="9" ry="8" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Braços superiores */}
      <rect x={leftArmX}  y="33" width={armW} height="30" rx="6" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      <rect x={rightArmX} y="33" width={armW} height="30" rx="6" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Antebraços */}
      <rect x="13" y="62" width="11" height="24" rx="5" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      <rect x="76" y="62" width="11" height="24" rx="5" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Mãos */}
      <rect x="14" y="85" width="9" height="6" rx="3" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      <rect x="77" y="85" width="9" height="6" rx="3" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Torso médio (abdômen) */}
      <rect x="33" y="56" width="34" height="34" rx="5" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Quadril */}
      <rect x={hipX} y="88" width={hipW} height="16" rx="7" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Coxas */}
      <rect x={hipX}          y="101" width="18" height="46" rx="7" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      <rect x={hipX+hipW-18}  y="101" width="18" height="46" rx="7" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Joelhos */}
      <rect x={hipX+1}        y="145" width="16" height="8" rx="4" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      <rect x={hipX+hipW-17}  y="145" width="16" height="8" rx="4" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Panturrilhas */}
      <rect x={hipX+2}        y="152" width="14" height="36" rx="6" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      <rect x={hipX+hipW-16}  y="152" width="14" height="36" rx="6" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Pés */}
      <rect x={hipX-2}        y="185" width="20" height="7" rx="3" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      <rect x={hipX+hipW-18}  y="185" width="20" height="7" rx="3" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>

      {/* ── Zonas musculares FRENTE ── */}
      <ellipse cx="50" cy="41" rx="15" ry="8"   fill={zc("chest")}  opacity={zo("chest")}/>
      <ellipse cx="23" cy="38" rx="8"  ry="7"   fill={zc("sh-f-l")} opacity={zo("sh-f-l")}/>
      <ellipse cx="77" cy="38" rx="8"  ry="7"   fill={zc("sh-f-r")} opacity={zo("sh-f-r")}/>
      <ellipse cx="18.5" cy="50" rx="5" ry="11" fill={zc("bi-l")}   opacity={zo("bi-l")}/>
      <ellipse cx="81.5" cy="50" rx="5" ry="11" fill={zc("bi-r")}   opacity={zo("bi-r")}/>
      <ellipse cx="50" cy="72" rx="11" ry="14"  fill={zc("abs")}    opacity={zo("abs")}/>
      <ellipse cx={fLC} cy="123" rx="8" ry="20" fill={zc("quad-l")} opacity={zo("quad-l")}/>
      <ellipse cx={fRC} cy="123" rx="8" ry="20" fill={zc("quad-r")} opacity={zo("quad-r")}/>
      <ellipse cx={fLC} cy="166" rx="5.5" ry="14" fill={zc("calf-l")} opacity={zo("calf-l")}/>
      <ellipse cx={fRC} cy="166" rx="5.5" ry="14" fill={zc("calf-r")} opacity={zo("calf-r")}/>

      {/* ══════════════ COSTAS ══════════════ */}

      {/* Cabeça */}
      <circle cx="150" cy="14" r="11" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Pescoço */}
      <rect x="145" y="24" width="10" height="7" rx="3" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Torso superior */}
      <rect x={bShX} y="29" width={shW} height="28" rx="7" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Caps de ombro */}
      <ellipse cx="123" cy="38" rx="9" ry="8" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      <ellipse cx="177" cy="38" rx="9" ry="8" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Braços superiores */}
      <rect x={B+leftArmX}  y="33" width={armW} height="30" rx="6" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      <rect x={B+rightArmX} y="33" width={armW} height="30" rx="6" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Antebraços */}
      <rect x="113" y="62" width="11" height="24" rx="5" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      <rect x="176" y="62" width="11" height="24" rx="5" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Mãos */}
      <rect x="114" y="85" width="9" height="6" rx="3" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      <rect x="177" y="85" width="9" height="6" rx="3" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Lombar */}
      <rect x="133" y="56" width="34" height="34" rx="5" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Glúteo/quadril */}
      <rect x={bHipX} y="88" width={hipW} height="22" rx="7" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Coxas */}
      <rect x={bHipX}         y="107" width="18" height="46" rx="7" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      <rect x={bHipX+hipW-18} y="107" width="18" height="46" rx="7" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Joelhos */}
      <rect x={bHipX+1}       y="151" width="16" height="8" rx="4" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      <rect x={bHipX+hipW-17} y="151" width="16" height="8" rx="4" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Panturrilhas */}
      <rect x={bHipX+2}       y="158" width="14" height="36" rx="6" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      <rect x={bHipX+hipW-16} y="158" width="14" height="36" rx="6" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      {/* Pés */}
      <rect x={bHipX-2}       y="191" width="20" height="7" rx="3" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>
      <rect x={bHipX+hipW-18} y="191" width="20" height="7" rx="3" fill={BODY_FILL} stroke={BODY_STROKE} strokeWidth={SW}/>

      {/* ── Zonas musculares COSTAS ── */}
      <ellipse cx="150" cy="37" rx="18" ry="7"   fill={zc("trap")}   opacity={zo("trap")}/>
      <ellipse cx="131" cy="58" rx="10" ry="16"  fill={zc("lat-l")}  opacity={zo("lat-l")}/>
      <ellipse cx="169" cy="58" rx="10" ry="16"  fill={zc("lat-r")}  opacity={zo("lat-r")}/>
      <ellipse cx="123" cy="38" rx="8"  ry="7"   fill={zc("sh-r-l")} opacity={zo("sh-r-l")}/>
      <ellipse cx="177" cy="38" rx="8"  ry="7"   fill={zc("sh-r-r")} opacity={zo("sh-r-r")}/>
      <ellipse cx="118.5" cy="50" rx="5" ry="11" fill={zc("tri-l")}  opacity={zo("tri-l")}/>
      <ellipse cx="181.5" cy="50" rx="5" ry="11" fill={zc("tri-r")}  opacity={zo("tri-r")}/>
      <ellipse cx={bLC} cy="98"  rx="10" ry="10" fill={zc("glute-l")} opacity={zo("glute-l")}/>
      <ellipse cx={bRC} cy="98"  rx="10" ry="10" fill={zc("glute-r")} opacity={zo("glute-r")}/>
      <ellipse cx={bLC} cy="129" rx="8"  ry="20" fill={zc("ham-l")}  opacity={zo("ham-l")}/>
      <ellipse cx={bRC} cy="129" rx="8"  ry="20" fill={zc("ham-r")}  opacity={zo("ham-r")}/>
      <ellipse cx={bLC} cy="172" rx="5.5" ry="14" fill={zc("calf-l")} opacity={zo("calf-l")}/>
      <ellipse cx={bRC} cy="172" rx="5.5" ry="14" fill={zc("calf-r")} opacity={zo("calf-r")}/>
    </svg>
  );
}
