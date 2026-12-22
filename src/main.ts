import "@fontsource/alegreya/500.css";
import "@fontsource/alegreya/700.css";
import "@fontsource/alegreya-sans/400.css";
import "@fontsource/alegreya-sans/500.css";
import "@fontsource/alegreya-sans/700.css";
import "./style.css";
import { deISO, diaLiturgico, paraISO, type Celebracao, type DiaLiturgico } from "./calendario";
import { preparacao, type Item } from "./credencia";
import { formularios, lecionario, oracoesEucaristicas, type Formulario, type Pagina } from "./missal";

const app = document.getElementById("app")!;

/** O que o padre escolheu para uma data. */
interface Escolhas {
  celebracao?: string;
  missa?: string;
  prefacio?: number;
  oracao?: string;
  bencao?: string;
}

const PRIMEIRO_ANO = 2024;
const ULTIMO_ANO = 2050;

const hoje = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());

function dataValida(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || Number.isNaN(Date.parse(`${iso}T00:00:00Z`))) return false;
  const ano = Number(iso.slice(0, 4));
  return ano >= PRIMEIRO_ANO && ano <= ULTIMO_ANO && paraISO(deISO(iso)) === iso;
}

type Tela = "missa" | "credencia";

/** O endereço guarda a tela e a data: #2026-12-25, #credencia ou #credencia-2026-12-25. */
function lerEndereco(): { tela: Tela; data: string } {
  const [, credencia, iso = ""] = /^#?(credencia)?-?(.*)$/.exec(location.hash) ?? [];
  return { tela: credencia ? "credencia" : "missa", data: dataValida(iso) ? iso : hoje() };
}
function endereco(tela: Tela, iso: string): string {
  const partes = [tela === "credencia" && "credencia", iso !== hoje() && iso].filter(Boolean);
  return partes.length > 0 ? `#${partes.join("-")}` : location.pathname;
}

let { tela, data } = lerEndereco();

function ler<T>(chave: string, padrao: T): T {
  try {
    return (JSON.parse(localStorage.getItem(chave) ?? "null") as T | null) ?? padrao;
  } catch {
    return padrao;
  }
}
function guardar(chave: string, valor: object) {
  try {
    if (Object.keys(valor).length === 0) localStorage.removeItem(chave);
    else localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // Sem armazenamento (aba anônima): vale só até recarregar.
  }
}
const lerEscolhas = (iso: string) => ler<Escolhas>(`escolhas:${iso}`, {});
let escolhas = lerEscolhas(data);

type Filho = Node | string | null | false | undefined;
type Atributos = Record<string, string | boolean | ((e: Event) => void)>;

function h(tag: string, atributos: Atributos = {}, ...filhos: Filho[]): HTMLElement {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(atributos)) {
    if (typeof v === "function") el.addEventListener(k, v);
    else if (v === true) el.setAttribute(k, "");
    else if (v !== false) el.setAttribute(k, v);
  }
  for (const f of filhos) if (f) el.append(f);
  return el;
}

const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const porExtenso = (iso: string) =>
  maiuscula(
    new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
      deISO(iso) * 86_400_000,
    ),
  );

const GRAU: Record<Celebracao["grau"], string> = {
  solenidade: "Solenidade",
  domingo: "Domingo",
  festa: "Festa",
  memoria: "Memória",
  facultativa: "Memória facultativa",
  feria: "Dia de semana",
  triduo: "Tríduo Pascal",
};

function irPara(iso: string) {
  if (!dataValida(iso)) return;
  data = iso;
  escolhas = lerEscolhas(iso);
  history.replaceState(null, "", endereco(tela, iso));
  desenhar();
}

function abrirTela(nova: Tela) {
  tela = nova;
  history.pushState(null, "", endereco(tela, data));
  desenhar();
  scrollTo(0, 0);
  document.getElementById(`tela-${nova}`)?.focus();
}

function escolher(mudanca: Partial<Escolhas>) {
  escolhas = { ...escolhas, ...mudanca };
  for (const k of Object.keys(escolhas) as (keyof Escolhas)[]) if (escolhas[k] === undefined) delete escolhas[k];
  guardar(`escolhas:${data}`, escolhas);
  const foco = document.activeElement?.id;
  desenhar();
  if (foco) document.getElementById(foco)?.focus();
}

