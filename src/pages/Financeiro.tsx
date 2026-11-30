import { useState, type FormEvent } from "react";
import { dateBR, money } from "../format";
import {
  carregarMetodo,
  classificarMetodo,
  detectarBandeira,
  formatarNumeroCartao,
  formatarValidade,
  luhnValido,
  resumoMetodo,
  salvarMetodo,
  somenteDigitos,
  validadeValida,
  type MetodoPagamento,
  type TipoCartao,
  type TipoMetodo,
} from "../pagamentos";
import type { AppData } from "../types";

const opcoes: { id: TipoMetodo; titulo: string }[] = [
  { id: "pix", titulo: "PIX" },
  { id: "credito", titulo: "Crédito" },
  { id: "debito", titulo: "Débito" },
];

export default function Financeiro({ data }: { data: AppData }) {
  const assinatura = data.assinatura;
  const [metodo, setMetodo] = useState<MetodoPagamento | null>(() => carregarMetodo());
  const [selecionado, setSelecionado] = useState<TipoMetodo>(metodo?.tipo ?? "pix");
  const [editandoCartao, setEditandoCartao] = useState(false);
  const [numero, setNumero] = useState("");
  const [nome, setNome] = useState("");
  const [validade, setValidade] = useState("");
  const [cvv, setCvv] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);

  const cartaoSalvo = metodo?.tipo === selecionado && selecionado !== "pix" ? metodo.cartao : undefined;

  function escolher(tipo: TipoMetodo) {
    setSelecionado(tipo);
    setErro(null);
    setMensagem(null);

    if (tipo === "pix") {
      const pix: MetodoPagamento = { tipo: "pix" };
      salvarMetodo(pix);
      setMetodo(pix);
      setEditandoCartao(false);
      return;
    }
    setEditandoCartao(metodo?.tipo !== tipo);
  }

  function salvarCartao(evento: FormEvent) {
    evento.preventDefault();
    if (selecionado === "pix") return;

    const digitos = somenteDigitos(numero);
    if (!luhnValido(digitos)) {
      setErro("Confira o número do cartão.");
      return;
    }
    if (nome.trim().length < 3) {
      setErro("Informe o nome impresso no cartão.");
      return;
    }
    if (!validadeValida(validade)) {
      setErro("Validade inválida ou vencida.");
      return;
    }
    if (!/^\d{3,4}$/.test(cvv)) {
      setErro("O CVV deve ter 3 ou 4 dígitos.");
      return;
    }

    const tipo: TipoCartao = selecionado;
    const novo: MetodoPagamento = {
      tipo,
      cartao: {
        bandeira: detectarBandeira(digitos),
        ultimos4: digitos.slice(-4),
        validade: formatarValidade(validade),
      },
    };

    salvarMetodo(novo);
    setMetodo(novo);
    setEditandoCartao(false);
    setNumero("");
    setNome("");
    setValidade("");
    setCvv("");
    setErro(null);
    setMensagem("Cartão salvo neste aparelho. Guardamos apenas a bandeira e os últimos 4 dígitos.");
  }

  function removerCartao() {
    salvarMetodo(null);
    setMetodo(null);
    setEditandoCartao(true);
    setErro(null);
    setMensagem("Cartão removido deste aparelho.");
  }

  return (
    <div className="page">
      <header className="page-header">
        <span className="eyebrow">Seu plano</span>
        <h1>Financeiro</h1>
        <p>Assinatura, forma de pagamento e histórico.</p>
      </header>

      <section className="section">
        <div className="card assinatura-card">
          <div className="assinatura-top">
            <div>
              <span className="label">Plano atual</span>
              <h2>{assinatura?.planos?.nome ?? "Sem plano"}</h2>
            </div>
            <span className={assinatura?.status === "ativa" ? "badge ok" : "badge"}>
              {assinatura?.status ?? "—"}
            </span>
          </div>

          <div className="valor-linha">
            <strong>{money(assinatura?.valor)}</strong>
            <span>/{assinatura?.planos?.periodicidade ?? "—"}</span>
          </div>

          <div className="divider" />

          <div className="info-row">
            <span>Próxima cobrança</span>
            <strong>{dateBR(assinatura?.proxima_cobranca)}</strong>
          </div>
          <div className="info-row">
            <span>Forma de pagamento</span>
            <strong>{metodo ? resumoMetodo(metodo) : data.pagamentos[0]?.metodo ?? "—"}</strong>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Forma de pagamento</h2>
          <span className="muted">Escolha como prefere pagar</span>
        </div>

        <div className="metodo-opcoes" role="tablist" aria-label="Forma de pagamento">
          {opcoes.map((opcao) => (
            <button
              key={opcao.id}
              type="button"
              role="tab"
              aria-selected={selecionado === opcao.id}
              className={selecionado === opcao.id ? "metodo-btn ativo" : "metodo-btn"}
              onClick={() => escolher(opcao.id)}
            >
              {opcao.titulo}
            </button>
          ))}
        </div>

        {mensagem && <p className="ok-texto">{mensagem}</p>}

        {selecionado === "pix" ? (
          <div className="metodo-painel">
            <div className="metodo-painel-top">
              <strong>PIX</strong>
              {metodo?.tipo === "pix" && <span className="badge ok">Ativo</span>}
            </div>
            <p>Rápido e sem taxas. Os pagamentos feitos por PIX ficam registrados no histórico abaixo.</p>
          </div>
        ) : cartaoSalvo && !editandoCartao ? (
          <div className="cartao-salvo">
            <div>
              <span className="label">Cartão salvo neste aparelho</span>
              <strong>{resumoMetodo({ tipo: selecionado, cartao: cartaoSalvo })}</strong>
              <small>Vence em {cartaoSalvo.validade}</small>
            </div>
            <div className="cartao-acoes">
              <button className="btn-text" type="button" onClick={() => setEditandoCartao(true)}>
                Trocar
              </button>
              <button className="btn-text btn-text-danger" type="button" onClick={removerCartao}>
                Remover
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="cartao-preview">
              <span>{selecionado === "credito" ? "Cartão de crédito" : "Cartão de débito"}</span>
              <strong>
                {numero
                  ? `${detectarBandeira(numero)} •••• ${somenteDigitos(numero).slice(-4)}`
                  : "•••• •••• •••• ••••"}
              </strong>
              <small>{nome.trim() || "NOME IMPRESSO"} · {validade || "MM/AA"}</small>
            </div>

            <form className="cartao-form" onSubmit={salvarCartao}>
              <label>
                <span>Número do cartão</span>
                <input
                  inputMode="numeric"
                  autoComplete="cc-number"
                  maxLength={23}
                  placeholder="0000 0000 0000 0000"
                  value={numero}
                  onChange={(evento) => setNumero(formatarNumeroCartao(evento.target.value))}
                />
              </label>
              <label>
                <span>Nome impresso</span>
                <input
                  autoComplete="cc-name"
                  placeholder="Como está no cartão"
                  value={nome}
                  onChange={(evento) => setNome(evento.target.value)}
                />
              </label>
              <div className="dupla">
                <label>
                  <span>Validade</span>
                  <input
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    maxLength={5}
                    placeholder="MM/AA"
                    value={validade}
                    onChange={(evento) => setValidade(formatarValidade(evento.target.value))}
                  />
                </label>
                <label>
                  <span>CVV</span>
                  <input
                    type="password"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    maxLength={4}
                    placeholder="123"
                    value={cvv}
                    onChange={(evento) => setCvv(somenteDigitos(evento.target.value))}
                  />
                </label>
              </div>
              {erro && <p className="erro-texto">{erro}</p>}
              <button className="btn-primary btn-block" type="submit">
                Salvar {selecionado === "credito" ? "crédito" : "débito"}
              </button>
            </form>
          </>
        )}
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Histórico</h2>
          <span className="muted">Últimos {data.pagamentos.length} lançamentos</span>
        </div>

        {data.pagamentos.length === 0 ? (
          <div className="empty-card">
            <span>🧾</span>
            <strong>Nenhum pagamento registrado</strong>
          </div>
        ) : (
          <div className="card-list">
            {data.pagamentos.map((pagamento) => {
              const tipo = classificarMetodo(pagamento.metodo);
              return (
                <article className="pagamento-card" key={pagamento.id}>
                  <span className={`pagamento-icon ${tipo}`}>
                    {tipo === "pix" ? "PIX" : tipo === "credito" || tipo === "debito" ? "💳" : "R$"}
                  </span>
                  <div className="pagamento-info">
                    <strong>{pagamento.descricao}</strong>
                    <small>
                      {dateBR(pagamento.data)} · {pagamento.metodo ?? "—"}
                    </small>
                  </div>
                  <div className="pagamento-valor">
                    <strong>{money(pagamento.valor)}</strong>
                    <span className="badge ok">{pagamento.status}</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <p className="aviso">
        Esta versão não faz cobrança automática. O cartão fica salvo apenas neste aparelho como
        preferência de pagamento: número completo e CVV nunca são armazenados. Para cobrar de fato,
        conecte um gateway de pagamento.
      </p>
    </div>
  );
}
