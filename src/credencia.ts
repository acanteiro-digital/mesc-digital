/**
 * O que preparar para a Missa, na credência e fora dela.
 *
 * A lista comum vem dos n. 117 e 118 da Instrução Geral impressa no Missal
 * (p. 37), na organização da Paróquia São Francisco de Assis. O que muda em
 * certos dias vem das rubricas do próprio dia.
 */
import type { Celebracao, Cor, DiaLiturgico } from "./calendario";
import { lecionario, type Formulario } from "./missal";

export interface Item {
  id: string;
  nome: string;
  detalhe?: string;
  /** Peças que se montam nesta ordem. */
  sequencia?: string[];
  /** Quando o item só é preciso às vezes: a condição, como "Se houver incenso". */
  se?: string;
}

export interface Grupo {
  titulo: string;
  /** De onde vem a lista, no Missal. */
  fonte?: string;
  /** A lista segue o costume da paróquia, completado pelo Missal. */
  daParoquia?: boolean;
  itens: Item[];
}

export interface Preparacao {
  grupos: Grupo[];
  notas: string[];
}

const i = (id: string, nome: string, detalhe?: string): Item => ({ id, nome, ...(detalhe ? { detalhe } : {}) });
const seFor = (se: string, item: Item): Item => ({ ...item, se });

const AGUA_BENTA = i("agua-benta", "Água benta e aspersório");
const TURIBULO = i("turibulo", "Turíbulo com brasas e naveta com incenso");
const VEU_UMERAL = "Véu umeral";

function paixao(): Preparacao {
  return {
    grupos: [
      {
        titulo: "Na credência",
        fonte: "p. 270",
        itens: [
          i("toalha", "Toalha do altar", "Só é estendida antes da comunhão."),
          i("corporal", "Corporal"),
          i("veu-umeral", VEU_UMERAL, "Para trazer o Santíssimo do local da reposição."),
        ],
      },
      {
        titulo: "Para a adoração da Cruz",
        fonte: "p. 266",
        itens: [
          i("cruz", "Uma só Cruz", "Coberta com véu roxo na primeira forma, sem véu na segunda. Pergunte ao padre qual será."),
          i("velas-cruz", "Dois castiçais com velas", "Acompanham a Cruz e depois o Santíssimo."),
        ],
      },
      {
        titulo: "No presbitério",
        fonte: "p. 257",
        itens: [
          i("altar-nu", "Altar sem nada", "Sem cruz, sem castiçais e sem toalha."),
          i("missal", "Missal com as fitas marcadas"),
          i("lecionario", "Lecionário no ambão"),
        ],
      },
    ],
    notas: ["Hoje não há Missa: não prepare cálice, pão nem vinho. As hóstias foram consagradas ontem."],
  };
}

/** Cor da toalha conforme o tempo litúrgico; nos domingos de rosa, segue o roxo do tempo. */
const COR_TOALHA: Record<Cor, string> = { verde: "verde", roxo: "roxa", rosa: "roxa", branco: "branca", vermelho: "vermelha" };

/** O que só este dia pede. */
function doDia(c: Celebracao, form: Formulario): Grupo | null {
  const grupo = (fonte: string, ...itens: Item[]): Grupo => ({ titulo: "Só nesta celebração", fonte, itens });
  switch (c.id) {
    case "cinzas":
      return grupo(
        "p. 163 a 165",
        i("cinzas", "Cinzas", "Feitas com os ramos bentos no ano anterior."),
        AGUA_BENTA,
        i("lavar-cinzas", "Água, sabonete e toalha", "O padre lava as mãos depois de impor as cinzas."),
      );
    case "ramos":
      return grupo(
        "p. 216 a 221",
        i("ramos", "Ramos para o povo", "No lugar onde começa a procissão ou a entrada."),
        { ...AGUA_BENTA, detalhe: "No mesmo lugar, para a bênção dos ramos." },
        i("cruz-procissao", "Cruz da procissão e dois castiçais", "A cruz é enfeitada com ramos, conforme o costume."),
      );
    case "ceia-do-senhor":
      if (form.nome === "Missa do Crisma")
        return grupo(
          "p. 235 a 237",
          i("oleos", "Vasos com os três óleos", "Enfermos, catecúmenos e Crisma, na sacristia ou onde começa a procissão."),
          i("perfume", "Perfume para o Crisma", "Se o próprio bispo for confeccioná-lo."),
          i("mesa-oleos", "Mesa para os óleos, no presbitério"),
        );
      return grupo(
        "p. 246 a 256",
        i("hostias-amanha", "Hóstias também para amanhã", "A comunhão da Sexta-feira Santa é consagrada nesta Missa."),
        i("sacrario-vazio", "Sacrário vazio antes da Missa"),
        seFor("Se houver lava-pés", i("lava-pes", "Jarro, bacia e toalhas para os pés")),
        seFor("Se houver lava-pés", i("lavar-maos-lava-pes", "Água e toalha para as mãos do padre")),
        i("veu-umeral", `${VEU_UMERAL} branco`, "Para a transladação do Santíssimo."),
        TURIBULO,
        i("velas-transladacao", "Cruz, castiçais e velas para a procissão"),
        i("reposicao", "Local da reposição pronto", "Com o sacrário para guardar o cibório."),
      );
    case "sabado-santo":
      return grupo(
        "p. 274 a 310",
        i("cirio", "Círio pascal novo"),
        i("estilete", "Estilete para gravar o círio"),
        i("graos", "Cinco grãos de incenso para o círio", "O padre pode usá-los ou não."),
        i("fogueira", "Fogueira fora da igreja", "Ou o fogo à porta, se não der para acendê-la."),
        i("velas-povo", "Velas para todos"),
        { ...TURIBULO, detalhe: "As brasas são tiradas do fogo novo." },
        i("candelabro", "Candelabro do círio, junto ao ambão"),
        i("agua-bencao", "Recipiente com água para a bênção"),
        i("aspersorio", "Aspersório"),
      );
    case "apresentacao-do-senhor":
      return grupo(
        "p. 671 e 672",
        i("velas-povo", "Velas para o povo", "No lugar onde começa a procissão ou a entrada."),
        i("vela-padre", "Vela para o padre"),
        { ...AGUA_BENTA, detalhe: "Para a bênção das velas." },
        { ...TURIBULO, detalhe: "Para a procissão." },
      );
    case "corpus-christi":
      return {
        ...grupo(
          "p. 421",
          i("hostia-procissao", "Hóstia para a procissão", "Ela é consagrada nesta Missa."),
          i("ostensorio", "Ostensório", "Vai ao altar no fim da comunhão."),
        ),
        titulo: "Se houver procissão depois da Missa",
      };
    default:
      return null;
  }
}