/** Grupo de opções: um toque escolhe, outro toque na mesma desfaz. */
function opcoes(nome: string, itens: { valor: string; rotulo: string; pagina?: number; dica?: string }[], atual: string | undefined, aoEscolher: (v: string | undefined) => void) {
  return h(
    "ul",
    { class: "opcoes", "aria-label": nome },
    ...itens.map(({ valor, rotulo, pagina, dica }, i) =>
      h(
        "li",
        {},
        h(
          "button",
          {
            type: "button",
            id: `${nome.replace(/\W+/g, "-")}-${i}`,
            class: "opcao",
            "aria-pressed": valor === atual ? "true" : "false",
            click: () => aoEscolher(valor === atual ? undefined : valor),
          },
          h("span", { class: "opcao-nome" }, rotulo, dica ? h("small", {}, dica) : null),
          pagina ? h("span", { class: "opcao-pagina" }, String(pagina)) : null,
        ),
      ),
    ),
  );
}

function faixa(lista: Pagina[]): string {
  const n = lista.map((x) => x.pagina);
  const min = Math.min(...n);
  const max = Math.max(...n);
  if (min === max) return String(min);
  return max - min === new Set(n).size - 1 ? `${min}–${max}` : "";
}

interface Fita {
  titulo: string;
  pagina: string;
  corpo: Filho[];
  /** O passo não precisa de fita no livro. */
  semFita?: boolean;
}

function fitas(form: Formulario, dia: DiaLiturgico): Fita[] {
  const lista: Fita[] = [];
  const oracoes = oracoesEucaristicas(form, dia);
  const oracao = oracoes.find((o) => o.id === escolhas.oracao);

  lista.push({
    titulo: form.proprio.nome,
    pagina: String(form.proprio.pagina),
    corpo: [
      h("p", {}, form.prefacios.length > 0 ? "Antífonas, coleta, sobre as oferendas e depois da comunhão." : "Siga o livro a partir daqui."),
      form.complementos.length > 0 &&
        h(
          "div",
          { class: "complementos" },
          h("p", {}, form.complementos[0]!.nome === "Coleta da Missa" ? "Marque também:" : "O que faltar no próprio vem de:"),
          h("ul", {}, ...form.complementos.map((c) => h("li", {}, h("span", {}, c.nome), h("b", {}, String(c.pagina))))),
        ),
    ],
  });

  if (form.prefacios.length === 0) return lista;

  if (oracao?.prefacioProprio) {
    lista.push({
      titulo: "Prefácio",
      pagina: "",
      semFita: true,
      corpo: [h("p", {}, `Não precisa de fita: já vem na Oração Eucarística ${oracao.nome}.`)],
    });
  } else {
    const unico = form.prefacios.length === 1;
    const prefacio = unico ? form.prefacios[0] : form.prefacios.find((x) => x.pagina === escolhas.prefacio);
    lista.push({
      titulo: "Prefácio",
      pagina: prefacio ? String(prefacio.pagina) : faixa(form.prefacios),
      corpo: [
        h("p", {}, unico ? form.prefacios[0]!.nome : "O padre escolhe. Toque no que ele escolheu."),
        !unico &&
          opcoes(
            "Prefácio",
            form.prefacios.map((x) => ({ valor: String(x.pagina), rotulo: x.nome, pagina: x.pagina })),
            prefacio && String(prefacio.pagina),
            (v) => escolher({ prefacio: v === undefined ? undefined : Number(v) }),
          ),
      ],
    });
  }

  const principais = oracoes.filter((o) => /^[1-5]$/.test(o.id));
  const outras = oracoes.filter((o) => !/^[1-5]$/.test(o.id));
  const item = (o: (typeof oracoes)[number]) => ({ valor: o.id, rotulo: o.nome, pagina: o.pagina, dica: o.dica });
  const aoEscolherOracao = (v: string | undefined) => escolher({ oracao: v });
  lista.push({
    titulo: "Oração Eucarística",
    pagina: oracao ? String(oracao.pagina) : "",
    corpo: [
      h("p", {}, "O padre escolhe. Toque na que ele escolheu."),
      opcoes("Oração Eucarística", principais.map(item), oracao?.id, aoEscolherOracao),
      outras.length > 0 &&
        h(
          "details",
          { open: outras.includes(oracao!) },
          h("summary", {}, "Reconciliação e outras"),
          opcoes("Outras Orações Eucarísticas", outras.map(item), oracao?.id, aoEscolherOracao),
        ),
    ],
  });

  if (form.bencaos.length > 0) {
    const atual = form.bencaos.find((b) => b.nome === escolhas.bencao);
    lista.push({
      titulo: "Bênção final",
      pagina: atual ? String(atual.pagina) : "575",
      corpo: [
        h("p", {}, "A bênção simples está nos Ritos finais, p. 575. Se o padre preferir outra:"),
        opcoes(
          "Bênção final",
          form.bencaos.map((b) => ({ valor: b.nome, rotulo: b.nome, pagina: b.pagina })),
          atual?.nome,
          (v) => escolher({ bencao: v }),
        ),
      ],
    });
  }
  return lista;
}

