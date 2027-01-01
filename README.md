# Insper Store

**Catálogo e reservas da Lojinha do Insper**  
Projeto acadêmico em equipe · Programação Eficaz · Insper · 2026.1

[Interface](frontend/src/app/) · [API](backend/rotas/) · [Testes](backend/Testes/) · [Equipe](#equipe)

A aplicação reúne a vitrine de produtos e a gestão de reservas. O cliente pode consultar um item, reservar a retirada e acompanhar seu histórico. A equipe da loja usa um painel próprio para administrar produtos e agendamentos.

## Conheça o projeto

| Área | O que explorar | Código |
| --- | --- | --- |
| Vitrine | Catálogo, detalhes dos produtos e promoções | [Páginas do cliente](frontend/src/app/pages/user/) |
| Conta | Cadastro, perfil, recuperação de senha e sugestões | [Autenticação](backend/services/services_auth.py) |
| Loja | Cadastro e edição de produtos, painel e agendamentos | [Área administrativa](frontend/src/app/pages/admin/) |
| Reservas | Regras de negócio e cenários de teste | [Serviços](backend/services/) · [Testes de reserva](backend/Testes/test_reserva.py) |

## Estrutura

- **[Frontend](frontend/)** usa React, JavaScript, Vite e Tailwind CSS. O [mapa de rotas](frontend/src/app/routes.jsx) organiza as telas de clientes e administradores.
- **[Backend](backend/)** usa Flask e PyMongo para acessar o MongoDB. As [rotas](backend/rotas/) recebem as requisições e os [serviços](backend/services/) concentram a lógica de negócio. O projeto também inclui Celery e Redis para tarefas em segundo plano.

## Desenvolvimento local

Execute os comandos a partir da raiz do repositório, em terminais separados.

### Interface

Com Node.js e npm instalados, execute os comandos abaixo e abra o endereço exibido pelo Vite.

```bash
cd frontend
npm ci
npm run dev
```

### API

No macOS ou Linux, prepare o ambiente Python.

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

Configure um arquivo local `backend/.env` com `MONGO_URI`, `MONGO_DBNAME` e uma `SECRET_KEY` própria. Consulte [configuracao.py](backend/configuracao.py) para os parâmetros de e-mail e Cloudinary e [celery_app.py](backend/celery_app.py) para o Redis.

### Contas de clientes

O cadastro em `POST /api/contas` grava nome, sobrenome, e-mail institucional e hash da senha na coleção `users`. Use um endereço @insper.edu.br ou @al.insper.edu.br e pelo menos oito caracteres. O sistema valida o domínio sem confirmar a titularidade por e-mail. Quem tinha uma conta de demonstração deve fazer um novo cadastro. As reservas antigas do navegador não são vinculadas automaticamente.

O React usa `/api/contas/sessao` para entrar e restaurar a sessão do Flask. O perfil permite editar o nome e trocar a senha informando a atual. A recuperação por e-mail e a exclusão da conta ainda não estão disponíveis.

### Sugestões e acesso administrativo

Com o MongoDB em execução, configure a senha administrativa no terminal do backend. Use pelo menos 12 caracteres. O comando também permite trocar a senha e invalidar sessões administrativas anteriores.

```bash
python -m flask --app servidor configurar-admin
python servidor.py
```

Entre no site com `joao.silva@insper.edu.br` e a senha definida no terminal. Abra **Sugestões** no painel. O Vite encaminha `/api` para `http://127.0.0.1:5000`. Para usar outra porta, execute, por exemplo, `API_TARGET=http://127.0.0.1:5001 npm run dev` em `frontend` e `python -m flask --app servidor run --port 5001` em `backend`.

- O formulário envia nome e mensagem para `POST /api/sugestoes`. O Flask grava a data em UTC na coleção `sugestoes`. O envio aceita até 1000 caracteres. O nome é informado pelo navegador e a API de envio é pública.
- A listagem em `GET /api/sugestoes` exige sessão administrativa do Flask. A sessão começa e termina por `POST` e `DELETE` em `/api/sugestoes/sessao`. As credenciais administrativas ficam na coleção `administradores`.
- Mensagens antigas salvas apenas no navegador não são enviadas automaticamente. A caixa compartilhada mostra as novas mensagens gravadas no MongoDB.
- O aviso por e-mail é opcional. Para ativá-lo, configure `CONTACT_EMAIL`, SMTP e `REDIS_URL`, e execute `celery -A celery_app worker` em outro terminal dentro de `backend`. Deixe `CONTACT_EMAIL` vazio para usar somente o painel.

Para publicar, use HTTPS e encaminhe `/api/*` na mesma origem do frontend para o Flask, incluindo cookies e os métodos GET, POST, PATCH e DELETE. A hospedagem estática no S3 sozinha não executa a API. Configure `SESSION_COOKIE_SECURE=true` em HTTPS e use a mesma `SECRET_KEY` privada em todas as instâncias. Sem essa chave, reiniciar o servidor encerra as sessões.

## Organização e validação

- A fábrica `criar_app(config)` registra as rotas e aceita configurações de teste. O MongoDB usa `MONGO_DBNAME` e aceita `MONGO_DB_NAME` como alternativa.
- O React usa os dados de exemplo em `frontend/src/data/fixtures` e salva as reservas no navegador. Cadastro e edição de produtos compartilham `ProductEditor` e simulam o envio.
- Em `backend`, execute `python -m pytest Testes`. A suíte usa MongoDB em memória e substitui chamadas externas.
- Em `frontend`, execute `npm test`, `npm run lint` e `npm run build`. Os testes de dados usam o executor nativo do Node. O ambiente validado usa Node 24 e Python 3.13.

## Histórico

A branch principal reúne os dois históricos originais em um commit de integração. Nos commits anteriores, os arquivos aparecem na raiz de cada projeto. Para consultar os históricos separadamente a partir do commit de integração, use seu primeiro pai para o backend e o segundo para o frontend.

## Equipe

Marina Antuniassi · Mariana Machado · Maria Eduarda dos Santos · Judite Mello · Rafael Santos
