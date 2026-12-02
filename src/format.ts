export function money(value: number | string | null | undefined): string {
  const n = Number(value ?? 0);
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n);
}

export function dateBR(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("pt-BR");
}

export function firstName(name: string | null | undefined): string {
  if (!name) return "Aluno";
  return name.trim().split(/\s+/)[0];
}

/**
 * Retorna o vídeo de demonstração do exercício. Se o catálogo ainda não tiver
 * um link cadastrado, monta uma busca no YouTube para o nome do exercício —
 * garantindo que nenhum treino fique sem demonstração.
 */
export function videoExercicio(
  nome: string,
  videoUrl: string | null | undefined,
): string {
  const url = videoUrl?.trim();
  if (url) return url;
  const busca = `${nome.trim() || "exercício"} execução`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(busca)}`;
}
