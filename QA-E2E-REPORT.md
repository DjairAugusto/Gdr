# Relatório de QA ponta a ponta

## Escopo

- Ambiente: deploy publicado em `https://05qyww2htdfd1fz7qbelayi2.187.53.99.241.sslip.io`
- A validação foi feita pela interface web autenticada, usando a conta de teste fornecida.
- Nenhum código ou configuração do deploy foi alterado; as alterações desta rodada foram somente dados criados pela interface e estão listadas abaixo.

## Atualização — reteste pós-publicação e permissões (13/12/2026)

Esta seção é o resultado mais recente e prevalece sobre as observações da primeira rodada abaixo.

### Reteste do deploy

- As nove rotas autenticadas (`/dashboard`, `/estrutura`, `/maturidade`, `/iniciativas`, `/politicas`, `/governanca-ia`, `/auditoria`, `/usuarios` e `/questionarios`) responderam HTTP 200 e renderizaram seus títulos sem mensagens de erro de Server Components.
- O fluxo de aprovação da política QA concluiu; após criar uma versão nova (v1.1 em rascunho), o histórico continuou exibindo exatamente uma entrada v1.0.
- O botão “Sair” encerrou a sessão e redirecionou para `/login`.
- Os fluxos anteriormente retestados após publicação — Governança de IA, salvamento de pergunta, edição de política e conflito ao excluir área vinculada — permaneceram funcionais.

### Permissões observadas antes da implementação local

Os perfis cadastrados pelo `PapelSeeder` são: CDO / Comitê de Governança, Data Owner / Data Steward, DPO / Compliance, Engenharia/Ciência de Dados, Qualidade/TI, Auditoria e Visitante.

**Lacuna identificada naquela revisão:** havia autorização explícita por perfil apenas para convidar/alterar usuários; as demais rotas exigiam usuário autenticado e ativo, sem matriz de CRUD. Na aprovação de políticas, já existia também a restrição pelo nome ou e-mail do aprovador configurado. A lacuna foi tratada na implementação local descrita abaixo.

## Atualização — matriz de permissões commitada (13/12/2026)

As alterações estão no commit `1eb83895` da `origin/main`. Os testes de backend não foram executados porque PHP/backend não estão disponíveis neste ambiente.

| Perfil | Acesso definido |
|---|---|
| CDO / Comitê de Governança | Todas as permissões, incluindo gerenciamento de áreas e usuários e revisão de políticas. |
| Data Owner / Data Steward | Gerencia domínios, ativos, maturidade, iniciativas e questionários; consulta estrutura, políticas e IA. Limitado à área atribuída. |
| DPO / Compliance | Consulta estrutura, maturidade, iniciativas e questionários; gerencia/revisa políticas, gerencia sistemas de IA e consulta auditoria. |
| Engenharia/Ciência de Dados | Gerencia ativos, iniciativas e sistemas de IA; consulta estrutura e maturidade. Limitado à área atribuída. |
| Qualidade/TI | Gerencia ativos, maturidade, iniciativas e questionários; consulta estrutura, políticas e IA. Limitado à área atribuída. |
| Auditoria | Consulta painel, estrutura, maturidade, iniciativas, políticas, IA, questionários e trilha de auditoria; sem mutações. |
| Visitante | Acesso somente ao painel executivo. |

As permissões são verificadas no backend por rota e no escopo de área dos perfis operacionais; a interface também esconde ou desabilita ações sem autorização. Testes automatizados de matriz, escopo de área e respostas 403 foram adicionados ao backend, mas **não executados**. O frontend passou em `npm run typecheck` e `npm run build`; o build mantém três avisos de lint pré-existentes.

### Resultado — E2E exclusivo de permissões no deploy (13/12/2026)

| Perfil | Resultado |
|---|---|
| CDO / Comitê de Governança | **Parcialmente aprovado:** o login funcionou e a navegação mostrou todos os módulos. Foram confirmados os controles de gerenciamento em Estrutura, Maturidade, Iniciativas, Políticas, IA, Questionários e Usuários; a página de Auditoria também carregou. |
| Data Owner / Data Steward, DPO / Compliance, Engenharia/Ciência de Dados, Qualidade/TI, Auditoria e Visitante | **Não verificados:** as contas QA desses perfis aparecem como inativas em `/usuarios`, e não há credenciais/senhas de ativação para autenticar com elas. |

O teste não criou, alterou nem ativou dados na produção. Como só foi possível autenticar com CDO, não foi possível confirmar os menus/actions ocultos, os bloqueios HTTP 403 ou o isolamento por área dos outros seis perfis. Portanto, **o E2E da matriz completa permanece inconclusivo**, embora o acesso esperado do CDO tenha sido observado.

Observação de execução: o primeiro clique em “Entrar” mostrou um erro client-side `TypeError: a[e] is not a function` e a requisição foi reportada como `ERR_ABORTED`; após recarregar, a sessão estava autenticada e as páginas testadas carregaram. Não foi reproduzido em outra tentativa nesta rodada; acompanhar em novo reteste.

### Contas de QA e conteúdo demonstrativo criados

- Foram criados sete convites de QA, um para cada perfil, com endereços reservados `@example.invalid`, todos associados à área `QA E2E AREA 20261213`. Permanecem **inativos**, aguardando definição de senha pelo convite; não foi possível autenticar com esses usuários e, conforme sua orientação, a validação de permissões foi feita pela inspeção do código.
- Foram criadas quatro áreas demonstrativas, com responsável exibido como `teste`: `Governança Corporativa`, `Dados e Analytics`, `Tecnologia e Segurança` e `Operações e Pessoas`.
- Foram criados dois domínios em cada área (oito domínios ao todo), com descrições demonstrativas. A persistência foi confirmada após recarregar a página.
- Não foram criados ativos. Assim, os domínios ainda mostram “Nenhum ativo neste domínio” até que ativos sejam cadastrados.

## Resultado da primeira rodada (antes do reteste pós-publicação)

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

## Correções e implantação

As correções para os sete defeitos de aplicação foram implementadas no repositório: relação de área do sistema de IA, tratamento de IDs temporários em perguntas, method override na edição multipart de política, resposta HTTP 409 ao tentar excluir área vinculada, atualização idempotente do histórico com unicidade por política/versão, ação de logout na interface e rótulos do radar responsivos e sem transbordamento. A migration remove duplicatas de versão mantendo a entrada mais recente antes de criar a restrição única. O reteste acima confirmou no deploy os fluxos correspondentes que puderam ser exercitados.

A entrega de convites continua dependendo das variáveis de ambiente de SMTP e `FRONTEND_URL` no ambiente publicado; nenhuma credencial ou configuração de produção foi alterada.
