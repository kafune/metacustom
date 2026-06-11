/* Metacustom — compartilhamento
 * Codifica/decodifica o documento da árvore para dentro do link (location.hash).
 * Fluxo: doc -> JSON -> LZString.compressToEncodedURIComponent -> "#play=..."
 * Depende de window.LZString (lib/lz-string.min.js) e window.MC.
 */
(function (MC) {
  "use strict";

  var SCHEMA_VERSION = 1;
  var PLAY_PREFIX = "#play=";

  // Remove campos internos (_id, _depth) antes de serializar.
  function cleanNode(node) {
    var out = { name: node.name };
    if (node.children && node.children.length) {
      out.children = node.children.map(cleanNode);
    }
    return out;
  }

  function encode(doc) {
    var payload = {
      v: SCHEMA_VERSION,
      title: doc.title || "",
      tries: doc.tries || 20,
      answer: doc.answer, // id da folha-resposta, ex: "1.0"
      tree: cleanNode(doc.tree),
    };
    var json = JSON.stringify(payload);
    return window.LZString.compressToEncodedURIComponent(json);
  }

  // Validação leve de schema. Lança Error com mensagem amigável se inválido.
  function validate(doc) {
    if (!doc || typeof doc !== "object") throw new Error("Link inválido.");
    if (doc.v !== SCHEMA_VERSION) throw new Error("Versão do link incompatível.");
    if (!doc.tree || typeof doc.tree !== "object" || !doc.tree.name) {
      throw new Error("Árvore ausente ou corrompida no link.");
    }
    if (typeof doc.answer !== "string") throw new Error("Resposta ausente no link.");
    return doc;
  }

  function decodePayload(encoded) {
    var json = window.LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) throw new Error("Não foi possível ler o link (dados corrompidos).");
    var doc;
    try {
      doc = JSON.parse(json);
    } catch (e) {
      throw new Error("Conteúdo do link inválido.");
    }
    return validate(doc);
  }

  // Lê o doc de jogo a partir do hash atual, ou null se não houver.
  function readGameFromHash() {
    var h = window.location.hash || "";
    if (h.indexOf(PLAY_PREFIX) !== 0) return null;
    var encoded = h.slice(PLAY_PREFIX.length);
    return decodePayload(encoded);
  }

  // Monta a URL completa de jogo a partir de um doc.
  function buildPlayUrl(doc) {
    var base = window.location.href.split("#")[0];
    return base + PLAY_PREFIX + encode(doc);
  }

  MC.Share = {
    SCHEMA_VERSION: SCHEMA_VERSION,
    PLAY_PREFIX: PLAY_PREFIX,
    encode: encode,
    decodePayload: decodePayload,
    readGameFromHash: readGameFromHash,
    buildPlayUrl: buildPlayUrl,
    cleanNode: cleanNode,
  };
})((window.MC = window.MC || {}));
