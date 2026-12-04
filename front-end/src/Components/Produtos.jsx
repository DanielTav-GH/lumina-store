import '../Estilos/resete.css'
import '../Estilos/styles.css'
import { useState, useEffect } from 'react'
import { useLocalStorage } from '../Hooks/useLocalStorage'

function Produtos({ onResposta }){
    const [produtos, setProdutos] = useState([])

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

    const adicionarNoCarrinho = async (id) => {
        const token = localStorage.getItem("token");

        if (!token) {
            adicionarNoCarrinhoLocal(id);
            onResposta?.({ mensagem: 'Produto adicionado ao carrinho!' });
            return;
        }

        try {
            const res = await fetch('http://localhost:3001/adicionarprodutonocarrinho', {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ produtoId: id, quantidade: 1 }),
            });
            const dadosRecebidos = await res.json();
            onResposta?.(dadosRecebidos);
        } catch (erro) {
            console.log('Erro ao adicionar no carrinho', erro);
            onResposta?.({ mensagem: 'Não foi possível adicionar ao carrinho. Tente novamente.' });
        }
    };

    const [carrinho, setCarrinho] = useLocalStorage("carrinho", []);

    const adicionarNoCarrinhoLocal = (id) => {
        setCarrinho((atual) => {
        const existente = atual.find((item) => item.id === id);

        if (existente) {
            return atual.map((item) =>
            item.id === id ? { ...item, qtd: item.qtd + 1 } : item
            );
        }

        return [...atual, { id, qtd: 1 }];
        });
    };

        // FUNCAO PARA RENDERIZAR OS PRODUTOS
    useEffect(() => {
        renderizarProdutos()
    }, []);

    return (
        <div id='produtos'>
            <ul className='produtos'>
                { produtos.map( (produto) => 
                    <li className='produto' key={produto._id}> 
                        {produto.imagem && <img src={`http://localhost:3001/uploads/${produto.imagem}`} width={200} alt='' />}
                        {produto.nome}
                        {produto.preco != null && ( <span>{produto.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span> )}
                        <div className='bt-centralizado'>
                            <button className='bt bt-preto' onClick={() => adicionarNoCarrinho(produto._id)}>Adicionar ao carrinho</button>
                        </div>
                    </li>
                )}
            </ul>
        </div>
    )
}

export default Produtos