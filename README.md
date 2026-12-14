# 26Fit NPS Agent — v0.1

Protótipo de atendimento assistido para a WeHelp. Não envia mensagens, não encerra atendimentos e não acessa o aplicativo WhatsApp Desktop. Nenhum dado real de alunos deve ser incluído no GitHub.

## Instalação
1. Baixe o repositório e extraia o ZIP.
2. Abra chrome://extensions (ou edge://extensions), ative o modo desenvolvedor e carregue a pasta extension.
3. Na Vercel, configure OPENAI_API_KEY, OPENAI_MODEL (modelo habilitado na conta) e AGENT_ACCESS_TOKEN (segredo aleatório de pelo menos 32 caracteres). Faça novo deploy. Não use uma chave da OpenAI como token da extensão.
4. Abra Pesquisas > Respostas na WeHelp, selecione um feedback e abra a extensão. Informe a URL HTTPS do backend e o token. O token fica somente na sessão do navegador.
5. Clique em Ler aluno, confira e corrija os campos detectados. Gere a resposta, revise e copie ou preencha o campo aberto na WeHelp. O envio é manual. Para WhatsApp Desktop use o encaminhamento da própria WeHelp.

A extensão só lê a página selecionada mediante ação explícita. O preenchimento exige o mesmo identificador de resposta e um único editor visível; não clica em Enviar. A leitura usa heurísticas provisórias e não foi testada no DOM real da WeHelp. Não envie nomes completos, telefones, e-mails, documentos ou dados sensíveis para a IA. Utilize apenas dados necessários, com autorização da empresa e dos titulares quando aplicável.

## Neon
A migração inicial está em db/001_initial.sql. Ainda não foi aplicada e o backend não usa o banco nesta versão. A integração exige DATABASE_URL somente no servidor. O histórico deve ser separado por unidade, resposta e canal; envio incerto exige reconciliação manual antes de tentar de novo.

## Próximas etapas
Validar seletores reais, fila e filtros, confirmação de envio por canal, autenticação individual e auditoria, integração Neon. A automação de WhatsApp exige integração autorizada ou operação assistida. Não habilitar envio automático antes dos testes.
