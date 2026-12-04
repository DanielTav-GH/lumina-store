require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const PORT = 3001;
const app = express();

const { ObjectId } = require('mongodb')

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // deixa o front acessar as imagens salvas

const { MongoClient, ServerApiVersion } = require('mongodb');
const CHAVE_SECRETA = process.env.JWT_SECRET;

const client = new MongoClient(process.env.MONGO_URI, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function conectarMongo() {
  try {
    await client.connect();
    await client.db("admin").command({ ping: 1 });
    console.log("Conectado ao MongoDB Atlas com sucesso!");
  } catch (err) {
    console.log("Erro ao conectar ao MongoDB:", err);
  }
}
conectarMongo();

const colecaoCadastros = client.db("cadastros").collection("cadastros");
const colecaoProdutos = client.db("produtos").collection("produtos");
const colecaoCarrinhos = client.db("carrinhos").collection("carrinhos");

function verificarToken(req, res, next) {
    const authHeader = req.headers['authorization']; // vem tipo: "Bearer eyJhbGci..."
    const token = authHeader && authHeader.split(' ')[1]; // pega só o token, sem o "Bearer"
    if (!token) {
        return res.status(401).json({ mensagem: 'acesso negado, faça login' });
    }
    jwt.verify(token, CHAVE_SECRETA, (erro, dadosDoToken) => {
        if (erro) {
            return res.status(403).json({ mensagem: 'token inválido ou expirado' });
        }
        req.usuario = dadosDoToken; // guarda os dados do token pra rota poder usar depois
        next(); // deixa passar!
    });
}

function verificarAdmin(req, res, next) {
    const emailAdmin = process.env.ADMIN_EMAIL?.toLowerCase();
    const emailDoToken = req.usuario?.email?.toLowerCase();
    if (!emailAdmin || emailDoToken !== emailAdmin) {
        return res.status(403).json({ mensagem: 'acesso restrito ao administrador' });
    }
    next();
}

// Pasta onde as imagens serão salvas (criada automaticamente se não existir)
const pastaUploads = path.join(__dirname, 'uploads');
fs.mkdirSync(pastaUploads, { recursive: true });

// Configuração do armazenamento
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, pastaUploads);
  },
  filename: (req, file, cb) => {
    // Cria um nome único usando o timestamp atual + extensão original
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // máximo de 5 MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Apenas imagens são permitidas.'));
    }
  }
});

// apaga uma imagem da pasta uploads (ignora se não existir)
function apagarImagem(nomeArquivo) {
  if (!nomeArquivo) return;
  fs.unlink(path.join(pastaUploads, path.basename(nomeArquivo)), (erro) => {
    if (erro) console.log('Não foi possível apagar a imagem', nomeArquivo, '->', erro.code);
    else console.log('Imagem apagada da pasta uploads:', nomeArquivo);
  });
}

// NOME DE USUARIO
app.post('/nomeusuario', verificarToken, async (req, res) => {
    const emailGravado = req.usuario?.email; // vem do token, nao do body
    const cadastroEncontrado = await colecaoCadastros.findOne({ email: emailGravado});
    if (cadastroEncontrado) {
        console.log('Perfil encontrado com sucesso!');
        return res.status(201).json({
            nome: cadastroEncontrado.nome,
            cpf: cadastroEncontrado.cpf,
            nascimento: cadastroEncontrado.nascimento,
            endereco: cadastroEncontrado.endereco
        });
    }
    else {
        console.log('Erro ao buscar perfil');
        return res.status(401).json({ mensagem: 'Erro ao buscar perfil' });
    }
});

