import type { AppData } from "./types";

export const demoSession = {
  user: {
    id: "demo-user",
    email: "aluno@exemplo.com",
    user_metadata: { nome: "Aluno Demo" },
  },
} as never;

export const demoData: AppData = {
  aluno: {
    id: "demo-user",
    nome: "Aluno Demo",
    telefone: null,
    avatar_url: null,
    criado_em: new Date().toISOString(),
  },
  treinos: [
    {
      id: "demo-t1",
      titulo: "Treino A - Força",
      descricao: "Peito, pernas e costas com foco em força.",
      nivel: "iniciante",
      duracao_min: 50,
      exercicios: [
        { id: "e1", treino_id: "demo-t1", nome: "Supino reto", series: 4, repeticoes: "8-10", carga_sugerida: "40 kg", video_url: "https://www.youtube.com/results?search_query=supino+reto+execu%C3%A7%C3%A3o+correta", ordem: 1 },
        { id: "e2", treino_id: "demo-t1", nome: "Agachamento livre", series: 4, repeticoes: "10-12", carga_sugerida: "60 kg", video_url: "https://www.youtube.com/results?search_query=agachamento+livre+execu%C3%A7%C3%A3o+correta", ordem: 2 },
        { id: "e3", treino_id: "demo-t1", nome: "Remada sentada", series: 3, repeticoes: "12", carga_sugerida: "50 kg", video_url: "https://www.youtube.com/results?search_query=remada+sentada+execu%C3%A7%C3%A3o+correta", ordem: 3 },
        { id: "e4", treino_id: "demo-t1", nome: "Desenvolvimento com halteres", series: 3, repeticoes: "10-12", carga_sugerida: "14 kg", video_url: "https://www.youtube.com/results?search_query=desenvolvimento+com+halteres+ombro+execu%C3%A7%C3%A3o", ordem: 4 },
        { id: "e5", treino_id: "demo-t1", nome: "Leg press 45°", series: 4, repeticoes: "10-12", carga_sugerida: "120 kg", video_url: "https://www.youtube.com/results?search_query=leg+press+45+graus+execu%C3%A7%C3%A3o", ordem: 5 },
        { id: "e6", treino_id: "demo-t1", nome: "Puxada na frente", series: 3, repeticoes: "10-12", carga_sugerida: "45 kg", video_url: "https://www.youtube.com/results?search_query=puxada+na+frente+pulley+execu%C3%A7%C3%A3o", ordem: 6 },
        { id: "e7", treino_id: "demo-t1", nome: "Rosca direta com barra", series: 3, repeticoes: "10-12", carga_sugerida: "20 kg", video_url: "https://www.youtube.com/results?search_query=rosca+direta+com+barra+execu%C3%A7%C3%A3o", ordem: 7 },
      ],
    },
    {
      id: "demo-t2",
      titulo: "Treino B - Cardio e Core",
      descricao: "Condicionamento e musculatura abdominal.",
      nivel: "intermediário",
      duracao_min: 35,
      exercicios: [
        { id: "e8", treino_id: "demo-t2", nome: "Esteira ergométrica", series: 1, repeticoes: "20 min", carga_sugerida: null, video_url: "https://www.youtube.com/results?search_query=esteira+ergom%C3%A9trica+treino+cardio", ordem: 1 },
        { id: "e9", treino_id: "demo-t2", nome: "Prancha isométrica", series: 3, repeticoes: "45 seg", carga_sugerida: null, video_url: "https://www.youtube.com/results?search_query=prancha+isom%C3%A9trica+abdominal+execu%C3%A7%C3%A3o", ordem: 2 },
        { id: "e10", treino_id: "demo-t2", nome: "Abdominal crunch", series: 3, repeticoes: "20", carga_sugerida: null, video_url: "https://www.youtube.com/results?search_query=abdominal+crunch+execu%C3%A7%C3%A3o+correta", ordem: 3 },
        { id: "e11", treino_id: "demo-t2", nome: "Polichinelos", series: 3, repeticoes: "30 seg", carga_sugerida: null, video_url: "https://www.youtube.com/results?search_query=polichinelos+exerc%C3%ADcio+cardio+execu%C3%A7%C3%A3o", ordem: 4 },
        { id: "e12", treino_id: "demo-t2", nome: "Mountain climber", series: 3, repeticoes: "30 seg", carga_sugerida: null, video_url: "https://www.youtube.com/results?search_query=mountain+climber+exerc%C3%ADcio+execu%C3%A7%C3%A3o", ordem: 5 },
        { id: "e13", treino_id: "demo-t2", nome: "Abdominal bicicleta", series: 3, repeticoes: "20 cada lado", carga_sugerida: null, video_url: "https://www.youtube.com/results?search_query=abdominal+bicicleta+execu%C3%A7%C3%A3o+correta", ordem: 6 },
        { id: "e14", treino_id: "demo-t2", nome: "Elevação de pernas", series: 3, repeticoes: "12-15", carga_sugerida: null, video_url: "https://www.youtube.com/results?search_query=eleva%C3%A7%C3%A3o+de+pernas+abdominal+execu%C3%A7%C3%A3o", ordem: 7 },
      ],
    },
    {
      id: "demo-t3",
      titulo: "Treino C - Full Body",
      descricao: "Circuito completo para o corpo todo.",
      nivel: "intermediário",
      duracao_min: 45,
      exercicios: [
        { id: "e15", treino_id: "demo-t3", nome: "Levantamento terra", series: 3, repeticoes: "6-8", carga_sugerida: "80 kg", video_url: "https://www.youtube.com/results?search_query=levantamento+terra+execu%C3%A7%C3%A3o+correta", ordem: 1 },
        { id: "e16", treino_id: "demo-t3", nome: "Flexão de braço", series: 3, repeticoes: "15", carga_sugerida: null, video_url: "https://www.youtube.com/results?search_query=flex%C3%A3o+de+bra%C3%A7o+execu%C3%A7%C3%A3o+correta", ordem: 2 },
        { id: "e17", treino_id: "demo-t3", nome: "Bike ergométrica", series: 1, repeticoes: "15 min", carga_sugerida: null, video_url: "https://www.youtube.com/results?search_query=bike+ergom%C3%A9trica+treino+cardio", ordem: 3 },
        { id: "e18", treino_id: "demo-t3", nome: "Afundo com halteres", series: 3, repeticoes: "10 cada perna", carga_sugerida: "10 kg", video_url: "https://www.youtube.com/results?search_query=afundo+com+halteres+execu%C3%A7%C3%A3o", ordem: 4 },
        { id: "e19", treino_id: "demo-t3", nome: "Remada curvada", series: 3, repeticoes: "10-12", carga_sugerida: "30 kg", video_url: "https://www.youtube.com/results?search_query=remada+curvada+com+barra+execu%C3%A7%C3%A3o", ordem: 5 },
        { id: "e20", treino_id: "demo-t3", nome: "Desenvolvimento militar", series: 3, repeticoes: "10-12", carga_sugerida: "20 kg", video_url: "https://www.youtube.com/results?search_query=desenvolvimento+militar+barra+execu%C3%A7%C3%A3o", ordem: 6 },
        { id: "e21", treino_id: "demo-t3", nome: "Prancha abdominal", series: 3, repeticoes: "40 seg", carga_sugerida: null, video_url: "https://www.youtube.com/results?search_query=prancha+abdominal+execu%C3%A7%C3%A3o+correta", ordem: 7 },
      ],
    },
    {
      id: "demo-t4",
      titulo: "Treino D - Hipertrofia",
      descricao: "Séries mais longas e carga progressiva para ganho de massa.",
      nivel: "avançado",
      duracao_min: 60,
      exercicios: [
        { id: "e22", treino_id: "demo-t4", nome: "Supino inclinado halteres", series: 5, repeticoes: "8-10", carga_sugerida: "28 kg", video_url: "https://www.youtube.com/results?search_query=supino+inclinado+com+halteres+execu%C3%A7%C3%A3o", ordem: 1 },
        { id: "e23", treino_id: "demo-t4", nome: "Agachamento hack", series: 4, repeticoes: "10-12", carga_sugerida: "120 kg", video_url: "https://www.youtube.com/results?search_query=agachamento+hack+execu%C3%A7%C3%A3o", ordem: 2 },
        { id: "e24", treino_id: "demo-t4", nome: "Barra fixa pegada neutra", series: 4, repeticoes: "8-10", carga_sugerida: null, video_url: "https://www.youtube.com/results?search_query=barra+fixa+pegada+neutra+execu%C3%A7%C3%A3o", ordem: 3 },
        { id: "e25", treino_id: "demo-t4", nome: "Rosca alternada com halteres", series: 4, repeticoes: "10-12", carga_sugerida: "14 kg", video_url: "https://www.youtube.com/results?search_query=rosca+alternada+com+halteres+execu%C3%A7%C3%A3o", ordem: 4 },
        { id: "e26", treino_id: "demo-t4", nome: "Tríceps testa com barra", series: 4, repeticoes: "10-12", carga_sugerida: "20 kg", video_url: "https://www.youtube.com/results?search_query=tr%C3%ADceps+testa+com+barra+execu%C3%A7%C3%A3o", ordem: 5 },
        { id: "e27", treino_id: "demo-t4", nome: "Elevação lateral", series: 4, repeticoes: "12-15", carga_sugerida: "10 kg", video_url: "https://www.youtube.com/results?search_query=eleva%C3%A7%C3%A3o+lateral+ombro+execu%C3%A7%C3%A3o", ordem: 6 },
        { id: "e28", treino_id: "demo-t4", nome: "Cadeira extensora", series: 4, repeticoes: "12-15", carga_sugerida: "50 kg", video_url: "https://www.youtube.com/results?search_query=cadeira+extensora+execu%C3%A7%C3%A3o", ordem: 7 },
      ],
    },
    {
      id: "demo-t5",
      titulo: "Treino E - Mobilidade e Core",
      descricao: "Mobilidade articular, estabilidade e resistência abdominal.",
      nivel: "iniciante",
      duracao_min: 30,
      exercicios: [
        { id: "e29", treino_id: "demo-t5", nome: "Cat-cow", series: 2, repeticoes: "12", carga_sugerida: null, video_url: "https://www.youtube.com/results?search_query=cat+cow+exerc%C3%ADcio+execu%C3%A7%C3%A3o", ordem: 1 },
        { id: "e30", treino_id: "demo-t5", nome: "Dead bug", series: 3, repeticoes: "10 cada lado", carga_sugerida: null, video_url: "https://www.youtube.com/results?search_query=dead+bug+exerc%C3%ADcio+execu%C3%A7%C3%A3o", ordem: 2 },
        { id: "e31", treino_id: "demo-t5", nome: "Prancha lateral", series: 3, repeticoes: "30 seg", carga_sugerida: null, video_url: "https://www.youtube.com/results?search_query=prancha+lateral+execu%C3%A7%C3%A3o", ordem: 3 },
        { id: "e32", treino_id: "demo-t5", nome: "Mobilidade de quadril 90/90", series: 2, repeticoes: "10 cada lado", carga_sugerida: null, video_url: "https://www.youtube.com/results?search_query=mobilidade+de+quadril+90+90+execu%C3%A7%C3%A3o", ordem: 4 },
        { id: "e33", treino_id: "demo-t5", nome: "Alongamento de isquiotibiais", series: 2, repeticoes: "30 seg", carga_sugerida: null, video_url: "https://www.youtube.com/results?search_query=alongamento+de+isquiotibiais+execu%C3%A7%C3%A3o", ordem: 5 },
        { id: "e34", treino_id: "demo-t5", nome: "Bird dog", series: 3, repeticoes: "10 cada lado", carga_sugerida: null, video_url: "https://www.youtube.com/results?search_query=bird+dog+exerc%C3%ADcio+execu%C3%A7%C3%A3o", ordem: 6 },
        { id: "e35", treino_id: "demo-t5", nome: "Ponte de glúteo", series: 3, repeticoes: "15", carga_sugerida: null, video_url: "https://www.youtube.com/results?search_query=ponte+de+gl%C3%BAteo+execu%C3%A7%C3%A3o", ordem: 7 },
      ],
    },
  ],
  assinatura: {
    id: "demo-a1",
    status: "ativa",
    valor: 99.9,
    proxima_cobranca: new Date(Date.now() + 12 * 86400000).toISOString().slice(0, 10),
    planos: { nome: "Plano Mensal", periodicidade: "mensal" },
  },
  pagamentos: [
    { id: "p1", descricao: "Mensalidade - Plano Mensal", valor: 99.9, status: "pago", metodo: "PIX", data: new Date().toISOString().slice(0, 10) },
    { id: "p2", descricao: "Mensalidade - Plano Mensal", valor: 99.9, status: "pago", metodo: "Cartão de crédito Visa •••• 4242", data: new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10) },
    { id: "p3", descricao: "Mensalidade - Plano Mensal", valor: 99.9, status: "pago", metodo: "Cartão de débito Mastercard •••• 1881", data: new Date(Date.now() - 60 * 86400000).toISOString().slice(0, 10) },
  ],
  conclusoes: [],
};
