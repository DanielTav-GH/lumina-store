import '../Estilos/resete.css'
import '../Estilos/styles.css'

import Header from '../Components/Header'
import Footer from '../Components/Footer'

import { useState, useEffect } from 'react'
import MensagemResponse from '../Components/Response'


function Perfil(){
    // GERAIS
    const tokenGravado = localStorage.getItem('token')
    const emailGravado = localStorage.getItem('email')

    // MENSAGEM DE ERRO OU SUCESSO
    const [dados, setDados] = useState(null) // resposta do servidor ({ mensagem })
    const [mensagemResponse, setMensagemResponse] = useState(false)
    function mensagem() {
        setMensagemResponse(true)
    }
    function fecharMensagem() {
        setMensagemResponse(false)
    }

    // MENU
    const [menuAberto, setMenuAberto] = useState(false);
    function abrirMenu() {
        setMenuAberto(true)
    }
    function fecharMenu() {
        setMenuAberto(false)
    }

    // MODAL
    const [modalAberto, setModalAberto] = useState(false);
    function abrirModal() {
        setModalAberto(true)
    }
    function fecharModal() {
        setModalAberto(false)
    }

    // FUNCAO PARA ABRIR E FECHAR O MENU CADASTRO
    const [cadastroAberto, setCadastroAberto] = useState(false)
    function abrirCadastro() {
        setCadastroAberto(true)
    }
    function fecharCadastro() {
        setCadastroAberto(false)
    }

    // VARIAVEIS PARA EDITAR O CADASTRO
    const [nome, setNome] = useState('')
    const [cpf, setCpf]  = useState('')
    const [nascimento, setNascimento] = useState('')
    const [endereco, setEndereco] = useState('')
    
    // FUNCAO PARA EDITAR O CADASTRO
    async function editarCadastro(e) {
        e.preventDefault()
        fecharCadastro()  
        const response = await fetch('http://localhost:3001/editarcadastro', {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${tokenGravado}`
            },
            body: JSON.stringify({ nome, cpf, nascimento, endereco }),
        });
        const resposta = await response.json();
        if (response.ok) {
            soliciarPerfil()
        } else {
            console.log('erro ao atualizar o cadastro!');
            setDados(resposta)
            mensagem()
        }
    }

    // SOLICITAR PERFIL
    async function soliciarPerfil() {
        const res = await fetch('http://localhost:3001/perfil', {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${tokenGravado}`
            },
            body: JSON.stringify({ emailGravado }),
        }); 
        if (!res.ok) return;
        const dadosRecebidos = await res.json();
        setNome(dadosRecebidos.nome)
        setCpf(dadosRecebidos.cpf)
        setNascimento(dadosRecebidos.nascimento)
        setEndereco(dadosRecebidos.endereco)
    }

    // FUNCAO PARA ABRIR E FECHAR O MENU DE ALTERAR A SENHA
    const [overlaySenha, setOverlaySenha] = useState(false)
    function abrirOverlaySenha() {
        setOverlaySenha(true)
    }
    function fecharOverlaySenha() {
        setOverlaySenha(false)
    }

    // VARIAVEIS PARA ALTERAR A SENHA
    const [senhaAtual, setSenhaAtual] = useState('')
    const [novaSenha1, setNovaSenha1] = useState('')
    const [novaSenha2, setNovaSenha2] = useState('')

    // FUNCAO PARA ALTERAR A SENHA
    async function alterarSenha(e) {
        e.preventDefault()
        if (senhaAtual !== '' && novaSenha1.length >= 9 && novaSenha2.length >= 9 ) {
            const response = await fetch('http://localhost:3001/alterarsenha', {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${tokenGravado}`
                },
                body: JSON.stringify({ senhaAtual, novaSenha1, novaSenha2 }),
            });
            const resposta = await response.json();
            setDados(resposta)

            if (response.ok) {
                fecharOverlaySenha()
                mensagem()
            } else {
                fecharOverlaySenha()
                mensagem()
            } 
        } else {
            setOverlaySenha(false)
            setDados({ mensagem: 'Os campos não foram preenchidos corretamente!' })
            mensagem()
        }
    }

    // FUNCAO PARA RECARREGAR O PERFIL
    useEffect(() => {
        soliciarPerfil()
    }, []);

    return (
        <div className='pagina'>
            <Header/>

            {mensagemResponse && (<MensagemResponse dados={dados} fechar={fecharMensagem} />)}
            
            <h1>Perfil</h1>

            <div className='formulario'>

                <p>{nome}</p>

                <button className='bt bt-verde' onClick={abrirCadastro}>Editar cadastro</button>

                {cadastroAberto && (
                    <div className='overlay'>

                        <div className='modal-conteudo' onClick={(e) => e.stopPropagation()}>

                            <button className='bt bt-vermelho bt-x' onClick={fecharCadastro}>x</button>

                            <form className='formulario' onSubmit={editarCadastro}>
                                <input
                                    type='text'
                                    placeholder='Digite seu nome'
                                    id='nome'
                                    value={nome}
                                    onChange={(e) => setNome(e.target.value)}
                                />
                                <input
                                    type='text'
                                    inputMode='numeric'
                                    placeholder='Digite seu cpf'
                                    id='cpf'
                                    value={cpf}
                                    onChange={(e) => setCpf(e.target.value)}
                                />
                                <input
                                    type='date'
                                    id='nascimento'
                                    value={nascimento}
                                    onChange={(e) => setNascimento(e.target.value)}
                                />
                                <input
                                    type='text'
                                    placeholder='Digite seu endereço'
                                    id='endereco'
                                    value={endereco}
                                    onChange={(e) => setEndereco(e.target.value)}
                                />

                                <button className='bt bt-verde' type='submit'>Salvar cadastro</button>

                            </form>

                        </div>

                    </div>
                )}

                <button className='bt bt-verde' onClick={abrirOverlaySenha}>Alterar senha</button>
                
                {overlaySenha && (
                    <div className='overlay'>

                        <div className='modal-conteudo' onClick={(e) => e.stopPropagation()}>
                            
                            <button className='bt bt-vermelho bt-x' onClick={fecharOverlaySenha}>x</button>

                            <form className='formulario' onSubmit={alterarSenha}>
                                <input
                                    type='password'
                                    placeholder='Digite sua senha atual'
                                    id='senhaatual'
                                    value={senhaAtual}
                                    onChange={(e) => setSenhaAtual(e.target.value)}
                                />
                                <input
                                    type='password'
                                    placeholder='Digite sua nova senha'
                                    id='novasenha1'
                                    value={novaSenha1}
                                    onChange={(e) => setNovaSenha1(e.target.value)}
                                />
                                <input
                                    type='password'
                                    placeholder='Digite sua nova senha'
                                    id='novasenha2'
                                    value={novaSenha2}
                                    onChange={(e) => setNovaSenha2(e.target.value)}
                                />

                                <button className='bt bt-verde' type='submit'>Alterar senha</button>

                            </form>
                        </div>

                    </div>
                )}
            </div> 

            <Footer/>
            
        </div>
    )
}

export default Perfil