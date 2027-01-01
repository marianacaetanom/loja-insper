from dotenv import load_dotenv
from flask import Flask, get_flashed_messages, has_request_context

from banco import fechar_db
from configuracao import configurar_app
from rotas.adm import adm_bp
from rotas.auth import auth_bp
from rotas.contas import contas_bp
from rotas.sugestoes import configurar_admin, sugestao_bp
from rotas.user import user_bp


def criar_app(config=None):
    load_dotenv()
    app = Flask(__name__, instance_relative_config=True)
    configurar_app(app)
    if config:
        app.config.update(config)
    app.cli.add_command(configurar_admin)
    app.teardown_appcontext(fechar_db)
    app.register_blueprint(contas_bp, url_prefix="/api/contas")
    app.register_blueprint(auth_bp, url_prefix="/auth")
    app.register_blueprint(sugestao_bp, url_prefix="/api/sugestoes")
    app.register_blueprint(user_bp)
    app.register_blueprint(adm_bp)

    @app.context_processor
    def inject_flashes():
        if not has_request_context():
            return {}

        return {"flashed_messages": get_flashed_messages(with_categories=True)}

    return app


app = criar_app()

if __name__ == "__main__":
    app.run(debug=True)
