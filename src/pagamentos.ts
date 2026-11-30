export type TipoCartao = "credito" | "debito";
export type TipoMetodo = "pix" | TipoCartao;

/** Só o que pode ser guardado: nunca número completo nem CVV. */
export interface CartaoResumo {
  bandeira: string;
  ultimos4: string;
  validade: string;
}

export interface MetodoPagamento {
  tipo: TipoMetodo;
  cartao?: CartaoResumo;
}

const CHAVE_METODO = "fitaluno.metodo-pagamento";

export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

export function formatarNumeroCartao(valor: string): string {
  return somenteDigitos(valor)
    .slice(0, 19)
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

export function formatarValidade(valor: string): string {
  const digitos = somenteDigitos(valor).slice(0, 4);
  return digitos.length > 2 ? `${digitos.slice(0, 2)}/${digitos.slice(2)}` : digitos;
}

export function detectarBandeira(numero: string): string {
  const digitos = somenteDigitos(numero);
  if (/^4/.test(digitos)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(digitos)) return "Mastercard";
  if (/^3[47]/.test(digitos)) return "American Express";
  if (/^(5067|4576|4011)/.test(digitos)) return "Elo";
  return "Cartão";
}

/** Algoritmo de Luhn: confere se a sequência de dígitos pode ser um cartão válido. */
export function luhnValido(numero: string): boolean {
  const digitos = somenteDigitos(numero);
  if (digitos.length < 13 || digitos.length > 19) return false;

  let soma = 0;
  let dobrar = false;
  for (let i = digitos.length - 1; i >= 0; i--) {
    let valor = Number(digitos[i]);
    if (dobrar) {
      valor *= 2;
      if (valor > 9) valor -= 9;
    }
    soma += valor;
    dobrar = !dobrar;
  }
  return soma % 10 === 0;
}

export function validadeValida(validade: string, agora: Date = new Date()): boolean {
  const digitos = somenteDigitos(validade);
  if (digitos.length !== 4) return false;

  const mes = Number(digitos.slice(0, 2));
  const ano = 2000 + Number(digitos.slice(2));
  if (mes < 1 || mes > 12) return false;

  // Primeiro dia do mês seguinte: a validade ainda cobre o mês informado.
  return new Date(ano, mes, 1) > agora;
}

export function classificarMetodo(metodo: string | null | undefined): TipoMetodo | "outro" {
  const texto = (metodo ?? "").toLocaleLowerCase("pt-BR");
  if (texto.includes("pix")) return "pix";
  if (texto.includes("crédito") || texto.includes("credito")) return "credito";
  if (texto.includes("débito") || texto.includes("debito")) return "debito";
  return "outro";
}

export function resumoMetodo(metodo: MetodoPagamento | null): string {
  if (!metodo) return "—";
  if (metodo.tipo === "pix") return "PIX";

  const nome = metodo.tipo === "credito" ? "Cartão de crédito" : "Cartão de débito";
  if (!metodo.cartao) return nome;
  return `${nome} ${metodo.cartao.bandeira} •••• ${metodo.cartao.ultimos4}`;
}

export function carregarMetodo(): MetodoPagamento | null {
  try {
    const bruto = localStorage.getItem(CHAVE_METODO);
    if (!bruto) return null;
    const metodo = JSON.parse(bruto) as MetodoPagamento;
    if (metodo.tipo === "pix" || metodo.tipo === "credito" || metodo.tipo === "debito") {
      return metodo;
    }
    return null;
  } catch {
    return null;
  }
}

export function salvarMetodo(metodo: MetodoPagamento | null): void {
  try {
    if (metodo) localStorage.setItem(CHAVE_METODO, JSON.stringify(metodo));
    else localStorage.removeItem(CHAVE_METODO);
  } catch {
    // Navegação privada ou armazenamento bloqueado: segue sem persistir.
  }
}