/** Cada fita desce do cabeçalho até o passo que ela marca, como no livro. */
function roteiro(lista: Fita[]): HTMLElement {
  const comFita = lista.filter((f) => !f.semFita);
  const total = comFita.length;
  return h(
    "ol",
    { class: "roteiro", style: `--fitas:${total}` },
    ...lista.map((f, linha) =>
      h(
        "li",
        { class: "passo" },
        h(
          "div",
          { class: "fitas", "aria-hidden": "true" },
          ...comFita.map((outra, i) =>
            lista.indexOf(outra) < linha
              ? null
              : h("i", { class: outra === f ? "fita ponta" : "fita", style: `--faixa:${total - 1 - i}` }),
          ),
        ),
        h(
          "div",
          { class: "passo-corpo" },
          h("h2", {}, f.titulo),
          f.pagina ? h("p", { class: "pagina" }, h("span", {}, "p. "), f.pagina) : null,
          ...f.corpo,
        ),
      ),
    ),
  );
}

function navegacao(): HTMLElement {
  const n = deISO(data);
  const diaSemana = new Date(n * 86_400_000).getUTCDay();
  const ehHoje = data === hoje();
  const campo = h("input", {
    type: "date",
    id: "data",
    value: data,
    min: `${PRIMEIRO_ANO}-01-01`,
    max: `${ULTIMO_ANO}-12-31`,
    "aria-label": "Escolher data",
    change: (e) => irPara((e.target as HTMLInputElement).value),
  });
  return h(
    "nav",
    { "aria-label": "Datas" },
    h("button", { type: "button", id: "anterior", click: () => irPara(paraISO(n - 1)) }, "Dia anterior"),
    campo,
    h("button", { type: "button", id: "seguinte", click: () => irPara(paraISO(n + 1)) }, "Dia seguinte"),
    !ehHoje && h("button", { type: "button", id: "hoje", click: () => irPara(hoje()) }, "Hoje"),
    h("button", { type: "button", id: "domingo", click: () => irPara(paraISO(n + 7 - diaSemana)) }, "Próximo domingo"),
  );
}

function telas(): HTMLElement {
  const aba = (valor: Tela, nome: string) =>
    h("button", { type: "button", id: `tela-${valor}`, "aria-current": tela === valor ? "page" : false, click: () => tela !== valor && abrirTela(valor) }, nome);
  return h("nav", { class: "telas", "aria-label": "Telas" }, aba("missa", "Missal"), aba("credencia", "Credência"));
}

/** Itens da paróquia, que valem para todos os dias. */
const ITENS_PROPRIOS = "credencia-itens";
let itensProprios = ler<Item[]>(ITENS_PROPRIOS, []);

