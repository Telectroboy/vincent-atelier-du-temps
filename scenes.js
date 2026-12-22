/* Each entry is one data-driven scene. Coordinates and effect ranges are normalized [0,1]. */
window.INITIAL_SCENES = [
  {
    id:"nuenen", place:"Nuenen", period:"1885", date:"Avril 1885", title:"Les Mangeurs de pommes de terre",
    context:"Dans le village de Nuenen, Van Gogh observe la vie de la paysannerie. Les tons sombres, les mains marquées et la lampe au-dessus de la table donnent à cette scène quotidienne une présence saisissante.",
    image:"art/nuenen.jpg", museum:"Van Gogh Museum, Amsterdam", source:"https://commons.wikimedia.org/wiki/File:De_aardappeleters_-_s0005V1962_-_Van_Gogh_Museum.jpg", rights:"Domaine public (Wikimedia Commons)",
    effect:"lamplight", layers:{flame:1,lighting:1}, position:[0.5,0.46], map:[0.68,0.13],
    hotspots:[
      {x:0.54,y:0.19,title:"La lampe",text:"Le point lumineux organise la scène et fait émerger les visages de l'obscurité. L'effet animé évoque la variation d'une flamme, sans modifier la composition."},
      {x:0.60,y:0.63,title:"Les mains au travail",text:"Les gestes autour du repas relient les figures entre elles. Van Gogh accorde une attention particulière au quotidien des travailleurs."},
      {x:0.76,y:0.36,title:"Les visages",text:"Les traits sont fortement modelés par des couleurs terreuses. Comparez cette palette à celle des autoportraits parisiens."}
    ]
  },
  {
    id:"paris", place:"Paris", period:"1886–1888", date:"1887", title:"Autoportrait au chapeau de paille",
    context:"À Paris, Van Gogh expérimente de nouvelles relations de couleurs et le traitement de la touche. Faute de moyens pour payer des modèles, il se peint lui-même à de nombreuses reprises.",
    image:"art/paris.jpg", museum:"The Metropolitan Museum of Art, New York", source:"https://www.metmuseum.org/art/collection/search/436532", rights:"Open Access / CC0 (The Met)",
    effect:"brush", layers:{blink:1}, position:[0.52,0.42], map:[0.40,0.38],
    hotspots:[
      {x:0.54,y:0.22,title:"Des couleurs voisines et opposées",text:"Le jaune de la paille s'oppose aux tons plus froids. Les petites touches de couleur participent autant au modelé qu'à la lumière."},
      {x:0.58,y:0.55,title:"La touche",text:"Les coups de pinceau visibles modèlent le visage, au lieu de disparaître sous un mélange uniforme de peinture."},
      {x:0.72,y:0.71,title:"L'arrière-plan",text:"Le fond se construit aussi par touches distinctes ; la surface entière devient un champ d'expérimentation colorée."}
    ]
  },
  {
    id:"arles", place:"Arles", period:"1888–1889", date:"Septembre 1888", title:"La Nuit étoilée sur le Rhône",
    context:"À Arles, le peintre explore les couleurs de la nuit. Sur le Rhône, les lumières de la ville se prolongent en reflets dorés, sous un ciel d'un bleu profond.",
    image:"art/rhone.jpg", museum:"Musée d’Orsay, Paris", source:"https://commons.wikimedia.org/wiki/File:Starry_Night_Over_the_Rhone.jpg", rights:"Domaine public (Wikimedia Commons)",
    effect:"water", layers:{ripples:1,stars:1,lights:1}, position:[0.53,0.51], map:[0.58,0.84],
    hotspots:[
      {x:0.59,y:0.20,title:"Les étoiles",text:"Les étoiles sont des touches jaunes, lumineuses sur le bleu. Van Gogh traite le ciel nocturne comme une véritable composition de couleurs."},
      {x:0.67,y:0.57,title:"Les reflets",text:"Les traits verticaux jaunes structurent l'eau. De petites ondulations localisées font varier les reflets ; la berge, les bateaux et les personnages restent immobiles."},
      {x:0.86,y:0.85,title:"Le couple sur la berge",text:"Dans le premier plan, deux silhouettes donnent l'échelle du paysage et ramènent la scène nocturne à une présence humaine."}
    ]
  },
  {
    id:"saint-remy", place:"Saint-Rémy", period:"1889–1890", date:"Mai 1889", title:"Les Iris",
    context:"À Saint-Rémy-de-Provence, Van Gogh poursuit sa peinture. Les iris du jardin deviennent un motif de lignes, de formes et de contrastes entre les verts, les violets et la terre.",
    image:"art/irises.jpg", museum:"J. Paul Getty Museum, Los Angeles", source:"https://commons.wikimedia.org/wiki/File:Irises-Vincent_van_Gogh.jpg", rights:"Domaine public (Wikimedia Commons)",
    effect:"garden", layers:{flowers:1,leaves:1}, position:[0.52,0.51], map:[0.78,0.74],
    hotspots:[
      {x:0.71,y:0.30,title:"Le mouvement des feuilles",text:"Les longues feuilles se croisent en courbes et diagonales, donnant au motif une dynamique graphique. Les fleurs et certaines feuilles oscillent indépendamment autour de leur base."},
      {x:0.15,y:0.38,title:"L'iris blanc",text:"Une fleur claire se détache au milieu des iris violets, créant un contraste dans la masse de végétation."},
      {x:0.53,y:0.76,title:"La couleur et les contours",text:"Les formes végétales se détachent sur le fond de terre. Ce contraste structure la profondeur de la composition."}
    ]
  },
  {
    id:"auvers", place:"Auvers-sur-Oise", period:"1890", date:"Juillet 1890", title:"Champ de blé aux corbeaux",
    context:"Dans les paysages d'Auvers, Van Gogh peint champs et horizons. Les chemins divergents, les touches du blé et les corbeaux contrastent avec un ciel tourmenté.",
    image:"art/auvers.jpg", museum:"Van Gogh Museum, Amsterdam", source:"https://commons.wikimedia.org/wiki/File:Vincent_Van_Gogh_-_Wheatfield_with_Crows.jpg", rights:"Domaine public (Wikimedia Commons)",
    effect:"wind", layers:{wheat:1,clouds:1,birds:1}, position:[0.52,0.5], map:[0.24,0.29],
    hotspots:[
      {x:0.68,y:0.30,title:"Le ciel et les corbeaux",text:"Les formes noires se détachent du bleu. Plusieurs corbeaux sont isolés dans la reproduction et animés indépendamment, avec battements et trajectoires distinctes."},
      {x:0.70,y:0.75,title:"Le vent dans le blé",text:"Les touches jaunes et ocre s'orientent à travers le champ. Les différentes zones du champ ondulent avec leurs propres rythmes, tandis que les chemins restent immobiles."},
      {x:0.50,y:0.86,title:"Les chemins",text:"Les chemins ouvrent plusieurs directions à travers le paysage. Ils rythment le premier plan et attirent le regard vers l'horizon."}
    ]
  }
];
