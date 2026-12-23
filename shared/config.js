/* ===== Configuração da nuvem (Supabase) =====
   Projeto: o mesmo da Festa de Natal.
   A chave "publishable" é pública por natureza (vai para o navegador); a proteção dos dados
   é feita pelas regras de acesso (RLS) da tabela painel_dados: cada usuário só vê o que é dele.
   Para usar só no computador, sem nuvem, deixe SUPABASE_URL vazio. */
window.PAINEL_CONFIG = {
  SUPABASE_URL: "https://jultyqkojanmimlqcait.supabase.co",
  SUPABASE_KEY: "sb_publishable_6FNn3exImN5HjWd0JLyqfA_uZzRZbXz",
  TABELA: "painel_dados",
  /* Chaves que ficam só neste aparelho (preferências de tela) */
  SO_LOCAL: ["tema", "menuRecolhido", "fazenda-vista", "nuvem-pendentes", "nuvem-sync"],
};
