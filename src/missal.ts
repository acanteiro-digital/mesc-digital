/**
 * Páginas do Missal Romano (Brasil, 3ª edição típica, 2023) para cada Missa.
 * A numeração é a impressa no livro. Só páginas e títulos: os textos das
 * orações têm direitos autorais e não entram no site.
 */
import type { Celebracao, DiaLiturgico } from "./calendario";
import { COMUNS, type Comum } from "./santos";

export interface Pagina {
  nome: string;
  pagina: number;
}

export interface Formulario {
  /** Nome da Missa quando o dia tem mais de uma, como Vigília e Dia. */
  nome: string;
  /** Antífonas, coleta, sobre as oferendas e depois da comunhão. */
  proprio: Pagina;
  /** De onde tirar as orações que o próprio não traz. */
  complementos: Pagina[];
  prefacios: Pagina[];
  /** O dia exige este prefácio, então não cabem Orações com prefácio invariável. */
  prefacioDoDia: boolean;
  gloria: boolean;
  creio: boolean;
  bencaos: Pagina[];
  notas: string[];
}

const p = (nome: string, pagina: number): Pagina => ({ nome, pagina });

// Índice dos prefácios, p. 1259-1261
const ADVENTO_I = [p("Advento I", 451), p("Advento IA", 452)];
const ADVENTO_II = [p("Advento II", 453), p("Advento IIA", 454)];
const NATAL = [p("Natal I", 455), p("Natal II", 456), p("Natal III", 457)];
const EPIFANIA = [p("Epifania", 458)];
const QUARESMA = [
  p("Quaresma I", 459),
  p("Quaresma II", 460),
  p("Quaresma III", 461),
  p("Quaresma IV", 462),
  p("Quaresma V", 463),
];
const PAIXAO_I = [p("Paixão I", 464)];
const PAIXAO_II = [p("Paixão II", 465)];
const PASCOA = [
  p("Páscoa I", 466),
  p("Páscoa II", 467),
  p("Páscoa III", 468),
  p("Páscoa IV", 469),
  p("Páscoa V", 470),
];
const ASCENSAO = [p("Ascensão I", 471), p("Ascensão II", 472)];
const DOMINGOS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"].map((r, i) =>
  p(`Domingos do Tempo Comum ${r}`, 474 + i),
);
const COMUM = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"].map((r, i) => p(`Comum ${r}`, 509 + i));
const MARIA = ["I", "II", "III", "IV", "V"].map((r, i) => p(`Virgem Maria ${r}`, 493 + i));
const APOSTOLOS = [p("Apóstolos I", 498), p("Apóstolos II", 499)];
const SANTOS = [p("Santos I", 500), p("Santos II", 501)];
const MARTIRES = [p("Mártires I", 502), p("Mártires II", 503)];
const PASTORES = [p("Pastores I", 504), p("Pastores II", 505)];
const DOUTORES = [p("Doutores da Igreja I", 506), p("Doutores da Igreja II", 507)];
const VIRGENS = [p("Virgens e religiosos", 508)];
const DEFUNTOS = ["I", "II", "III", "IV", "V"].map((r, i) => p(`Defuntos ${r}`, 518 + i));

// Bênçãos solenes, p. 578-588
const B = {
  advento: p("Bênção solene do Advento", 578),
  natal: p("Bênção solene do Natal", 579),
  ano: p("Bênção solene do início do ano", 579),
  epifania: p("Bênção solene da Epifania", 580),
  paixao: p("Bênção solene da Paixão", 580),
  pascoa: p("Bênção solene do Tempo Pascal", 581),
  ascensao: p("Bênção solene da Ascensão", 581),
  espirito: p("Bênção solene do Espírito Santo", 582),
  maria: p("Bênção solene da Virgem Maria", 585),
  pedroPaulo: p("Bênção solene de São Pedro e São Paulo", 586),
  apostolos: p("Bênção solene dos Apóstolos", 586),
  santos: p("Bênção solene de Todos os Santos", 587),
  dedicacao: p("Bênção solene da Dedicação de Igreja", 588),
  defuntos: p("Bênção solene pelos fiéis defuntos", 588),
};
const BENCAOS_COMUM = [
  p("Tempo Comum I, II ou III", 583),
  p("Tempo Comum IV ou V", 584),
  p("Tempo Comum VI", 585),
];

