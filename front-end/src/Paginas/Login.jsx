import '../Estilos/resete.css'
import '../Estilos/styles.css'
import Footer from '../Components/Footer'

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom'


function Login(){
    const navigate = useNavigate();

    // MENSAGEM DE ERRO OU SUCESSO
    const [mensagemResponse, setMensagemResponse] = useState(false)
    function mensagem() {
        setMensagemResponse(true)
    }
    function fecharMensagem() {
        setMensagemResponse(false)
    }
    const [dados, setDados] = useState(null)

    // FUNCAO DE ROTA, PARA REDIRECIONAR A PAGINA DE CADASTRO
    function Cadastro() {
        navigate('/Cadastro');
    }

    // VARIAVEIS PARA LOGAR
    const [email, setEmail] = useState('')
    const [senha, setSenha] = useState('')

    // FUNCAO PARA LOGAR
    async function logar(e){
        e.preventDefault()
        const emailLimpo = email.trim().toLowerCase()
        const response = await fetch('http://localhost:3001/login', {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ emailLimpo, senha }),
        });
        const dados = await response.json();
        if (response.ok) {
            localStorage.setItem('token', dados.token);
            localStorage.setItem('email', dados.email);
            navigate('/Home'); // ← redireciona!
        } else {
            console.log(dados.mensagem);
            setDados(dados.mensagem) 
            mensagem()  
        }
    }

    return (
        <div className='pagina'>
            {mensagemResponse && (
                <div className='overlay'>

                    <div className='modal-conteudo' onClick={(e) => e.stopPropagation()}>
                        
                        <button className='bt bt-vermelho bt-x' onClick={fecharMensagem}>x</button>

                        <p>{dados}</p>

                    </div>

                </div>
            )}


            <h1>Login</h1>

            <form className='formulario-centralizado' onSubmit={logar}>

                <input
                    type='email'
                    placeholder='Digite seu email'
                    id='email'
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />

                <input
                    type='password'
                    placeholder='Digite sua senha'
                    id='senha'
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                />

                <button className='bt bt-verde bt-centralizado' type='submit'>Entrar</button>

                <p>Não possui cadastro? <Link to="/Cadastro">Cadastre-se</Link></p>

            </form>

            <Footer/>

        </div>
    )
}

export default Login