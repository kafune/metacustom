/* Metacustom — tela de jogo
 * Lê o documento do link e roda a partida: palpites, feedback por LCA,
 * dicas, revelação progressiva da árvore e telas de vitória/derrota.
 * Depende de window.MC.Model, window.MC.Share.
 */
(function (MC) {
  "use strict";

  var Model = MC.Model;

  var HINT_COST = 3;

  var g = null; // estado do jogo
  var rootEl = null;

  function init(container, doc) {
    rootEl = container;
    var maps = Model.assignIds(doc.tree);
    var answerNode = maps.byId[doc.answer];
    var answerPath = Model.pathToNode(maps.byId, doc.answer); // root..leaf
    g = {
      doc: doc,
      byId: maps.byId,
      root: doc.tree,
      answerId: doc.answer,
      answerNode: answerNode,
      answerPath: answerPath,
      maxDepth: answerPath.length - 1, // nº de grupos acima da folha
      tries: doc.tries,
      leaves: Model.getLeaves(doc.tree),
      guesses: [], // { name, leaf, depth, commonName }
      bestDepth: 0,
      hintDepth: 0,
      hintsUsed: 0,
      finished: false,
      won: false,
    };
    render();
  }

  function remaining() {
    return g.tries - g.guesses.length - g.hintsUsed * HINT_COST;
  }
  function revealDepth() {
    return Math.max(g.bestDepth, g.hintDepth);
  }

  function findLeafByName(name) {
    var norm = Model.normalize(name);
    if (!norm) return null;
    for (var i = 0; i < g.leaves.length; i++) {
      if (Model.normalize(g.leaves[i].name) === norm) return g.leaves[i];
    }
    return null;
  }

  function submitGuess(name, msgEl) {
    if (g.finished) return;
    var leaf = findLeafByName(name);
    if (!leaf) {
      msgEl.textContent = "“" + name + "” não está nesta árvore. Escolha um item da lista.";
      msgEl.className = "guess-msg err";
      return;
    }
    var already = g.guesses.some(function (x) { return x.leaf === leaf; });
    if (already) {
      msgEl.textContent = "Você já tentou “" + leaf.name + "”.";
      msgEl.className = "guess-msg err";
      return;
    }
    msgEl.textContent = "";
    msgEl.className = "guess-msg";

    if (leaf._id === g.answerId) {
      g.guesses.push({ name: leaf.name, leaf: leaf, depth: g.maxDepth, commonName: leaf.name, correct: true });
      g.finished = true;
      g.won = true;
      render();
      return;
    }

    var res = Model.lca(g.byId, leaf._id, g.answerId);
    g.guesses.push({ name: leaf.name, leaf: leaf, depth: res.depth, commonName: res.node.name });
    if (res.depth > g.bestDepth) g.bestDepth = res.depth;

    if (remaining() <= 0) {
      g.finished = true;
      g.won = false;
    }
    render();
  }

  function useHint() {
    if (g.finished) return;
    if (revealDepth() >= g.maxDepth - 1) return; // nada mais a revelar
    if (remaining() <= HINT_COST) return; // não pode ficar sem tentativas
    g.hintsUsed += 1;
    g.hintDepth = revealDepth() + 1;
    render();
  }

  // ---- proximidade -> categoria (0 longe, 1 médio, 2 perto) ----
  function proximityClass(depth) {
    if (g.maxDepth <= 0) return depth > 0 ? "near" : "far";
    var r = depth / g.maxDepth;
    if (r >= 0.66) return "near";
    if (r >= 0.33) return "mid";
    return "far";
  }
  function proximityEmoji(depth) {
    var c = proximityClass(depth);
    return c === "near" ? "🟩" : c === "mid" ? "🟨" : "⬛";
  }

  // ---- DOM helpers ----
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

  // ---- revelação progressiva ----
  function renderReveal() {
    var box = el("div", "reveal");
    var rd = revealDepth();

    // breadcrumb dos grupos confirmados que contêm a resposta
    var crumb = el("div", "breadcrumb");
    for (var i = 0; i <= rd && i < g.answerPath.length - 1; i++) {
      if (i > 0) crumb.appendChild(el("span", "crumb-sep", "›"));
      crumb.appendChild(el("span", "rank-badge", g.answerPath[i].name));
    }
    // próximos níveis ainda ocultos
    var hiddenLevels = g.maxDepth - 1 - rd;
    if (hiddenLevels > 0) {
      crumb.appendChild(el("span", "crumb-sep", "›"));
      crumb.appendChild(el("span", "rank-badge locked", "??? (" + hiddenLevels + " nível(is))"));
    }
    box.appendChild(crumb);

    // zona atual: filhos do ancestral confirmado mais profundo
    var anchor = g.answerPath[Math.min(rd, g.answerPath.length - 1)];
    if (anchor && anchor.children && anchor.children.length) {
      var correctChild = g.answerPath[rd + 1]; // ramo certo (não destacado como certo)
      var hint = el("div", "zone-hint", "Dentro de “" + anchor.name + "” há estes ramos:");
      box.appendChild(hint);
      var branches = el("div", "branches");
      anchor.children.forEach(function (child) {
        var eliminated = branchEliminated(child, rd);
        var chip = el("div", "branch" + (eliminated ? " eliminated" : ""));
        var label = Model.isLeaf(child) ? child.name : child.name + " (" + Model.countLeaves(child) + ")";
        chip.appendChild(el("span", "branch-name", label));
        if (eliminated) chip.appendChild(el("span", "branch-x", "✕"));
        branches.appendChild(chip);
      });
      box.appendChild(branches);
    }
    return box;
  }

  // um ramo (filho de anchor no nível rd) está eliminado se algum palpite
  // passou por ele e divergiu exatamente nesse nível.
  function branchEliminated(child, rd) {
    if (g.answerPath[rd + 1] === child) return false; // é o ramo da resposta
    var childSeg = Model.idToSegments(child._id);
    for (var i = 0; i < g.guesses.length; i++) {
      var gp = Model.idToSegments(g.guesses[i].leaf._id);
      if (gp.length <= rd) continue;
      var passes = true;
      for (var k = 0; k < childSeg.length; k++) {
        if (gp[k] !== childSeg[k]) { passes = false; break; }
      }
      if (passes) return true;
    }
    return false;
  }

  // ---- compartilhar resultado (estilo Wordle, sem revelar a resposta) ----
  function resultText() {
    var head = "Metacustom — " + (g.doc.title || "árvore") + "\n";
    var score = g.won ? g.guesses.length + "/" + g.tries : "X/" + g.tries;
    head += score + (g.hintsUsed ? " (💡" + g.hintsUsed + ")" : "") + "\n";
    var grid = g.guesses.map(function (x) { return proximityEmoji(x.depth); }).join("");
    return head + grid;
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
    header.appendChild(el("p", "subtitle", g.doc.title || "Descubra o item misterioso"));
    rootEl.appendChild(header);

    var card = el("section", "card");

    // status
    var status = el("div", "status-row");
    status.appendChild(el("span", "tries-pill", "Tentativas restantes: " + Math.max(0, remaining())));
    status.appendChild(el("span", "muted", g.guesses.length + " palpite(s) · " + g.leaves.length + " itens possíveis"));
    card.appendChild(status);

    if (!g.finished) {
      // entrada de palpite com autocomplete
      var form = el("form", "guess-form");
      var input = el("input", "guess-input");
      input.type = "text";
      input.placeholder = "Digite um item e tente adivinhar…";
      input.setAttribute("list", "leaves-list");
      input.autocomplete = "off";
      form.appendChild(input);

      var dl = el("datalist");
      dl.id = "leaves-list";
      g.leaves.forEach(function (lf) {
        var o = document.createElement("option");
        o.value = lf.name;
        dl.appendChild(o);
      });
      form.appendChild(dl);

      var msg = el("div", "guess-msg");

      var btnRow = el("div", "btn-row");
      var submitBtn = btn("Tentar", "primary", function () {
        submitGuess(input.value, msg);
        input.value = "";
        input.focus();
      });
      btnRow.appendChild(submitBtn);

      var canHint = revealDepth() < g.maxDepth - 1 && remaining() > HINT_COST;
      var hintBtn = btn("💡 Dica (−" + HINT_COST + " tentativas)", "ghost", function () { useHint(); });
      if (!canHint) hintBtn.disabled = true;
      btnRow.appendChild(hintBtn);
      form.appendChild(btnRow);
      form.appendChild(msg);

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        submitGuess(input.value, msg);
        input.value = "";
        input.focus();
      });
      card.appendChild(form);
    }

    // revelação progressiva
    card.appendChild(renderReveal());

    // lista de palpites
    if (g.guesses.length) {
      var gl = el("div", "guess-list");
      gl.appendChild(el("div", "guess-list-title", "Seus palpites:"));
      g.guesses.slice().reverse().forEach(function (x) {
        var row = el("div", "guess-row " + (x.correct ? "correct" : proximityClass(x.depth)));
        row.appendChild(el("span", "guess-emoji", x.correct ? "🎯" : proximityEmoji(x.depth)));
        row.appendChild(el("span", "guess-name", x.name));
        var info = x.correct ? "é a resposta!" : "grupo em comum: " + x.commonName;
        row.appendChild(el("span", "guess-common", info));
        gl.appendChild(row);
      });
      card.appendChild(gl);
    }

    rootEl.appendChild(card);

    // fim de jogo
    if (g.finished) rootEl.appendChild(renderEndCard());

    rootEl.appendChild(footer());
  }

  function renderEndCard() {
    var card = el("section", "card end-card " + (g.won ? "win" : "lose"));
    if (g.won) {
      card.appendChild(el("h2", "end-title", "🎉 Acertou!"));
      card.appendChild(el("p", null, "Você descobriu “" + g.answerNode.name + "” em " + g.guesses.length + " palpite(s)" + (g.hintsUsed ? " e " + g.hintsUsed + " dica(s)" : "") + "."));
    } else {
      card.appendChild(el("h2", "end-title", "Fim de jogo"));
      card.appendChild(el("p", null, "A resposta era “" + g.answerNode.name + "”."));
    }

    var pre = el("pre", "result-grid", resultText());
    card.appendChild(pre);

    var row = el("div", "btn-row");
    row.appendChild(btn("Copiar resultado", "primary", function (e) {
      copyText(resultText()).then(function () {
        e.target.textContent = "Copiado!";
        setTimeout(function () { e.target.textContent = "Copiar resultado"; }, 1500);
      });
    }));
    row.appendChild(btn("Jogar de novo", "", function () { init(rootEl, g.doc); }));
    row.appendChild(btn("Criar minha árvore", "ghost", function () {
      window.location.hash = "";
      window.location.reload();
    }));
    card.appendChild(row);
    return card;
  }

  function footer() {
    var f = el("footer", "app-footer");
    f.appendChild(el("span", null, "Metacustom · inspirado em Metazooa / Metaflora"));
    return f;
  }

  MC.Game = { init: init };
})((window.MC = window.MC || {}));
