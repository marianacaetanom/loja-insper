# Loja Insper
 
Catálogo online e sistema de reservas da Loja do Insper. O cliente consulta os produtos, reserva para retirada e acompanha seu histórico, enquanto a equipe da loja administra tudo em um painel próprio.
 
Projeto desenvolvido por **Judite Rangel**, **Maria Eduarda dos Santos**, **Mariana Machado**, **Marina Antuniassi** e **Rafael Santos**, na disciplina Programação Eficaz, do curso de Ciência da Computação do Insper.
 
![Tela inicial da Insper Store](frontend/public/tela_inicial.png)
 
## Funcionalidades
 
**Para clientes**
 
- Catálogo com promoções e detalhes dos produtos
- Reserva de produtos e histórico de reservas
- Cadastro com e-mail do Insper, login e edição do perfil
- Envio de sugestões para a loja
- Consulta aos horários de funcionamento
 
**Para a equipe da loja**
 
- Painel administrativo
- Cadastro e edição de produtos
- Gestão de agendamentos
- Leitura das sugestões recebidas
 
## Tecnologias
 
| Parte | Tecnologias |
|---|---|
| Frontend | React, JavaScript, Vite e Tailwind CSS |
| Backend | Python e Flask |
| Banco de dados | MongoDB (PyMongo) |
| Tarefas em segundo plano | Celery e Redis |
| Testes | Pytest e executor de testes do Node |
 
## Como executar
 
É preciso ter Node.js, Python 3 e acesso a um banco MongoDB. O projeto foi validado com Node 24 e Python 3.13. Rode o backend e o frontend em terminais separados.
 
### Backend
 
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # no Windows: .venv\Scripts\activate
pip install -r requirements.txt
```
 
Crie o arquivo `backend/.env` com as suas configurações:
 
```env
MONGO_URI=sua_conexao_com_o_mongodb
MONGO_DBNAME=nome_do_banco
SECRET_KEY=uma_chave_secreta
```
 
Depois, defina a senha do administrador (mínimo de 12 caracteres) e inicie o servidor:
 
```bash
python -m flask --app servidor configurar-admin
python servidor.py
```
 
### Frontend
 
```bash
cd frontend
npm ci
npm run dev
```
 
## Estrutura
 
```text
├── backend/
│   ├── rotas/       # endpoints da API
│   ├── services/    # regras de negócio
│   ├── tasks/       # tarefas em segundo plano
│   └── Testes/
└── frontend/
    ├── public/      # imagens
    ├── src/         # telas, componentes e dados
    └── tests/
```
 