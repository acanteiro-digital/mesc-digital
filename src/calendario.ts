/**
 * Calendário litúrgico: Romano Geral, próprio do Brasil, da Arquidiocese de
 * São Paulo e da Paróquia São Francisco de Assis.
 *
 * Segue a tabela dos dias litúrgicos das Normas Universais: vence a celebração
 * de menor precedência numérica.
 */
import { SANTOS, type Comum } from "./santos";

export type Tempo = "advento" | "natal" | "comum" | "quaresma" | "triduo" | "pascoa";
export type Cor = "verde" | "roxo" | "branco" | "vermelho" | "rosa";
export type Grau =
  | "solenidade"
  | "domingo"
  | "festa"
  | "memoria"
  | "facultativa"
  | "feria"
  | "triduo";

export interface Celebracao {
  id: string;
  nome: string;
  grau: Grau;
  cor: Cor;
  precedencia: number;
  /** Presente nas celebrações do Próprio dos Santos. */
  pagina?: number | null;
  comuns?: Comum[];
}

export interface DiaLiturgico {
  data: string;
  /** 0 = domingo. */
  diaDaSemana: number;
  tempo: Tempo;
  /** Semana do tempo litúrgico; 0 fora de semana numerada. */
  semana: number;
  /** Celebração que vence no dia. */
  principal: Celebracao;
  /** Outras Missas que o padre pode escolher. */
  opcoes: Celebracao[];
  /** Santos que, neste dia, só podem entrar com a coleta. */
  comemoracoes: Celebracao[];
  /** Celebração do Próprio do Tempo, mesmo quando um santo prevalece. */
  doTempo: Celebracao;
  anoDominical: "A" | "B" | "C";
  anoFerial: "I" | "II";
  avisos: string[];
}

const DIA_MS = 86_400_000;
const SEMANA = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];

/** Datas são contadas em dias inteiros (UTC), sem fuso nem horário de verão. */
const num = (ano: number, mes: number, dia: number) => Date.UTC(ano, mes - 1, dia) / DIA_MS;
export const deISO = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / DIA_MS;
export const paraISO = (n: number) => new Date(n * DIA_MS).toISOString().slice(0, 10);
const dow = (n: number) => new Date(n * DIA_MS).getUTCDay();
/** Primeiro domingo na data ou depois dela. */
const domingoDesde = (n: number) => n + ((7 - dow(n)) % 7);

/** Páscoa pelo algoritmo gregoriano de Meeus/Jones/Butcher. */
export function pascoa(ano: number): number {
  const a = ano % 19;
  const b = Math.floor(ano / 100);
  const c = ano % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const r = h + l - 7 * m + 114;
  return num(ano, Math.floor(r / 31), (r % 31) + 1);
}

/** Primeiro domingo do Advento do ano civil. */
export const advento = (ano: number) => domingoDesde(num(ano, 11, 27));

export function epifania(ano: number): number {
  return domingoDesde(num(ano, 1, 2));
}

/** No Brasil, se a Epifania cai em 7 ou 8 de janeiro, o Batismo é na segunda. */
export function batismo(ano: number): number {
  const e = epifania(ano);
  return e >= num(ano, 1, 7) ? e + 1 : e + 7;
}

const ordinal = (n: number) => `${n}º`;

function celeb(id: string, nome: string, grau: Grau, cor: Cor, precedencia: number): Celebracao {
  return { id, nome, grau, cor, precedencia };
}

function sagradaFamilia(ano: number): number {
  const domingo = domingoDesde(num(ano, 12, 26));
  return domingo <= num(ano, 12, 31) ? domingo : num(ano, 12, 30);
}

