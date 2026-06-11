/* Metacustom — roteador
 * Decide entre tela de Jogo (se o link tem #play=...) ou Editor (criar árvore).
 * Carregado por último, depois de model/share/editor/game/exemplos.
 */
(function (MC) {
  "use strict";

  function mount() {
    var app = document.getElementById("app");

    var doc = null;
    var loadError = null;
    try {
      doc = MC.Share.readGameFromHash();
    } catch (e) {
      loadError = e.message || "Link inválido.";
    }

    if (loadError) {
      app.innerHTML = "";
      var box = document.createElement("section");
      box.className = "card error-card";
      var h = document.createElement("h2");
      h.textContent = "Não deu pra abrir este link 😕";
      var p = document.createElement("p");
      p.textContent = loadError;
      var a = document.createElement("button");
      a.className = "btn primary";
      a.textContent = "Criar uma árvore nova";
      a.addEventListener("click", function () {
        window.location.hash = "";
        window.location.reload();
      });
      box.appendChild(h);
      box.appendChild(p);
      box.appendChild(a);
      app.appendChild(box);
      return;
    }

    if (doc) {
      MC.Game.init(app, doc);
    } else {
      MC.Editor.render(app);
    }
  }

  // re-roteia se o hash mudar (ex: voltar do jogo pro editor)
  window.addEventListener("hashchange", function () { window.location.reload(); });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})((window.MC = window.MC || {}));
