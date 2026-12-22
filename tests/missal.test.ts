import { describe, expect, it } from "vitest";
import { deISO, diaLiturgico, paraISO } from "../src/calendario";
import { formularios, lecionario, oracoesEucaristicas } from "../src/missal";

function missa(iso: string, n = 0) {
  const dia = diaLiturgico(iso);
  return { dia, form: formularios(dia.principal, dia)[n]! };
}

describe("páginas", () => {
  it.each([
    ["2026-12-22", 122, [453, 454]],
    ["2026-12-27", 134, [455, 456, 457]],
    ["2027-02-10", 163, [461, 462]],
    ["2027-02-14", 170, [170]],
    ["2027-03-17", 210, [464]],
    ["2027-05-13", 369, [466, 467, 468, 469, 470, 471, 472, 473]],
    ["2027-06-20", 394, [474, 475, 476, 477, 478, 479, 480, 481, 482, 483]],
    ["2027-01-25", 666, [498]],
    ["2027-11-21", 425, [426]],
  ])("%s", (iso, proprio, prefacios) => {
    const { form } = missa(iso);
    expect(form.proprio.pagina).toBe(proprio);
    expect(form.prefacios.map((p) => p.pagina)).toEqual(prefacios);
  });

  it("memória da Quinta-feira usa o Comum pascal dos mártires no Tempo Pascal", () => {
    const dia = diaLiturgico("2027-04-28");
    const chanel = dia.opcoes.find((c) => c.id === "pedro-chanel")!;
    expect(formularios(chanel, dia)[0]!.complementos.map((c) => c.pagina)).toContain(916);
  });
});

describe("Oração Eucarística", () => {
  const ids = (iso: string) => {
    const { dia, form } = missa(iso);
    return oracoesEucaristicas(form, dia).map((o) => o.id);
  };
  it("IV e V só quando o dia não tem prefácio próprio", () => {
    expect(ids("2026-12-22")).toEqual(["1", "2", "3"]);
    expect(ids("2027-06-20")).toEqual(["1", "2", "3", "4", "5", "r1", "r2"]);
  });
  it("nenhuma na Sexta-feira da Paixão", () => expect(ids("2027-03-26")).toEqual([]));
});

it("Lecionário Semanal traz a semana e o ano", () => {
  const { dia } = missa("2027-06-22");
  expect(lecionario(dia.principal, dia)).toEqual({ livro: "Lecionário Semanal", detalhe: "12ª semana, Ano I" });
});

it("todo dia de 2024 a 2050 tem Missa com páginas válidas, em todas as opções", () => {
  for (let n = deISO("2024-01-01"); n <= deISO("2050-12-31"); n++) {
    const dia = diaLiturgico(paraISO(n));
    for (const c of [dia.principal, ...dia.opcoes]) {
      const formas = formularios(c, dia);
      expect(formas.length, dia.data).toBeGreaterThan(0);
      for (const f of formas) {
        const paginas = [f.proprio, ...f.complementos, ...f.prefacios, ...f.bencaos].map((x) => x.pagina);
        const ok = paginas.every((x) => Number.isInteger(x) && x >= 95 && x <= 1200);
        if (!ok) throw new Error(`${dia.data} ${c.id}: ${paginas.join()}`);
        const repetidos = new Set(f.prefacios.map((x) => x.pagina)).size !== f.prefacios.length;
        if (repetidos) throw new Error(`${dia.data} ${c.id}: prefácio repetido`);
      }
    }
  }
});
