/* Metacustom — árvores de exemplo
 * Ponto de partida para o usuário ("Carregar exemplo").
 * Cada exemplo é { title, tries, answerName, tree }.
 * answerName indica qual folha começa marcada como resposta (por nome).
 */
(function (MC) {
  "use strict";

  var animais = {
    title: "Reino Animal (exemplo)",
    tries: 20,
    answerName: "Tigre",
    tree: {
      name: "Animais",
      children: [
        {
          name: "Vertebrados",
          children: [
            {
              name: "Mamíferos",
              children: [
                {
                  name: "Carnívoros",
                  children: [
                    {
                      name: "Felinos",
                      children: [{ name: "Tigre" }, { name: "Leão" }, { name: "Gato" }],
                    },
                    {
                      name: "Canídeos",
                      children: [{ name: "Lobo" }, { name: "Cachorro" }, { name: "Raposa" }],
                    },
                  ],
                },
                {
                  name: "Primatas",
                  children: [{ name: "Humano" }, { name: "Chimpanzé" }, { name: "Gorila" }],
                },
                {
                  name: "Roedores",
                  children: [{ name: "Rato" }, { name: "Capivara" }, { name: "Esquilo" }],
                },
              ],
            },
            {
              name: "Aves",
              children: [
                { name: "Águia" },
                { name: "Pinguim" },
                { name: "Coruja" },
                { name: "Pardal" },
              ],
            },
            {
              name: "Répteis",
              children: [{ name: "Cobra" }, { name: "Crocodilo" }, { name: "Tartaruga" }],
            },
            {
              name: "Peixes",
              children: [{ name: "Tubarão" }, { name: "Salmão" }, { name: "Baiacu" }],
            },
          ],
        },
        {
          name: "Invertebrados",
          children: [
            {
              name: "Artrópodes",
              children: [
                {
                  name: "Insetos",
                  children: [{ name: "Abelha" }, { name: "Formiga" }, { name: "Borboleta" }],
                },
                {
                  name: "Aracnídeos",
                  children: [{ name: "Aranha" }, { name: "Escorpião" }],
                },
              ],
            },
            {
              name: "Moluscos",
              children: [{ name: "Polvo" }, { name: "Caracol" }, { name: "Lula" }],
            },
          ],
        },
      ],
    },
  };

  var plantas = {
    title: "Reino Vegetal (exemplo)",
    tries: 25,
    answerName: "Rosa",
    tree: {
      name: "Plantas",
      children: [
        {
          name: "Com sementes",
          children: [
            {
              name: "Angiospermas (com flor)",
              children: [
                {
                  name: "Rosáceas",
                  children: [{ name: "Rosa" }, { name: "Macieira" }, { name: "Morango" }],
                },
                {
                  name: "Gramíneas",
                  children: [{ name: "Arroz" }, { name: "Milho" }, { name: "Bambu" }],
                },
                {
                  name: "Solanáceas",
                  children: [{ name: "Tomate" }, { name: "Batata" }, { name: "Pimenta" }],
                },
              ],
            },
            {
              name: "Gimnospermas (sem flor)",
              children: [{ name: "Pinheiro" }, { name: "Sequoia" }, { name: "Cica" }],
            },
          ],
        },
        {
          name: "Sem sementes",
          children: [
            { name: "Samambaia" },
            { name: "Musgo" },
            { name: "Cavalinha" },
          ],
        },
      ],
    },
  };

  MC.Exemplos = [animais, plantas];
})((window.MC = window.MC || {}));
