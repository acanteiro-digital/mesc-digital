import { describe, expect, it } from "vitest";
import { deISO, diaLiturgico, paraISO } from "../src/calendario";
import { preparacao } from "../src/credencia";
import { formularios } from "../src/missal";

function lista(iso: string, missa?: string) {
  const dia = diaLiturgico(iso);
  const formas = formularios(dia.principal, dia);
  const form = formas.find((f) => f.nome === missa) ?? formas[0]!;
  const itens = preparacao(dia.principal, form, dia).grupos.flatMap((g) => g.itens);
  return { ids: itens.map((x) => x.id), item: (id: string) => itens.find((x) => x.id === id) };
}

describe("credência", () => {
  it("Missa comum segue a organização da paróquia", () => {
    const { ids, item } = lista("2026-12-22");
    expect(ids.slice(0, 5)).toEqual(["calice", "ciborio", "galhetas", "lavabo", "sineta"]);
    expect(item("calice")!.sequencia).toEqual(["Cálice", "Sanguíneo", "Patena", "Hóstia magna", "Corporal"]);
    for (const id of ["veu", "pala", "patena-comunhao"]) expect(ids).not.toContain(id);
    expect(item("velas")!.nome).toContain("ao menos duas");
    expect(ids).not.toContain("aspersao");
  });

  it("domingo oferece a aspersão e pede mais velas", () => {
    const { item } = lista("2027-06-20");
    expect(item("aspersao")!.se).toBeTruthy();
    expect(item("velas")!.nome).toContain("quatro ou seis");
  });

  it.each([
    ["2026-12-22", "roxa"],
    ["2026-12-13", "roxa"],
    ["2026-12-25", "branca"],
    ["2027-06-22", "verde"],
    ["2027-03-21", "vermelha"],
    ["2027-04-10", "branca"],
  ])("toalha de %s é %s", (iso, cor) => {
    expect(lista(iso).item("toalha")!.nome).toBe(`Toalha ${cor} no altar e no ambão`);
  });

  it("Sexta-feira Santa não tem cálice, pão nem vinho", () => {
    const { ids } = lista("2027-03-26");
    for (const id of ["calice", "patena", "ciborio", "galhetas", "sineta", "velas"]) expect(ids).not.toContain(id);
    expect(ids).toEqual(expect.arrayContaining(["toalha", "corporal", "veu-umeral", "cruz"]));
  });

  it.each([
    ["2027-02-10", undefined, "cinzas"],
    ["2027-03-21", undefined, "ramos"],
    ["2027-03-25", "Ceia do Senhor", "hostias-amanha"],
    ["2027-03-25", "Missa do Crisma", "oleos"],
    ["2027-03-27", undefined, "cirio"],
    ["2027-02-02", undefined, "velas-povo"],
    ["2027-05-27", undefined, "ostensorio"],
    ["2027-05-16", "Dia", "cirio-aceso"],
  ])("%s %s pede %s", (iso, missa, id) => {
    expect(lista(iso, missa).ids).toContain(id);
  });

  it("nenhum item se repete, em todas as Missas de 2024 a 2050", () => {
    for (let n = deISO("2024-01-01"); n <= deISO("2050-12-31"); n++) {
      const dia = diaLiturgico(paraISO(n));
      for (const c of [dia.principal, ...dia.opcoes])
        for (const f of formularios(c, dia)) {
          const ids = preparacao(c, f, dia).grupos.flatMap((g) => g.itens.map((x) => x.id));
          expect(new Set(ids).size, `${dia.data} ${c.id}`).toBe(ids.length);
        }
    }
  });
});
