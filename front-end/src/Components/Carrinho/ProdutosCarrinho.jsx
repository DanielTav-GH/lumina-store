import { useState, useEffect } from 'react';
import '../../Estilos/resete.css'
import '../../Estilos/styles.css'

function ProdutosCarrinho() {
    const [itens, setItens] = useState([]);
    const [mensagem, setMensagem] = useState('');

    async function buscarProdutosNoCarrinho() {
        const token = localStorage.getItem("token");

        if (!token) {
            setMensagem("Usuário não está logado! (ainda será criado uma forma de exibir produtos salvos no LocalStorage).");
            return;
        }

        try {
            const res = await fetch("http://localhost:3001/buscarprodutosnocarrinho", {
                method: "GET",
                headers: { Authorization: `Bearer ${token}` },
            });

            if (res.status === 401) {
                localStorage.removeItem("token");
                setMensagem("Sessão expirada. Faça login novamente.");
                return;
            }

            if (!res.ok) {
                setMensagem("Não foi possível buscar seu carrinho. Tente novamente.");
                return;
            }

            const dados = await res.json();
            setItens(dados.itens ?? []);
            setMensagem('');
        } catch (erro) {
            console.log("Erro ao buscar carrinho", erro);
            setMensagem("Não foi possível buscar seu carrinho. Tente novamente.");
        }
    }
    
    // chama /maisumproduto ou /menosumproduto e atualiza a lista com o carrinho que o servidor devolve
    async function alterarQuantidade(rota, idProduto, mensagemErro) {
        const token = localStorage.getItem("token");
        if (!token) {
            setMensagem("Sessão expirada. Faça login novamente.");
            return;
        }
        try {
            const res = await fetch(`http://localhost:3001/${rota}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ produtoId: idProduto }),
            });
            if (res.status === 401 || res.status === 403) {
                localStorage.removeItem("token");
                setMensagem("Sessão expirada. Faça login novamente.");
                return;
            }
            const dados = await res.json();
            if (!res.ok) {
                setMensagem(dados.mensagem ?? mensagemErro); // ex.: estoque atingido / minimo 1
                return;
            }
            setItens(dados.itens ?? []);
            setMensagem('');
        } catch (erro) {
            console.log(mensagemErro, erro);
            setMensagem(mensagemErro);
        }
    }

    function menosUmProduto(idProduto) {
        alterarQuantidade("menosumproduto", idProduto, "Não foi possível diminuir a quantidade de produtos do carrinho. Tente novamente.");
    }

    function maisUmProduto(idProduto) {
        alterarQuantidade("maisumproduto", idProduto, "Não foi possível aumentar a quantidade de produtos do carrinho. Tente novamente.");
    }

    function removerProduto(idProduto) {
        alterarQuantidade("removerproduto", idProduto, "Não foi possível remover o produto do carrinho. Tente novamente.");
    }

    useEffect(() => {
        buscarProdutosNoCarrinho();
    }, []);

    return (
        <div id='produtosCarrinho'>
            {mensagem && <p>{mensagem}</p>}
            <ul className='produtosNoCarrinho'>
                {itens.map(({ produto, quantidade }) => (
                    <li className='produto' key={produto._id}>
                        {produto.imagem && <img src={`http://localhost:3001/uploads/${produto.imagem}`} width={125} alt='' />}
                        {produto.nome}
                        {produto.preco != null && (
                            <span>{produto.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                        )}
                        <div>
                            <button onClick={() => menosUmProduto(produto._id)}>-</button>
                            <span>{quantidade}</span>
                            <button onClick={() => maisUmProduto(produto._id)}>+</button>
                        </div>
                        <div className='bt-centralizado'>
                            <button className='bt bt-vermelho' onClick={() => removerProduto(produto._id)}>Remover</button>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default ProdutosCarrinho