function credencia(celebracao: Celebracao, form: Formulario, dia: DiaLiturgico): HTMLElement {
  const { grupos, notas } = preparacao(celebracao, form, dia);
  const chave = `credencia:${data}:${celebracao.id}:${form.nome}`;
  let marcados = new Set(ler<string[]>(chave, []));
  const precisos = () => [...grupos.flatMap((g) => g.itens.filter((x) => !x.se)), ...itensProprios];

  const situacao = h("p", { role: "status" });
  const contar = () => {
    const itens = precisos();
    const faltam = itens.filter((x) => !marcados.has(x.id)).length;
    situacao.textContent = faltam === 0 ? "Tudo pronto." : `${faltam === 1 ? "Falta" : "Faltam"} ${faltam} de ${itens.length}`;
  };
  const marcar = (id: string, sim: boolean) => {
    if (sim) marcados.add(id);
    else marcados.delete(id);
    guardar(chave, [...marcados]);
    contar();
  };

  const linha = (x: Item, remover?: () => void) =>
    h(
      "li",
      {},
      h(
        "label",
        {},
        h("input", { type: "checkbox", checked: marcados.has(x.id), change: (e) => marcar(x.id, (e.target as HTMLInputElement).checked) }),
        h("span", {}, x.se ? h("em", {}, `${x.se}:`) : null, x.nome, x.sequencia ? h("small", { class: "sequencia" }, ...x.sequencia.map((nome, n) => h("span", {}, `${n + 1}. ${nome}`))) : null, x.detalhe ? h("small", {}, x.detalhe) : null),
      ),
      remover ? h("button", { type: "button", class: "remover", "aria-label": `Remover ${x.nome}`, click: remover }, "Remover") : null,
    );

  const daParoquia = h("ul", { class: "lista" });
  const mudarProprios = (itens: Item[]) => {
    itensProprios = itens;
    guardar(ITENS_PROPRIOS, itens);
    desenharProprios();
    contar();
  };
  const desenharProprios = () =>
    daParoquia.replaceChildren(
      ...itensProprios.map((x) =>
        linha(x, () => {
          mudarProprios(itensProprios.filter((y) => y.id !== x.id));
          campo.focus();
        }),
      ),
    );
  const campo = h("input", { type: "text", id: "novo-item", maxlength: "80", autocomplete: "off" }) as HTMLInputElement;
  const incluir = (e: Event) => {
    e.preventDefault();
    const nome = campo.value.trim();
    if (!nome) return;
    campo.value = "";
    mudarProprios([...itensProprios, { id: `proprio-${Date.now()}`, nome }]);
  };

  desenharProprios();
  contar();

  return h(
    "main",
    { class: "credencia" },
    h(
      "div",
      { class: "situacao" },
      situacao,
      h(
        "button",
        {
          type: "button",
          id: "desmarcar",
          click: () => {
            marcados = new Set();
            guardar(chave, []);
            for (const caixa of document.querySelectorAll<HTMLInputElement>(".lista input")) caixa.checked = false;
            contar();
          },
        },
        "Desmarcar tudo",
      ),
    ),
    ...notas.map((t) => h("p", { class: "rubrica" }, t)),
    ...grupos.map((g) =>
      h(
        "section",
        { class: "grupo" },
        h("h2", {}, g.titulo),
        g.fonte ? h("p", { class: "fonte" }, `${g.daParoquia ? "Organização da paróquia e " : ""}Missal, ${g.fonte}`) : null,
        h("ul", { class: "lista" }, ...g.itens.map((x) => linha(x))),
      ),
    ),
    h(
      "section",
      { class: "grupo" },
      h("h2", {}, "Da sua paróquia"),
      h("p", { class: "fonte" }, "O que você incluir aparece em todos os dias, só neste aparelho."),
      daParoquia,
      h(
        "form",
        { class: "incluir", submit: incluir },
        h("label", { for: "novo-item" }, "Novo item"),
        campo,
        h("button", { type: "submit" }, "Incluir"),
      ),
    ),
  );
}

