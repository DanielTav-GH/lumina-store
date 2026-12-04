import '../Estilos/resete.css'
import '../Estilos/styles.css'
import Header from '../Components/Header'
import Footer from '../Components/Footer'
import MensagemResponse from '../Components/Response'
import ProdutosCarrinho from '../Components/Carrinho/ProdutosCarrinho'
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react'

const URL_SERVIDOR = 'http://localhost:3001'

function Carrinho() {
    const navigate = useNavigate(); 

    // ABRE E FECHA O POPUP DE MENSAGEM
    const [mensagemResponse, setMensagemResponse] = useState(false)
    function mensagem() {     // abre
        setMensagemResponse(true)
    }
    function fecharMensagem() {     // fecha
        setMensagemResponse(false)
    }
    const [dados, setDados] = useState(null)   // resposta do servidor
    function mostrarResposta(resposta) {       // guarda a resposta e abre o popup
        setDados(resposta)
        mensagem()
    }


    return (
        <div className='pagina'>
            {mensagemResponse && (<MensagemResponse dados={dados} fechar={fecharMensagem} />)}

            <Header />
            
            <h1>Carrinho</h1>

            <ProdutosCarrinho />

            <Footer />
        </div>
    )
}

export default Carrinho