function proprioDoTempo(n: number): { tempo: Tempo; semana: number; c: Celebracao } {
  const iso = paraISO(n);
  const ano = Number(iso.slice(0, 4));
  const mes = Number(iso.slice(5, 7));
  const dia = Number(iso.slice(8, 10));
  const d = dow(n);
  const ds = SEMANA[d]!;
  const pas = pascoa(ano);
  const adv = advento(ano);
  const natal = num(ano, 12, 25);
  const r = (tempo: Tempo, semana: number, c: Celebracao) => ({ tempo, semana, c });

  // Tempo do Natal, em janeiro
  if (n <= batismo(ano)) {
    if (mes === 1 && dia === 1)
      return r("natal", 0, celeb("mae-de-deus", "Santa Maria, Mãe de Deus", "solenidade", "branco", 3));
    if (n === epifania(ano)) return r("natal", 0, celeb("epifania", "Epifania do Senhor", "solenidade", "branco", 2));
    if (n === batismo(ano)) return r("natal", 0, celeb("batismo", "Batismo do Senhor", "festa", "branco", 5));
    const depois = n > epifania(ano);
    return r(
      "natal",
      0,
      celeb(
        `natal-feria-${d}-${depois ? "depois" : "antes"}`,
        `${ds} ${depois ? "depois" : "antes"} da Epifania`,
        "feria",
        "branco",
        13,
      ),
    );
  }

  // Quaresma, Tríduo e Páscoa
  const q = n - pas;
  if (q >= -46 && q <= 49) {
    if (q === -46) return r("quaresma", 0, celeb("cinzas", "Quarta-feira de Cinzas", "feria", "roxo", 2));
    if (q < -42) return r("quaresma", 0, celeb(`cinzas-${d}`, `${ds} depois das Cinzas`, "feria", "roxo", 9));
    if (q < -7) {
      const s = Math.floor((q + 42) / 7) + 1;
      if (d === 0)
        return r("quaresma", s, celeb(`quaresma-${s}-0`, `${ordinal(s)} Domingo da Quaresma`, "domingo", s === 4 ? "rosa" : "roxo", 2));
      return r("quaresma", s, celeb(`quaresma-${s}-${d}`, `${ds} da ${s}ª semana da Quaresma`, "feria", "roxo", 9));
    }
    if (q === -7) return r("quaresma", 6, celeb("ramos", "Domingo de Ramos da Paixão do Senhor", "domingo", "vermelho", 2));
    if (q < -3) return r("quaresma", 6, celeb(`semana-santa-${d}`, `${ds} da Semana Santa`, "feria", "roxo", 2));
    if (q === -3) return r("triduo", 0, celeb("ceia-do-senhor", "Quinta-feira da Ceia do Senhor", "triduo", "branco", 1));
    if (q === -2) return r("triduo", 0, celeb("paixao", "Sexta-feira da Paixão do Senhor", "triduo", "vermelho", 1));
    if (q === -1) return r("triduo", 0, celeb("sabado-santo", "Sábado Santo", "triduo", "roxo", 1));
    if (q === 0)
      return r("pascoa", 1, celeb("pascoa", "Domingo da Páscoa na Ressurreição do Senhor", "solenidade", "branco", 1));
    if (q < 7) return r("pascoa", 1, celeb(`oitava-pascoa-${d}`, `${ds} na Oitava da Páscoa`, "solenidade", "branco", 2));
    // No Brasil, a Ascensão ocupa o 7º domingo da Páscoa.
    if (q === 42) return r("pascoa", 7, celeb("ascensao", "Ascensão do Senhor", "solenidade", "branco", 2));
    if (q === 49) return r("pascoa", 8, celeb("pentecostes", "Domingo de Pentecostes", "solenidade", "vermelho", 2));
    const s = Math.floor(q / 7) + 1;
    if (d === 0) {
      const nome = s === 2 ? "2º Domingo da Páscoa, da Divina Misericórdia" : `${ordinal(s)} Domingo da Páscoa`;
      return r("pascoa", s, celeb(`pascoa-${s}-0`, nome, "domingo", "branco", 2));
    }
    return r("pascoa", s, celeb(`pascoa-${s}-${d}`, `${ds} da ${s}ª semana da Páscoa`, "feria", "branco", 13));
  }

  // Advento e Natal, em dezembro
  if (n >= adv && n < natal) {
    const s = Math.floor((n - adv) / 7) + 1;
    if (d === 0)
      return r("advento", s, celeb(`advento-${s}-0`, `${ordinal(s)} Domingo do Advento`, "domingo", s === 3 ? "rosa" : "roxo", 2));
    if (mes === 12 && dia >= 17)
      return r("advento", s, celeb(`advento-dia-${dia}`, `${ds} da ${s}ª semana do Advento`, "feria", "roxo", 9));
    return r("advento", s, celeb(`advento-${s}-${d}`, `${ds} da ${s}ª semana do Advento`, "feria", "roxo", 13));
  }
  if (n === natal) return r("natal", 0, celeb("natal", "Natal do Senhor", "solenidade", "branco", 2));
  if (n > natal) {
    if (n === sagradaFamilia(ano))
      return r("natal", 0, celeb("sagrada-familia", "Sagrada Família de Jesus, Maria e José", "festa", "branco", 5));
    return r("natal", 0, celeb(`oitava-natal-${dia}`, `${ordinal(dia - 24)} dia na Oitava do Natal`, "feria", "branco", 9));
  }

  // Tempo Comum
  if (q === 56) return r("comum", 0, celeb("trindade", "Santíssima Trindade", "solenidade", "branco", 3));
  if (q === 60)
    return r("comum", semanaComum(n, ano), celeb("corpus-christi", "Santíssimo Corpo e Sangue de Cristo", "solenidade", "branco", 3));
  if (q === 68)
    return r("comum", semanaComum(n, ano), celeb("sagrado-coracao", "Sagrado Coração de Jesus", "solenidade", "branco", 3));
  if (n === adv - 7)
    return r("comum", 34, celeb("cristo-rei", "Nosso Senhor Jesus Cristo, Rei do Universo", "solenidade", "branco", 3));
  const s = semanaComum(n, ano);
  if (d === 0) return r("comum", s, celeb(`comum-${s}-0`, `${ordinal(s)} Domingo do Tempo Comum`, "domingo", "verde", 6));
  return r("comum", s, celeb(`comum-${s}-${d}`, `${ds} da ${s}ª semana do Tempo Comum`, "feria", "verde", 13));
}

