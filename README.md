# FlowOps Web

Interface do FlowOps para acompanhar empresas, equipes, projetos e tarefas, da organização inicial até a auditoria das entregas.

[Abrir a aplicação](https://167.234.254.225/login) · [Backend e documentação da API](https://github.com/FlowOperations/flowops-backend)

## O que a aplicação oferece

- Login por CPF e senha, cadastro e sessão autenticada com JWT.
- Dashboard com indicadores dos dados acessíveis ao usuário.
- Empresas, projetos e usuários em grids com busca, filtros e paginação.
- Solicitação de vínculo com empresas e análise de acessos conforme as permissões.
- Cadastro administrativo com select de **Coordenador**, **Gestor de projetos** e **Colaborador**.
- Projetos identificados por iniciais, com equipe, prazos e progresso.
- Quadro Kanban para acompanhar as tarefas por etapa.
- Fila de auditoria com aprovação ou solicitação de correção.
- Temas claro e escuro, sidebar recolhível e interface responsiva.
- Mensagens de validação junto aos campos que precisam ser corrigidos.

### Fluxo de uso

```text
Entrar → Selecionar empresa → Acessar projeto → Executar tarefa
                                                   ↓
                                            Enviar à auditoria
                                                   ↓
                                         Aprovação ou correção
```

As ações disponíveis dependem do perfil, do vínculo com a empresa e da participação no projeto. O menu **Usuários** é exclusivo do administrador FlowOps. O backend valida as permissões de cada operação, incluindo a proibição de auditar a própria tarefa.

## Tecnologias e requisitos

| Componente | Versão/configuração do projeto |
| --- | --- |
| Node.js | 24.15.0 ou superior, conforme `package.json` e `.nvmrc` |
| npm | 11.11.0, indicado em `packageManager` |
| Angular | 22.2 |
| TypeScript | 6.0 |
| Estilos | SCSS e componentes compartilhados |
| Estado e requisições | Angular Signals, HttpClient e RxJS |
| Testes | Vitest e jsdom, via Angular CLI |

Para usar as funcionalidades, inicie também o [backend](https://github.com/FlowOperations/flowops-backend) com acesso ao PostgreSQL.

## Executar localmente

```bash
git clone https://github.com/FlowOperations/flowops-frontend.git
cd flowops-frontend
npm ci
npm start
```

Abra **http://localhost:4200**. O backend deve estar disponível em **http://localhost:8080**.

`npm ci` instala as versões registradas no `package-lock.json`. O comando `npm start` já usa o proxy de desenvolvimento; não é necessário configurar uma URL absoluta da API no frontend.

### Comunicação com a API

As chamadas usam caminhos relativos, como `/api/auth/login` e `/api/projetos`. Em desenvolvimento, [`proxy.conf.json`](proxy.conf.json) encaminha `/api` para `http://localhost:8080`.

Se o backend estiver em outro endereço, ajuste o `target` nesse arquivo e reinicie `npm start`. Na configuração padrão, a origem local permitida pelo backend é `http://localhost:4200`.

Em produção, o Nginx serve o Angular e encaminha `/api` para o Spring Boot na mesma origem. O proxy do Angular CLI não participa da publicação.

## Telas e rotas

| Rota | Tela | Acesso |
| --- | --- | --- |
| `/login` | Entrada com CPF e senha | Visitante. |
| `/cadastro` | Cadastro de conta | Visitante. |
| `/dashboard` | Visão geral e indicadores | Usuário autenticado. |
| `/empresas` | Empresas e vínculos | Usuário autenticado, conforme permissões. |
| `/usuarios` | Administração de usuários | Administrador FlowOps. |
| `/projetos` | Projetos e equipes | Usuário autenticado, conforme vínculos. |
| `/tarefas` | Quadro Kanban | Usuário autenticado, conforme acesso ao projeto. |
| `/auditoria` | Fila de revisão | Usuário autenticado; tarefas filtradas pelas permissões de auditoria. |

Os guards controlam a navegação e os componentes são carregados por rota. A sessão é mantida no navegador; o interceptor envia o token nas chamadas à API. Use **Encerrar** para finalizar o acesso.

## Estrutura

```text
src/app/
├── core/
│   ├── config/        Configuração da navegação
│   ├── guards/        Controle de acesso às rotas
│   ├── interceptors/  Autenticação das requisições
│   ├── models/        Contratos da API e tipos de usuário
│   ├── services/      API, sessão e tema
│   └── utils/         Validação e tratamento de erros
├── features/
│   ├── auth/          Login e cadastro
│   ├── dashboard/     Indicadores operacionais
│   ├── companies/     Empresas e solicitações de acesso
│   ├── users/         Administração de usuários
│   ├── projects/      Projetos e equipes
│   ├── tasks/         Quadro de tarefas
│   └── audit/         Auditoria de entregas
├── layout/            Navbar, sidebar e estrutura autenticada
└── shared/ui/         Grids, filtros, ícones e componentes comuns
public/                Arquivos estáticos
src/styles.scss        Estilos globais
```

## Scripts e validação

| Comando | Finalidade |
| --- | --- |
| `npm start` | Servidor local com proxy para a API. |
| `npm run build` | Build otimizado de produção, padrão do projeto. |
| `npm run watch` | Build em modo de observação com configuração de desenvolvimento. |
| `npm test -- --watch=false` | Executa a suíte uma vez. |

```bash
npm test -- --watch=false
npm run build
```

Os testes cobrem componentes e serviços, incluindo sessão, tema, grids, validações e telas de operação. O build verifica TypeScript e os limites de tamanho configurados em `angular.json`.

## Publicação

O build gera os arquivos estáticos em `dist/flowops-frontend/browser/`. Copie o conteúdo dessa pasta para o diretório servido pelo Nginx; não publique `node_modules` nem use `ng serve` como servidor de produção.

Na implantação atual da Oracle Cloud:

- Acesso em **https://167.234.254.225/login**, com certificado HTTPS e renovação automática.
- Arquivos estáticos em `/var/www/flowops` e proxy `/api` para `127.0.0.1:8080`.
- Rotas Angular atendidas com fallback para `index.html`, permitindo atualizar diretamente páginas como `/projetos`.
- Assets com nomes versionados pelo build, compressão e cache; `index.html` sem cache persistente.
- Build realizado fora da VM Micro para preservar sua memória.

Os serviços e modelos de configuração da implantação estão no diretório [`deploy/oracle-micro`](https://github.com/FlowOperations/flowops-backend/tree/release/deploy/oracle-micro) do backend. A configuração do ambiente e as credenciais administrativas ficam fora dos repositórios.

## Problemas comuns

| Sintoma | Verificação |
| --- | --- |
| Falha ao carregar dados localmente | Confira se o Spring Boot está na porta 8080 e se o frontend foi iniciado com `npm start`. |
| Erro `401` | A sessão pode ter expirado; encerre o acesso e entre novamente. |
| Ação indisponível ou erro `403` | Confira o papel do usuário, o vínculo aprovado com a empresa e a participação no projeto. |
| Nova conta sem projetos | Solicite acesso a uma empresa e aguarde a aprovação e a inclusão nos projetos. |
| Erro ao atualizar uma rota em produção | Confira o fallback do Nginx para `index.html`. |
