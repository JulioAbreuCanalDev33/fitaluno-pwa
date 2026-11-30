import assert from "node:assert/strict";
import test from "node:test";
import {
  classificarMetodo,
  detectarBandeira,
  formatarNumeroCartao,
  formatarValidade,
  luhnValido,
  resumoMetodo,
  validadeValida,
  type MetodoPagamento,
} from "../src/pagamentos.ts";

test("mascara o número do cartão em grupos de quatro dígitos", () => {
  assert.equal(formatarNumeroCartao("4111111111111111"), "4111 1111 1111 1111");
  assert.equal(formatarNumeroCartao("4111-1111-abcd1111"), "4111 1111 1111");
  assert.equal(formatarNumeroCartao("12345678901234567890").replace(/\s/g, "").length, 19);
});

test("mascara a validade como MM/AA", () => {
  assert.equal(formatarValidade("1229"), "12/29");
  assert.equal(formatarValidade("1"), "1");
  assert.equal(formatarValidade("12ab29/99"), "12/29");
});

test("identifica a bandeira pelo prefixo", () => {
  assert.equal(detectarBandeira("4111 1111 1111 1111"), "Visa");
  assert.equal(detectarBandeira("5555555555554444"), "Mastercard");
  assert.equal(detectarBandeira("378282246310005"), "American Express");
  assert.equal(detectarBandeira("5067170700000000"), "Elo");
  assert.equal(detectarBandeira("1234567812345670"), "Cartão");
});

test("valida o número com o algoritmo de Luhn", () => {
  assert.equal(luhnValido("4111111111111111"), true);
  assert.equal(luhnValido("5555 5555 5555 4444"), true);
  assert.equal(luhnValido("378282246310005"), true);
  assert.equal(luhnValido("4111111111111112"), false);
  assert.equal(luhnValido("123"), false);
});

test("aceita apenas validades futuras e meses possíveis", () => {
  const agora = new Date(2026, 0, 15);
  assert.equal(validadeValida("0127", agora), true);
  assert.equal(validadeValida("0126", agora), true);
  assert.equal(validadeValida("1225", agora), false);
  assert.equal(validadeValida("1327", agora), false);
  assert.equal(validadeValida("12", agora), false);
});

test("classifica o método dos lançamentos do histórico", () => {
  assert.equal(classificarMetodo("PIX"), "pix");
  assert.equal(classificarMetodo("Cartão de crédito •••• 4242"), "credito");
  assert.equal(classificarMetodo("cartao de debito"), "debito");
  assert.equal(classificarMetodo(null), "outro");
});

test("resume o método escolhido sem expor o número do cartão", () => {
  const credito: MetodoPagamento = {
    tipo: "credito",
    cartao: { bandeira: "Visa", ultimos4: "1111", validade: "12/29" },
  };
  assert.equal(resumoMetodo(null), "—");
  assert.equal(resumoMetodo({ tipo: "pix" }), "PIX");
  assert.equal(resumoMetodo(credito), "Cartão de crédito Visa •••• 1111");
  assert.ok(!resumoMetodo(credito).includes("4111"));
});
