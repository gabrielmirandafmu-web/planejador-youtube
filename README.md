# Planejador de vídeos do YouTube

Sistema em Node.js que busca vídeos no YouTube por palavra-chave, mostra as 5 palavras mais frequentes nos títulos e descrições e calcula em quantos dias é possível assistir a todos os vídeos, de acordo com o tempo disponível em cada dia da semana.

Projeto do desafio final da disciplina de JavaScript avançado (FIAP).

## Funcionalidades

- Busca os 200 primeiros vídeos de uma palavra-chave (4 páginas de 50 resultados).
- Mostra as 5 palavras que mais aparecem nos títulos e descrições.
- Calcula quantos dias seriam necessários para assistir a todos os vídeos, seguindo estas regras:
  - nunca ultrapassa o limite de minutos do dia;
  - só começa um vídeo se der para terminá-lo no mesmo dia;
  - vídeos mais longos que o dia mais longo da semana são ignorados;
  - os vídeos são assistidos na exata ordem retornada pela busca;
  - a semana se repete até acabarem os vídeos.

## Pré-requisitos

- [Node.js](https://nodejs.org) versão 18 ou superior (usa `fetch` nativo).
- Uma chave de API da YouTube Data API v3.

## Como obter a chave de API

1. Acesse o [Google Cloud Console](https://console.cloud.google.com) e crie um projeto.
2. Em **APIs e serviços > Biblioteca**, ative a **YouTube Data API v3**.
3. Em **APIs e serviços > Credenciais**, clique em **Criar credenciais > Chave de API**.
4. Recomendado: restrinja a chave à YouTube Data API v3.

## Como rodar o projeto

1. Clone o repositório e entre na pasta:
   ```bash
   git clone <url-do-repositorio>
   cd <nome-da-pasta>
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Crie um arquivo `.env` na raiz do projeto, seguindo o modelo do `.env.example`:
   ```
   YOUTUBE_API_KEY=sua_chave_aqui
   ```
4. Execute no terminal (o programa faz perguntas, então não use o painel Output do VS Code):
   ```bash
   node index.js
   ```
5. Responda às duas perguntas:
   - a palavra-chave dos vídeos;
   - os minutos disponíveis nos 7 dias da semana, separados por vírgula. Exemplo: `15,120,30,150,20,40,90`.

## Exemplo de execução

```
Palavra-chave dos vídeos: javascript
Minutos disponíveis nos 7 dias, separados por vírgula (ex.: 15,120,30,150,20,40,90): 15,120,30,150,20,40,90

Total de vídeos: 200
Top 5 palavras:
  javascript: 436
  html: 61
  learn: 50
  coding: 47
  interview: 34
Dias necessários: 35
```

Os valores variam conforme os resultados que o YouTube devolve no momento da busca.

## Validação do cálculo de dias

O exemplo do enunciado (semana `[15, 120, 30, 150, 20, 40, 90]` e vídeos `[20, 30, 60, 90, 200, 30, 40, 20, 60, 15]`) resulta em **8 dias**:

| Dia | Limite (min) | Vídeos assistidos |
|-----|--------------|-------------------|
| 1   | 15           | nenhum            |
| 2   | 120          | 20, 30, 60        |
| 3   | 30           | nenhum            |
| 4   | 150          | 90, 30            |
| 5   | 20           | nenhum            |
| 6   | 40           | 40                |
| 7   | 90           | 20, 60            |
| 8   | 15           | 15                |

O vídeo de 200 minutos é ignorado por ser maior que o dia mais longo (150).

## Estrutura do projeto

```
.
├── index.js          # código principal
├── package.json
├── .env.example      # modelo do arquivo de configuração
├── .gitignore        # impede o envio do .env e do node_modules
└── README.md
```

## Segurança da chave de API

A chave fica no arquivo `.env`, que está no `.gitignore` e não é enviado ao repositório. O trecho do código que carrega a chave está sinalizado no `index.js` com o comentário `CHAVE DA API`.

## Decisões do projeto

- **Contagem de palavras:** palavras com 3 letras ou menos e uma lista de palavras sem significado para o assunto (como `https`, `this` e `shorts`) são ignoradas.
- **Idioma:** a busca usa `relevanceLanguage=pt` e `regionCode=BR`, que apenas priorizam vídeos em português. Por isso podem aparecer vídeos em outros idiomas, principalmente com termos técnicos.
- **Duração dos vídeos:** a API devolve a duração no formato ISO 8601 (ex.: `PT1H5M30S`), convertida para minutos. Nos cálculos, tudo é convertido para segundos para evitar erros de arredondamento.
- **Ordem dos vídeos:** a duração é associada ao vídeo pelo id (com `Map`), porque o endpoint de detalhes pode devolver os vídeos em outra ordem.
- **Cota da API:** cada execução gasta cerca de 404 unidades da cota diária gratuita (10.000).

## Tecnologias

- Node.js
- YouTube Data API v3
- dotenv