const EM_COMUNHAO = "Se o padre usar a Oração Eucarística I, há um “Em comunhão” próprio na p. 526.";
const AJOELHAR = "No Creio, todos se ajoelham às palavras “E se encarnou”.";

function f(proprio: number | Pagina, prefacios: Pagina[], extra: Partial<Formulario> = {}): Formulario {
  return {
    nome: "",
    proprio: typeof proprio === "number" ? p("Próprio da Missa", proprio) : proprio,
    complementos: [],
    prefacios,
    prefacioDoDia: true,
    gloria: false,
    creio: false,
    bencaos: [],
    notas: [],
    ...extra,
  };
}

const GC = { gloria: true, creio: true };

// Página de cada formulário: índice pelo dia da semana (0 = domingo)
const ADVENTO_PAG: Record<number, number[]> = {
  1: [96, 97, 98, 99, 100, 101, 102],
  2: [103, 104, 105, 106, 107, 108, 109],
  3: [110, 111, 112, 113, 114, 115],
  4: [116],
};
const QUARESMA_PAG: Record<number, number[]> = {
  1: [170, 172, 173, 174, 175, 176, 177],
  2: [178, 180, 181, 182, 183, 184, 185],
  3: [186, 189, 190, 191, 192, 193, 194],
  4: [195, 198, 199, 200, 201, 202, 203],
  5: [204, 207, 209, 210, 211, 212, 214],
};
const PASCOA_PAG: Record<number, number[]> = {
  1: [313, 315, 316, 317, 318, 319, 320],
  2: [321, 323, 324, 325, 326, 327, 328],
  3: [330, 331, 332, 333, 334, 335, 336],
  4: [337, 338, 339, 340, 341, 342, 343],
  5: [344, 345, 346, 347, 348, 349, 350],
  6: [351, 352, 353, 354, 360, 361, 363],
  7: [365, 366, 367, 368, 369, 370, 371],
};
/** Prefácio próprio de cada domingo da Quaresma, impresso junto da Missa. */
const QUARESMA_DOMINGO = [
  p("A tentação do Senhor (Quaresma VI)", 170),
  p("A transfiguração do Senhor (Quaresma VII)", 178),
  p("A Samaritana (Quaresma VIII)", 187),
  p("O cego de nascença (Quaresma IX)", 196),
  p("Lázaro (Quaresma X)", 204),
];

const NATAL_FERIA = [0, 146, 148, 150, 152, 154, 156];

