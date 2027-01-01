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

Use `python servidor.py` para iniciar a API. Para executar a fila e o agendamento, configure `REDIS_URL` e rode `celery -A celery_app worker` e `celery -A celery_app beat` em terminais separados dentro de `backend`. Configure `CONTACT_EMAIL` para sugestões.

## Organização e validação

- A fábrica `criar_app(config)` registra as rotas e aceita configurações de teste. O MongoDB usa `MONGO_DBNAME` e aceita `MONGO_DB_NAME` como alternativa.
- O React usa os dados de exemplo em `frontend/src/data/fixtures` e persiste a sessão local e as reservas no navegador. Cadastro e edição de produtos compartilham `ProductEditor` e simulam o envio. Uma futura integração HTTP precisa alinhar a origem do Vite com o CORS da API e o envio de imagens com o formato multipart.
- Em `backend`, execute `python -m pytest Testes`. A suíte usa MongoDB em memória e substitui chamadas externas.
- Em `frontend`, execute `npm test`, `npm run lint` e `npm run build`. Os testes de dados usam o executor nativo do Node. O ambiente validado usa Node 24 e Python 3.13.

## Histórico

A branch principal reúne os dois históricos originais em um commit de integração. Nos commits anteriores, os arquivos aparecem na raiz de cada projeto. Para consultar os históricos separadamente a partir do commit de integração, use seu primeiro pai para o backend e o segundo para o frontend.

## Equipe

Marina Antuniassi · Mariana Machado · Maria Eduarda dos Santos · Judite Mello · Rafael Santos
