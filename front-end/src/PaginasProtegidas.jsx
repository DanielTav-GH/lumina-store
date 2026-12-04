import { Navigate } from 'react-router-dom';

function tokenExpirado(token) {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (!payload.exp) return true;
        return Date.now() >= payload.exp * 1000; // exp vem em segundos
    } catch {
        return true; // token malformado conta como expirado
    }
}

function PaginasProtegidas({ children }) {
    const token = localStorage.getItem('token');

    if (!token || tokenExpirado(token)) {
        localStorage.removeItem('token');
        localStorage.removeItem('email');
        return <Navigate to="/" replace />;
    }

    return children;
}

export default PaginasProtegidas;
