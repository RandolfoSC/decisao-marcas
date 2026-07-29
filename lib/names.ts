export type BrandName = {
  id: string;
  name: string;
  desc: string;
  tags: [string, string];
};

// Fonte da verdade dos 38 nomes. IMUTÁVEL — a Fase 2 nunca edita este array;
// alterações viram "Novas Propostas" no Firestore.
export const NAMES: BrandName[] = [
  { id: "tatica",      name: "Tática Projetos",        desc: "Planejamento rigoroso e ação rápida para resolver problemas.",      tags: ["Estratégia", "Agilidade"] },
  { id: "triade",      name: "Tríade Engenharia",      desc: "O triângulo do Fogo. Base geométrica inquebrável.",                  tags: ["Geometria", "Prevenção"] },
  { id: "aresta",      name: "Aresta Projetos",        desc: "A linha de intersecção exata. Altamente técnico e afiado.",          tags: ["Precisão", "Geometria"] },
  { id: "trama",       name: "Trama Engenharia",       desc: "Entrelaçamento do aço nas fundações (malha).",                        tags: ["Estrutura", "Identidade Visual"] },
  { id: "forja",       name: "Forja Engenharia",       desc: "Calor extremo moldando o aço. Força inquebrável.",                   tags: ["Domínio Térmico", "Metalurgia"] },
  { id: "metrica",     name: "Métrica Engenharia",     desc: "Dimensionamento de hidrantes e cargas. Ciência exata.",              tags: ["Cálculo", "Norma Técnica"] },
  { id: "dominio",     name: "Domínio Projetos",       desc: "Autoridade absoluta sobre os riscos do próprio negócio.",            tags: ["Autoridade", "Gestão de Risco"] },
  { id: "liga",        name: "Liga Projetos",          desc: "Mistura de metais formando proteção intransponível.",                tags: ["Metalurgia", "Sinergia"] },
  { id: "acurata",     name: "Acurata Engenharia",     desc: "Feito com exatidão e precisão cirúrgica.",                            tags: ["Precisão", "Raiz Latina"] },
  { id: "centelha",    name: "Centelha Engenharia",    desc: "A origem do fogo e a solução inteligente.",                           tags: ["Domínio Térmico", "Sonoridade"] },
  { id: "ascua",       name: "Áscua Engenharia",       desc: "Brasa viva. Impacto sonoro, conceito de vanguarda.",                 tags: ["Domínio Térmico", "Vanguarda"] },
  { id: "codigo",      name: "Código Projetos",        desc: "Normativas e aprovação de laudos. Tecnológico.",                      tags: ["Norma Técnica", "Tecnologia"] },
  { id: "contraforte", name: "Contraforte Engenharia", desc: "A estrutura que impede de ruir, segura a pressão.",                  tags: ["Estrutura", "Resistência"] },
  { id: "tensa",       name: "Tensa Projetos",         desc: "Tensão (força mecânica). Ritmo acelerado de obras.",                 tags: ["Cálculo", "Ritmo Comercial"] },
  { id: "ignata",      name: "Ignata Projetos",        desc: "Ignição + Inata. Sonoridade de grandes multinacionais.",             tags: ["Neologismo", "Corporativo"] },
  { id: "guard",       name: "Guard Engenharia",       desc: "Eles guardam e protegem a estrutura.",                                tags: ["Proteção", "Inglês Direto"] },
  { id: "shield",      name: "Shield Engenharia",      desc: "Proteção máxima e blindagem de negócios inflamáveis.",               tags: ["Proteção", "Blindagem"] },
  { id: "core",        name: "Core Engenharia",        desc: "Cuida da parte mais vital do projeto.",                               tags: ["Núcleo", "Inglês Direto"] },
  { id: "ignis",       name: "Ignis Engenharia",       desc: "Fogo em latim. Curto e altamente corporativo.",                       tags: ["Raiz Latina", "Domínio Térmico"] },
  { id: "nexo",        name: "Nexo Engenharia",        desc: "Conecta o risco de incêndio à solução ágil.",                        tags: ["Conexão", "Agilidade"] },
  { id: "redline",     name: "Redline Engenharia",     desc: "O limite de segurança que não pode ser cruzado.",                    tags: ["Compliance", "Modernidade"] },
  { id: "pyros",       name: "Pyros Engenharia",       desc: "Raiz grega. Especialização científica térmica.",                      tags: ["Raiz Grega", "Ciência Térmica"] },
  { id: "ignea",       name: "Ígnea Engenharia",       desc: "Rocha formada pelo calor, base de fundação profunda.",               tags: ["Geologia", "Fundações"] },
  { id: "vertix",      name: "Vertix",                 desc: "Ponto de encontro, o topo. Agilidade técnica.",                       tags: ["Neologismo", "Tecnologia"] },
  { id: "aegis",       name: "Aegis Engenharia",       desc: "O escudo definitivo. Proteção máxima de patrimônio.",                tags: ["Mitologia", "Proteção"] },
  { id: "cerne",       name: "Cerne Engenharia",       desc: "O núcleo do projeto, parte mais densa e resistente.",                tags: ["Núcleo", "Resistência"] },
  { id: "lastro",      name: "Lastro Projetos",        desc: "Peso, garantia, base sólida para fechar negócios.",                  tags: ["Solidez", "Garantia"] },
  { id: "calibre",     name: "Calibre Engenharia",     desc: "Dimensionamento exato e capacidade técnica.",                         tags: ["Precisão", "Capacidade Técnica"] },
  { id: "gabarito",    name: "Gabarito Projetos",      desc: "O molde, a medida perfeita. Nenhuma margem de erro.",                tags: ["Medida Exata", "Norma Técnica"] },
  { id: "atrio",       name: "Átrio Engenharia",       desc: "O pátio central clássico onde ficava o fogo sagrado.",               tags: ["Clássico", "Domínio Térmico"] },
  { id: "valencia",    name: "Valência Engenharia",    desc: "Poder de combinação de elementos. Força física.",                    tags: ["Física", "Sinergia"] },
  { id: "matriz",      name: "Matriz Projetos",        desc: "O ponto de origem de onde toda estrutura se sustenta.",              tags: ["Origem", "Estrutura"] },
  { id: "prisma",      name: "Prisma Engenharia",      desc: "Precisão óptica, modernidade e inteligência espacial.",              tags: ["Precisão", "Modernidade"] },
  { id: "baluarte",    name: "Baluarte Engenharia",    desc: "A parte mais projetada e resistente de uma defesa.",                 tags: ["Defesa", "Solidez"] },
  { id: "platina",     name: "Platina Engenharia",     desc: "Metal de alto ponto de fusão, resistência extrema.",                 tags: ["Metalurgia", "Ponto de Fusão"] },
  { id: "lito",        name: "Lito Projetos",          desc: "A pedra/rocha. Fundação incombustível e moderna.",                   tags: ["Geologia", "Incombustível"] },
  { id: "vetor",       name: "Vetor Engenharia",       desc: "Direção, sentido e força exata.",                                     tags: ["Cálculo", "Direção"] },
  { id: "no",          name: "Nó Engenharia",          desc: "Intersecção onde forças se anulam e mantêm tudo de pé.",             tags: ["Estrutura", "Equilíbrio de Forças"] },
];

