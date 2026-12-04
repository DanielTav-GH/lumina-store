import { Navigate } from 'react-router-dom';

// Verifica se o token JWT já expirou
function tokenExpirado(token) {
    try {
        // Um token JWT tem 3 partes separadas por ponto: cabecalho.payload.assinatura
        // Pegamos a parte do meio (payload), que tem os dados do token
        const partePayload = token.split('.')[1];
        const payload = JSON.parse(atob(partePayload));

        // Se o token não tem data de expiração, tratamos como expirado (mais seguro)
        if (!payload.exp) {
            return true;
        }

        // payload.exp vem em segundos, mas Date.now() retorna milissegundos
        // por isso multiplicamos por 1000 antes de comparar
        const dataExpiracaoEmMilissegundos = payload.exp * 1000;
        const agora = Date.now();

        return agora >= dataExpiracaoEmMilissegundos;
    } catch {
        // Se der qualquer erro ao ler o token, consideramos que ele é inválido/expirado
        return true;
    }
}

// Componente que só deixa o admin acessar a página
function AdminProtegido({ children }) {
    const EMAIL_DO_ADMIN = import.meta.env.VITE_ADMIN_EMAIL;

    const token = localStorage.getItem('token');
    const emailDoUsuario = localStorage.getItem('email');

    const usuarioEhAdmin = !!EMAIL_DO_ADMIN && emailDoUsuario === EMAIL_DO_ADMIN;
    const tokenValido = token && !tokenExpirado(token);

    const podeAcessar = usuarioEhAdmin && tokenValido;

    // Se não pode acessar, limpa os dados salvos e manda pra tela de login
    if (!podeAcessar) {
        localStorage.removeItem('token');
        localStorage.removeItem('email');
        return <Navigate to="/Login" replace />;
    }

    // Passou em todas as verificações -> mostra a página protegida
    return children;
}

export default AdminProtegido;