// CADASTRO
app.post('/cadastro', async (req, res) => {
    const { nomeLimpo, emailLimpo, senha } = req.body;
    if (typeof emailLimpo === 'string' && typeof nomeLimpo === 'string' && senha?.length >= 9) {
        const cadastroEncontrado = await colecaoCadastros.findOne({ email: emailLimpo });
        if (cadastroEncontrado) {
            console.log('usuário já cadastrado!');
            return res.status(409).json({ mensagem: 'usuário já cadastrado!' });
        } else {
            const senhaComHash = await bcrypt.hash(senha, 10);
            const novoCadastro = {
                nome: nomeLimpo,
                email: emailLimpo,
                senha: senhaComHash,
                cpf: '',
                nascimento: '',
                endereco: ''
            };
            await colecaoCadastros.insertOne(novoCadastro);
            console.log('Usuário cadastrado com sucesso!');
            return res.status(201).json({ mensagem: 'ok' });
        }
    } else{
        console.log('Os campos não foram preenchidos corretamente!');
        return res.status(400).json({ mensagem: 'Os campos não foram preenchidos corretamente!' });
    }
});

// LOGIN
app.post('/login', async (req, res) => {
    const { emailLimpo, senha } = req.body;
    if (typeof emailLimpo === 'string' && senha?.length >= 9) {
        const cadastroEncontrado = await colecaoCadastros.findOne({ email: emailLimpo });
        if (cadastroEncontrado) {
            const senhaCorreta = await bcrypt.compare(senha, cadastroEncontrado.senha);
            if (senhaCorreta) {
                const token = jwt.sign(
                    { email: cadastroEncontrado.email }, CHAVE_SECRETA, { expiresIn: '15m' }
                );
                console.log('login realizado com sucesso!');
                return res.status(200).json({ mensagem: 'login realizado com sucesso!', token: token, email: emailLimpo });
            } else {
                console.log('Email ou senha incorreta!');
                return res.status(401).json({ mensagem: 'Email ou senha incorreta!' });
            }
        } else {
            console.log('Cadastro não encontrado!');
            return res.status(404).json({ mensagem: 'Cadastro não encontrado!' });
        }
    } else {
        console.log('Os campos não foram preenchidos corretamente!');
        return res.status(400).json({ mensagem: 'Os campos não foram preenchidos corretamente!' });
    }
});

// PERFIL
app.post('/perfil', verificarToken, async (req, res) => {
    const emailGravado = req.usuario?.email; // vem do token, nao do body
    const cadastroEncontrado = await colecaoCadastros.findOne({ email: emailGravado});
    if (cadastroEncontrado) {
        console.log('Perfil encontrado com sucesso!');
        return res.status(201).json({
            nome: cadastroEncontrado.nome,
            cpf: cadastroEncontrado.cpf,
            nascimento: cadastroEncontrado.nascimento,
            endereco: cadastroEncontrado.endereco
        });
    }
    else {
        console.log('Erro ao buscar perfil');
        return res.status(401).json({ mensagem: 'Erro ao buscar perfil' });
    }
});

// EDITAR CADASTRO
app.post('/editarcadastro', verificarToken, async (req, res) => {
    const { nome, cpf, nascimento, endereco } = req.body;
    const emailGravado = req.usuario?.email; // vem do token, nao do body
    try{
        const resultado = await colecaoCadastros.updateOne({ email: emailGravado },{$set:{ nome: nome, cpf: cpf, nascimento: nascimento, endereco: endereco }});
        if (resultado.matchedCount === 0) {
            return res.status(404).json({ mensagem: 'Cadastro não encontrado' });
        }
        console.log('perfil editado com sucesso!');
        return res.status(201).json({ mensagem: 'ok' });
    } catch (erro) {
        console.log('Erro ao editar o cadastro:', erro);
        return res.status(400).json({ mensagem: 'Erro ao editar o cadastro' });
    }

});

