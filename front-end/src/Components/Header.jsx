import '../Estilos/resete.css'
import '../Estilos/styles.css'

import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'

function Header(){
    const tokenGravado = localStorage.getItem('token')
    const emailGravado = localStorage.getItem('email')
    const [botaoLogin, setBotaoLogin] = useState('Entrar')
    const [nomeLogin, setNomeLogin] = useState(null)

    function mudarBotaoLogin() {
        if (tokenGravado){
            const sair = 'Sair'
            setBotaoLogin(sair)

            async function buscarNomeUsuario(){
                const res = await fetch('http://localhost:3001/nomeusuario', {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${tokenGravado}`
                    },
                    body: JSON.stringify({ emailGravado }),
                }); 
                const dadosRecebidos = await res.json();
                setNomeLogin('Olá, '+ dadosRecebidos.nome)
            }
            buscarNomeUsuario()
        }
    }

    function navegarSair() {
        navigate('/Login');
    }

    const navigate = useNavigate();

    function logarDeslogar() {
        if (tokenGravado){
                localStorage.removeItem('token');
                localStorage.removeItem('email');
                navegarSair()
            } else {
            navegarSair()
            }
        }

    useEffect(() => {
        mudarBotaoLogin()
    }, []);

    return (
        <div id='header'>
            <nav className='nav'>
                <Link to="/Home">Início</Link>
                <Link to="/Admin">Admin</Link>
                <Link to="/Perfil">Perfil</Link>
                <Link to="/Carrinho"><span>&#128722;</span></Link>
                <p>{nomeLogin}</p>
                <button className='bt bt-preto' onClick={logarDeslogar}>{botaoLogin}</button>
            </nav>
        </div>
    )
}

export default Header