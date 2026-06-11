/* Metacustom — modelo da árvore
 * Estruturas e operações sobre a árvore taxonômica customizada.
 * Sem módulos ES (pra funcionar abrindo index.html direto, offline).
 * Tudo pendurado em window.MC.
 *
 * Nó da árvore:
 *   { name: "Mamíferos", children: [ ...nós... ] }  // grupo interno
 *   { name: "Cachorro" }                            // folha (item jogável)
 *
 * Id de nó = caminho de índices a partir da raiz, ex: "0.1.2".
 * A raiz tem id "" (string vazia).
 */
(function (MC) {
  "use strict";

  function isLeaf(node) {
    return !node.children || node.children.length === 0;
  }

  // Percorre a árvore atribuindo node._id (caminho de índices) e node._depth.
  // Retorna mapas auxiliares: byId (id -> nó), parentOf (id -> id do pai).
  function assignIds(root) {
    var byId = {};
    var parentOf = {};

    function walk(node, id, depth, parentId) {
      node._id = id;
      node._depth = depth;
      byId[id] = node;
      parentOf[id] = parentId;
      if (node.children) {
        for (var i = 0; i < node.children.length; i++) {
          var childId = id === "" ? String(i) : id + "." + i;
          walk(node.children[i], childId, depth + 1, id);
        }
      }
    }

    walk(root, "", 0, null);
    return { byId: byId, parentOf: parentOf };
  }

  // Lista todas as folhas (itens jogáveis) em ordem.
  function getLeaves(root) {
    var out = [];
    (function walk(node) {
      if (isLeaf(node)) {
        out.push(node);
      } else {
        for (var i = 0; i < node.children.length; i++) walk(node.children[i]);
      }
    })(root);
    return out;
  }

  function idToSegments(id) {
    return id === "" ? [] : id.split(".");
  }

  // Ancestral comum mais próximo entre dois nós, via prefixo comum dos ids.
  // Retorna { node, depth } — depth = nº de segmentos compartilhados.
  function lca(byId, idA, idB) {
    var a = idToSegments(idA);
    var b = idToSegments(idB);
    var common = [];
    for (var i = 0; i < Math.min(a.length, b.length); i++) {
      if (a[i] === b[i]) common.push(a[i]);
      else break;
    }
    var commonId = common.join(".");
    return { node: byId[commonId], depth: common.length };
  }

  // Caminho de nós da raiz até o nó com o id dado (inclusivo).
  function pathToNode(byId, id) {
    var segs = idToSegments(id);
    var path = [byId[""]];
    var acc = "";
    for (var i = 0; i < segs.length; i++) {
      acc = acc === "" ? segs[i] : acc + "." + segs[i];
      path.push(byId[acc]);
    }
    return path;
  }

  // Conta quantas folhas existem na subárvore de um nó.
  function countLeaves(node) {
    if (isLeaf(node)) return 1;
    var n = 0;
    for (var i = 0; i < node.children.length; i++) n += countLeaves(node.children[i]);
    return n;
  }

  // Normaliza texto para comparação (minúsculas, sem acento, sem espaços nas pontas).
  function normalize(s) {
    return String(s == null ? "" : s)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "") // remove acentos (marcas combinantes)
      .trim();
  }

  MC.Model = {
    isLeaf: isLeaf,
    assignIds: assignIds,
    getLeaves: getLeaves,
    lca: lca,
    pathToNode: pathToNode,
    countLeaves: countLeaves,
    normalize: normalize,
    idToSegments: idToSegments,
  };
})((window.MC = window.MC || {}));
