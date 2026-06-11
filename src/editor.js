/* Metacustom — editor visual
 * Monta a interface de criação da árvore e gera o link compartilhável.
 * Depende de window.MC.Model, window.MC.Share, window.MC.Exemplos.
 */
(function (MC) {
  "use strict";

  var Model = MC.Model;
  var Share = MC.Share;

  var state = null; // { title, tries, root, answerNode }
  var rootEl = null;

  function deepClone(node) {
    return JSON.parse(JSON.stringify(Share.cleanNode(node)));
  }

  function emptyState() {
    return {
      title: "Minha árvore",
      tries: 20,
      root: { name: "Vida", children: [] },
      answerNode: null,
    };
  }

  function loadExample(ex) {
    var clone = deepClone(ex.tree);
    var answerNode = null;
    (function find(n) {
      if (Model.isLeaf(n)) {
        if (n.name === ex.answerName) answerNode = n;
      } else {
        n.children.forEach(find);
      }
    })(clone);
    state = { title: ex.title, tries: ex.tries, root: clone, answerNode: answerNode };
    render();
  }

  // ---- mutações da árvore ----
  function addGroup(parent) {
    if (!parent.children) parent.children = [];
    parent.children.push({ name: "Novo grupo", children: [] });
    render();
  }
  function addItem(parent) {
    if (!parent.children) parent.children = [];
    parent.children.push({ name: "Novo item" });
    render();
  }
  function removeNode(parent, node) {
    var i = parent.children.indexOf(node);
    if (i >= 0) parent.children.splice(i, 1);
    if (state.answerNode === node || isDescendant(node, state.answerNode)) {
      state.answerNode = null;
    }
    render();
  }
  function isDescendant(node, maybe) {
    if (!maybe || !node.children) return false;
    for (var i = 0; i < node.children.length; i++) {
      if (node.children[i] === maybe) return true;
      if (isDescendant(node.children[i], maybe)) return true;
    }
    return false;
  }
  function setAnswer(leaf) {
    state.answerNode = leaf;
    render();
  }

  // ---- helpers de DOM ----
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function btn(label, cls, onClick) {
    var b = el("button", "btn " + (cls || ""), label);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  // ---- render da árvore ----
  function renderNode(node, parent, depth) {
    var wrap = el("div", "node" + (Model.isLeaf(node) ? " node-leaf" : " node-group"));
    wrap.style.marginLeft = depth > 0 ? "20px" : "0";

    var row = el("div", "node-row");

    var twist = el("span", "twist", Model.isLeaf(node) ? "•" : "▸");
    row.appendChild(twist);

    var nameInput = el("input", "node-name");
    nameInput.type = "text";
    nameInput.value = node.name;
    nameInput.placeholder = Model.isLeaf(node) ? "nome do item" : "nome do grupo";
    nameInput.addEventListener("input", function () {
      node.name = nameInput.value;
    });
    row.appendChild(nameInput);

    var actions = el("span", "node-actions");
    if (!Model.isLeaf(node)) {
      actions.appendChild(btn("+ grupo", "small", function () { addGroup(node); }));
      actions.appendChild(btn("+ item", "small", function () { addItem(node); }));
    } else {
      var isAns = state.answerNode === node;
      var ansBtn = btn(isAns ? "✓ resposta" : "definir resposta", "small " + (isAns ? "answer-on" : "answer-off"), function () {
        setAnswer(node);
      });
      actions.appendChild(ansBtn);
    }
    if (parent) {
      actions.appendChild(btn("apagar", "small danger", function () { removeNode(parent, node); }));
    }
    row.appendChild(actions);
    wrap.appendChild(row);

    if (!Model.isLeaf(node)) {
      var childrenEl = el("div", "node-children");
      node.children.forEach(function (c) {
        childrenEl.appendChild(renderNode(c, node, depth + 1));
      });
      wrap.appendChild(childrenEl);
    }
    return wrap;
  }

  // ---- geração do link ----
  function generateLink(outputEl) {
    outputEl.innerHTML = "";
    var leaves = Model.getLeaves(state.root);
    var problems = [];
    if (leaves.length < 2) problems.push("Adicione pelo menos 2 itens (folhas) na árvore.");
    if (!state.answerNode) problems.push("Marque um item como a resposta (botão \"definir resposta\").");
    var emptyNames = [];
    (function check(n) {
      if (!n.name || !n.name.trim()) emptyNames.push(n);
      if (n.children) n.children.forEach(check);
    })(state.root);
    if (emptyNames.length) problems.push("Há " + emptyNames.length + " nó(s) sem nome. Preencha todos os nomes.");

    if (problems.length) {
      var ul = el("div", "warn");
      ul.appendChild(el("strong", null, "Falta ajustar:"));
      problems.forEach(function (p) { ul.appendChild(el("div", "warn-item", "• " + p)); });
      outputEl.appendChild(ul);
      return;
    }

    // atribui ids e pega o id da resposta
    Model.assignIds(state.root);
    var doc = {
      title: state.title,
      tries: state.tries,
      answer: state.answerNode._id,
      tree: state.root,
    };
    var url = Share.buildPlayUrl(doc);

    var box = el("div", "link-box");
    box.appendChild(el("div", "ok", "✓ Link gerado! Mande pro seu amigo:"));

    var input = el("input", "link-input");
    input.type = "text";
    input.value = url;
    input.readOnly = true;
    input.addEventListener("focus", function () { input.select(); });
    box.appendChild(input);

    var btnRow = el("div", "btn-row");
    btnRow.appendChild(btn("Copiar link", "primary", function (e) {
      copyText(url).then(function () {
        e.target.textContent = "Copiado!";
        setTimeout(function () { e.target.textContent = "Copiar link"; }, 1500);
      });
    }));
    btnRow.appendChild(btn("Abrir como jogador", "", function () {
      window.open(url, "_blank");
    }));
    box.appendChild(btnRow);

    var meta = el("div", "muted", "Tamanho do link: " + url.length + " caracteres · " + Model.getLeaves(state.root).length + " itens.");
    box.appendChild(meta);

    outputEl.appendChild(box);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve) {
      var ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      resolve();
    });
  }

  // ---- render geral ----
  function render() {
    rootEl.innerHTML = "";

    var header = el("header", "app-header");
    header.appendChild(el("h1", "logo", "Metacustom"));
    header.appendChild(el("p", "subtitle", "Monte sua árvore da vida e desafie seus amigos a descobrir o item misterioso."));
    rootEl.appendChild(header);

    var card = el("section", "card");

    // configs
    var cfg = el("div", "config-row");
    var titleWrap = el("label", "field");
    titleWrap.appendChild(el("span", "field-label", "Título da árvore"));
    var titleInput = el("input", "field-input");
    titleInput.type = "text";
    titleInput.value = state.title;
    titleInput.addEventListener("input", function () { state.title = titleInput.value; });
    titleWrap.appendChild(titleInput);
    cfg.appendChild(titleWrap);

    var triesWrap = el("label", "field field-narrow");
    triesWrap.appendChild(el("span", "field-label", "Tentativas"));
    var triesInput = el("input", "field-input");
    triesInput.type = "number";
    triesInput.min = "1";
    triesInput.max = "99";
    triesInput.value = state.tries;
    triesInput.addEventListener("input", function () {
      var v = parseInt(triesInput.value, 10);
      state.tries = isNaN(v) ? 20 : Math.max(1, Math.min(99, v));
    });
    triesWrap.appendChild(triesInput);
    cfg.appendChild(triesWrap);
    card.appendChild(cfg);

    // exemplos
    var exRow = el("div", "examples-row");
    exRow.appendChild(el("span", "muted", "Começar de um exemplo: "));
    (MC.Exemplos || []).forEach(function (ex) {
      exRow.appendChild(btn(ex.title, "small ghost", function () { loadExample(ex); }));
    });
    exRow.appendChild(btn("Limpar", "small ghost", function () { state = emptyState(); render(); }));
    card.appendChild(exRow);

    // árvore
    var treeWrap = el("div", "tree-editor");
    treeWrap.appendChild(renderNode(state.root, null, 0));
    card.appendChild(treeWrap);

    if (state.answerNode) {
      card.appendChild(el("div", "answer-note", "Resposta atual: " + (state.answerNode.name || "(sem nome)")));
    } else {
      card.appendChild(el("div", "answer-note muted", "Nenhuma resposta marcada ainda."));
    }

    rootEl.appendChild(card);

    // gerar link
    var genCard = el("section", "card");
    genCard.appendChild(btn("Gerar link", "primary big", function () { generateLink(out); }));
    var out = el("div", "link-output");
    genCard.appendChild(out);
    rootEl.appendChild(genCard);

    rootEl.appendChild(footer());
  }

  function footer() {
    var f = el("footer", "app-footer");
    f.appendChild(el("span", null, "Metacustom · inspirado em Metazooa / Metaflora · feito pra jogar com amigos"));
    return f;
  }

  function renderEditor(container, initialDoc) {
    rootEl = container;
    if (initialDoc) {
      state = {
        title: initialDoc.title,
        tries: initialDoc.tries,
        root: initialDoc.tree,
        answerNode: null,
      };
      Model.assignIds(state.root);
      // tenta reencontrar a resposta pelo id
      state.answerNode = (Model.assignIds(state.root).byId || {})[initialDoc.answer] || null;
    } else {
      state = emptyState();
    }
    render();
  }

  MC.Editor = { render: renderEditor, loadExample: loadExample };
})((window.MC = window.MC || {}));
