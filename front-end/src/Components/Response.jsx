import '../Estilos/resete.css'
import '../Estilos/styles.css'

// POPUP DE MENSAGEM
// dados: objeto vindo do servidor ({ mensagem: '...' })
// fechar: funcao que fecha o popup
function Response({ dados, fechar }){
    return (
        <div id='mensagemResponse'>
            <div className='overlay'>
                <div className='modal-conteudo' onClick={(e) => e.stopPropagation()}>
                    <button className='bt bt-vermelho bt-x' onClick={fechar}>x</button>
                    <p>{dados?.mensagem}</p>
                </div>
            </div>
        </div>
    )
}

export default Response