/** Formulários da celebração do Próprio do Tempo. */
function doTempo(dia: DiaLiturgico): Formulario[] {
  const { doTempo: c, tempo, semana, diaDaSemana: d } = dia;
  const domingo = d === 0;

  switch (c.id) {
    case "natal": {
      const comum = { ...GC, notas: [AJOELHAR, EM_COMUNHAO] };
      const noite = [NATAL[0]!];
      return [
        f(126, NATAL, { ...comum, nome: "Vigília", bencaos: [p("Bênção solene", 127), B.natal] }),
        f(128, noite, {
          ...comum,
          nome: "Noite",
          bencaos: [p("Bênção solene", 129), B.natal],
          notas: [...comum.notas, "O Anúncio do Natal, antes da Missa, está na p. 1216."],
        }),
        f(130, NATAL, { ...comum, nome: "Aurora", bencaos: [p("Bênção solene", 131), B.natal] }),
        f(132, NATAL, { ...comum, nome: "Dia", bencaos: [p("Bênção solene", 133), B.natal] }),
      ];
    }
    case "sagrada-familia":
      return [f(134, NATAL, { gloria: true, creio: domingo, bencaos: [B.natal], notas: [EM_COMUNHAO] })];
    case "mae-de-deus":
      return [f(138, [MARIA[0]!], { ...GC, bencaos: [p("Bênção solene", 139), B.ano], notas: [EM_COMUNHAO] })];
    case "epifania":
      return [
        f(142, EPIFANIA, { ...GC, nome: "Vigília", bencaos: [p("Bênção solene", 143), B.epifania] }),
        f(144, EPIFANIA, {
          ...GC,
          nome: "Dia",
          bencaos: [p("Bênção solene", 145), B.epifania],
          notas: [EM_COMUNHAO, "O anúncio das festas móveis do ano está na p. 1219."],
        }),
      ];
    case "batismo":
      return [f(158, [p("O Batismo do Senhor", 159)], { ...GC, bencaos: BENCAOS_COMUM })];
    case "cinzas":
      return [
        f(163, [QUARESMA[2]!, QUARESMA[3]!], {
          bencaos: [p("Oração sobre o povo", 166)],
          notas: ["Não há Ato Penitencial: a imposição das cinzas ocupa o lugar dele."],
        }),
      ];
    case "ramos":
      return [
        f(p("Entrada do Senhor em Jerusalém", 216), [p("A Paixão do Senhor (Paixão III)", 225)], {
          complementos: [p("Coleta da Missa", 225)],
          creio: true,
          bencaos: [p("Oração sobre o povo", 226), B.paixao],
          notas: ["Marque duas páginas: a procissão (216) e a Missa (225)."],
        }),
      ];
    case "ceia-do-senhor":
      return [
        f(232, [p("O sacerdócio de Cristo", 242)], {
          nome: "Missa do Crisma",
          gloria: true,
          notas: ["É celebrada pelo bispo, normalmente na Catedral."],
        }),
        f(246, [p("Santíssima Eucaristia I", 486)], {
          nome: "Ceia do Senhor",
          gloria: true,
          notas: [
            "A Missa vai da p. 246 à 256, em sequência, com lava-pés e transladação do Santíssimo no fim.",
          ],
        }),
      ];
    case "paixao":
      return [
        f(p("Celebração da Paixão do Senhor", 257), [], {
          notas: ["Hoje não há Missa. A Celebração da Paixão vai da p. 257 à 271, em sequência."],
        }),
      ];
    case "sabado-santo":
      return [
        f(p("Vigília Pascal", 274), [PASCOA[0]!], {
          gloria: true,
          bencaos: [p("Bênção solene", 312)],
          notas: ["Durante o dia não há Missa. A Vigília Pascal, à noite, vai da p. 274 à 312, em sequência.", EM_COMUNHAO],
        }),
      ];
    case "pascoa":
      return [f(313, [PASCOA[0]!], { ...GC, bencaos: [p("Bênção solene", 314)], notas: [EM_COMUNHAO] })];
    case "ascensao":
      return [
        f(356, ASCENSAO, { ...GC, nome: "Vigília", bencaos: [p("Bênção solene", 357), B.ascensao], notas: [EM_COMUNHAO] }),
        f(358, ASCENSAO, { ...GC, nome: "Dia", bencaos: [p("Bênção solene", 359), B.ascensao], notas: [EM_COMUNHAO] }),
      ];
    case "pentecostes": {
      const pref = [p("O mistério de Pentecostes", 379)];
      return [
        f(373, pref, { ...GC, nome: "Vigília", bencaos: [B.espirito], notas: [EM_COMUNHAO, "A forma prolongada da Vigília começa na p. 374."] }),
        f(378, pref, { ...GC, nome: "Dia", bencaos: [p("Bênção solene", 380), B.espirito], notas: [EM_COMUNHAO] }),
      ];
    }
    case "trindade":
      return [f(417, [p("O mistério da Santíssima Trindade", 418)], { ...GC, bencaos: BENCAOS_COMUM })];
    case "corpus-christi":
      return [
        f(420, [p("Santíssima Eucaristia II", 487), p("Santíssima Eucaristia I", 486)], { ...GC, bencaos: BENCAOS_COMUM }),
      ];
    case "sagrado-coracao":
      return [f(422, [p("O imenso amor de Cristo", 423)], { ...GC, bencaos: BENCAOS_COMUM })];
    case "cristo-rei":
      return [f(425, [p("Jesus Cristo, Rei do Universo", 426)], { ...GC, bencaos: BENCAOS_COMUM })];
  }

  if (tempo === "advento") {
    const dezembro = Number(dia.data.slice(8, 10));
    if (c.id.startsWith("advento-dia-")) {
      return [
        f(p(dezembro === 24 ? "Missa da manhã" : "Próprio da Missa", dezembro + 100), ADVENTO_II, { bencaos: [B.advento] }),
      ];
    }
    const pref = domingo && semana === 3 ? [...ADVENTO_I, ...ADVENTO_II] : semana === 4 ? ADVENTO_II : ADVENTO_I;
    return [f(ADVENTO_PAG[semana]![d]!, pref, { creio: domingo, bencaos: [B.advento] })];
  }

  if (tempo === "natal") {
    if (c.id.startsWith("oitava-natal-")) {
      const pagina = { 29: 135, 30: 136, 31: 137 }[Number(dia.data.slice(8, 10))]!;
      return [f(pagina, NATAL, { gloria: true, bencaos: [B.natal], notas: [EM_COMUNHAO] })];
    }
    const depois = c.id.endsWith("depois");
    return [
      f(NATAL_FERIA[d]!, depois ? [...EPIFANIA, ...NATAL] : NATAL, {
        bencaos: [depois ? B.epifania : B.natal],
        notas: [`A Missa traz duas coletas: use a de ${depois ? "depois" : "antes"} da Epifania.`],
      }),
    ];
  }

  if (tempo === "quaresma") {
    if (c.id.startsWith("cinzas-")) return [quaresma(163 + d, QUARESMA)];
    if (semana === 6) {
      const pagina = { 1: 227, 2: 229, 3: 230 }[d]!;
      return [quaresma(pagina, PAIXAO_II, { bencaos: [p("Oração sobre o povo", { 1: 228, 2: 229, 3: 231 }[d]!), B.paixao] })];
    }
    const pagina = QUARESMA_PAG[semana]![d]!;
    if (domingo) {
      const proprio = QUARESMA_DOMINGO[semana - 1]!;
      const usaAlternativa = semana >= 3 && dia.anoDominical !== "A";
      const alternativas = semana >= 3 ? [QUARESMA[0]!, QUARESMA[1]!] : [];
      return [
        quaresma(pagina, usaAlternativa ? [...alternativas, proprio] : [proprio, ...alternativas], {
          creio: true,
          notas:
            semana >= 3
              ? [`O prefácio da p. ${proprio.pagina} só é usado se for lido o Evangelho do Ano A. Confirme com o padre.`]
              : [],
        }),
      ];
    }
    return [quaresma(pagina, semana === 5 ? PAIXAO_I : QUARESMA)];
  }

  if (tempo === "pascoa") {
    const pagina = PASCOA_PAG[semana]![d]!;
    if (semana === 1) return [f(pagina, [PASCOA[0]!], { gloria: true, bencaos: [B.pascoa], notas: [EM_COMUNHAO] })];
    if (domingo)
      return [
        f(pagina, semana === 2 ? [PASCOA[0]!] : PASCOA, {
          ...GC,
          bencaos: semana === 2 ? [p("Bênção solene", 322), B.pascoa] : [B.pascoa],
          notas: semana === 2 ? [EM_COMUNHAO] : [],
        }),
      ];
    const pref = semana === 7 ? [...PASCOA, ...ASCENSAO, p("Ascensão III", 473)] : PASCOA;
    return [f(pagina, pref, { bencaos: [B.pascoa] })];
  }

  // Tempo Comum: os dias de semana usam a Missa de qualquer domingo.
  const pagina = semana === 1 ? 383 : 382 + semana;
  if (domingo) return [f(pagina, DOMINGOS, { ...GC, prefacioDoDia: false, bencaos: BENCAOS_COMUM })];
  return [
    f(p(`Missa da ${semana}ª semana do Tempo Comum`, pagina), COMUM, {
      prefacioDoDia: false,
      bencaos: BENCAOS_COMUM,
      notas: ["Nos dias de semana, o padre pode escolher qualquer uma das 34 Missas do Tempo Comum (p. 383 a 416)."],
    }),
  ];
}

