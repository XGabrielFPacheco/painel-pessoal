/* ===== Sincronização com a nuvem (Supabase) =====
   Carregado só pelo Hub (index.html).
   - Os módulos continuam lendo e gravando no localStorage (Store), que funciona como cache.
   - Cada Store.set avisa o Hub; o Hub envia a chave para a tabela painel_dados (com atraso de ~1,5 s
     para juntar várias gravações seguidas).
   - Ao entrar e quando a aba volta a ficar visível, o Hub baixa o que mudou em outros aparelhos.
   - Sem internet, as mudanças ficam numa fila e sobem quando a conexão volta.
   Regra de conflito: vale a última gravação de cada chave. */
const Nuvem = (() => {
  const C = window.PAINEL_CONFIG || {};
  const ativa = !!(C.SUPABASE_URL && C.SUPABASE_KEY && window.supabase);
  const sb = ativa ? window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY) : null;
  const soLocal = new Set(C.SO_LOCAL || []);
  let usuario = null, timer = null, enviando = false, ouvintes = [];
  let pendentes = new Set(Store.get("nuvem-pendentes", []));
  let estado = ativa ? "desconectado" : "local";

  let ultimoErro = "";
  const setEstado = (e, detalhe = "") => { estado = e; if (e === "erro") { ultimoErro = detalhe; console.warn("[Nuvem]", detalhe); } else if (e === "ok") ultimoErro = ""; ouvintes.forEach(f => f(e, detalhe)); };
  const guardarPendentes = () => Store.setLocal("nuvem-pendentes", [...pendentes]);
  const ultimaSync = () => Store.get("nuvem-sync", null);

  /* ---------- Login ---------- */
  async function sessao() {
    if (!ativa) return null;
    const { data } = await sb.auth.getSession();
    usuario = data.session?.user || null;
    return usuario;
  }
  async function entrar(email, senha) {
    const { data, error } = await sb.auth.signInWithPassword({ email, password: senha });
    if (error) throw new Error(error.message === "Invalid login credentials" ? "E-mail ou senha inválidos" : error.message);
    usuario = data.user;
    return usuario;
  }
  async function sair() {
    await enviarAgora();
    await sb.auth.signOut();
    usuario = null;
  }

  /* ---------- Baixar ---------- */
  /* Primeira vez neste aparelho: junta o que existe aqui com o que existe na nuvem.
     - chave só na nuvem → baixa
     - chave só aqui → sobe (é assim que os dados do computador vão para a nuvem no primeiro login)
     - nos dois → vale a nuvem
     Depois da primeira vez, só baixa o que mudou desde a última sincronização, e uma chave que
     este aparelho ainda não enviou não é sobrescrita (ela sobe em seguida). */
  async function baixar() {
    if (!usuario) return { mudou: [] };
    setEstado("sincronizando");
    const desde = ultimaSync();
    let q = sb.from(C.TABELA).select("chave, valor, atualizado");
    if (desde) q = q.gt("atualizado", desde);
    const { data, error } = await q;
    if (error) { setEstado("erro", traduzir(error)); throw error; }
    const mudou = [];
    let maisNovo = desde;
    data.forEach(r => {
      if (!maisNovo || r.atualizado > maisNovo) maisNovo = r.atualizado;
      if (soLocal.has(r.chave)) return;
      // primeira sincronização deste aparelho: a nuvem vence (o que estiver pendente aqui é valor padrão de tela nova)
      if (!desde) pendentes.delete(r.chave);
      else if (pendentes.has(r.chave)) return;
      const atual = localStorage.getItem("hub:" + r.chave);
      const novo = JSON.stringify(r.valor);
      if (atual !== novo) { Store.setLocal(r.chave, r.valor); mudou.push(r.chave); }
    });
    if (!desde) {
      // primeira sincronização deste aparelho: sobe o que só existe aqui
      const naNuvem = new Set(data.map(r => r.chave));
      Store.chaves().filter(k => !soLocal.has(k) && !naNuvem.has(k)).forEach(k => pendentes.add(k));
      guardarPendentes();
    }
    if (maisNovo) Store.setLocal("nuvem-sync", maisNovo);
    await enviarAgora();
    if (!pendentes.size) setEstado("ok");
    return { mudou };
  }

  /* ---------- Enviar ---------- */
  function mudou(chave) {
    if (soLocal.has(chave)) return;
    pendentes.add(chave); guardarPendentes();
    if (!usuario) return;
    setEstado("pendente");
    clearTimeout(timer); timer = setTimeout(enviarAgora, 1500);
  }
  async function enviarAgora() {
    clearTimeout(timer);
    if (!usuario || enviando || !pendentes.size) return;
    if (!navigator.onLine) { setEstado("offline"); return; }
    enviando = true; setEstado("sincronizando");
    const lote = [...pendentes];
    const linhas = lote.map(chave => ({ user_id: usuario.id, chave, valor: Store.get(chave, null) }));
    const apagar = linhas.filter(l => l.valor === null).map(l => l.chave);
    const gravar = linhas.filter(l => l.valor !== null);
    try {
      if (gravar.length) { const { error } = await sb.from(C.TABELA).upsert(gravar, { onConflict: "user_id,chave" }); if (error) throw error; }
      if (apagar.length) { const { error } = await sb.from(C.TABELA).delete().in("chave", apagar); if (error) throw error; }
      lote.forEach(k => pendentes.delete(k)); guardarPendentes();
      setEstado(pendentes.size ? "pendente" : "ok");
    } catch (e) {
      setEstado(navigator.onLine ? "erro" : "offline", traduzir(e));
    } finally {
      enviando = false;
      if (pendentes.size && estado === "pendente") { timer = setTimeout(enviarAgora, 1500); }
    }
  }
  function traduzir(e) {
    const m = e?.message || String(e);
    if (/relation .*painel_dados.* does not exist|Could not find the table/i.test(m)) return "A tabela painel_dados não existe no Supabase. Rode o script supabase/painel_schema.sql.";
    if (/JWT|session/i.test(m)) return "Sessão expirada. Entre de novo.";
    if (/Failed to fetch|NetworkError/i.test(m)) return "Sem conexão com o Supabase.";
    return m;
  }

  /* Mensagens dos módulos (iframes) */
  window.addEventListener("message", e => { if (e.data?.tipo === "store-mudou") mudou(e.data.chave); });
  window.addEventListener("online", () => { if (usuario) { setEstado("pendente"); enviarAgora(); } });
  window.addEventListener("offline", () => usuario && setEstado("offline"));

  return {
    ativa, sb, mudou, entrar, sair, sessao, baixar, enviarAgora,
    get usuario() { return usuario; }, get estado() { return estado; }, get pendentes() { return pendentes.size; }, get erro() { return ultimoErro; },
    aoMudarEstado(f) { ouvintes.push(f); f(estado); },
    async apagarTudoNaNuvem() { const { error } = await sb.from(C.TABELA).delete().eq("user_id", usuario.id); if (error) throw error; },
  };
})();
window.Nuvem = Nuvem;
