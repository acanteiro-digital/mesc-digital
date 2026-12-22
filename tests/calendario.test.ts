import { describe, expect, it } from "vitest";
import { advento, deISO, diaLiturgico, paraISO, pascoa } from "../src/calendario";

const id = (iso: string) => diaLiturgico(iso).principal.id;

// Tabelas das p. 90-91 do Missal: Cinzas, Páscoa, Ascensão, Pentecostes,
// (Para 2028 o livro traz Cinzas em 2/3, erro de impressão: a Páscoa em 16/4 exige 1/3.)
// Corpus Christi, 1º domingo do Advento, ciclos e semana após Pentecostes.
const TABELA: [number, string, string, string, string, string, string, string, string, string, number][] = [
  [2024, "B", "II", "02-14", "03-31", "05-12", "05-19", "05-30", "12-01", "02-13", 7],
  [2025, "C", "I", "03-05", "04-20", "06-01", "06-08", "06-19", "11-30", "03-04", 10],
  [2026, "A", "II", "02-18", "04-05", "05-17", "05-24", "06-04", "11-29", "02-17", 8],
  [2027, "B", "I", "02-10", "03-28", "05-09", "05-16", "05-27", "11-28", "02-09", 7],
  [2028, "C", "II", "03-01", "04-16", "05-28", "06-04", "06-15", "12-03", "02-29", 9],
  [2029, "A", "I", "02-14", "04-01", "05-13", "05-20", "05-31", "12-02", "02-13", 7],
  [2030, "B", "II", "03-06", "04-21", "06-02", "06-09", "06-20", "12-01", "03-05", 10],
  [2031, "C", "I", "02-26", "04-13", "05-25", "06-01", "06-12", "11-30", "02-25", 9],
  [2033, "B", "I", "03-02", "04-17", "05-29", "06-05", "06-16", "11-27", "03-01", 10],
];

describe("tabela dos tempos do Missal", () => {
  it.each(TABELA)("%i", (ano, dominical, ferial, cinzas, pas, asc, pent, corpus, adv, fimTC, semana) => {
    expect(id(`${ano}-${cinzas}`)).toBe("cinzas");
    expect(paraISO(pascoa(ano))).toBe(`${ano}-${pas}`);
    expect(id(`${ano}-${asc}`)).toBe("ascensao");
    expect(id(`${ano}-${pent}`)).toBe("pentecostes");
    expect(id(`${ano}-${corpus}`)).toBe("corpus-christi");
    expect(paraISO(advento(ano))).toBe(`${ano}-${adv}`);
    expect(diaLiturgico(`${ano}-${fimTC}`).tempo).toBe("comum");
    const depois = diaLiturgico(paraISO(deISO(`${ano}-${pent}`) + 1));
    expect(depois.semana).toBe(semana);
    expect([depois.anoDominical, depois.anoFerial]).toEqual([dominical, ferial]);
  });
});

describe("precedência", () => {
  it.each([
    ["2026-12-22", "advento-dia-22"],
    ["2026-12-27", "sagrada-familia"],
    ["2027-01-03", "epifania"],
    ["2027-01-10", "batismo"],
    ["2027-01-25", "conversao-de-paulo"],
    ["2026-01-25", "conversao-de-paulo"], // domingo: solenidade do padroeiro prevalece
    ["2027-04-05", "anunciacao"], // 25/3 cai na Semana Santa
    ["2027-07-04", "pedro-paulo"],
    ["2026-08-16", "assuncao"],
    ["2026-10-04", "francisco-de-assis"], // titular, em domingo
    ["2026-10-12", "aparecida"],
    ["2026-11-01", "todos-os-santos"],
    ["2025-11-01", "todos-os-santos"],
    ["2025-11-02", "finados"],
    ["2026-05-25", "mae-da-igreja"],
    ["2022-12-25", "natal"],
    ["2022-12-30", "sagrada-familia"], // Natal em domingo
    ["2023-01-09", "batismo"], // Epifania em 8/1
    ["2027-09-05", "comum-23-0"], // festa da Dedicação cede ao domingo
    ["2028-09-05", "dedicacao-da-catedral"],
  ])("%s é %s", (iso, esperado) => expect(id(iso)).toBe(esperado));

  it("na Quaresma e de 17 a 24/12 o santo vira comemoração", () => {
    expect(diaLiturgico("2026-12-21").comemoracoes.map((c) => c.id)).toEqual(["canisio"]);
    expect(diaLiturgico("2027-02-23").comemoracoes.map((c) => c.id)).toEqual(["policarpo"]);
  });

  it("duas memórias no mesmo dia ficam facultativas", () => {
    const dia = diaLiturgico("2027-06-05");
    expect(dia.principal.grau).toBe("feria");
    expect(dia.opcoes.map((c) => c.id)).toEqual(expect.arrayContaining(["bonifacio", "imaculado-coracao"]));
  });
});