/** Antes da Quaresma conta desde o Batismo; depois de Pentecostes, de trás para a frente. */
function semanaComum(n: number, ano: number): number {
  if (n < pascoa(ano)) {
    const domingoDoBatismo = batismo(ano) - dow(batismo(ano));
    return Math.floor((n - domingoDoBatismo) / 7) + 1;
  }
  return 34 - Math.floor((advento(ano) - 1 - n) / 7);
}

interface Movel extends Celebracao {
  n: number;
}

/** Santos, festas e solenidades do ano, já nas datas em que são celebrados. */
function proprioDosSantos(ano: number): Movel[] {
  const pas = pascoa(ano);
  const lista: Movel[] = [];

  for (const s of SANTOS) {
    let n = num(ano, s.mes, s.dia);
    let grau: Grau = s.grau;
    let precedencia = { solenidade: 3, festa: 7, memoria: 10, facultativa: 12 }[s.grau];
    if (["apresentacao-do-senhor", "transfiguracao", "santa-cruz", "latrao"].includes(s.id)) precedencia = 5;

    // Próprio da Arquidiocese (padroeiro) e da paróquia (titular)
    if (s.id === "conversao-de-paulo" || s.id === "francisco-de-assis") {
      grau = "solenidade";
      precedencia = 4;
    }
    if (s.id === "jose") {
      if (n >= pas - 7 && n <= pas) n = pas - 8;
      else if (dow(n) === 0) n += 1;
    }
    if (s.id === "anunciacao") {
      if (n >= pas - 7 && n <= pas + 7) n = pas + 8;
      else if (dow(n) === 0) n += 1;
    }
    if (s.id === "joao-batista") {
      if (n === pas + 68) n -= 1;
      else if (n === pas + 60) n += 1;
    }
    // No Brasil, a Imaculada prevalece sobre o 2º Domingo do Advento.
    if (s.id === "imaculada") precedencia = 1.5;

    lista.push({ id: s.id, nome: s.nome, grau, cor: s.cor, precedencia, pagina: s.pagina, comuns: s.comuns, n });
  }

  const movel = (n: number, id: string, nome: string, grau: Grau, cor: Cor, precedencia: number, pagina: number) =>
    lista.push({ n, id, nome, grau, cor, precedencia, pagina, comuns: [] });

  movel(domingoDesde(num(ano, 6, 28)), "pedro-paulo", "Santos Pedro e Paulo, apóstolos", "solenidade", "vermelho", 3, 738);
  movel(domingoDesde(num(ano, 8, 15)), "assuncao", "Assunção da Bem-aventurada Virgem Maria", "solenidade", "branco", 3, 778);
  movel(pas + 50, "mae-da-igreja", "Bem-aventurada Virgem Maria, Mãe da Igreja", "memoria", "branco", 9.5, 720);
  movel(pas + 69, "imaculado-coracao", "Imaculado Coração da Bem-aventurada Virgem Maria", "memoria", "branco", 10, 722);
  movel(num(ano, 9, 5), "dedicacao-da-catedral", "Dedicação da Catedral Metropolitana de São Paulo", "festa", "branco", 8, 889);

  // Todos os Santos passa ao domingo seguinte, salvo quando este é Finados.
  const todos = num(ano, 11, 1);
  movel(dow(todos) === 6 ? todos : domingoDesde(todos), "todos-os-santos", "Todos os Santos", "solenidade", "branco", 3, 841);
  movel(num(ano, 11, 2), "finados", "Comemoração de Todos os Fiéis Defuntos", "solenidade", "roxo", 3, 845);
  return lista;
}

