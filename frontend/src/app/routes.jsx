import { createBrowserRouter, Navigate, Outlet, ScrollRestoration } from "react-router-dom";

import Home from "./pages/user/Home";


import RequireAuth from "./components/auth/RequireAuth";
import RequireAdmin from "./components/auth/RequireAdmin";

const pageComponent = ({ default: Component }) => ({ Component });

const pages = [
  {
    path: "/login",
    lazy: () => import("./pages/user/Login").then(pageComponent),
  },
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/cadastro",
    lazy: () => import("./pages/user/Cadastro").then(pageComponent),
  },
  {
    path: "/recuperar-senha",
    lazy: () => import("./pages/user/RecuperarSenha").then(pageComponent),
  },
  {
    element: <RequireAuth />,
    children: [
      {
        path: "/produto/:id",
        lazy: () => import("./pages/user/ProductDetail").then(pageComponent),
      },
      {
        path: "/perfil",
        lazy: () => import("./pages/user/Perfil").then(pageComponent),
      },
      {
        path: "/configuracoes",
        lazy: () => import("./pages/user/Configuracoes").then(pageComponent),
      },
      {
        path: "/sugestao",
        lazy: () => import("./pages/user/Sugestao").then(pageComponent),
      },
      {
        path: "/historico",
        lazy: () => import("./pages/user/Historico").then(pageComponent),
      },
    ],
  },
  {
    path: "/admin",
    element: <RequireAdmin />,
    children: [
      {
        index: true,
        element: <Navigate to="/admin/dashboard" replace />,
      },
      {
        path: "dashboard",
        lazy: () => import("./pages/admin/Dashboard").then(pageComponent),
      },
      {
        path: "agendamentos",
        lazy: () => import("./pages/admin/Agendamentos").then(pageComponent),
      },
      {
        path: "produtos",
        lazy: () => import("./pages/admin/Produtos").then(pageComponent),
      },
      {
        path: "produtos/cadastrar",
        lazy: () => import("./pages/admin/CadastrarProduto").then(pageComponent),
      },
      {
        path: "produtos/editar/:id",
        lazy: () => import("./pages/admin/EditarProduto").then(pageComponent),
      },
    ],
  },
];

export const router = createBrowserRouter([
  {
    element: (
      <>
        <ScrollRestoration />
        <Outlet />
      </>
    ),
    children: pages,
  },
]);
