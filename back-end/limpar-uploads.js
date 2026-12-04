// Remove da pasta uploads as imagens que nenhum produto usa mais.
// Uso:  node limpar-uploads.js          (só lista o que seria apagado)
//       node limpar-uploads.js --apagar (apaga de verdade)
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');

const apagar = process.argv.includes('--apagar');
const pastaUploads = path.join(__dirname, 'uploads');

(async () => {
  const client = new MongoClient(process.env.MONGO_URI);
  try {
    await client.connect();
    const produtos = await client.db('produtos').collection('produtos').find({}).toArray();
    const emUso = new Set(produtos.map(p => p.imagem).filter(Boolean));

    const orfas = fs.readdirSync(pastaUploads).filter(f => !emUso.has(f));
    console.log(`${emUso.size} imagem(ns) em uso, ${orfas.length} órfã(s).`);
    for (const f of orfas) {
      if (apagar) { fs.unlinkSync(path.join(pastaUploads, f)); console.log('apagada:', f); }
      else console.log('seria apagada:', f);
    }
    if (!apagar && orfas.length) console.log('\nRode com --apagar para remover.');
  } finally {
    await client.close();
  }
})();
