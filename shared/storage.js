/* ===== Armazenamento compartilhado (localStorage) =====
   Uso nos módulos:
     Store.get("financas", [])        -> lê (com valor padrão)
     Store.set("financas", dados)     -> salva
     Store.exportar() / Store.importar(json)
*/
const Store = (() => {
  const PREFIXO = "hub:";

  function get(chave, padrao = null) {
    try {
      const v = localStorage.getItem(PREFIXO + chave);
      return v === null ? padrao : JSON.parse(v);
    } catch { return padrao; }
  }

  /* Avisa o Hub (que cuida da nuvem) que uma chave mudou.
     Dentro do iframe de um módulo, avisa a página-mãe; no próprio Hub, chama direto. */
  function avisar(chave) {
    try {
      if (window.Nuvem) window.Nuvem.mudou(chave);
      else if (window.parent && window.parent !== window) window.parent.postMessage({ tipo: "store-mudou", chave }, "*");
    } catch {}
  }

  function set(chave, valor) {
    localStorage.setItem(PREFIXO + chave, JSON.stringify(valor));
    avisar(chave);
  }

  function remove(chave) { localStorage.removeItem(PREFIXO + chave); avisar(chave); }

  function exportar() {
    const dados = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith(PREFIXO)) dados[k.slice(PREFIXO.length)] = JSON.parse(localStorage.getItem(k));
    }
    return { versao: 1, exportadoEm: new Date().toISOString(), dados };
  }

  function importar(obj) {
    if (!obj || !obj.dados) throw new Error("Arquivo de backup inválido");
    Object.entries(obj.dados).forEach(([k, v]) => set(k, v));
  }

  /* Grava sem avisar a nuvem (usado quando o dado acabou de vir da nuvem) */
  function setLocal(chave, valor) { localStorage.setItem(PREFIXO + chave, JSON.stringify(valor)); }
  function chaves() {
    const r = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(PREFIXO)) r.push(k.slice(PREFIXO.length)); }
    return r;
  }

  return { get, set, remove, exportar, importar, setLocal, chaves };
})();

/* Aplica o tema salvo e escuta mudanças vindas do Hub */
(function sincronizarTema() {
  const aplicar = t => document.documentElement.setAttribute("data-tema", t);
  aplicar(Store.get("tema", "escuro"));
  window.addEventListener("message", e => {
    if (e.data && e.data.tipo === "tema") aplicar(e.data.valor);
  });
})();