const cacheSantos = new Map<number, Movel[]>();
function santosDoAno(ano: number): Movel[] {
  let lista = cacheSantos.get(ano);
  if (!lista) cacheSantos.set(ano, (lista = proprioDosSantos(ano)));
  return lista;
}

const semData = ({ n: _n, ...c }: Movel): Celebracao => c;

export function diaLiturgico(iso: string): DiaLiturgico {
  const n = deISO(iso);
  const ano = Number(iso.slice(0, 4));
  const { tempo, semana, c: doTempo } = proprioDoTempo(n);
  const d = dow(n);
  const avisos: string[] = [];

  let santos = santosDoAno(ano).filter((s) => s.n === n).map(semData);

  // Duas memórias obrigatórias no mesmo dia, como o Imaculado Coração e outro
  // santo, tornam-se facultativas. Maria, Mãe da Igreja, prevalece sozinha.
  if (santos.some((s) => s.id === "mae-da-igreja")) santos = santos.filter((s) => s.grau !== "memoria" && s.grau !== "facultativa" || s.id === "mae-da-igreja");
  else if (santos.filter((s) => s.grau === "memoria").length > 1)
    santos = santos.map((s) => (s.grau === "memoria" ? { ...s, grau: "facultativa" as const, precedencia: 12 } : s));

  const maiores = santos.filter((s) => s.precedencia < 9).sort((a, b) => a.precedencia - b.precedencia);
  const memorias = santos.filter((s) => s.precedencia > 9);

  let principal = doTempo;
  if (maiores[0] && maiores[0].precedencia < doTempo.precedencia) principal = maiores[0];

  let opcoes: Celebracao[] = [];
  let comemoracoes: Celebracao[] = [];
  if (principal === doTempo && doTempo.grau === "feria") {
    if (doTempo.precedencia === 9) comemoracoes = memorias;
    else if (doTempo.precedencia === 13) {
      const obrigatoria = memorias.find((s) => s.grau === "memoria");
      if (obrigatoria) principal = obrigatoria;
      else {
        opcoes = memorias;
        if (tempo === "comum" && d === 6)
          opcoes = [
            ...opcoes,
            { ...celeb("maria-no-sabado", "Santa Maria no sábado", "facultativa", "branco", 12), pagina: 892, comuns: [] },
          ];
      }
    }
  }

  if (iso.endsWith("-09-05") && d === 0)
    avisos.push("Hoje é o aniversário da dedicação da Catedral da Sé. Como cai no domingo, confirme com o padre se haverá mudança.");
  if (principal.id === "imaculada" && d === 0)
    avisos.push("A Imaculada cai no 2º Domingo do Advento. Confirme no Diretório Litúrgico da CNBB deste ano.");
  if (principal.id === "francisco-de-assis") avisos.push("Solenidade só na Paróquia São Francisco de Assis, por ser o titular.");
  if (principal.id === "conversao-de-paulo") avisos.push("Solenidade na Arquidiocese de São Paulo, por ser o padroeiro.");
  if (principal.cor === "rosa") avisos.push("A cor também pode ser o roxo.");

  const anoLiturgico = n >= advento(ano) ? ano + 1 : ano;
  return {
    data: iso,
    diaDaSemana: d,
    tempo,
    semana,
    principal,
    opcoes,
    comemoracoes,
    doTempo,
    anoDominical: (["C", "A", "B"] as const)[anoLiturgico % 3]!,
    anoFerial: anoLiturgico % 2 === 0 ? "II" : "I",
    avisos,
  };
}