// NOVO PRODUTO (multipart/form-data: campos 'produtoNome' e 'preco' + arquivo 'imagem')
app.post('/novoproduto', verificarToken, verificarAdmin, upload.single('imagem'), async (req, res) => {
    // O ID do produto e gerado pelo proprio mongoDB.
    const produtoNome = req.body.produtoNome; // mesmo nome do formData.append('produtoNome', ...)
    const produtoPreco = Number(req.body.produtoPreco); // multipart envia tudo como texto, entao converte aqui
    const produtoQuantidade = Number(req.body.produtoQuantidade);
    try {
        if (typeof produtoNome !== 'string' || !produtoNome.trim()) {
            apagarImagem(req.file?.filename);
            return res.status(400).json({ mensagem: 'Informe o nome do produto' });
        }
        if (!Number.isFinite(produtoPreco) || produtoPreco <= 0) {
            apagarImagem(req.file?.filename);
            return res.status(400).json({ mensagem: 'Informe um preço válido' });
        }
        if (!Number.isInteger(produtoQuantidade) || produtoQuantidade < 0) {
            apagarImagem(req.file?.filename);
            return res.status(400).json({ mensagem: 'Informe uma quantidade válida' });
        }
        const produtoEncontrado = await colecaoProdutos.findOne({ nome: produtoNome.trim() });
        if (produtoEncontrado) {
            apagarImagem(req.file?.filename); // nao deixa imagem orfa na pasta
            console.log('Produto já cadastrado!');
            return res.status(409).json({ mensagem: 'Produto já cadastrado!' });
        }
        const novoProduto = { nome: produtoNome.trim(), preco: produtoPreco, quantidade: produtoQuantidade };
        if (req.file) novoProduto.imagem = req.file.filename; // guarda so o nome do arquivo
        await colecaoProdutos.insertOne(novoProduto);
        console.log('Produto cadastrado com sucesso!');
        return res.status(201).json({ mensagem: 'Produto cadastrado com sucesso!' });
    } catch (erro) {
        apagarImagem(req.file?.filename);
        console.log('Erro ao cadastrar o produto:', erro);
        return res.status(500).json({ mensagem: 'Erro ao cadastrar o produto' });
    }
});

// RENDERIZAR PRODUTO
app.post('/renderizarprodutos', async (req, res) => {
    try {
        const produtosArray = await colecaoProdutos.find({}).toArray();
        console.log('Produtos enviados para renderização!');
        return res.status(201).json(produtosArray);
    } catch (erro) {
        console.log('Erro ao listar produtos:', erro);
        return res.status(400).json({ mensagem: 'Erro interno do servidor' });
    }
});

// EXCLUIR PRODUTO
app.post('/excluirproduto', verificarToken, verificarAdmin, async (req, res) => {
    const { idProdutoExcluido } = req.body;
    try {
        const produto = await colecaoProdutos.findOne({ _id: new ObjectId(idProdutoExcluido) })
        const resultado = await colecaoProdutos.deleteOne({ _id: new ObjectId(idProdutoExcluido) })
        if (resultado.deletedCount === 0) {
            return res.status(404).json({ mensagem: 'Produto não encontrado' });
        }
        apagarImagem(produto?.imagem);
        console.log('Produto excluido com sucesso!');
        return res.status(200).json({ mensagem: 'Produto excluido com sucesso!' });
    } catch (erro) {
        console.log('Erro ao deletar o produto:', erro);
        return res.status(500).json({ mensagem: 'Erro interno do servidor' });
    }
});

// EDITAR PRODUTO
app.post('/editarproduto', verificarToken, verificarAdmin, async (req, res) => {
    const { idProdutoEditado, nomeProdutoEditado } = req.body;
    const preco = Number(req.body.preco);
    const quantidade = Number(req.body.quantidade);
    try {
        if (!Number.isFinite(preco) || preco <= 0) {
            return res.status(400).json({ mensagem: 'Informe um preço válido' });
        }
        if (!Number.isInteger(quantidade) || quantidade < 0) {
            return res.status(400).json({ mensagem: 'Informe uma quantidade válida' });
        }
        const resultado = await colecaoProdutos.updateOne({ _id: new ObjectId(idProdutoEditado) },{ $set: { nome: nomeProdutoEditado, preco: preco, quantidade: quantidade } })
        if (resultado.matchedCount === 0) {
            return res.status(404).json({ mensagem: 'Produto não encontrado' });
        }
        console.log('Produto atualizado com sucesso!');
        return res.status(200).json({ mensagem: 'Produto atualizado com sucesso!' });
    } catch (erro) {
        console.log('Erro ao editar o produto:', erro);
        return res.status(500).json({ mensagem: 'Erro ao editar o produto' });
    }
});