export const byId = (id: string) => NAMES.find((n) => n.id === id);

/**
 * CURADORIA — os 8 finalistas da cerimônia.
 * Critério: equilíbrio entre estrutura, proteção e domínio térmico,
 * sonoridade forte em PT-BR e alta chance de registro.
 * ⚠️ Antes da reunião, valide cada um no INPI (classe 42), Registro.br
 * e Junta Comercial do TO. Troque os ids aqui se algum cair na verificação.
 */
export const FINALIST_IDS = [
  "tatica",   // confiança, planejamento rigoroso e ação rápida
  "triade",   // triângulo do fogo — base inquebrável
  "forja",    // calor extremo dominado para moldar o aço
  "metrica",  // ciência exata, fonética forte
  "ascua",    // brasa viva — marca-conceito de vanguarda
  "guard",    // curto e direto: guardam e protegem a estrutura
  "redline",  // linha vermelha — limite de segurança
  "pyros",    // raiz grega do fogo, especialização científica
] as const;

export const FINALISTS: BrandName[] = FINALIST_IDS.map((id) => byId(id)!);

/** Total de duelos da cerimônia (8 nomes → 7 duelos). */
export const TOTAL_DUELS = FINALISTS.length - 1;

/** Chave do torneio salvo localmente (mudar junto com FINALIST_IDS invalida caches antigos). */
export const TOURNAMENT_STORAGE_KEY = "dm_tournament_v3_finalists";

/**
 * Motor de Comparação — gera a frase técnica curta do duelo.
 * Determinístico (sem aleatoriedade) para não distrair: mesma dupla, mesma frase.
 */
export function compareDuel(a: BrandName, b: BrandName): string {
  const shared = a.tags.find((t) => b.tags.includes(t));
  if (shared) {
    const restA = a.tags.find((t) => t !== shared);
    const restB = b.tags.find((t) => t !== shared);
    return `Ambos disputam o território de ${shared} — o desempate está entre ${restA} e ${restB}.`;
  }
  return `Confronto de eixos: ${a.tags[0]} + ${a.tags[1]} contra ${b.tags[0]} + ${b.tags[1]}.`;
}