/** Na Quaresma, a oração sobre o povo vem no fim da própria Missa. */
function quaresma(pagina: number, prefacios: Pagina[], extra: Partial<Formulario> = {}): Formulario {
  const noFim: Record<number, number> = { 170: 171, 178: 179, 186: 188, 195: 197, 204: 206, 207: 208, 212: 213, 214: 215 };
  return f(pagina, prefacios, { bencaos: [p("Oração sobre o povo", noFim[pagina] ?? pagina), B.paixao], ...extra });
}

type DadosSanto = Partial<Formulario> & { prefacios: Pagina[] };

const MARIA_I_II = [MARIA[0]!, MARIA[1]!];
const apostolo = (prefacios = APOSTOLOS): DadosSanto => ({ prefacios, gloria: true, bencaos: [B.apostolos] });

/** Celebrações com prefácio ou rubricas indicados no próprio Missal. */
const SANTO_ESPECIAL: Record<string, DadosSanto> = {
  "conversao-de-paulo": { prefacios: [APOSTOLOS[0]!], ...GC, bencaos: [B.apostolos] },
  "apresentacao-do-senhor": {
    prefacios: [p("Apresentação do Senhor", 674)],
    gloria: true,
    bencaos: BENCAOS_COMUM,
    notas: ["A bênção das velas e a procissão vêm antes da Missa."],
  },
  "catedra-de-pedro": apostolo([APOSTOLOS[0]!]),
  jose: { prefacios: [p("A missão de São José", 690)], ...GC, bencaos: [B.santos] },
  anunciacao: { prefacios: [p("O mistério da Encarnação", 694)], ...GC, notas: [AJOELHAR] },
  marcos: { prefacios: [APOSTOLOS[1]!], gloria: true, bencaos: [B.santos] },
  "jose-operario": { prefacios: [p("A missão de São José", 707)] },
  "filipe-tiago": apostolo(),
  matias: apostolo(),
  visitacao: { prefacios: [MARIA[1]!], gloria: true, bencaos: [B.maria] },
  "mae-da-igreja": { prefacios: [p("Maria, imagem e Mãe da Igreja", 721)], bencaos: [B.maria] },
  "imaculado-coracao": { prefacios: MARIA_I_II, bencaos: [B.maria] },
  barnabe: { prefacios: APOSTOLOS },
  tome: apostolo(),
  paulina: { prefacios: VIRGENS },
  carmo: { prefacios: MARIA_I_II, gloria: true, bencaos: [B.maria] },
  "maria-madalena": { prefacios: [p("Apóstola dos Apóstolos", 755)], gloria: true, bencaos: [B.santos] },
  tiago: apostolo(),
  transfiguracao: { prefacios: [p("O mistério da Transfiguração", 768)], gloria: true },
  lourenco: { prefacios: MARTIRES, gloria: true, bencaos: [B.santos] },
  "maria-rainha": { prefacios: MARIA, bencaos: [B.maria] },
  "rosa-de-lima": { prefacios: VIRGENS, gloria: true, bencaos: [B.santos] },
  bartolomeu: apostolo(),
  "martirio-de-joao": { prefacios: [p("A missão do Precursor", 793)] },
  "natividade-de-maria": { prefacios: MARIA_I_II, gloria: true, bencaos: [B.maria] },
  "nome-de-maria": { prefacios: MARIA_I_II, bencaos: [B.maria] },
  "santa-cruz": { prefacios: [p("A vitória da Cruz gloriosa", 801), PAIXAO_I[0]!], gloria: true },
  dores: { prefacios: MARIA_I_II, bencaos: [B.maria] },
  mateus: apostolo(),
  arcanjos: { prefacios: [p("Anjos", 813)], gloria: true, bencaos: [B.santos] },
  "anjos-da-guarda": { prefacios: [p("Anjos", 818)] },
  "francisco-de-assis": { prefacios: [...VIRGENS, ...SANTOS], ...GC, prefacioDoDia: false, bencaos: [B.santos] },
  rosario: { prefacios: MARIA_I_II, bencaos: [B.maria] },
  aparecida: { prefacios: [p("Maria e a Igreja (Virgem Maria VII)", 828)], ...GC, bencaos: [B.maria] },
  lucas: { prefacios: [APOSTOLOS[1]!], gloria: true, bencaos: [B.santos] },
  "simao-judas": apostolo(),
  "todos-os-santos": { prefacios: [p("A glória de Jerusalém, nossa mãe", 843)], ...GC, bencaos: [B.santos] },
  latrao: { prefacios: [p("Dedicação", 852)], gloria: true, bencaos: [B.dedicacao] },
  "basilicas-pedro-paulo": { prefacios: APOSTOLOS },
  andre: apostolo(),
  imaculada: { prefacios: [p("Maria e a Igreja (Virgem Maria VII)", 873)], ...GC, bencaos: [B.maria] },
  guadalupe: { prefacios: MARIA_I_II, gloria: true, bencaos: [B.maria] },
  estevao: { prefacios: NATAL, gloria: true, bencaos: [B.natal] },
  "joao-evangelista": { prefacios: NATAL, gloria: true, bencaos: [B.natal] },
  inocentes: { prefacios: NATAL, gloria: true, bencaos: [B.natal] },
  "dedicacao-da-catedral": {
    prefacios: [p("Dedicação", 890)],
    gloria: true,
    bencaos: [B.dedicacao],
    notas: ["Use a Missa “fora da própria igreja”, no Comum da Dedicação (p. 889)."],
  },
};