export function preparacao(c: Celebracao, form: Formulario, dia: DiaLiturgico): Preparacao {
  if (c.id === "paixao") return paixao();

  const especial = doDia(c, form);
  const vigilia = c.id === "sabado-santo";
  /** Da Quinta-feira Santa à Vigília, o sacrário fica vazio. */
  const sacrarioVazio = vigilia || form.nome === "Ceia do Senhor";
  const festiva = dia.diaDaSemana === 0 || c.grau === "solenidade" || c.grau === "domingo" || c.grau === "triduo";
  const jaTem = (id: string) => especial?.itens.some((x) => x.id === id) ?? false;
  const corVeu = c.cor === "branco" ? "Branco." : `${c.cor.charAt(0).toUpperCase()}${c.cor.slice(1)} ou branco.`;

  // Rubricas da Quinta-feira Santa, n. 7, p. 246.
  const sineta = vigilia
    ? "Volta a tocar no Glória."
    : form.nome === "Ceia do Senhor"
      ? "Toca no Glória e depois silencia até o Glória da Vigília Pascal."
      : undefined;
  const corTempo = COR_TOALHA[dia.doTempo.cor];

  const credencia: Item[] = [
    { id: "calice", nome: "Cálice montado", sequencia: ["Cálice", "Sanguíneo", "Patena", "Hóstia magna", "Corporal"] },
    i("ciborio", "Cibórios ou âmbulas com as partículas do povo", sacrarioVazio ? undefined : "Veja antes quantas há no sacrário."),
    i("galhetas", "Galhetas com vinho e água"),
    i("lavabo", "Jarra, bacia e toalha"),
    i("sineta", "Sineta", sineta),
    seFor("Se for usar", i("veu", "Véu do cálice", corVeu)),
    seFor("Se for usar", i("pala", "Pala")),
    seFor("Se for usar", i("patena-comunhao", "Patena para a comunhão dos fiéis")),
    seFor("Se houver concelebrantes ou comunhão nas duas espécies", i("mais-calices", "Cálice maior, ou mais cálices e sanguíneos")),
  ];
  // Aspersão no lugar do Ato Penitencial, Apêndice II, p. 1224.
  if (dia.diaDaSemana === 0 && !especial)
    credencia.push(seFor("Se houver aspersão no início", i("aspersao", "Recipiente com água para benzer e aspersório", "O rito está na p. 1224.")));
  if (!jaTem("turibulo")) credencia.push(seFor("Se houver incenso", TURIBULO));

  const presbiterio: Item[] = [
    i("toalha", `Toalha ${corTempo} no altar e no ambão`, corTempo === "branca" ? undefined : "O Missal pede também uma toalha branca no altar."),
    i("velas", festiva ? "Velas acesas: quatro ou seis" : "Velas acesas: ao menos duas", "No altar ou perto dele."),
    i("cruz", "Cruz com a imagem de Cristo", "No altar ou perto dele."),
    i("missal", "Missal com as fitas marcadas", "Junto à cadeira do padre."),
    i("lecionario", `${lecionario(c, dia).livro} no ambão`),
  ];
  if (dia.tempo === "pascoa") presbiterio.push(i("cirio-aceso", "Círio pascal aceso", "Nas celebrações solenes do Tempo Pascal, p. 312."));
  presbiterio.push(seFor("Se a paróquia usar", i("evangeliario", "Evangeliário no altar", "Ou com quem o leva na entrada.")));

  return {
    grupos: [
      ...(especial ? [especial] : []),
      { titulo: "Na credência", fonte: "p. 37", daParoquia: true, itens: credencia },
      { titulo: "No altar, na cadeira e no ambão", fonte: "p. 37", itens: presbiterio },
    ],
    notas: [
      "Se o pão, o vinho e a água entrarem na procissão das oferendas, deixe-os no lugar de onde ela sai.",
      ...(vigilia ? ["Durante o dia não há Missa. Esta lista é para a Vigília Pascal, à noite."] : []),
    ],
  };
}