function desenhar() {
  const dia = diaLiturgico(data);
  const celebracoes = [dia.principal, ...dia.opcoes];
  const celebracao = celebracoes.find((c) => c.id === escolhas.celebracao) ?? dia.principal;
  const formas = formularios(celebracao, dia);
  const form = formas.find((x) => x.nome === escolhas.missa) ?? formas.find((x) => x.nome === "Dia" || x.nome === "Ceia do Senhor") ?? formas[0]!;
  const livro = lecionario(celebracao, dia);
  const temMissa = form.prefacios.length > 0;

  document.documentElement.dataset.cor = celebracao.cor;
  document.title = `${tela === "credencia" ? "Credência: " : ""}${celebracao.nome} | Mesc-digital`;

  const limpa = { prefacio: undefined, oracao: undefined, bencao: undefined };

  app.replaceChildren(
    h(
      "header",
      {},
      telas(),
      navegacao(),
      h("p", { class: "data" }, porExtenso(data)),
      h("h1", {}, celebracao.nome),
      h("p", { class: "grau" }, `${GRAU[celebracao.grau]}. Paramentos: ${celebracao.cor}.`),
      celebracoes.length > 1
        ? h(
            "div",
            { class: "alternativas" },
            h("p", {}, "O padre também pode celebrar:"),
            opcoes(
              "Celebração",
              celebracoes.map((c) => ({ valor: c.id, rotulo: c.nome })),
              celebracao.id,
              (v) => escolher({ ...limpa, celebracao: v, missa: undefined }),
            ),
          )
        : null,
      formas.length > 1
        ? h(
            "div",
            { class: "alternativas" },
            h("p", {}, "Qual Missa?"),
            opcoes(
              "Missa",
              formas.map((x) => ({ valor: x.nome, rotulo: x.nome })),
              form.nome,
              (v) => escolher({ ...limpa, missa: v ?? form.nome }),
            ),
          )
        : null,
    ),
    tela === "credencia" ? credencia(celebracao, form, dia) : h(
      "main",
      {},
      roteiro(fitas(form, dia)),
      h(
        "section",
        { class: "folha" },
        h("h2", {}, temMissa ? "Nesta Missa" : "Nesta celebração"),
        h(
          "dl",
          {},
          temMissa ? h("div", {}, h("dt", {}, "Glória"), h("dd", {}, form.gloria ? "Sim, p. 442" : "Não")) : null,
          temMissa ? h("div", {}, h("dt", {}, "Creio"), h("dd", {}, form.creio ? "Sim, p. 444" : "Não")) : null,
          h("div", {}, h("dt", {}, "Leituras"), h("dd", {}, livro.livro, h("small", {}, livro.detalhe))),
          dia.comemoracoes.length > 0
            ? h(
                "div",
                {},
                h("dt", {}, "Santo do dia"),
                h(
                  "dd",
                  {},
                  ...dia.comemoracoes.map((c) => h("span", { class: "linha" }, `${c.nome}${c.pagina ? `, p. ${c.pagina}` : ""}`)),
                  h("small", {}, "Só a coleta pode ser a do santo. O resto é da Missa do dia."),
                ),
              )
            : null,
        ),
        ...[...form.notas, ...dia.avisos].map((t) => h("p", { class: "rubrica" }, t)),
      ),
      temMissa
        ? h(
            "section",
            { class: "folha" },
            h("h2", {}, "Páginas que não mudam"),
            h(
              "dl",
              { class: "fixas" },
              ...(
                [
                  ["Ritos iniciais", 430],
                  ["Liturgia da Palavra", 443],
                  ["Preparação das oferendas", 446],
                  ["Rito da comunhão", 569],
                  ["Ritos finais", 575],
                ] as const
              ).map(([nome, pag]) => h("div", {}, h("dt", {}, nome), h("dd", {}, `p. ${pag}`))),
            ),
          )
        : null,
    ),
    h(
      "footer",
      {},
      h("p", {}, "Páginas do Missal Romano, 3ª edição típica, CNBB 2023. Confira no livro da sua paróquia antes da Missa."),
      h("p", {}, "Calendário do Brasil, da Arquidiocese de São Paulo e da Paróquia São Francisco de Assis."),
    ),
  );
}

function seguirEndereco() {
  const novo = lerEndereco();
  tela = novo.tela;
  irPara(novo.data);
}
addEventListener("hashchange", seguirEndereco);
addEventListener("popstate", seguirEndereco);
desenhar();