const FESTAS_DO_SENHOR = ["apresentacao-do-senhor", "transfiguracao", "santa-cruz", "latrao"];

function prefaciosDosComuns(comuns: Comum[]): Pagina[] {
  const grupos: [RegExp, Pagina[]][] = [
    [/^bvm$/, MARIA],
    [/artir/, MARTIRES],
    [/^(papa|bispo|pastor|missionario2?)$/, PASTORES],
    [/^doutor$/, DOUTORES],
    [/^(virgem|religioso|monja|monge|abade)$/, VIRGENS],
    [/^(santo|misericordia|educador|santaMulher)$/, SANTOS],
  ];
  return grupos.filter(([re]) => comuns.some((c) => re.test(c))).flatMap(([, lista]) => lista);
}

function doSanto(c: Celebracao, dia: DiaLiturgico): Formulario[] {
  const especial = SANTO_ESPECIAL[c.id];
  const domingo = dia.diaDaSemana === 0;

  // Missas com Vigília própria
  const comVigilia: Record<string, [vigilia: number, dia: number, prefacio: Pagina, bencao: Pagina]> = {
    "joao-batista": [733, 734, p("A missão do Precursor", 735), B.santos],
    "pedro-paulo": [739, 740, p("A dupla missão de Pedro e Paulo", 741), B.pedroPaulo],
    assuncao: [779, 780, p("A glória da Assunção de Maria", 781), B.maria],
  };
  const v = comVigilia[c.id];
  if (v) {
    const [vigilia, doDia, prefacio, bencao] = v;
    return [
      f(vigilia, [prefacio], { ...GC, nome: "Vigília", bencaos: [bencao] }),
      f(doDia, [prefacio], { ...GC, nome: "Dia", bencaos: [bencao] }),
    ];
  }

  if (c.id === "finados") {
    const notas = ["O padre escolhe livremente uma das três Missas.", "Não se diz Glória nem Creio, mesmo no domingo."];
    return [
      f(846, DEFUNTOS, { nome: "Missa 1", bencaos: [B.defuntos], notas }),
      f(847, DEFUNTOS, { nome: "Missa 2", bencaos: [B.defuntos], notas }),
      f(848, DEFUNTOS, { nome: "Missa 3", bencaos: [B.defuntos], notas }),
    ];
  }

  const comuns = c.comuns ?? [];
  const paginaComum = (id: Comum): Pagina => {
    const comum: { nome: string; pagina: number; pascal?: number } = COMUNS[id];
    return p(comum.nome, dia.tempo === "pascoa" ? (comum.pascal ?? comum.pagina) : comum.pagina);
  };
  const daFeria = doTempo(dia)[0]!;
  const complementos = comuns.map(paginaComum);
  // As orações que faltam também podem vir da féria (Próprio dos Santos, n. 3e).
  if (comuns.length > 0) complementos.push(p("Ou a Missa do dia de semana", daFeria.proprio.pagina));

  const base: Partial<Formulario> = {
    complementos,
    creio: domingo && FESTAS_DO_SENHOR.includes(c.id),
    bencaos: daFeria.bencaos,
  };
  const proprio = c.pagina
    ? p("Próprio do santo", c.pagina)
    : { ...complementos[0]!, nome: `${complementos[0]!.nome} (o santo não está no Missal de 2023)` };
  if (c.pagina == null) base.complementos = complementos.slice(1);

  if (especial) {
    const { prefacios, ...resto } = especial;
    return [f(proprio, prefacios, { ...base, ...resto, creio: resto.creio ?? base.creio! })];
  }

  if (c.id === "maria-no-sabado")
    return [
      f(p("Comum da Virgem Maria", 892), MARIA, { prefacioDoDia: false, bencaos: [B.maria] }),
    ];

  // Memórias sem prefácio indicado: o do tempo, ou o que convém ao santo.
  const doSantoral = prefaciosDosComuns(comuns);
  const sugeridos = doSantoral.length > 0 ? doSantoral : prefacioPorNome(c);
  return [
    f(proprio, [...sugeridos, ...daFeria.prefacios], { ...base, prefacioDoDia: dia.tempo !== "comum" }),
  ];
}

