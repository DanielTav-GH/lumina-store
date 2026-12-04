import '../Estilos/resete.css'
import '../Estilos/styles.css'
import Header from '../Components/Header'
import Footer from '../Components/Footer'
import MensagemResponse from '../Components/Response'

import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

function Admin(){
    const tokenGravado = localStorage.getItem('token')

    // ABRE E FECHA O POPUP DE MENSAGEM
    const [mensagemResponse, setMensagemResponse] = useState(false)
    function mensagem() {     // abre
        setMensagemResponse(true)
    }
    function fecharMensagem() {     // fecha
        setMensagemResponse(false)
    }

    // ABRE E FECHA O FORMULARIO DE ADICIONAR PRODUTO
    const [adicionarProdutoAberto, setAdicionarProdutoAberto] = useState(false)
    function abrirAdicionarProduto() {     // abre
        setAdicionarProdutoAberto(true)
    }
    function fecharAdicionarProduto() {     // fecha
        setAdicionarProdutoAberto(false)
    }

    // VARIAVEL PARA O NOME DO PRODUTO CRIADO
    const [produtoNome, setProdutoNome] = useState('')
    const [imagemProduto, setImagemProduto] = useState(null)
    const [imagemProdutoPreview, setImagemProdutoPreview] = useState(null)
    const [produtoQuantidade, setProdutoQuantidade] = useState('')

    const [produtoPreco, setProdutoPreco] = useState('')
    
    function formatarMoeda(valor) {
    const digitos = String(valor).replace(/\D/g, "");
    if (!digitos) return "";
    const numero = Number(digitos) / 100;
    return numero.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    });
    }

    function handleImagemProduto(e) {
        const file = e.target.files[0];
        if (!file) return;
        setImagemProduto(file);
        setImagemProdutoPreview(URL.createObjectURL(file)); // pré-visualização
    }

    function limparFormularioProduto() {
        setProdutoNome('')
        setProdutoPreco('')
        setProdutoQuantidade('')
        setImagemProduto(null)
        setImagemProdutoPreview(null)
    }

    // FUNCAO PARA SALVAR O PRODUTO CRIADO
    async function salvarProduto(e){
        e.preventDefault()
        const precoNumero = Number(produtoPreco.replace(/\D/g, "")) / 100;
        const formData = new FormData();
        formData.append('produtoNome', produtoNome);
        formData.append('produtoPreco', precoNumero);
        formData.append('produtoQuantidade', produtoQuantidade);
        if (imagemProduto) formData.append('imagem', imagemProduto);   // mesmo nome do upload.single('imagem')

        // NÃO defina Content-Type manualmente: o navegador cuida do boundary
        const res = await fetch('http://localhost:3001/novoproduto', {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${tokenGravado}`
            },
            body: formData,
        });
        const dadosRecebidos = await res.json();
        setDados(dadosRecebidos)
        mensagem()
        if (res.ok){
            limparFormularioProduto()
            fecharAdicionarProduto()
            renderizarProdutos()
        }
    }

    // VARIAVEL PARA ARMAZENAR O ARRAY DE TODOS OS PRODUTOS
    const [produtos, setProdutos] = useState([])

    // FUNCAO PARA BUSCAR TODOS OS PRODUTOS PARA RENDERIZALOS
    async function renderizarProdutos() {
        const res = await fetch('http://localhost:3001/renderizarprodutos', {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
        });
        const produtosRecebidos = await res.json();
        setProdutos(produtosRecebidos)
    }

    // VARIAVEL PARA EXCLUIR PRODUTO
    const [dados, setDados] = useState(null)

    // VARIAVEIS PARA O O FORMULARIO DE EDITOR PRODUTO
    const [idProdutoExcluido, setIdProdutoExcluido] = useState()

    // ABRE E FECHA O ECCLUSOR PRODUTO
    const [exclusorProdutoAberto, setExclusorProdutoAberto] = useState(false)
    function fecharExclusorProduto() { // fecha
        setExclusorProdutoAberto(false)   
    }
    function abrirExclusorProduto(_id) { // abre
        const idDadosDaFuncao = _id
        setIdProdutoExcluido(idDadosDaFuncao)
        setExclusorProdutoAberto(true)    
    }

    //FUNCAO PARA EXCLUIR O PRODUTO
    async function excluirProduto() {
        const res = await fetch('http://localhost:3001/excluirproduto', {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${tokenGravado}`
            },
            body: JSON.stringify({ idProdutoExcluido }),
        });
        const dadosRecebidos = await res.json();
        setDados(dadosRecebidos)  
        if (dadosRecebidos){
            fecharExclusorProduto()
            mensagem()
            renderizarProdutos()
        }
    }

    // VARIAVEIS PARA O O FORMULARIO DE EDITOR PRODUTO
    const [idProdutoEditado, setIdProdutoEditado] = useState()
    const [nomeProdutoEditado, setNomeProdutoEditado] = useState('')
    const [imagemProdutoEditado, setImagemProdutoEditado] = useState()
    const [precoProdutoEditado, setPrecoProdutoEditado] = useState('')
    const [quantidadeProdutoEditado, setQuantidadeProdutoEditado] = useState('')

    // ABRE E FECHA O EDITOR PRODUTO
    const [editorProdutoAberto, setEditorProdutoAberto] = useState(false)
    function fecharEditorProduto() { // fecha
        setEditorProdutoAberto(false)   
    }
    function abrirEditorProduto(_id, nome, imagem, preco, quantidade) { // abre
        const idDadosDaFuncao = _id
        const nomeDadosDaFuncao = nome
        const imagemDadosDaFuncao = imagem
        const quantidadeDadosDaFuncao = quantidade
        setNomeProdutoEditado(nomeDadosDaFuncao)
        setPrecoProdutoEditado(preco != null ? formatarMoeda(Math.round(preco * 100)) : '') // preco vem em reais, a mascara trabalha em centavos
        setIdProdutoEditado(idDadosDaFuncao)
        setImagemProdutoEditado(imagemDadosDaFuncao)
        setQuantidadeProdutoEditado(quantidadeDadosDaFuncao ?? '')
        console.log(idDadosDaFuncao)
        console.log(nomeDadosDaFuncao)
        setEditorProdutoAberto(true)    
    }

    // FUNCAO PARA EDITAR O PRODUTO
    async function editarProduto(e) {
        e.preventDefault()
        const precoNumero = Number(precoProdutoEditado.replace(/\D/g, "")) / 100;
        const res = await fetch('http://localhost:3001/editarproduto', {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${tokenGravado}`
            },
            body: JSON.stringify({ idProdutoEditado, nomeProdutoEditado, preco: precoNumero, quantidade: quantidadeProdutoEditado }),
        });
        const dadosRecebidos = await res.json();
        setDados(dadosRecebidos)  
        if (dadosRecebidos){
            mensagem()
            fecharEditorProduto()
            renderizarProdutos()
        }  
    }

    // FUNCAO PARA ENVIAR A IMAGEM DO PRODUTO
    async function enviarImagemProduto(e, _id) {
        const arquivoEscolhido = e.target.files[0]
        if (!arquivoEscolhido) return

        const formData = new FormData()
        formData.append('idProduto', _id)
        formData.append('imagem', arquivoEscolhido)   // mesmo nome do upload.single('imagem')

        const res = await fetch('http://localhost:3001/imagemproduto', {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${tokenGravado}`
            },
            body: formData,
        });
        const dadosRecebidos = await res.json();
        setDados(dadosRecebidos)
        mensagem()
        if (res.ok){
            setImagemProdutoEditado(dadosRecebidos.imagem)
            renderizarProdutos()
        }
    }

    // FUNCAO PARA RENDERIZAR OS PRODUTOS
    useEffect(() => {
        renderizarProdutos()
    }, []);

    return (
        <div className='pagina'>

            <Header/>

            {mensagemResponse && (<MensagemResponse dados={dados} fechar={fecharMensagem} />)}

            <h1>Admin</h1>

            <div>
                <button className='bt bt-verde bt-centralizado' onClick={abrirAdicionarProduto}>Adicionar produto</button>
                
                <ul className='produtos'>
                    { produtos.map( (produto, index) => 
                        <li className='produto' key={produto._id}> 
                            {produto.imagem && <img src={`http://localhost:3001/uploads/${produto.imagem}`} width={200} alt='' />}
                            {produto.nome}
                            {produto.preco != null && ( <span>{produto.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span> )}
                            {produto.quantidade}
                            <div className='bt-centralizado'>
                                <button className='bt bt-vermelho' onClick={() => abrirExclusorProduto(produto._id)}>Excluir</button>
                                <button className='bt bt-verde' onClick={() => abrirEditorProduto(produto._id, produto.nome, produto.imagem, produto.preco, produto.quantidade)}>Editar</button>
                            </div>
                        </li>
                    )}
                </ul>


                {/* POPUP DE ADICIONAR PRODUTO */}
                {adicionarProdutoAberto && (
                    <div className='overlay'>
                        <div className='modal-conteudo' onClick={(e) => e.stopPropagation()}>
                            <button className='bt bt-vermelho bt-x' onClick={fecharAdicionarProduto}>✖</button>

                            <form className='formulario' onSubmit={salvarProduto}>
                                <input
                                    type='text'
                                    placeholder='Digite o nome do produto'
                                    id='produtoNome'
                                    value={produtoNome}
                                    onChange={(e) => setProdutoNome(e.target.value)}
                                />

                                {/* UPLOAD DA IMAGEM */}
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImagemProduto}
                                />

                                {imagemProdutoPreview && <img src={imagemProdutoPreview} alt="preview" width={200} />}

                                <input
                                    type="text"
                                    inputMode="numeric"
                                    placeholder="R$ 0,00"
                                    value={produtoPreco}
                                    onChange={(e) => setProdutoPreco(formatarMoeda(e.target.value))}
                                />

                                <input
                                    type="number"
                                    inputMode="numeric"
                                    placeholder="Quantidade disponível"
                                    value={produtoQuantidade}
                                    onChange={(e) => setProdutoQuantidade(e.target.value)}
                                />

                                <button className='bt bt-verde bt-centralizado' type='submit'>Salvar produto</button>
                            </form>
                        </div>
                    </div>
                )}

                {/* POPUP DE EXCLUIR PRODUTO */}
                {exclusorProdutoAberto && (
                    <div className='overlay'>
                        <div className='modal-conteudo modal-confirmacao' onClick={(e) => e.stopPropagation()}>
                            <button className='bt bt-vermelho bt-x' onClick={fecharExclusorProduto}>✖</button>

                            <p>Deseja realmente excluir esse produto?</p>
                            
                            <div className='bt-centralizado'>
                                <button className='bt bt-verde' onClick={excluirProduto}>Sim</button>
                                <button className='bt bt-vermelho' onClick={fecharExclusorProduto}>Não</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* POPUP DE EDITAR PRODUTO */}
                {editorProdutoAberto && (
                    <div className='overlay'>
                        <div className='modal-conteudo' onClick={(e) => e.stopPropagation()}>
                            <button className='bt bt-vermelho bt-x' onClick={fecharEditorProduto}>✖</button>

                            <form className='formulario' onSubmit={editarProduto}>
                                <input
                                    type='text'
                                    placeholder='Digite o nome do produto'
                                    id='nomeProdutoEditado'
                                    value={nomeProdutoEditado}
                                    onChange={(e) => setNomeProdutoEditado(e.target.value)}
                                />

                                <input
                                    type='text'
                                    inputMode='numeric'
                                    placeholder='R$ 0,00'
                                    value={precoProdutoEditado}
                                    onChange={(e) => setPrecoProdutoEditado(formatarMoeda(e.target.value))}
                                />

                                {/* IMAGEM ATUAL DO PRODUTO */}
                                {imagemProdutoEditado && <img src={`http://localhost:3001/uploads/${imagemProdutoEditado}`} width={200} alt='' />}

                                <input
                                    type='file'
                                    accept='image/*'
                                    onChange={(e) => enviarImagemProduto(e, idProdutoEditado)}
                                />

                                <input
                                    type="number"
                                    inputMode="numeric"
                                    placeholder="Quantidade disponível"
                                    value={quantidadeProdutoEditado}
                                    onChange={(e) => setQuantidadeProdutoEditado(e.target.value)}
                                />

                                <button className='bt bt-verde' type='submit'>Salvar produto</button>
                            </form>
                        </div>
                    </div>
                )}
            </div>

            <Footer/>
        </div>
    )
}

export default Admin