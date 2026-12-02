import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { demoData } from "../src/demo.ts";

const MINIMO_POR_CATEGORIA = 7;

test("cada categoria de treino tem pelo menos 7 exercícios", () => {
  assert.ok(demoData.treinos.length >= 5);
  for (const treino of demoData.treinos) {
    assert.ok(
      (treino.exercicios?.length ?? 0) >= MINIMO_POR_CATEGORIA,
      `${treino.titulo} tem menos de ${MINIMO_POR_CATEGORIA} exercícios`,
    );
  }
});

test("todo exercício do demo tem vídeo focado no próprio nome", () => {
  const nomes = new Set<string>();
  for (const treino of demoData.treinos) {
    for (const exercicio of treino.exercicios ?? []) {
      assert.ok(exercicio.video_url, `${exercicio.nome} está sem vídeo`);
      assert.match(exercicio.video_url!, /^https:\/\/www\.youtube\.com\/results\?search_query=/);
      assert.ok(!nomes.has(exercicio.nome), `exercício duplicado: ${exercicio.nome}`);
      nomes.add(exercicio.nome);
    }
  }
});

test("o seed do Supabase tem pelo menos 7 exercícios por treino e vídeo em todos", () => {
  const sql = readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8");
  const porTreino = new Map<string, number>();
  for (const linha of sql.split("\n")) {
    const match = linha.match(
      /^\s*\('c[0-9a-f-]+',\s*'(b[0-9a-f-]+)',\s*'[^']+',.*'https:\/\/www\.youtube\.com\/results\?search_query=/,
    );
    if (!match) continue;
    porTreino.set(match[1], (porTreino.get(match[1]) ?? 0) + 1);
  }

  assert.equal(porTreino.size, 5);
  for (const [treinoId, total] of porTreino) {
    assert.ok(total >= MINIMO_POR_CATEGORIA, `${treinoId} tem apenas ${total} exercícios`);
  }

  const insertsSemVideo = sql
    .split("\n")
    .filter((linha) => /^\s*\('c[0-9a-f-]+',\s*'b[0-9a-f-]+'/.test(linha))
    .filter((linha) => !linha.includes("video_url") && !linha.includes("youtube.com/results"));
  assert.deepEqual(insertsSemVideo, []);
});
