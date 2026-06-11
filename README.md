# Metacustom 🌳

Um jogo de adivinhação no estilo **Metazooa** / **Metaflora**, mas onde **você cria suas
próprias árvores** e manda pros amigos jogarem — de graça e sem conta.

É a ideia do [Metavita](https://vita.metazooa.com/) (a versão oficial paga), só que própria
e 100% no link: a árvore inteira viaja codificada dentro da URL, então **não precisa de
servidor nem banco de dados**.

## Como funciona o jogo

Existe um **item misterioso** escondido numa árvore (ex: reino animal). O jogador tem um número
limitado de tentativas. A cada palpite errado, o jogo mostra o **grupo em comum** entre o palpite
e a resposta (o ancestral comum mais próximo na árvore). Quanto mais perto, mais ramos são
revelados — até acertar.

## Como usar

### 1. Abrir
- **Mais simples:** dê dois cliques em `index.html` (abre no navegador, funciona offline).
- **Recomendado p/ testar links:** sirva a pasta localmente:
  ```bash
  cd metacustom
  python3 -m http.server 8000
  # abra http://localhost:8000
  ```

### 2. Criar sua árvore (editor)
- Defina um **título** e o número de **tentativas**.
- Use **+ grupo** para criar galhos e **+ item** para criar as folhas (os itens jogáveis).
- Edite os nomes direto nos campos.
- Clique em **definir resposta** no item que será o mistério.
- Botão **Limpar** zera tudo; os botões de exemplo carregam uma árvore pronta.

### 3. Compartilhar
- Clique em **Gerar link**. Se faltar algo (poucos itens, sem resposta, nome vazio), o app avisa.
- Copie o link e mande pro amigo. Ele abre e cai direto na **tela de jogo** — sem ver a resposta.

### 4. Jogar
- Digite um item (há autocomplete com os itens da árvore) e clique em **Tentar**.
- Cada palpite mostra o grupo em comum e marca a proximidade (🟩 perto, 🟨 médio, ⬛ longe).
- **💡 Dica** revela o próximo nível da linhagem, custando algumas tentativas.
- No fim, dá pra **copiar o resultado** (grade de emojis estilo Wordle, sem revelar a resposta).

## Publicar pra internet (opcional)

Como é tudo estático, publique de graça no **GitHub Pages** ou **Netlify**:
- GitHub Pages: suba a pasta num repositório e ative Pages na branch `main` (raiz).
- Netlify: arraste a pasta em app.netlify.com/drop.

Depois é só gerar os links a partir da URL pública.

## Deploy no Dokploy

Projeto pronto pra Dokploy (não precisa de Dockerfile — há o build type **Static**;
o `Dockerfile` nginx incluído é só alternativa/portabilidade).

1. **Repo Git**: suba este repositório pro GitHub/Gitea.
2. No Dokploy: **Create Application** → conecte o provedor Git → selecione o repo e a branch `main`.
3. **Build Type = Static** (publish/build path = raiz; deixe em branco/`/`). Clique **Deploy**.
4. **Domains** → adicione seu domínio, **Container Port = 80**, ative **HTTPS (Let's Encrypt)**.
5. **DNS**: crie um registro **A** do subdomínio apontando pro IP do servidor do Dokploy.

A cada `git push` na branch, o Dokploy re-deploya sozinho (se o auto-deploy/webhook estiver ligado).

## Estrutura

```
index.html          # carrega tudo e roteia entre editor e jogo
styles.css          # visual (paleta natureza estilo original)
lib/lz-string.min.js # compressão da árvore no link
src/model.js        # árvore, ids, LCA, folhas
src/share.js        # encode/decode da árvore no link (#play=...)
src/editor.js       # editor visual
src/game.js         # tela de jogo
src/app.js          # roteador
data/exemplos.js    # árvores de exemplo (animais e plantas)
```

Inspirado em Metazooa / Metaflora (Trainwreck Labs). Feito pra jogar com amigos.
