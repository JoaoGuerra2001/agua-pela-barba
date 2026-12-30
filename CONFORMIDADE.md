# Conformidade legal (Portugal / UE) — lista para o dono

Não é aconselhamento jurídico. Confirmar com um contabilista ou advogado antes de abrir ao público.

## O que o site já faz
- Sem cookies, sem estatísticas, sem publicidade. Letras servidas pelo próprio site (nada do Google Fonts).
- Mapa do Google só carrega se o cliente carregar em "Mostrar mapa".
- Política de privacidade (`/privacidade.html`) e Termos e cancelamentos (`/termos.html`), ligados no rodapé e junto ao botão de marcar.
- Rodapé com identificação do prestador, ligação ao Livro de Reclamações eletrónico e entidade RAL.
- Preços com IVA incluído. Pagamento de cartão só no Stripe.
- Marcações apagadas automaticamente `legal.retentionMonths` meses depois do serviço (tarefa diária). Cópias de segurança apagadas ao fim de 14 dias.
- Painel com palavra-passe, bloqueio após 10 tentativas falhadas, HTTPS forçado (HSTS), base de dados sem acesso público (RLS).
- `scripts/dados-cliente.js` para exportar/apagar os dados de um cliente que o peça.

## O que só o dono pode fazer (obrigatório antes de abrir)
1. Preencher `config.json › legal`: nome do titular (ou firma), NIF, morada, email, entidade RAL. O servidor avisa no arranque enquanto faltar algo, e as páginas mostram "[por preencher]".
2. Ter a atividade aberta nas Finanças (CAE de cabeleireiro) e cumprir as regras da atividade (licenciamento/ASAE, seguro, etc.).
3. Registar-se no Livro de Reclamações Eletrónico (livroreclamacoes.pt), com um email para receber as reclamações (resposta em 15 dias úteis), e ter o livro físico no estabelecimento. Pôr o botão oficial no rodapé, se quiser.
4. Escolher a entidade de resolução alternativa de litígios (RAL) da sua zona e preencher `legal.ral`.
5. Faturação: emitir fatura (ou fatura-recibo) por cada serviço, incluindo os pagos online, com programa certificado pela AT. Este site não emite faturas.
6. Stripe: concluir a verificação da conta com os dados reais do negócio e ler os termos.
7. Fornecedores (Supabase, Vercel, Stripe): aceitar os respetivos acordos de tratamento de dados (DPA) nas contas.
8. Validar com contabilista/advogado: o texto de "Direito de livre resolução" e a política de reembolso em `termos.html`.
9. Violação de dados (acesso indevido, perda): notificar a CNPD em 72 horas e avisar os clientes afetados se houver risco elevado.
10. Responder aos pedidos de clientes (acesso, apagamento) em 1 mês, com `scripts/dados-cliente.js`.