// IMAGEM DO PRODUTO (troca a imagem de um produto existente)
app.post('/imagemproduto', verificarToken, verificarAdmin, upload.single('imagem'), async (req, res) => {
    const { idProduto } = req.body;
    // o multer ja salvou a imagem na pasta uploads, req.file tem os dados dela
    if (!req.file) {
        return res.status(400).json({ mensagem: 'Nenhuma imagem enviada' });
    }
    try {
        const produto = await colecaoProdutos.findOne({ _id: new ObjectId(idProduto) });
        if (!produto) {
            apagarImagem(req.file.filename);
            return res.status(404).json({ mensagem: 'Produto não encontrado' });
        }
        // guarda so o nome do arquivo no MongoDB
        await colecaoProdutos.updateOne({ _id: produto._id }, { $set: { imagem: req.file.filename } });
        apagarImagem(produto.imagem); // remove a imagem antiga da pasta
        console.log('Imagem do produto salva com sucesso!');
        return res.status(200).json({ mensagem: 'Imagem do produto salva com sucesso!', imagem: req.file.filename });
    } catch (erro) {
        apagarImagem(req.file.filename);
        console.log('Erro ao salvar a imagem do produto:', erro);
        return res.status(500).json({ mensagem: 'Erro ao salvar a imagem do produto' });
    }
});

// ALTERAR SENHA
app.post('/alterarsenha', verificarToken, async (req, res) => {
    const { senhaAtual, novaSenha1, novaSenha2 } = req.body;
    const emailGravado = req.usuario?.email; // vem do token, nao do body
    if (senhaAtual?.length >= 9 && novaSenha1?.length >= 9 && novaSenha2?.length >= 9) {
        const cadastroEncontrado = await colecaoCadastros.findOne({ email: emailGravado });
        if (!cadastroEncontrado) {
            return res.status(404).json({ mensagem: 'Cadastro não encontrado!' });
        }
        const senhaCorreta = await bcrypt.compare(senhaAtual, cadastroEncontrado.senha);
        if (senhaCorreta){
            if (novaSenha1 === novaSenha2) {
                const senhaComHash = await bcrypt.hash(novaSenha1, 10);
                const senhaAtualizada = await colecaoCadastros.updateOne({ email: emailGravado }, {$set:{senha: senhaComHash}});
                return res.status(201).json({ mensagem: 'Senha alterada com sucesso!' });
            } else {
                console.log('As novas senhas não coicidem!');
                return res.status(401).json({ mensagem: 'As novas senhas não coicidem!'});
            }
        } else {
            console.log('Senha atual incorreta!');
            return res.status(401).json({ mensagem: 'Senha atual incorreta!' });
        }
    } else{
        console.log('Os campos não foram preenchidos corretamente!');
        return res.status(400).json({ mensagem: 'Os campos não foram preenchidos corretamente!' });
    }
});

// PRODUTOS PARA A PAGINA INICIAL (publico: nao exige login)
app.get('/produtos', async (req, res) => {
    try {
        const produtosArray = await colecaoProdutos.find({}).toArray();
        return res.status(200).json(produtosArray);
    } catch (erro) {
        console.log('Erro ao listar produtos:', erro);
        return res.status(500).json({ mensagem: 'Erro interno do servidor' });
    }
});

