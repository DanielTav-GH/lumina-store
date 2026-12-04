import '../Estilos/resete.css'
import '../Estilos/styles.css'

import Header from '../Components/Header'
import Footer from '../Components/Footer'

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom'


function Cadastro(){
    const navigate = useNavigate();

    // MENSAGEM 
    const [dados, setDados] = useState(null)
    const [mensagemResponse, setMensagemResponse] = useState(false)
    function mensagem() {
        setMensagemResponse(true)
    }
    function fecharMensagem() {
        setMensagemResponse(false)
    }
   
    // VARIAVEIS PARA O CADASTRAR
    const [nome, setNome] = useState('')
    const [email, setEmail] = useState('')
    const [senha, setSenha] = useState('')

    // FUNCAO PARA CADASTRAR
    async function cadastrar(e){
        const nomeLimpo = nome.trim()
        const emailLimpo = email.trim().toLowerCase()
        e.preventDefault()
        if (senha.length >= 9){
            const response = await fetch('http://localhost:3001/cadastro', {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nomeLimpo, emailLimpo, senha }),
            });

            const dados = await response.json();

            if (response.ok) {
                navigate('/Home'); // ← redireciona!
            } else {
                console.log(dados);
                setDados(dados.mensagem) 
                mensagem()  
            }
        } else {
            setDados('A senha deve ter no mínimo 9 caracteres!')
            mensagem()
        }
    }

    // FUNCAO DESATIVADA
    function Login() { // AINDA NÃO ESTÁ EM USO
        navigate('/');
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

            <h1>Cadastro</h1>
            <form className='formulario' onSubmit={cadastrar}>
                <input
                    type='text'
                    placeholder='Digite seu nome'
                    id='nome'
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                />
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
                <button className='bt bt-verde' type='submit'>cadastrar</button>
            </form>
            <Footer/>
        </div>
    )
}

export default Cadastro