/** Santos com Missa toda própria não citam Comum; o título diz o que são. */
function prefacioPorNome({ nome }: Celebracao): Pagina[] {
  const n = nome.toLowerCase();
  const lista: Pagina[] = [];
  if (n.includes("virgem maria")) return MARIA;
  if (n.includes("mártir")) lista.push(...MARTIRES);
  if (/\b(papa|bispo|bispos|presbítero|presbíteros)\b/.test(n)) lista.push(...PASTORES);
  if (/doutor/.test(n)) lista.push(...DOUTORES);
  if (/virgem|religios|abade|monge/.test(n)) lista.push(...VIRGENS);
  return lista.length > 0 ? lista : SANTOS;
}

export function formularios(c: Celebracao, dia: DiaLiturgico): Formulario[] {
  return c.id === dia.doTempo.id ? doTempo(dia) : doSanto(c, dia);
}

export interface OracaoEucaristica {
  id: string;
  nome: string;
  pagina: number;
  /** O prefácio faz parte da oração e substitui o do dia. */
  prefacioProprio: boolean;
  dica: string;
}

const oe = (id: string, nome: string, pagina: number, dica: string, prefacioProprio = false): OracaoEucaristica => ({
  id,
  nome,
  pagina,
  dica,
  prefacioProprio,
});