// ADICIONAR PRODUTO NO CARRINHO
app.post('/adicionarprodutonocarrinho', verificarToken, async (req, res) => {
    const emailUsuario = req.usuario?.email; // vem do token, nao do body
    const { produtoId } = req.body;
    const quantidade = Number(req.body.quantidade) || 1;

    if (typeof produtoId !== 'string' || !ObjectId.isValid(produtoId) || !Number.isInteger(quantidade) || quantidade < 1) {
        return res.status(400).json({ mensagem: 'Produto inválido!' });
    }

    try {
        const produto = await colecaoProdutos.findOne({ _id: new ObjectId(produtoId) });
        if (!produto) {
            return res.status(404).json({ mensagem: 'Produto não encontrado!' });
        }

        // se o produto ja esta no carrinho, soma a quantidade
        const somou = await colecaoCarrinhos.updateOne(
            { usuarioId: emailUsuario, 'itens.produtoId': produtoId },
            { $inc: { 'itens.$.quantidade': quantidade } }
        );
        if (somou.matchedCount === 0) {
            // senao, adiciona o item (e cria o carrinho se ainda nao existir)
            await colecaoCarrinhos.updateOne(
                { usuarioId: emailUsuario },
                { $push: { itens: { produtoId, quantidade } } },
                { upsert: true }
            );
        }
        console.log('Produto adicionado ao carrinho!');
        return res.status(200).json({ mensagem: 'Produto adicionado ao carrinho!' });
    } catch (erro) {
        console.log('Erro ao adicionar no carrinho', erro);
        return res.status(500).json({ mensagem: 'Erro ao adicionar no carrinho' });
    }
});

// monta a lista { produto, quantidade } do carrinho de um usuario (o front-end precisa dos dados do produto)
async function montarItensDoCarrinho(usuarioId) {
    const carrinhoBuscado = await colecaoCarrinhos.findOne({ usuarioId });
    if (!carrinhoBuscado || !Array.isArray(carrinhoBuscado.itens) || carrinhoBuscado.itens.length === 0) {
        return [];
    }
    const ids = carrinhoBuscado.itens
        .map(item => item.produtoId)
        .filter(id => ObjectId.isValid(id))
        .map(id => new ObjectId(id));
    const produtosDoCarrinho = await colecaoProdutos.find({ _id: { $in: ids } }).toArray();
    const produtosPorId = new Map(produtosDoCarrinho.map(p => [String(p._id), p]));

    return carrinhoBuscado.itens
        .filter(item => produtosPorId.has(item.produtoId)) // ignora produtos que foram excluidos
        .map(item => ({ produto: produtosPorId.get(item.produtoId), quantidade: item.quantidade }));
}

// BUSCAR PRODUTOS NO CARRINHO
app.get('/buscarprodutosnocarrinho', verificarToken, async (req, res) => {
    const usuarioId = req.usuario?.email; // vem do token, nao do body

    if (!usuarioId) {
        return res.status(401).json({ mensagem: 'Usuário não autenticado' });
    }

    try {
        const itens = await montarItensDoCarrinho(usuarioId);
        return res.status(200).json({ itens });
    } catch (erro) {
        console.log('Erro ao buscar carrinho', erro);
        return res.status(500).json({ mensagem: 'Erro ao buscar carrinho' });
    }
});

// AUMENTAR A QUANTIDADE DE PRODUTO NO CARRINHO (+1, sem passar do estoque)
app.post('/maisumproduto', verificarToken, async (req, res) => {
    const emailUsuario = req.usuario?.email; // vem do token, nao do body
    const { produtoId } = req.body;

    if (typeof produtoId !== 'string' || !ObjectId.isValid(produtoId)) {
        return res.status(400).json({ mensagem: 'Produto inválido!' });
    }

    try {
        const produto = await colecaoProdutos.findOne({ _id: new ObjectId(produtoId) });
        if (!produto) {
            return res.status(404).json({ mensagem: 'Produto não encontrado!' });
        }

        // so soma se o item esta no carrinho E a quantidade atual ainda e menor que o estoque
        const somou = await colecaoCarrinhos.updateOne(
            {
                usuarioId: emailUsuario,
                itens: { $elemMatch: { produtoId, quantidade: { $lt: produto.quantidade } } }
            },
            { $inc: { 'itens.$.quantidade': 1 } }
        );

        if (somou.matchedCount === 0) {
            // descobre o motivo: o item nao esta no carrinho, ou ja atingiu o estoque
            const estaNoCarrinho = await colecaoCarrinhos.findOne({ usuarioId: emailUsuario, 'itens.produtoId': produtoId });
            if (!estaNoCarrinho) {
                return res.status(404).json({ mensagem: 'Produto não está no carrinho!' });
            }
            return res.status(409).json({ mensagem: 'Quantidade máxima em estoque atingida!' });
        }

        const itens = await montarItensDoCarrinho(emailUsuario);
        console.log('Quantidade aumentada no carrinho!');
        return res.status(200).json({ mensagem: 'Quantidade aumentada!', itens });
    } catch (erro) {
        console.log('Erro ao aumentar quantidade no carrinho', erro);
        return res.status(500).json({ mensagem: 'Erro ao aumentar quantidade no carrinho' });
    }
});

