import assert from "node:assert/strict";
import test from "node:test";
import { demoData } from "../src/demo.ts";
import { videoExercicio } from "../src/format.ts";

test("usa o link de vídeo cadastrado no exercício", () => {
  const url = "https://www.youtube.com/results?search_query=supino+reto+execu%C3%A7%C3%A3o";
  assert.equal(videoExercicio("Supino reto", url), url);
});

test("gera uma busca de demonstração quando o exercício não tem link", () => {
  const url = videoExercicio("Remada sentada", null);
  assert.equal(
    url,
    "https://www.youtube.com/results?search_query=Remada%20sentada%20execu%C3%A7%C3%A3o",
  );
  assert.equal(videoExercicio("Prancha lateral", "  "), videoExercicio("Prancha lateral", null));
});

test("todos os exercícios de demonstração têm vídeo", () => {
  const exercicios = demoData.treinos.flatMap((treino) => treino.exercicios);
  assert.ok(exercicios.length > 0);
  for (const exercicio of exercicios) {
    assert.ok(exercicio.video_url, `${exercicio.nome} está sem vídeo`);
    assert.match(videoExercicio(exercicio.nome, exercicio.video_url), /^https:\/\//);
  }
});
