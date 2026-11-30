require('dotenv').config();
const readline = require('readline/promises');
const chave = process.env.YOUTUBE_API_KEY;
const ignoradas = new Set([
  'https', 'http', 'www', 'com', 'this', 'that', 'with', 'from', 'your',
  'para', 'como', 'mais', 'você', 'shorts',
]);

function duracaoEmMinutos(iso) {
  const partes = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);

  const horas = Number(partes[1] || 0);
  const minutos = Number(partes[2] || 0);
  const segundos = Number(partes[3] || 0);

  return horas * 60 + minutos + segundos / 60;
}

async function buscarVideos(termo) {
  const lista = [];
  let pageToken = '';

  for (let pagina = 1; pagina <= 4; pagina++) {
    const tokenParam = pageToken ? `&pageToken=${pageToken}` : '';
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(termo)}&type=video&maxResults=50&relevanceLanguage=pt&regionCode=BR${tokenParam}&key=${chave}`;

    const resposta = await fetch(url);
    const dados = await resposta.json();

    if (!dados.items) {
      console.log('Erro da API:', dados.error ? dados.error.message : dados);
      break;
    }

    const ids = dados.items.map(item => item.id.videoId).join(',');
    const urlVideos = `https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${ids}&key=${chave}`;

    const respostaVideos = await fetch(urlVideos);
    const dadosVideos = await respostaVideos.json();

    const duracoes = new Map();
    for (const v of dadosVideos.items) {
      duracoes.set(v.id, duracaoEmMinutos(v.contentDetails.duration));
    }

    for (const item of dados.items) {
      const minutos = duracoes.get(item.id.videoId);

      if (minutos !== undefined) {
        lista.push({
          id: item.id.videoId,
          titulo: item.snippet.title,
          descricao: item.snippet.description,
          minutos: minutos,
        });
      }
    }

    if (!dados.nextPageToken) {
      break;
    }
    pageToken = dados.nextPageToken;
  }

  return lista.slice(0, 200);
}

function contarPalavras(videos) {
  const contagem = new Map();

  for (const video of videos) {
    const texto = `${video.titulo} ${video.descricao}`.toLowerCase();
    const palavras = texto.split(/[^\p{L}\p{N}]+/u);

    for (const palavra of palavras) {
      if (palavra.length <= 3) continue;
      if (ignoradas.has(palavra)) continue;
      contagem.set(palavra, (contagem.get(palavra) || 0) + 1);
    }
  }

  return Array.from(contagem)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
}

function calcularDias(duracoes, minutosPorDia) {
  const maiorDia = Math.max(...minutosPorDia);
  const fila = duracoes.filter(d => d <= maiorDia);

  let dia = 0;
  let i = 0;

  while (i < fila.length) {
    const limite = minutosPorDia[dia % minutosPorDia.length];
    let usado = 0;

    while (i < fila.length && usado + fila[i] <= limite) {
      usado += fila[i];
      i++;
    }

    dia++;
  }

  return dia;
}

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const termo = await rl.question('Palavra-chave dos vídeos: ');
  const entrada = await rl.question(
    'Minutos disponíveis nos 7 dias, separados por vírgula (ex.: 15,120,30,150,20,40,90): '
  );
  rl.close();

  const semana = entrada.split(',').map(n => Number(n.trim()));

  if (semana.length !== 7 || semana.some(n => Number.isNaN(n) || n < 0)) {
    console.log('Informe exatamente 7 números válidos.');
    return;
  }

  const videos = await buscarVideos(termo);
  console.log('\nTotal de vídeos:', videos.length);

  const top5 = contarPalavras(videos);
  console.log('Top 5 palavras:');
  for (const [palavra, quantidade] of top5) {
    console.log(`  ${palavra}: ${quantidade}`);
  }

  const duracoesSeg = videos.map(v => Math.round(v.minutos * 60));
  const semanaSeg = semana.map(m => m * 60);

  const dias = calcularDias(duracoesSeg, semanaSeg);
  console.log('Dias necessários:', dias);
}

main();