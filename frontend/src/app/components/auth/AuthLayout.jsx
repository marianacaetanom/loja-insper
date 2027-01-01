import { Link } from "react-router-dom";
import logo from "../../../assets/loja-insper.png";

export function AuthLayout({ register, children }) {
  return (
    <main className="auth-page">
      <div className="auth-photo">
        <img src="/fachada-lojinha.png" alt="Fachada da Loja Insper" />
      </div>
      <section className="flex items-center justify-center px-6 py-9 md:p-12">
        <div
          className="auth-form w-full max-w-[400px]"
          data-register={Boolean(register)}
        >
          <Link to="/" className="inline-block mb-7">
            <img src={logo} alt="Loja Insper" className="h-11 dark:invert" />
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">
            {register ? "Criar conta" : "Entrar"}
          </h1>
          <p className="text-muted-foreground mt-2 mb-6">
            {register
              ? "Junte-se à comunidade Insper"
              : "Acesse sua conta para continuar"}
          </p>
          {children}
        </div>
      </section>
    </main>
  );
}
