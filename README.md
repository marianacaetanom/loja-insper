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
python -m pip install flask-cors
```

Configure um arquivo local `backend/.env` com `MONGO_URI`, `MONGO_DBNAME` e uma `SECRET_KEY` própria. Consulte [servidor.py](backend/servidor.py) para os parâmetros de e-mail e Cloudinary e [celery_app.py](backend/celery_app.py) para o Redis.

> [!IMPORTANT]
> A versão acadêmica registra o blueprint `adm_bp` duas vezes em [servidor.py](backend/servidor.py). Remova a segunda chamada antes de iniciar a API. Para integrar a interface local, ajuste a origem permitida em CORS para o endereço do Vite. Em [banco.py](backend/banco.py), remova a impressão da URI antes de usar credenciais reais.

Depois dos ajustes, use `python servidor.py` para iniciar a API e `python -m pytest Testes` para executar os testes em um ambiente de desenvolvimento isolado.

## Histórico

A branch principal reúne os dois históricos originais em um commit de integração. Nos commits anteriores, os arquivos aparecem na raiz de cada projeto. Para consultar os históricos separadamente a partir do commit de integração, use seu primeiro pai para o backend e o segundo para o frontend.

## Equipe

Marina Antuniassi · Mariana Machado · Maria Eduarda dos Santos · Judite Mello · Rafael Santos