// DIMINUIR A QUANTIDADE DE PRODUTO NO CARRINHO (-1, minimo 1; pra tirar o item use o botao Remover)
app.post('/menosumproduto', verificarToken, async (req, res) => {
    const emailUsuario = req.usuario?.email; // vem do token, nao do body
    const { produtoId } = req.body;

    if (typeof produtoId !== 'string' || !ObjectId.isValid(produtoId)) {
        return res.status(400).json({ mensagem: 'Produto inválido!' });
    }

    try {
        // so subtrai se o item esta no carrinho E a quantidade atual e maior que 1
        const subtraiu = await colecaoCarrinhos.updateOne(
            {
                usuarioId: emailUsuario,
                itens: { $elemMatch: { produtoId, quantidade: { $gt: 1 } } }
            },
            { $inc: { 'itens.$.quantidade': -1 } }
        );

        if (subtraiu.matchedCount === 0) {
            const estaNoCarrinho = await colecaoCarrinhos.findOne({ usuarioId: emailUsuario, 'itens.produtoId': produtoId });
            if (!estaNoCarrinho) {
                return res.status(404).json({ mensagem: 'Produto não está no carrinho!' });
            }
            return res.status(409).json({ mensagem: 'A quantidade mínima é 1. Use "Remover" para tirar o produto.' });
        }

        const itens = await montarItensDoCarrinho(emailUsuario);
        console.log('Quantidade diminuída no carrinho!');
        return res.status(200).json({ mensagem: 'Quantidade diminuída!', itens });
    } catch (erro) {
        console.log('Erro ao diminuir quantidade no carrinho', erro);
        return res.status(500).json({ mensagem: 'Erro ao diminuir quantidade no carrinho' });
    }
});

// REMOVER PRODUTO DO CARRINHO (tira o item inteiro, qualquer que seja a quantidade)
app.post('/removerproduto', verificarToken, async (req, res) => {
    const emailUsuario = req.usuario?.email; // vem do token, nao do body
    const { produtoId } = req.body;

    if (typeof produtoId !== 'string' || !ObjectId.isValid(produtoId)) {
        return res.status(400).json({ mensagem: 'Produto inválido!' });
    }

    try {
        // $pull tira do array 'itens' todo elemento com esse produtoId
        const removeu = await colecaoCarrinhos.updateOne(
            { usuarioId: emailUsuario, 'itens.produtoId': produtoId },
            { $pull: { itens: { produtoId } } }
        );

        if (removeu.matchedCount === 0) {
            return res.status(404).json({ mensagem: 'Produto não está no carrinho!' });
        }

        const itens = await montarItensDoCarrinho(emailUsuario);
        console.log('Produto removido do carrinho!');
        return res.status(200).json({ mensagem: 'Produto removido do carrinho!', itens });
    } catch (erro) {
        console.log('Erro ao remover produto do carrinho', erro);
        return res.status(500).json({ mensagem: 'Erro ao remover produto do carrinho' });
    }
});

// ERROS DO MULTER (arquivo grande demais, tipo não permitido etc.)
app.use((erro, req, res, next) => {
    if (erro instanceof multer.MulterError) {
        const mensagem = erro.code === 'LIMIT_FILE_SIZE' ? 'Imagem muito grande (máximo 5 MB)' : erro.message;
        return res.status(400).json({ mensagem });
    }
    if (erro) {
        return res.status(400).json({ mensagem: erro.message });
    }
    next();
});

app.listen(PORT, () => {
    console.log(`servidor rodando! http://localhost:3001/`)
});