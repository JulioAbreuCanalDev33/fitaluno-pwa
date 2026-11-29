import { useState, type FormEvent } from "react";
import { supabase, DEMO } from "../supabase";
import type { GestaoData } from "../types";

type Msg = { tipo: "erro" | "ok"; texto: string };
type ExForm = { nome: string; series: string; repeticoes: string; carga: string; video: string };

const exVazia = (): ExForm => ({ nome: "", series: "3", repeticoes: "10-12", carga: "", video: "" });

function textoErro(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

export default function Instrutor({
  gestao,
  onGestaoChange,
  onReload,
  onError,
}: {
  gestao: GestaoData;
  onGestaoChange: (gestao: GestaoData) => void;
  onReload: () => Promise<void>;
  onError: (texto: string) => void;
}) {
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [nivel, setNivel] = useState("iniciante");
  const [duracao, setDuracao] = useState("45");
  const [exercicios, setExercicios] = useState<ExForm[]>([exVazia()]);
  const [alunoId, setAlunoId] = useState("");
  const [treinoId, setTreinoId] = useState("");
  const [msg, setMsg] = useState<Msg | null>(null);
  const [ocupado, setOcupado] = useState(false);

  function atualizarExercicio(index: number, campo: keyof ExForm, valor: string) {
    setExercicios((prev) => prev.map((ex, i) => (i === index ? { ...ex, [campo]: valor } : ex)));
  }

  async function salvarTreino(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!titulo.trim()) {
      setMsg({ tipo: "erro", texto: "Informe o título do treino." });
      return;
    }
    const exs = exercicios.filter((ex) => ex.nome.trim());
    if (exs.length === 0) {
      setMsg({ tipo: "erro", texto: "Adicione pelo menos um exercício." });
      return;
    }

    setOcupado(true);
    try {
      if (DEMO) {
        const id = `demo-treino-${Date.now()}`;
        const novos = exs.map((ex, i) => ({
          id: `${id}-ex-${i}`,
          treino_id: id,
          nome: ex.nome.trim(),
          series: ex.series ? Number(ex.series) : null,
          repeticoes: ex.repeticoes.trim() || null,
          carga_sugerida: ex.carga.trim() || null,
          video_url: ex.video.trim() || null,
          ordem: i + 1,
        }));
        onGestaoChange({
          ...gestao,
          treinos: [
            ...gestao.treinos,
            {
              id,
              titulo: titulo.trim(),
              descricao: descricao.trim() || null,
              nivel,
              duracao_min: duracao ? Number(duracao) : null,
              exercicios: novos,
            },
          ],
        });
      } else {
        const { data: treino, error: e1 } = await supabase
          .from("treinos")
          .insert({
            titulo: titulo.trim(),
            descricao: descricao.trim() || null,
            nivel,
            duracao_min: duracao ? Number(duracao) : null,
          })
          .select("id")
          .single();
        if (e1) throw e1;
        if (!treino) throw new Error("Não foi possível criar o treino.");

        const { error: e2 } = await supabase.from("treino_exercicios").insert(
          exs.map((ex, i) => ({
            treino_id: treino.id as string,
            nome: ex.nome.trim(),
            series: ex.series ? Number(ex.series) : null,
            repeticoes: ex.repeticoes.trim() || null,
            carga_sugerida: ex.carga.trim() || null,
            video_url: ex.video.trim() || null,
            ordem: i + 1,
          }))
        );
        if (e2) throw e2;
        await onReload();
      }

      setTitulo("");
      setDescricao("");
      setNivel("iniciante");
      setDuracao("45");
      setExercicios([exVazia()]);
      setMsg({ tipo: "ok", texto: "Treino criado com sucesso!" });
    } catch (err) {
      const texto = textoErro(err);
      setMsg({ tipo: "erro", texto });
      onError(texto);
    } finally {
      setOcupado(false);
    }
  }

  async function atribuir() {
    setMsg(null);
    if (!alunoId || !treinoId) {
      setMsg({ tipo: "erro", texto: "Selecione um aluno e um treino." });
      return;
    }
    if (gestao.vinculos.some((v) => v.aluno_id === alunoId && v.treino_id === treinoId)) {
      setMsg({ tipo: "erro", texto: "Este aluno já possui esse treino." });
      return;
    }

    setOcupado(true);
    try {
      if (DEMO) {
        const aluno = gestao.alunos.find((a) => a.id === alunoId);
        const treino = gestao.treinos.find((t) => t.id === treinoId);
        onGestaoChange({
          ...gestao,
          vinculos: [
            { id: `demo-v-${Date.now()}`, aluno_id: alunoId, treino_id: treinoId, aluno_nome: aluno?.nome, treino_titulo: treino?.titulo },
            ...gestao.vinculos,
          ],
        });
      } else {
        const { error } = await supabase.from("aluno_treinos").insert({ aluno_id: alunoId, treino_id: treinoId });
        if (error) throw error;
        await onReload();
      }
      setMsg({ tipo: "ok", texto: "Treino atribuído ao aluno." });
    } catch (err) {
      const texto = textoErro(err);
      setMsg({ tipo: "erro", texto });
      onError(texto);
    } finally {
      setOcupado(false);
    }
  }

  async function removerVinculo(id: string) {
    setMsg(null);
    setOcupado(true);
    try {
      if (DEMO) {
        onGestaoChange({ ...gestao, vinculos: gestao.vinculos.filter((v) => v.id !== id) });
      } else {
        const { error } = await supabase.from("aluno_treinos").delete().eq("id", id);
        if (error) throw error;
        await onReload();
      }
      setMsg({ tipo: "ok", texto: "Atribuição removida." });
    } catch (err) {
      const texto = textoErro(err);
      setMsg({ tipo: "erro", texto });
      onError(texto);
    } finally {
      setOcupado(false);
    }
  }

  async function excluirTreino(id: string, tituloEx: string) {
    if (!window.confirm(`Excluir o treino "${tituloEx}"? Os exercícios e atribuições também serão removidos.`)) return;
    setMsg(null);
    setOcupado(true);
    try {
      if (DEMO) {
        onGestaoChange({
          ...gestao,
          treinos: gestao.treinos.filter((t) => t.id !== id),
          vinculos: gestao.vinculos.filter((v) => v.treino_id !== id),
        });
      } else {
        const { error } = await supabase.from("treinos").delete().eq("id", id);
        if (error) throw error;
        await onReload();
      }
      setMsg({ tipo: "ok", texto: "Treino excluído." });
    } catch (err) {
      const texto = textoErro(err);
      setMsg({ tipo: "erro", texto });
      onError(texto);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <span className="eyebrow">Área do gestor</span>
        <h1>Painel do instrutor</h1>
        <p>Crie treinos, exercícios e atribua aos alunos. As alterações ficam disponíveis no app deles após a próxima atualização.</p>
      </header>

      {msg && <div className={`form-msg ${msg.tipo}`}>{msg.texto}</div>}

      <section className="section" style={{ marginTop: 0 }}>
        <div className="section-head">
          <h2>Novo treino</h2>
          <span className="muted">{gestao.treinos.length} cadastrados</span>
        </div>

        <form className="card form" onSubmit={salvarTreino}>
          <label>
            <span>Título</span>
            <input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ex.: Treino D - Hipertrofia" />
          </label>
          <label>
            <span>Descrição</span>
            <input value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Foco e objetivo do treino" />
          </label>
          <div className="form-grid-2">
            <label>
              <span>Nível</span>
              <select value={nivel} onChange={(e) => setNivel(e.target.value)}>
                <option value="iniciante">Iniciante</option>
                <option value="intermediário">Intermediário</option>
                <option value="avançado">Avançado</option>
              </select>
            </label>
            <label>
              <span>Duração (min)</span>
              <input value={duracao} onChange={(e) => setDuracao(e.target.value)} inputMode="numeric" />
            </label>
          </div>

          <div className="section-head" style={{ marginTop: 6 }}>
            <h2 style={{ fontSize: 14 }}>Exercícios</h2>
            <button
              type="button"
              className="btn-text"
              onClick={() => setExercicios((prev) => [...prev, exVazia()])}
            >
              + Adicionar
            </button>
          </div>

          {exercicios.map((ex, index) => (
            <div className="ex-form" key={index}>
              <div className="ex-form-head">
                <strong>Exercício {index + 1}</strong>
                {exercicios.length > 1 && (
                  <button
                    type="button"
                    className="btn-text"
                    onClick={() => setExercicios((prev) => prev.filter((_, i) => i !== index))}
                  >
                    Remover
                  </button>
                )}
              </div>
              <input
                value={ex.nome}
                onChange={(e) => atualizarExercicio(index, "nome", e.target.value)}
                placeholder="Nome do exercício"
                aria-label={`Nome do exercício ${index + 1}`}
              />
              <div className="form-grid-3">
                <input
                  value={ex.series}
                  onChange={(e) => atualizarExercicio(index, "series", e.target.value)}
                  placeholder="Séries"
                  inputMode="numeric"
                  aria-label={`Séries do exercício ${index + 1}`}
                />
                <input
                  value={ex.repeticoes}
                  onChange={(e) => atualizarExercicio(index, "repeticoes", e.target.value)}
                  placeholder="Repetições"
                  aria-label={`Repetições do exercício ${index + 1}`}
                />
                <input
                  value={ex.carga}
                  onChange={(e) => atualizarExercicio(index, "carga", e.target.value)}
                  placeholder="Carga"
                  aria-label={`Carga do exercício ${index + 1}`}
                />
              </div>
              <input
                value={ex.video}
                onChange={(e) => atualizarExercicio(index, "video", e.target.value)}
                placeholder="Link do vídeo (opcional)"
                inputMode="url"
                aria-label={`Vídeo do exercício ${index + 1}`}
              />
            </div>
          ))}

          <button className="btn-primary" type="submit" disabled={ocupado}>
            {ocupado ? "Salvando..." : "Salvar treino"}
          </button>
        </form>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Atribuir treino</h2>
          <span className="muted">{gestao.alunos.length} alunos</span>
        </div>
        <div className="card form">
          <label>
            <span>Aluno</span>
            <select value={alunoId} onChange={(e) => setAlunoId(e.target.value)}>
              <option value="">Selecione o aluno</option>
              {gestao.alunos.map((aluno) => (
                <option key={aluno.id} value={aluno.id}>
                  {aluno.nome}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Treino</span>
            <select value={treinoId} onChange={(e) => setTreinoId(e.target.value)}>
              <option value="">Selecione o treino</option>
              {gestao.treinos.map((treino) => (
                <option key={treino.id} value={treino.id}>
                  {treino.titulo}
                </option>
              ))}
            </select>
          </label>
          <button className="btn-secondary" onClick={atribuir} disabled={ocupado}>
            Atribuir ao aluno
          </button>
        </div>

        <div className="card-list" style={{ marginTop: 12 }}>
          {gestao.vinculos.length === 0 ? (
            <div className="empty-card">
              <span>📋</span>
              <strong>Nenhuma atribuição ainda</strong>
            </div>
          ) : (
            gestao.vinculos.map((vinculo) => {
              const aluno = gestao.alunos.find((a) => a.id === vinculo.aluno_id);
              const treino = gestao.treinos.find((t) => t.id === vinculo.treino_id);
              return (
                <div className="info-row" key={vinculo.id}>
                  <span>
                    <strong>{aluno?.nome ?? vinculo.aluno_nome ?? "Aluno"}</strong>
                    <br />
                    {treino?.titulo ?? vinculo.treino_titulo ?? "Treino"}
                  </span>
                  <button className="btn-text" onClick={() => removerVinculo(vinculo.id)} disabled={ocupado}>
                    Remover
                  </button>
                </div>
              );
            })
          )}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Treinos cadastrados</h2>
        </div>
        <div className="card-list">
          {gestao.treinos.length === 0 ? (
            <div className="empty-card">
              <span>🏋️</span>
              <strong>Nenhum treino cadastrado</strong>
            </div>
          ) : (
            gestao.treinos.map((treino) => (
              <div className="card" key={treino.id}>
                <div className="assinatura-top">
                  <div>
                    <strong>{treino.titulo}</strong>
                    <p className="muted">{treino.descricao ?? "Sem descrição"}</p>
                  </div>
                  <button className="btn-text" onClick={() => excluirTreino(treino.id, treino.titulo)} disabled={ocupado}>
                    Excluir
                  </button>
                </div>
                <div className="chips">
                  <span className="chip">{treino.exercicios.length} exercícios</span>
                  <span className="chip">{treino.nivel ?? "livre"}</span>
                  <span className="chip">{treino.duracao_min ?? "—"} min</span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