/** Orações Eucarísticas que cabem na Missa. A escolha é sempre do padre. */
export function oracoesEucaristicas(form: Formulario, dia: DiaLiturgico): OracaoEucaristica[] {
  if (form.prefacios.length === 0) return [];
  const lista = [
    oe("1", "I", 523, "Cânon Romano. Pode ser usada sempre."),
    oe("2", "II", 536, "Mais indicada para os dias de semana."),
    oe("3", "III", 545, "Mais indicada para domingos e festas."),
  ];
  if (!form.prefacioDoDia) {
    lista.push(
      oe("4", "IV", 554, "O prefácio é fixo e já vem junto.", true),
      oe("5", "V", 564, "O prefácio é fixo e já vem junto.", true),
    );
  }
  const ferial = dia.diaDaSemana !== 0;
  if (!form.prefacioDoDia || (dia.tempo === "quaresma" && ferial)) {
    lista.push(
      oe("r1", "Reconciliação I", 602, "Traz prefácio próprio.", true),
      oe("r2", "Reconciliação II", 608, "Traz prefácio próprio.", true),
    );
  }
  if (!form.prefacioDoDia && ferial) {
    lista.push(
      oe("d1", "Diversas Circunstâncias I", 614, "A Igreja a caminho da unidade.", true),
      oe("d2", "Diversas Circunstâncias II", 620, "Deus conduz sua Igreja no caminho da salvação.", true),
      oe("d3", "Diversas Circunstâncias III", 626, "Jesus, caminho para o Pai.", true),
      oe("d4", "Diversas Circunstâncias IV", 632, "Jesus que passa fazendo o bem.", true),
    );
  }
  return lista;
}

export function lecionario(c: Celebracao, dia: DiaLiturgico): { livro: string; detalhe: string } {
  const doProprioDoTempo = c.id === dia.doTempo.id;
  if (dia.diaDaSemana === 0 && doProprioDoTempo) return { livro: "Lecionário Dominical", detalhe: `Ano ${dia.anoDominical}` };
  if (c.grau === "solenidade" || c.grau === "triduo" || (c.grau === "festa" && doProprioDoTempo)) {
    return doProprioDoTempo && !c.id.startsWith("oitava-pascoa")
      ? { livro: "Lecionário Dominical", detalhe: `Ano ${dia.anoDominical}` }
      : c.id.startsWith("oitava-pascoa")
        ? { livro: "Lecionário Semanal", detalhe: "Oitava da Páscoa" }
        : { livro: "Lecionário Dominical ou Santoral", detalhe: "Confira em qual volume da paróquia está esta solenidade" };
  }
  if (c.grau === "festa") return { livro: "Lecionário Santoral", detalhe: "Leituras próprias da festa" };
  if (dia.doTempo.id.startsWith("advento-dia-"))
    return { livro: "Lecionário Semanal", detalhe: `Dia ${Number(dia.data.slice(8, 10))} de dezembro` };
  const detalhe = dia.tempo === "comum" ? `${dia.semana}ª semana, Ano ${dia.anoFerial}` : dia.doTempo.nome;
  return { livro: "Lecionário Semanal", detalhe };
}
