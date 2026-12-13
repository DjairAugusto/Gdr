# Relatório de QA ponta a ponta

## Escopo

- Ambiente: deploy publicado em `https://05qyww2htdfd1fz7qbelayi2.187.53.99.241.sslip.io`
- A validação foi feita pela interface web autenticada, usando a conta de teste fornecida.
- Nenhum código ou configuração do deploy foi alterado durante esta rodada.

## Resultado

Os fluxos principais de login, painel, estrutura, maturidade, iniciativas, políticas, auditoria e administração foram exercitados. Há falhas que impedem concluir a validação como aprovada; os itens confirmados e bloqueios estão abaixo.

## Erros e bloqueios

| Prioridade | Área | Resultado observado |
|---|---|---|
| Alta | Governança de IA (`/governanca-ia`) | A rota responde com erro de servidor (HTTP 500) e digest `269115313`, inclusive após recarregar. O cadastro do sistema de IA foi registrado na auditoria, mas a tela não carrega. A inspeção do código identificou que o controller carrega `area`, relação que faltava no model. |
| Alta | Questionários | Salvar uma pergunta nova falha com `No query results for model [App\Models\Pergunta]`. A interface envia um ID temporário negativo e o backend tenta localizar uma pergunta persistida com esse ID. |
| Alta | Políticas — edição | Salvar alterações de um rascunho falha com `The name field is required.`. A edição enviava `FormData` usando `PATCH`; a correção local usa `POST` com `_method=PATCH`. |
| Média | Estrutura — exclusão de área | Excluir a área de QA que tem avaliação de maturidade retorna “Server Error”; a área continua cadastrada. A FK de maturidade impede apagar a área. A correção local converte a violação de FK em HTTP 409, sem apagar dados vinculados. |
| Média | Políticas — histórico | Após criar a versão 1.1, o histórico exibiu duas entradas para a versão 1.0. A criação inicial e a aprovação gravavam a mesma versão separadamente. |
| Média | Sessão/logout | Não foi encontrado controle interativo de sair no cabeçalho ou na navegação; não foi possível validar o fluxo de logout pela interface. A ação local foi adicionada ao cabeçalho. |
| Média | Dashboard — rótulos do radar | Nomes longos das dimensões ultrapassavam os limites do SVG e ficavam cortados ou sobrepostos ao card lateral. A correção local amplia a área de desenho e quebra rótulos longos em linhas. |
| Configuração | Convite de usuário | O convite foi registrado, mas a interface informou que não houve envio de e-mail. A entrega depende da configuração de e-mail/SMTP e da URL pública usada no convite. |

### Comportamento esperado confirmado

- A tentativa de aprovação por uma pessoa diferente do aprovador autorizado foi bloqueada. Com o aprovador configurado igual ao usuário autenticado, a aprovação funcionou; não é defeito.
- Os avisos `net::ERR_ABORTED` observados durante navegação não foram classificados como falhas quando a ação correspondente concluiu e a interface atualizou os dados.

## Fluxos que funcionaram

- Login com a conta de teste e acesso às rotas autenticadas exercitadas.
- Painel executivo, incluindo o gráfico radar e os dados de maturidade.
- Estrutura: criação de área, domínio e ativo; edição do ativo; filtros por dados pessoais e sensibilidade; exclusão do ativo e do domínio.
- Maturidade: registro das 11 dimensões com nota 3 e atualização do painel para 3,0.
- Iniciativas: criação e alteração de status para “Cancelada”.
- Políticas: criação de rascunho, envio para análise, devolução com comentário, aprovação pelo aprovador autorizado e criação da versão 1.1.
- Auditoria: listagem e pesquisa do evento de criação do sistema de IA.
- Usuários: convite e edição de perfil/área.

## Dados temporários que permanecem no deploy

- A área `QA E2E AREA 20261213` e sua avaliação de maturidade (3,0/5,0; 11 dimensões respondidas). A exclusão da área falhou.
- A iniciativa `QA E2E INICIATIVA 20261213`, em status “Cancelada”; a tela não oferece ação de exclusão.
- Duas políticas de QA em rascunho: `QA E2E POLICY 20261213` (v1.0) e `QA E2E POLICY APPROVAL 20261213` (v1.1). A tela não oferece ação de exclusão.
- O sistema de IA criado para o teste; a rota com erro 500 impede verificar ou remover o registro pela interface.
- Um convite de teste inativo para endereço reservado `.invalid`.

O ativo e o domínio temporários foram removidos com sucesso. Não foi possível remover pela interface os outros registros de teste listados acima.

## Correções preparadas no repositório

As correções para os sete defeitos de aplicação foram implementadas localmente: relação de área do sistema de IA, tratamento de IDs temporários em perguntas, method override na edição multipart de política, resposta HTTP 409 ao tentar excluir área vinculada, atualização idempotente do histórico com unicidade por política/versão, ação de logout na interface e rótulos do radar responsivos e sem transbordamento. A migration remove duplicatas de versão mantendo a entrada mais recente antes de criar a restrição única. Elas ainda precisam ser implantadas para que o resultado do QA no deploy possa ser atualizado.

A entrega de convites continua dependendo das variáveis de ambiente de SMTP e `FRONTEND_URL` no ambiente publicado; nenhuma credencial ou configuração de produção foi alterada.
