/* ===========================================================================
   personaggi_modulo.js  -  personaggi 3D disegnati a mano (modulo separato)
   Uso:  const pg = PGM.build(THREE, { race:'fungril', variant:3, outfit:'warlock', weapon:'staff', shield:'round' });
         scena.add(pg.root);   // pg.root = Group, piedi a y=0, fronte verso +z, 1 unita' = 1 m
   pg.parts = { head, torso, armR, armL, foreR, foreL, handR, handL, legR, legL, shell, tail, cap }   (pivot per le animazioni)
   pg.pose(nome)  = posa statica 'idle' | 'guard' | 'attack' | 'cast' | 'play'
   ANIMAZIONI: pg.play('walk'|'run'|'idle'|'guard'|'attack'|'cast'|'play'|'talk'|'wave'|'cheer'|'hit'|'die', {move:true, radius:4, loop:true, speed})
               e poi, ogni frame:  pg.update(tempoInSecondi)   (senza update() il personaggio resta in posa statica)
               walk/run con move:true camminano davvero (in cerchio se radius); i musicisti suonano da soli (idle = play)
   Razze: fungril, galapa, umano, elfo, nano, halfling, goblin, orco, gigante, infernis, faerie, fauno, firbolg, katari, drakona, ribbit, clank.
   Ogni razza ha 10 varianti: 0-4 maschi, 5-9 femmine (ognuna con faccia, corpo, colori e classe diversi).
   Vestiti (classi Daggerheart): bard, assassin, druid, guardian, ranger, rogue, seraph, sorcerer, warlock, warrior, wizard, witch, brawler
                    + vestiti base: none, tunic, leather, chain, plate, robe.   spec.outfit = nome (se omesso: quello della variante).
   Mantello extra: cloak (colore).  Armi: sword, axe, mace, spear, dagger, staff, hammer, bow.  Scudi: round, kite.
   Colori: c = {outfit, outfit2, cloak, metal, wood} (numeri 0xRRGGBB); spec.skin = colore pelle; spec.fat = massa (-.3..+.6); spec.scale = scala.
   =========================================================================== */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.PGM = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PI = Math.PI, shade = (c, f) => { const r = Math.min(255, ((c >> 16) & 255) * f) | 0, g = Math.min(255, ((c >> 8) & 255) * f) | 0, b = Math.min(255, (c & 255) * f) | 0; return (r << 16) | (g << 8) | b; };
  const mix = (a, b, k) => { const f = (x, s) => (((x >> s) & 255) * (1 - k) + ((b >> s) & 255) * k) | 0; return (f(a, 16) << 16) | (f(a, 8) << 8) | f(a, 0); };

  /* ---------------------------------------------------------------- varianti */
  const RACES = {
    fungril: {
      label: 'Fungril', height: 1.5, skin: 0xe8dcc0, dim: { leg: .33, hr: .068, neck: .05, tw: .082, arm: .022, legR: .034, up: .19, lo: .17, zr: .72, wm: .95 }, hood: false, hat: false,
      V: [
        /* maschi */
        { name: 'Amanita rossa a pois', sex: 'm', cap: 'dome', capS: 1.15, capC: 0xc0392b, spC: 0xf8f0dc, spots: 16, gills: 1, bumps: 5, fat: .05, h: 1, eye: 1, eyeC: 0x2a1a10, skin: 0xe8dcc0, ring: 1, veil: 0, out: 'bard', oc: 0x6a5a3a, oc2: 0x3a3020 },
        { name: 'Parasole bruno squamoso', sex: 'm', cap: 'parasol', capS: 1.35, capC: 0x9a7a58, spC: 0x6a4a30, spots: 26, scales: 1, gills: 1, bumps: 3, fat: 0, h: 1.08, eye: .9, eyeC: 0x1a1410, skin: 0xd8ccb0, ring: 1, veil: 1, out: 'ranger', oc: 0x6a7a4a, oc2: 0x3a4a28 },
        { name: 'Porcino tarchiato', sex: 'm', cap: 'flat', capS: 1.2, capC: 0x8a5a30, capC2: 0xc8a070, spots: 0, gills: 0, bumps: 6, fat: .45, h: .88, eye: .9, eyeC: 0x2a1a10, skin: 0xe8dcc0, ring: 0, veil: 0, out: 'guardian', oc: 0x6a4a2a, oc2: 0x3a2a18 },
        { name: 'Vecchio spugnola con barba', sex: 'm', cap: 'morel', capS: 1.05, capC: 0x8a7050, spots: 0, gills: 0, bumps: 12, fat: .08, h: .95, eye: .8, eyeC: 0x2a2010, skin: 0xd0c4a4, ring: 1, veil: 0, beard: 1, stoop: .3, out: 'druid', oc: 0x7a7a68, oc2: 0x4a4a3a },
        { name: 'Cappello da stregone viola', sex: 'm', cap: 'witch', capS: 1.2, capC: 0x4a3a8a, spC: 0xc8b8f0, spots: 10, gills: 0, bumps: 0, fat: .03, h: 1.1, eye: 1, eyeC: 0xa0f0c0, skin: 0xefe6d0, ring: 1, veil: 0, out: 'wizard', oc: 0x3a2a6a, oc2: 0x1f1840 },
        /* femmine */
        { name: 'Parasole turchese a veli', sex: 'f', cap: 'parasol', capS: 1.4, capC: 0x5ab0a8, spC: 0x2a7a78, spots: 0, gills: 1, bumps: 0, fat: 0, h: 1.04, eye: 1.2, eyeC: 0x1a3a3a, skin: 0xe4eee4, ring: 1, veil: 1, lash: 1, out: 'sorcerer', oc: 0x7ab0b8, oc2: 0x4a6a88 },
        { name: 'Cantarello arancio', sex: 'f', cap: 'ruffled', capS: 1.2, capC: 0xe8a022, spots: 0, gills: 1, bumps: 2, fat: .1, h: .98, eye: 1.1, eyeC: 0x2a1a10, skin: 0xf2e6c8, ring: 1, veil: 0, lash: 1, out: 'bard', oc: 0xb8683a, oc2: 0x6a3a20 },
        { name: 'Cupola rosa con pois', sex: 'f', cap: 'dome', capS: 1.1, capC: 0xe07a9a, spC: 0xfff0f4, spots: 14, gills: 1, bumps: 0, fat: .12, h: .96, eye: 1.25, eyeC: 0x3a1a2a, skin: 0xf4e8dc, ring: 1, veil: 0, lash: 1, out: 'rogue', oc: 0xd8c8a8, oc2: 0x8a7a58 },
        { name: 'Cono blu notte da strega', sex: 'f', cap: 'witch', capS: 1.3, capC: 0x1f3a7a, spC: 0x9ac8ff, spots: 18, gills: 0, bumps: 0, fat: 0, h: 1.1, eye: 1.1, eyeC: 0x8ad8ff, skin: 0xe8e8f0, ring: 1, veil: 0, lash: 1, out: 'warlock', oc: 0x1f2a5a, oc2: 0x101838 },
        { name: 'Piccola gialla piatta', sex: 'f', cap: 'flat', capS: 1.0, capC: 0xe8c84a, spC: 0xfff4c0, spots: 8, gills: 1, bumps: 0, fat: .05, h: .84, eye: 1.5, eyeC: 0x2a2010, skin: 0xf4ecd0, ring: 0, veil: 0, lash: 1, out: 'seraph', oc: 0x6a9a4a, oc2: 0x3a5a28 }
      ]
    },
    galapa: {
      label: 'Galapa', height: 1.5, skin: 0x4f8f8a, dim: {}, claws: 1, hood: true, hat: true,
      V: [
        { name: 'Guscio a placche', sex: 'm', shell: 'scutes', shS: 1.1, shC: 0x7a6a3a, shC2: 0x3d3220, snout: .85, beak: 0, fat: .3, h: 1, brow: 1.3, skin: 0x4f8f8a, out: 'warrior', oc: 0x6a6a3a, oc2: 0x3a3820 },
        { name: 'Anziano ad anelli', sex: 'm', shell: 'rings', shS: 1.25, shC: 0x6a5a30, shC2: 0x2a2418, snout: .9, beak: 1, fat: .35, h: .93, brow: 1.6, skin: 0x6a8a5a, stoop: .3, out: 'druid', oc: 0x6a4a2a, oc2: 0x3a2a18 },
        { name: 'Guerriero a strisce', sex: 'm', shell: 'stripes', shS: 1.0, shC: 0x4a6a3a, shC2: 0xd8c070, snout: .95, beak: 1, fat: .1, h: 1.08, brow: 1.2, skin: 0x3f7f5a, mus: 1, out: 'guardian', oc: 0x6a7a8a, oc2: 0x3a4a5a },
        { name: 'Massiccio a macchie', sex: 'm', shell: 'spots', shS: 1.2, shC: 0x8a6a3a, shC2: 0xe8d8a0, snout: .8, beak: 0, fat: .55, h: 1.02, brow: 1.4, skin: 0x5a8a6a, out: 'brawler', oc: 0x8a5a3a, oc2: 0x4a2a18 },
        { name: 'Giovane liscio', sex: 'm', shell: 'plain', shS: .9, shC: 0x5a7a8a, shC2: 0x2a3a4a, snout: .75, beak: 0, fat: .15, h: .98, brow: 1.0, skin: 0x4a9a9a, out: 'ranger', oc: 0x4a5a6a, oc2: 0x2a3440 },
        { name: 'Guscio a placche chiaro', sex: 'f', shell: 'scutes', shS: 1.0, shC: 0xb89a5a, shC2: 0x5a4a2a, snout: .7, beak: 0, fat: .25, h: .96, brow: .7, lash: 1, skin: 0x6aaa9a, out: 'bard', oc: 0xd0a050, oc2: 0x7a5a28 },
        { name: 'Anelli turchesi', sex: 'f', shell: 'rings', shS: 1.05, shC: 0x3a8a8a, shC2: 0xe8f4e0, snout: .75, beak: 0, fat: .15, h: 1.02, brow: .7, lash: 1, skin: 0x7ab08a, out: 'assassin', oc: 0x2a6a6a, oc2: 0x1a3a3a },
        { name: 'Strisce rosa', sex: 'f', shell: 'stripes', shS: .95, shC: 0xc08a8a, shC2: 0x6a3a3a, snout: .7, beak: 1, fat: .1, h: 1.0, brow: .8, lash: 1, skin: 0x8ab08a, out: 'rogue', oc: 0xa05a6a, oc2: 0x5a2a3a },
        { name: 'Matrona a macchie', sex: 'f', shell: 'spots', shS: 1.25, shC: 0x6a7a3a, shC2: 0xf0e0a0, snout: .8, beak: 0, fat: .55, h: .92, brow: .9, lash: 1, skin: 0x5a9a6a, out: 'sorcerer', oc: 0x4a7a4a, oc2: 0x2a4a2a },
        { name: 'Piccola liscia verde', sex: 'f', shell: 'plain', shS: .85, shC: 0x4aaa5a, shC2: 0x2a6a3a, snout: .65, beak: 0, fat: .1, h: .85, brow: .6, lash: 1, skin: 0x7aca7a, out: 'witch', oc: 0xa8d088, oc2: 0x587a38 }
      ]
    },
    human: {
      label: 'Umano', height: 1.75, skin: 0xe0b28f, dim: { leg: .32, hr: .074, neck: .045, tw: .105, arm: .03, legR: .046, up: .17, lo: .15, zr: .74, wm: 1.0 }, hood: true, hat: true,
      V: [
        { name: 'Bardo viandante', sex: 'm', h: 1, fat: .1, skin: 0xd9a77a, hair: 'wild', hairC: 0x6a4a2a, beard: 'short', out: 'bard', oc: 0x9a3a5a, oc2: 0x3a2a40, eyeC: 0x3a5a2a },
        { name: 'Assassino della notte', sex: 'm', h: 1.02, fat: -.1, skin: 0xe8d0b8, hair: 'short', hairC: 0x1a1a1a, beard: 'none', out: 'assassin', oc: 0x2a2a34, oc2: 0x14141a, eyeC: 0x2a2a30 },
        { name: 'Guerriero barbuto', sex: 'm', h: 1.05, fat: .25, mus: 1, skin: 0xe0b08a, hair: 'short', hairC: 0xa04a1a, beard: 'full', out: 'warrior', oc: 0x8a2a2a, oc2: 0x3a3a42, eyeC: 0x3a4a6a },
        { name: 'Warlock dell\'abisso', sex: 'm', h: 1, fat: -.05, skin: 0xcdb8a8, hair: 'long', hairC: 0xd0d0d8, beard: 'goatee', out: 'warlock', oc: 0x2a1a3a, oc2: 0x6a2aa0, eyeC: 0x8a40d0, glow: 1 },
        { name: 'Ranger dei boschi', sex: 'm', h: 1.03, fat: 0, skin: 0xc99870, hair: 'ponytail', hairC: 0x3a2a1a, beard: 'short', out: 'ranger', oc: 0x4a6a3a, oc2: 0x3a2a18, eyeC: 0x4a3a1a },
        { name: 'Stregona fiammeggiante', sex: 'f', h: .96, fat: 0, skin: 0xe8c0a0, hair: 'long', hairC: 0xc03a1a, out: 'sorcerer', oc: 0x8a2a4a, oc2: 0xe0a030, eyeC: 0x2a5a8a },
        { name: 'Serafina', sex: 'f', h: .98, fat: -.05, skin: 0xf0d0b8, hair: 'long', hairC: 0xe8d890, out: 'seraph', oc: 0xf0ece0, oc2: 0xd4af37, eyeC: 0x6a9ad0 },
        { name: 'Ladra di vicolo', sex: 'f', h: .95, fat: -.1, skin: 0x9a6a48, hair: 'short', hairC: 0x1a1210, out: 'rogue', oc: 0x3a2a3a, oc2: 0x1a1420, eyeC: 0x2a1a10 },
        { name: 'Druida dell\'autunno', sex: 'f', h: .97, fat: .1, skin: 0xdba888, hair: 'braid', hairC: 0xa8542a, out: 'druid', oc: 0x7a8a3a, oc2: 0x4a3a1a, eyeC: 0x5a7a2a },
        { name: 'Guardiana d\'acciaio', sex: 'f', h: 1.02, fat: .15, mus: 1, skin: 0x7a5236, hair: 'bun', hairC: 0x1a1210, out: 'guardian', oc: 0x2a4a8a, oc2: 0xc0c8d0, eyeC: 0x2a1a10 }
      ]
    },
    elf: {
      label: 'Elfo', height: 1.85, skin: 0xecd0b5, dim: { leg: .35, hr: .066, neck: .05, tw: .088, arm: .026, legR: .038, up: .18, lo: .165, zr: .72, wm: .9 }, hood: true, hat: true,
      V: [
        { name: 'Bardo elfico', sex: 'm', h: 1, fat: -.1, skin: 0xecd0b5, hair: 'long', hairC: 0xe8d8a0, out: 'bard', oc: 0x2a7a6a, oc2: 0xd4af37, eyeC: 0x3a8a5a },
        { name: 'Assassino d\'ombra', sex: 'm', h: 1.03, fat: -.15, skin: 0x9a8aa8, hair: 'ponytail', hairC: 0xe0e0f0, out: 'assassin', oc: 0x1f1f2a, oc2: 0x101018, eyeC: 0xc0f0ff, glow: 1 },
        { name: 'Cavaliere dell\'alba', sex: 'm', h: 1.05, fat: 0, skin: 0xf0d8c0, hair: 'long', hairC: 0xd8b040, out: 'warrior', oc: 0xe8e0c8, oc2: 0xc9a030, eyeC: 0x4a7ad0 },
        { name: 'Warlock lunare', sex: 'm', h: 1.02, fat: -.1, skin: 0xc8c0d8, hair: 'long', hairC: 0x2a2a4a, out: 'warlock', oc: 0x241a3a, oc2: 0x5a8aff, eyeC: 0x6aa0ff, glow: 1 },
        { name: 'Ranger silvano', sex: 'm', h: 1.04, fat: -.05, skin: 0xb89a70, hair: 'braid', hairC: 0x5a3a20, out: 'ranger', oc: 0x3a5a3a, oc2: 0x5a4020, eyeC: 0x4a8a3a },
        { name: 'Stregona delle stelle', sex: 'f', h: .97, fat: -.1, skin: 0xe8d0e0, hair: 'long', hairC: 0xb8c0f0, out: 'sorcerer', oc: 0x3a3a8a, oc2: 0xe8d070, eyeC: 0x8a6ad0 },
        { name: 'Serafina elfica', sex: 'f', h: .99, fat: -.1, skin: 0xf4e0d0, hair: 'long', hairC: 0xf0f0e8, out: 'seraph', oc: 0xf4f0e8, oc2: 0xe0c060, eyeC: 0x80c0e0 },
        { name: 'Ladra silenziosa', sex: 'f', h: .96, fat: -.15, skin: 0x8a6a5a, hair: 'ponytail', hairC: 0x1a1a1a, out: 'rogue', oc: 0x2a3a2a, oc2: 0x161e16, eyeC: 0xc0a030 },
        { name: 'Druida della foresta', sex: 'f', h: .98, fat: -.05, skin: 0xc8b890, hair: 'braid', hairC: 0x6a8a3a, out: 'druid', oc: 0x6a9a4a, oc2: 0x4a3a20, eyeC: 0x3a9a5a },
        { name: 'Guardiana del bosco', sex: 'f', h: 1.02, fat: 0, skin: 0xd8b898, hair: 'bun', hairC: 0xa0522a, out: 'guardian', oc: 0x2a6a4a, oc2: 0xd0d8c8, eyeC: 0x4a6a3a }
      ]
    },
    dwarf: {
      label: 'Nano', height: 1.4, skin: 0xd9a37c, dim: { leg: .27, hr: .088, neck: .03, tw: .135, arm: .042, legR: .062, up: .17, lo: .15, zr: .8, wm: 1.1 }, hood: true, hat: true,
      V: [
        { name: 'Bardo barbuto', sex: 'm', h: 1, fat: .3, skin: 0xe0a880, hair: 'curly', hairC: 0xb85a1a, beard: 'braids', out: 'bard', oc: 0x2a5a8a, oc2: 0xd4af37, eyeC: 0x3a4a6a },
        { name: 'Assassino delle miniere', sex: 'm', h: .98, fat: .05, skin: 0xb88a68, hair: 'short', hairC: 0x1a1a1a, beard: 'short', out: 'assassin', oc: 0x3a3430, oc2: 0x1a1816, eyeC: 0x2a2018 },
        { name: 'Guerriero della montagna', sex: 'm', h: 1.04, fat: .35, mus: 1, skin: 0xd9a37c, hair: 'braid', hairC: 0xc8c8c8, beard: 'braids', out: 'warrior', oc: 0x7a3a1a, oc2: 0x6a6a72, eyeC: 0x3a5a7a },
        { name: 'Warlock delle rune', sex: 'm', h: .96, fat: .15, skin: 0xc09878, hair: 'long', hairC: 0x8a8a98, beard: 'full', out: 'warlock', oc: 0x2a2030, oc2: 0xff7a2a, eyeC: 0xff9a40, glow: 1 },
        { name: 'Ranger delle gole', sex: 'm', h: 1.02, fat: .15, skin: 0xcc9a70, hair: 'wild', hairC: 0x6a3a1a, beard: 'full', out: 'ranger', oc: 0x5a5a3a, oc2: 0x3a2a18, eyeC: 0x4a3a1a },
        { name: 'Stregona di brace', sex: 'f', h: .96, fat: .1, skin: 0xe0b090, hair: 'braid', hairC: 0xd0502a, out: 'sorcerer', oc: 0x8a3a1a, oc2: 0xe8a020, eyeC: 0x8a3a1a },
        { name: 'Serafina del focolare', sex: 'f', h: .97, fat: .1, skin: 0xe8c0a0, hair: 'braid', hairC: 0xe0c070, out: 'seraph', oc: 0xf0e8d8, oc2: 0xd4af37, eyeC: 0x6a8ab0 },
        { name: 'Ladra di tunnel', sex: 'f', h: .94, fat: 0, skin: 0xa07858, hair: 'bun', hairC: 0x2a1a10, out: 'rogue', oc: 0x3a2a2a, oc2: 0x1a1414, eyeC: 0x2a1a10 },
        { name: 'Druida delle radici', sex: 'f', h: .96, fat: .2, skin: 0xc8a078, hair: 'curly', hairC: 0x6a5a2a, out: 'druid', oc: 0x6a7a3a, oc2: 0x4a3a1a, eyeC: 0x5a7a2a },
        { name: 'Guardiana di roccia', sex: 'f', h: 1.0, fat: .3, mus: 1, skin: 0xd09a74, hair: 'braid', hairC: 0x8a3a1a, out: 'guardian', oc: 0x4a5a6a, oc2: 0xc9a030, eyeC: 0x4a5a7a }
      ]
    },
    halfling: {
      label: 'Halfling', height: 1.15, skin: 0xd9a37c, dim: { leg: .3, hr: .095, neck: .03, tw: .115, arm: .036, legR: .05, up: .17, lo: .15, zr: .78, wm: 1.1 }, hood: true, hat: true, feetHair: 1,
      V: [
        { name: 'Bardo allegro', sex: 'm', h: 1, fat: .25, skin: 0xe0b08a, hair: 'curly', hairC: 0x8a5a2a, beard: 'none', out: 'bard', oc: 0xc8502a, oc2: 0x3a5a3a, eyeC: 0x3a6a3a },
        { name: 'Assassino del villaggio', sex: 'm', h: .97, fat: -.05, skin: 0xd0a07a, hair: 'short', hairC: 0x2a1a10, beard: 'none', out: 'assassin', oc: 0x2f2f3a, oc2: 0x16161c, eyeC: 0x2a2a20 },
        { name: 'Guerriero coraggioso', sex: 'm', h: 1.02, fat: .2, skin: 0xd9a37c, hair: 'curly', hairC: 0x4a2a1a, beard: 'none', out: 'warrior', oc: 0x3a6a8a, oc2: 0x8a8a92, eyeC: 0x3a4a6a },
        { name: 'Warlock bizzarro', sex: 'm', h: .96, fat: 0, skin: 0xc8b098, hair: 'wild', hairC: 0xa0a0b0, beard: 'goatee', out: 'warlock', oc: 0x2a1f30, oc2: 0x40d0a0, eyeC: 0x40e0b0, glow: 1 },
        { name: 'Ranger dei prati', sex: 'm', h: 1.0, fat: .1, skin: 0xcfa27a, hair: 'curly', hairC: 0x6a4a1a, beard: 'short', out: 'ranger', oc: 0x6a8a3a, oc2: 0x4a3a1a, eyeC: 0x4a6a2a },
        { name: 'Stregona dolce', sex: 'f', h: .97, fat: .1, skin: 0xe8c0a0, hair: 'curly', hairC: 0xb06a3a, out: 'sorcerer', oc: 0x9a4a8a, oc2: 0xe8c860, eyeC: 0x6a3a8a },
        { name: 'Serafina piccola', sex: 'f', h: .96, fat: .05, skin: 0xf0d0b8, hair: 'braid', hairC: 0xe8d080, out: 'seraph', oc: 0xf8f0e0, oc2: 0xd4af37, eyeC: 0x80b0d0 },
        { name: 'Ladra di dispensa', sex: 'f', h: .94, fat: 0, skin: 0xb8885e, hair: 'ponytail', hairC: 0x2a1a10, out: 'rogue', oc: 0x4a3a3a, oc2: 0x201818, eyeC: 0x2a1a10 },
        { name: 'Druida del giardino', sex: 'f', h: .97, fat: .2, skin: 0xd8a880, hair: 'curly', hairC: 0x7a5a2a, out: 'druid', oc: 0x7aa04a, oc2: 0x4a3a1a, eyeC: 0x5a8a3a },
        { name: 'Guardiana di quartiere', sex: 'f', h: 1.0, fat: .25, mus: 1, skin: 0xd09a74, hair: 'bun', hairC: 0x3a2a1a, out: 'guardian', oc: 0x6a2a4a, oc2: 0xb0b8c0, eyeC: 0x3a2a1a }
      ]
    },
    goblin: {
      label: 'Goblin', height: 1.2, skin: 0x7fa84a, dim: { leg: .3, hr: .105, neck: .03, tw: .095, arm: .03, legR: .042, up: .18, lo: .16, zr: .72, wm: .95 }, hood: true, hat: true, claws: 1,
      V: [
        { name: 'Bardo stonato', sex: 'm', h: 1, fat: .1, skin: 0x7fa84a, hair: 'mohawk', hairC: 0xc83a1a, out: 'bard', oc: 0xc0702a, oc2: 0x3a2a40, eyeC: 0xe8d020, fang: 1 },
        { name: 'Assassino strisciante', sex: 'm', h: .98, fat: -.15, skin: 0x5a8a3a, hair: 'bald', hairC: 0x1a1a1a, out: 'assassin', oc: 0x22222a, oc2: 0x111116, eyeC: 0xff4020, fang: 1, glow: 1 },
        { name: 'Guerriero rabbioso', sex: 'm', h: 1.05, fat: .15, mus: 1, skin: 0x6a9a3a, hair: 'wild', hairC: 0x2a2a2a, out: 'warrior', oc: 0x6a3a2a, oc2: 0x7a7a82, eyeC: 0xe8d020, fang: 1 },
        { name: 'Warlock sporco', sex: 'm', h: .96, fat: -.05, skin: 0x8aa860, hair: 'bald', hairC: 0x1a1a1a, out: 'warlock', oc: 0x2a2a1a, oc2: 0x80ff40, eyeC: 0x80ff40, fang: 1, glow: 1 },
        { name: 'Ranger delle paludi', sex: 'm', h: 1.0, fat: 0, skin: 0x6a8a4a, hair: 'mohawk', hairC: 0x4a3a1a, out: 'ranger', oc: 0x4a5a2a, oc2: 0x2a2a14, eyeC: 0xc8a020, fang: 1 },
        { name: 'Stregona scintillante', sex: 'f', h: .96, fat: -.05, skin: 0x8ab85a, hair: 'wild', hairC: 0xe05a9a, out: 'sorcerer', oc: 0x8a3aa0, oc2: 0xf0d040, eyeC: 0xe0e040 },
        { name: 'Serafina verde', sex: 'f', h: .97, fat: -.05, skin: 0x9ac870, hair: 'braid', hairC: 0xf0e8c0, out: 'seraph', oc: 0xf0ece0, oc2: 0xd4af37, eyeC: 0xe0e090 },
        { name: 'Ladra di cunicoli', sex: 'f', h: .94, fat: -.1, skin: 0x5a7a3a, hair: 'ponytail', hairC: 0x1a1a1a, out: 'rogue', oc: 0x3a3030, oc2: 0x1a1616, eyeC: 0xf0c020, fang: 1 },
        { name: 'Druida del fango', sex: 'f', h: .96, fat: .1, skin: 0x7a9a5a, hair: 'wild', hairC: 0x5a7a2a, out: 'druid', oc: 0x6a7a2a, oc2: 0x3a3418, eyeC: 0xd8c020 },
        { name: 'Guardiana grintosa', sex: 'f', h: 1.02, fat: .15, mus: 1, skin: 0x6a9a50, hair: 'mohawk', hairC: 0x8a2a1a, out: 'guardian', oc: 0x4a5a3a, oc2: 0xb0b0b8, eyeC: 0xe0c020, fang: 1 }
      ]
    },
    orc: {
      label: 'Orco', height: 1.95, skin: 0x6f9a5a, dim: { leg: .31, hr: .072, neck: .05, tw: .14, arm: .042, legR: .06, up: .17, lo: .155, zr: .8, wm: 1.12 }, hood: true, hat: true, claws: 0,
      V: [
        { name: 'Bardo tonante', sex: 'm', h: 1, fat: .2, skin: 0x6f9a5a, hair: 'mohawk', hairC: 0x1a1a1a, out: 'bard', oc: 0x8a3a2a, oc2: 0xd4af37, eyeC: 0xe8c020, tusk: 1 },
        { name: 'Assassino orchesco', sex: 'm', h: .98, fat: -.05, skin: 0x5a7a4a, hair: 'bald', hairC: 0x1a1a1a, out: 'assassin', oc: 0x26262c, oc2: 0x121216, eyeC: 0xff5020, tusk: 1, glow: 1 },
        { name: 'Signore della guerra', sex: 'm', h: 1.06, fat: .3, mus: 1, skin: 0x7a9a5a, hair: 'braid', hairC: 0x2a2a2a, out: 'warrior', oc: 0x7a2a1a, oc2: 0x6a6a72, eyeC: 0xe8c020, tusk: 1.4 },
        { name: 'Warlock del sangue', sex: 'm', h: 1.02, fat: .1, skin: 0x8a8a7a, hair: 'wild', hairC: 0x2a1a1a, out: 'warlock', oc: 0x3a1418, oc2: 0xff3020, eyeC: 0xff4020, tusk: 1, glow: 1 },
        { name: 'Ranger delle steppe', sex: 'm', h: 1.02, fat: .1, skin: 0x6a8a4a, hair: 'ponytail', hairC: 0x5a3a1a, out: 'ranger', oc: 0x6a5a3a, oc2: 0x3a2a18, eyeC: 0xc8a020, tusk: 1 },
        { name: 'Stregona dello spirito', sex: 'f', h: .97, fat: .05, skin: 0x7aa06a, hair: 'long', hairC: 0x1a1a1a, out: 'sorcerer', oc: 0x2a6a8a, oc2: 0xf0e0a0, eyeC: 0x40d0e0, tusk: .6 },
        { name: 'Serafina orchesca', sex: 'f', h: .99, fat: .05, skin: 0x8ab070, hair: 'braid', hairC: 0xf0f0e0, out: 'seraph', oc: 0xf4f0e4, oc2: 0xd4af37, eyeC: 0xe0e080, tusk: .6 },
        { name: 'Ladra dei campi', sex: 'f', h: .95, fat: -.05, skin: 0x5a7a4a, hair: 'ponytail', hairC: 0x2a1a10, out: 'rogue', oc: 0x3a3a30, oc2: 0x1a1a14, eyeC: 0xe0b020, tusk: .8 },
        { name: 'Druida delle pietre', sex: 'f', h: .98, fat: .15, skin: 0x6a8a58, hair: 'braid', hairC: 0x6a5a2a, out: 'druid', oc: 0x6a7a4a, oc2: 0x4a3a20, eyeC: 0xd0c020, tusk: .7 },
        { name: 'Guardiana d\'ferro', sex: 'f', h: 1.03, fat: .3, mus: 1, skin: 0x7a9a5a, hair: 'mohawk', hairC: 0x7a1a1a, out: 'guardian', oc: 0x3a3a4a, oc2: 0xc0c0c8, eyeC: 0xe8c020, tusk: 1 }
      ]
    },
    giant: {
      label: 'Gigante', height: 2.4, skin: 0xd8a883, dim: { leg: .32, hr: .066, neck: .06, tw: .125, arm: .042, legR: .058, up: .18, lo: .16, zr: .78, wm: 1.1 }, hood: true, hat: true,
      V: [
        { name: 'Bardo gigante', sex: 'm', h: 1, fat: .25, skin: 0xd8a883, hair: 'wild', hairC: 0xa8542a, beard: 'full', out: 'bard', oc: 0x3a7a5a, oc2: 0xd4af37, eyeC: 0x3a5a2a },
        { name: 'Assassino delle cime', sex: 'm', h: .98, fat: -.05, skin: 0xb8a090, hair: 'short', hairC: 0x1a1a1a, beard: 'none', out: 'assassin', oc: 0x2c2c34, oc2: 0x14141a, eyeC: 0x3a3a50 },
        { name: 'Guerriero titano', sex: 'm', h: 1.05, fat: .3, mus: 1, skin: 0xc89870, hair: 'braid', hairC: 0xd0c8a0, beard: 'braids', out: 'warrior', oc: 0x5a4a8a, oc2: 0xa0a0a8, eyeC: 0x4a6a9a },
        { name: 'Warlock tempestoso', sex: 'm', h: 1.02, fat: .1, skin: 0xa8a8b8, hair: 'long', hairC: 0xe0e0f0, beard: 'full', out: 'warlock', oc: 0x1a2038, oc2: 0x60a0ff, eyeC: 0x80c0ff, glow: 1 },
        { name: 'Ranger delle vette', sex: 'm', h: 1.03, fat: .1, skin: 0xc09870, hair: 'ponytail', hairC: 0x4a3a2a, beard: 'short', out: 'ranger', oc: 0x5a6a4a, oc2: 0x3a2a18, eyeC: 0x4a5a3a },
        { name: 'Stregona delle nuvole', sex: 'f', h: .97, fat: .1, skin: 0xe0c0a8, hair: 'long', hairC: 0xe8e8f0, out: 'sorcerer', oc: 0x6a7ab0, oc2: 0xf0e8c0, eyeC: 0x6a8ad0 },
        { name: 'Serafina colossale', sex: 'f', h: .98, fat: .05, skin: 0xf0d8c0, hair: 'braid', hairC: 0xf0e090, out: 'seraph', oc: 0xf6f2e8, oc2: 0xd4af37, eyeC: 0x80b0e0 },
        { name: 'Ladra di montagna', sex: 'f', h: .96, fat: -.05, skin: 0x9a7a60, hair: 'ponytail', hairC: 0x1a1a1a, out: 'rogue', oc: 0x3a3a3a, oc2: 0x1a1a1a, eyeC: 0x3a2a1a },
        { name: 'Druida delle caverne', sex: 'f', h: .98, fat: .2, skin: 0xc8a888, hair: 'wild', hairC: 0x6a7a3a, out: 'druid', oc: 0x6a7a4a, oc2: 0x4a3a20, eyeC: 0x5a8a3a },
        { name: 'Guardiana di pietra', sex: 'f', h: 1.03, fat: .3, mus: 1, skin: 0xd09a78, hair: 'braid', hairC: 0xa04a1a, out: 'guardian', oc: 0x5a5a6a, oc2: 0xd0d0d8, eyeC: 0x4a5a6a }
      ]
    },
    infernis: {
      label: 'Infernis', height: 1.75, skin: 0xb23a3a, dim: { leg: .32, hr: .074, neck: .045, tw: .105, arm: .03, legR: .046, up: .17, lo: .15, zr: .74, wm: 1.0 }, hood: false, hat: false, claws: 1,
      V: [
        { name: 'Bardo infernale', sex: 'm', h: 1, fat: 0, skin: 0xb23a3a, hair: 'wild', hairC: 0x1a1a1a, beard: 'goatee', out: 'bard', oc: 0x6a1a3a, oc2: 0xe8a020, eyeC: 0xffd020, horn: 'back', tailK: 'devil', glow: 1 },
        { name: 'Assassino cenere', sex: 'm', h: 1.02, fat: -.15, skin: 0x6a6a74, hair: 'short', hairC: 0xd0d0d8, beard: 'none', out: 'assassin', oc: 0x1e1e26, oc2: 0x101014, eyeC: 0xff3020, horn: 'small', tailK: 'devil', glow: 1 },
        { name: 'Guerriero demoniaco', sex: 'm', h: 1.06, fat: .2, mus: 1, skin: 0x8a2a2a, hair: 'bald', hairC: 0x1a1a1a, beard: 'short', out: 'warrior', oc: 0x3a1a1a, oc2: 0x6a6a72, eyeC: 0xffa020, horn: 'ram', tailK: 'devil', glow: 1 },
        { name: 'Warlock del patto', sex: 'm', h: 1.0, fat: -.05, skin: 0x5a3a7a, hair: 'long', hairC: 0xe0d0f0, beard: 'goatee', out: 'warlock', oc: 0x20142e, oc2: 0xc040ff, eyeC: 0xe060ff, horn: 'goat', tailK: 'devil', glow: 1 },
        { name: 'Ranger delle ceneri', sex: 'm', h: 1.03, fat: 0, skin: 0x9a4a3a, hair: 'ponytail', hairC: 0x2a1a10, beard: 'none', out: 'ranger', oc: 0x5a3a2a, oc2: 0x2a1a10, eyeC: 0xffc020, horn: 'back', tailK: 'devil', glow: 1 },
        { name: 'Stregona ardente', sex: 'f', h: .97, fat: -.05, skin: 0xc04030, hair: 'long', hairC: 0x1a1010, out: 'sorcerer', oc: 0x6a1a2a, oc2: 0xffa030, eyeC: 0xffe040, horn: 'goat', tailK: 'devil', glow: 1 },
        { name: 'Serafina caduta', sex: 'f', h: .99, fat: -.05, skin: 0xd8c0b8, hair: 'long', hairC: 0x1a1a22, out: 'seraph', oc: 0x2a2630, oc2: 0xd4af37, eyeC: 0xffd860, horn: 'small', tailK: 'devil', glow: 1 },
        { name: 'Ladra infernale', sex: 'f', h: .96, fat: -.1, skin: 0x4a5a8a, hair: 'ponytail', hairC: 0xd0d8f0, out: 'rogue', oc: 0x2a2a3a, oc2: 0x14141e, eyeC: 0x60e0ff, horn: 'back', tailK: 'devil', glow: 1 },
        { name: 'Druida delle braci', sex: 'f', h: .97, fat: .1, skin: 0xa04a2a, hair: 'braid', hairC: 0x3a2010, out: 'druid', oc: 0x7a5a2a, oc2: 0x4a2a14, eyeC: 0xffb030, horn: 'bull', tailK: 'devil', glow: 1 },
        { name: 'Guardiana infernale', sex: 'f', h: 1.03, fat: .15, mus: 1, skin: 0x8a2a3a, hair: 'bun', hairC: 0x1a1a1a, out: 'guardian', oc: 0x2a2a34, oc2: 0xc0a030, eyeC: 0xff7020, horn: 'ram', tailK: 'devil', glow: 1 }
      ]
    },
    faerie: {
      label: 'Faerie', height: 1.4, skin: 0xe8b6c8, dim: { leg: .33, hr: .09, neck: .04, tw: .075, arm: .022, legR: .032, up: .18, lo: .16, zr: .7, wm: .9 }, hood: false, hat: false,
      V: [
        { name: 'Bardo luminoso', sex: 'm', h: 1, fat: -.1, skin: 0xe8c0d0, hair: 'wild', hairC: 0x40a0c0, out: 'bard', oc: 0x3a8a8a, oc2: 0xf0d870, eyeC: 0x2a8ac0, wing: 'butterfly', wc: 0xbfe8ff, wc2: 0xa05ad8 },
        { name: 'Assassino crepuscolare', sex: 'm', h: 1.02, fat: -.15, skin: 0x9a8ab0, hair: 'short', hairC: 0x2a2a3a, out: 'assassin', oc: 0x241f30, oc2: 0x120f1a, eyeC: 0xc0a0ff, wing: 'dragonfly', wc: 0x6a5a9a, wc2: 0x3a2a5a, glow: 1 },
        { name: 'Cavaliere delle rose', sex: 'm', h: 1.04, fat: 0, skin: 0xf0c8c8, hair: 'short', hairC: 0xe08ab0, out: 'warrior', oc: 0xd05a8a, oc2: 0xe0d0d8, eyeC: 0xd04a8a, wing: 'leaf', wc: 0xf8b8d0, wc2: 0xd05a8a },
        { name: 'Warlock delle ombre', sex: 'm', h: 1.0, fat: -.1, skin: 0xb0a0c8, hair: 'long', hairC: 0x1a1a2a, out: 'warlock', oc: 0x1a1428, oc2: 0xa060ff, eyeC: 0xb080ff, wing: 'dragonfly', wc: 0x4a3a7a, wc2: 0xa060ff, glow: 1 },
        { name: 'Ranger delle felci', sex: 'm', h: 1.03, fat: -.05, skin: 0xb8d0a8, hair: 'ponytail', hairC: 0x3a6a2a, out: 'ranger', oc: 0x4a7a3a, oc2: 0x3a2a18, eyeC: 0x3a8a3a, wing: 'leaf', wc: 0xa8e0a0, wc2: 0x3a8a3a },
        { name: 'Stregona fatata', sex: 'f', h: .96, fat: -.1, skin: 0xf0c8e0, hair: 'long', hairC: 0xd08ae0, out: 'sorcerer', oc: 0x8a4ab0, oc2: 0xf8e080, eyeC: 0xa04ad0, wing: 'butterfly', wc: 0xe8c0ff, wc2: 0x8a4ab0 },
        { name: 'Serafina di rugiada', sex: 'f', h: .98, fat: -.1, skin: 0xf8e0e0, hair: 'long', hairC: 0xf8f0d8, out: 'seraph', oc: 0xfaf6ee, oc2: 0xd4af37, eyeC: 0x80c0f0, wing: 'dragonfly', wc: 0xd8f0ff, wc2: 0x80c0f0 },
        { name: 'Ladra di petali', sex: 'f', h: .95, fat: -.15, skin: 0xe0a8b8, hair: 'ponytail', hairC: 0x2a1a2a, out: 'rogue', oc: 0x3a2a3a, oc2: 0x1c141c, eyeC: 0xff80a0, wing: 'leaf', wc: 0xe090b0, wc2: 0x6a2a4a },
        { name: 'Druida di muschio', sex: 'f', h: .97, fat: -.05, skin: 0xc8e0b0, hair: 'braid', hairC: 0x5a8a3a, out: 'druid', oc: 0x6a9a4a, oc2: 0x4a3a20, eyeC: 0x3a9a4a, wing: 'butterfly', wc: 0xc0f0b0, wc2: 0x3a8a3a },
        { name: 'Guardiana di corolla', sex: 'f', h: 1.02, fat: 0, mus: 1, skin: 0xf0c0c0, hair: 'bun', hairC: 0xe05a5a, out: 'guardian', oc: 0xc03a5a, oc2: 0xe8e0d8, eyeC: 0xd03a5a, wing: 'butterfly', wc: 0xffc0c8, wc2: 0xc03a5a }
      ]
    },
    faun: {
      label: 'Fauno', height: 1.7, skin: 0xe0b28f, dim: { leg: .36, hr: .072, neck: .045, tw: .1, arm: .03, legR: .042, up: .17, lo: .15, zr: .74, wm: 1.0 }, hood: false, hat: false, legs: 'digi',
      V: [
        { name: 'Bardo fauno', sex: 'm', h: 1, fat: 0, skin: 0xe0b28f, fur: 0x8a5a3a, hair: 'curly', hairC: 0x6a3a1a, beard: 'goatee', out: 'bard', oc: 0x5a7a3a, oc2: 0xd4af37, eyeC: 0x5a7a2a, horn: 'goat' },
        { name: 'Assassino silvano', sex: 'm', h: 1.02, fat: -.15, skin: 0xb8987a, fur: 0x3a3a3a, hair: 'short', hairC: 0x1a1a1a, beard: 'none', out: 'assassin', oc: 0x262a24, oc2: 0x121410, eyeC: 0xc0d040, horn: 'back' },
        { name: 'Guerriero cornuto', sex: 'm', h: 1.06, fat: .15, mus: 1, skin: 0xd09a70, fur: 0x6a3a1a, hair: 'wild', hairC: 0x3a2010, beard: 'full', out: 'warrior', oc: 0x6a3a2a, oc2: 0x7a7a82, eyeC: 0x6a4a1a, horn: 'ram' },
        { name: 'Warlock del bosco nero', sex: 'm', h: 1.02, fat: -.1, skin: 0xb0a090, fur: 0x2a2a30, hair: 'long', hairC: 0xd0d0d0, beard: 'goatee', out: 'warlock', oc: 0x1e1a28, oc2: 0x60ff90, eyeC: 0x60ff90, horn: 'back', glow: 1 },
        { name: 'Ranger fauno', sex: 'm', h: 1.03, fat: 0, skin: 0xc09870, fur: 0x7a5a3a, hair: 'ponytail', hairC: 0x4a3a1a, beard: 'short', out: 'ranger', oc: 0x4a6a3a, oc2: 0x3a2a18, eyeC: 0x4a6a2a, horn: 'goat' },
        { name: 'Stregona fauna', sex: 'f', h: .97, fat: 0, skin: 0xe8c0a0, fur: 0xa86a3a, hair: 'long', hairC: 0xa03a1a, out: 'sorcerer', oc: 0x7a2a8a, oc2: 0xf0d060, eyeC: 0x8a3a8a, horn: 'goat' },
        { name: 'Serafina fauna', sex: 'f', h: .98, fat: -.05, skin: 0xf0d8c0, fur: 0xe8dcc8, hair: 'long', hairC: 0xe8d890, out: 'seraph', oc: 0xf6f2e8, oc2: 0xd4af37, eyeC: 0x80b0d0, horn: 'small' },
        { name: 'Ladra fauna', sex: 'f', h: .96, fat: -.1, skin: 0xa07858, fur: 0x2a2018, hair: 'ponytail', hairC: 0x1a1210, out: 'rogue', oc: 0x3a2a30, oc2: 0x1a1418, eyeC: 0xc0a030, horn: 'back' },
        { name: 'Druida fauna', sex: 'f', h: .97, fat: .05, skin: 0xd8b088, fur: 0x8a6a3a, hair: 'braid', hairC: 0x6a8a3a, out: 'druid', oc: 0x6a9a4a, oc2: 0x4a3a20, eyeC: 0x3a9a4a, horn: 'bull' },
        { name: 'Guardiana fauna', sex: 'f', h: 1.02, fat: .15, mus: 1, skin: 0xc89070, fur: 0x5a3a28, hair: 'bun', hairC: 0x2a1a10, out: 'guardian', oc: 0x2a5a4a, oc2: 0xc0c8c0, eyeC: 0x3a4a2a, horn: 'ram' }
      ]
    },
    firbolg: {
      label: 'Firbolg', height: 2.0, skin: 0xb58aa5, dim: { leg: .32, hr: .074, neck: .055, tw: .13, arm: .04, legR: .056, up: .18, lo: .16, zr: .8, wm: 1.1 }, hood: false, hat: false,
      V: [
        { name: 'Bardo firbolg', sex: 'm', h: 1, fat: .2, skin: 0xb58aa5, hair: 'wild', hairC: 0x5a3a6a, horn: 'small', out: 'bard', oc: 0x3a7a7a, oc2: 0xd4af37, eyeC: 0x3a2a1a, nose: 0x6a3a4a },
        { name: 'Assassino delle nebbie', sex: 'm', h: .98, fat: -.05, skin: 0x8a8aa0, hair: 'bald', hairC: 0x1a1a1a, horn: 'none', out: 'assassin', oc: 0x262630, oc2: 0x121218, eyeC: 0xe0e0ff, nose: 0x3a3a4a },
        { name: 'Guerriero della foresta', sex: 'm', h: 1.05, fat: .3, mus: 1, skin: 0x8a9a6a, hair: 'braid', hairC: 0x4a3a1a, horn: 'bull', out: 'warrior', oc: 0x5a4a2a, oc2: 0x7a7a82, eyeC: 0x3a2a10, nose: 0x4a3a2a },
        { name: 'Warlock delle radici', sex: 'm', h: 1.02, fat: .05, skin: 0x7a6a8a, hair: 'long', hairC: 0xa0a0b0, horn: 'goat', out: 'warlock', oc: 0x241a30, oc2: 0x80e060, eyeC: 0x80ff60, nose: 0x3a2a3a, glow: 1 },
        { name: 'Ranger firbolg', sex: 'm', h: 1.03, fat: .1, skin: 0x9a8a6a, hair: 'ponytail', hairC: 0x5a4a2a, horn: 'small', out: 'ranger', oc: 0x4a6a3a, oc2: 0x3a2a18, eyeC: 0x3a2a10, nose: 0x4a3a2a },
        { name: 'Stregona della brina', sex: 'f', h: .97, fat: .1, skin: 0xa0b0c8, hair: 'long', hairC: 0xe8f0f8, horn: 'small', out: 'sorcerer', oc: 0x4a6aa0, oc2: 0xe8f0ff, eyeC: 0x4a6aa0, nose: 0x6a7a90 },
        { name: 'Serafina firbolg', sex: 'f', h: .98, fat: .05, skin: 0xe0d0d8, hair: 'braid', hairC: 0xf4ecd8, horn: 'none', out: 'seraph', oc: 0xf8f4ea, oc2: 0xd4af37, eyeC: 0x7aa0d0, nose: 0xc09098 },
        { name: 'Ladra firbolg', sex: 'f', h: .96, fat: 0, skin: 0x6a5a7a, hair: 'ponytail', hairC: 0x1a1a1a, horn: 'small', out: 'rogue', oc: 0x302a38, oc2: 0x181420, eyeC: 0xd0b030, nose: 0x2a2030 },
        { name: 'Druida firbolg', sex: 'f', h: .98, fat: .15, skin: 0x8aa070, hair: 'curly', hairC: 0x5a7a2a, horn: 'goat', out: 'druid', oc: 0x6a9a4a, oc2: 0x4a3a20, eyeC: 0x3a2a10, nose: 0x5a4a38 },
        { name: 'Guardiana firbolg', sex: 'f', h: 1.03, fat: .3, mus: 1, skin: 0xa07a6a, hair: 'braid', hairC: 0x4a2a1a, horn: 'bull', out: 'guardian', oc: 0x4a4a6a, oc2: 0xc8c8d0, eyeC: 0x3a2a1a, nose: 0x5a3a30 }
      ]
    },
    katari: {
      label: 'Katari', height: 1.7, skin: 0xd89a4a, dim: { leg: .33, hr: .074, neck: .045, tw: .098, arm: .028, legR: .042, up: .18, lo: .16, zr: .72, wm: .95 }, hood: false, hat: false, claws: 1,
      V: [
        { name: 'Bardo tigrato', sex: 'm', h: 1, fat: 0, skin: 0xd89a4a, belly: 0xf0e0c0, mark: 'tabby', markC: 0x6a3a14, out: 'bard', oc: 0x3a6a8a, oc2: 0xd4af37, eyeC: 0x4ad06a },
        { name: 'Assassino nero', sex: 'm', h: 1.03, fat: -.15, skin: 0x2a2a30, belly: 0x3a3a44, mark: 'none', markC: 0x1a1a1a, out: 'assassin', oc: 0x1c1c24, oc2: 0x0e0e12, eyeC: 0xe0e020, glow: 1 },
        { name: 'Guerriero maculato', sex: 'm', h: 1.05, fat: .1, mus: 1, skin: 0xe0b060, belly: 0xf4e8c8, mark: 'spots', markC: 0x4a2a10, out: 'warrior', oc: 0x8a2a1a, oc2: 0x7a7a82, eyeC: 0xe0a020 },
        { name: 'Warlock siamese', sex: 'm', h: 1.0, fat: -.1, skin: 0xe8dcc8, belly: 0xf4ecdc, mark: 'mask', markC: 0x5a4838, out: 'warlock', oc: 0x20182e, oc2: 0x6090ff, eyeC: 0x60a0ff, glow: 1 },
        { name: 'Ranger delle savane', sex: 'm', h: 1.04, fat: -.05, skin: 0xc8a060, belly: 0xefe0b8, mark: 'tabby', markC: 0x5a4020, out: 'ranger', oc: 0x6a7a3a, oc2: 0x3a2a18, eyeC: 0xc0c030 },
        { name: 'Stregona bianca', sex: 'f', h: .97, fat: -.05, skin: 0xf0ece4, belly: 0xffffff, mark: 'none', markC: 0xd0c8c0, out: 'sorcerer', oc: 0x5a4a9a, oc2: 0xf0e080, eyeC: 0x60a0e0 },
        { name: 'Serafina dorata', sex: 'f', h: .98, fat: -.05, skin: 0xe8c880, belly: 0xf8f0d8, mark: 'none', markC: 0xc09840, out: 'seraph', oc: 0xf6f0e0, oc2: 0xd4af37, eyeC: 0x60b0e0 },
        { name: 'Ladra calicò', sex: 'f', h: .96, fat: -.1, skin: 0xe8d8c0, belly: 0xffffff, mark: 'calico', markC: 0xc86a2a, out: 'rogue', oc: 0x30263a, oc2: 0x160f1c, eyeC: 0x4ad090 },
        { name: 'Druida grigia', sex: 'f', h: .97, fat: .05, skin: 0x9a9aa8, belly: 0xd8d8e0, mark: 'tabby', markC: 0x4a4a58, out: 'druid', oc: 0x6a8a4a, oc2: 0x4a3a20, eyeC: 0x80e060 },
        { name: 'Guardiana rossa', sex: 'f', h: 1.02, fat: .1, mus: 1, skin: 0xd8782a, belly: 0xf4d8b0, mark: 'tabby', markC: 0x8a3a10, out: 'guardian', oc: 0x2a4a7a, oc2: 0xc8c8d0, eyeC: 0xe0b020 }
      ]
    },
    drakona: {
      label: 'Drakona', height: 1.85, skin: 0x9a3b3b, dim: { leg: .33, hr: .072, neck: .05, tw: .105, arm: .03, legR: .047, up: .175, lo: .155, zr: .76, wm: 1.0 }, hood: false, hat: false, claws: 1,
      V: [
        { name: 'Bardo drago', sex: 'm', h: 1, fat: 0, skin: 0xc07030, belly: 0xf0d8a0, horn: 'back', snout: 1.5, out: 'bard', oc: 0x2a5a8a, oc2: 0xd4af37, eyeC: 0xffd020 },
        { name: 'Assassino d\'ombra drago', sex: 'm', h: 1.03, fat: -.15, skin: 0x2a2a3a, belly: 0x5a5a6a, horn: 'small', snout: 1.6, out: 'assassin', oc: 0x1a1a22, oc2: 0x0c0c10, eyeC: 0xff4020, glow: 1 },
        { name: 'Guerriero drago rosso', sex: 'm', h: 1.06, fat: .2, mus: 1, skin: 0x9a3b3b, belly: 0xe0b080, horn: 'ram', snout: 1.4, out: 'warrior', oc: 0x7a2a1a, oc2: 0x8a8a92, eyeC: 0xffc020 },
        { name: 'Warlock drago nero', sex: 'm', h: 1.02, fat: -.05, skin: 0x3a2a4a, belly: 0x6a5a7a, horn: 'goat', snout: 1.6, out: 'warlock', oc: 0x1e1428, oc2: 0xc060ff, eyeC: 0xd080ff, glow: 1 },
        { name: 'Ranger drago verde', sex: 'm', h: 1.04, fat: 0, skin: 0x4a8a3a, belly: 0xd8e0a0, horn: 'back', snout: 1.5, out: 'ranger', oc: 0x5a4a2a, oc2: 0x2a2014, eyeC: 0xe0e020 },
        { name: 'Stregona drago blu', sex: 'f', h: .98, fat: -.05, skin: 0x3a6ab0, belly: 0xc8e0f0, horn: 'goat', snout: 1.4, out: 'sorcerer', oc: 0x6a3a9a, oc2: 0xf0e080, eyeC: 0xffe040 },
        { name: 'Serafina drago bianco', sex: 'f', h: .99, fat: -.05, skin: 0xe8e4dc, belly: 0xffffff, horn: 'small', snout: 1.4, out: 'seraph', oc: 0xf8f4ec, oc2: 0xd4af37, eyeC: 0x60c0f0 },
        { name: 'Ladra drago oro', sex: 'f', h: .96, fat: -.1, skin: 0xd0a030, belly: 0xf8ecc0, horn: 'back', snout: 1.4, out: 'rogue', oc: 0x3a2a30, oc2: 0x1a1418, eyeC: 0x802020 },
        { name: 'Druida drago bronzo', sex: 'f', h: .98, fat: .05, skin: 0x8a6a3a, belly: 0xe0c898, horn: 'bull', snout: 1.4, out: 'druid', oc: 0x5a8a3a, oc2: 0x4a3a20, eyeC: 0x80d040 },
        { name: 'Guardiana drago argento', sex: 'f', h: 1.03, fat: .15, mus: 1, skin: 0x9aa4b0, belly: 0xe0e4ea, horn: 'ram', snout: 1.4, out: 'guardian', oc: 0x3a4a6a, oc2: 0xd0d4dc, eyeC: 0x60b0e0 }
      ]
    },
    ribbit: {
      label: 'Ribbit', height: 1.3, skin: 0x6fae4a, dim: { leg: .32, hr: .11, neck: .02, tw: .095, arm: .028, legR: .042, up: .17, lo: .16, zr: .75, wm: 1.0 }, hood: false, hat: false, pads: 1,
      V: [
        { name: 'Bardo gracidante', sex: 'm', h: 1, fat: .1, skin: 0x6fae4a, belly: 0xe8f0b0, spots: 0x3f7a2f, out: 'bard', oc: 0xa03a4a, oc2: 0xd4af37, eyeC: 0xe8c020, bulge: 1.2 },
        { name: 'Assassino velenoso', sex: 'm', h: .98, fat: -.1, skin: 0x2a4a8a, belly: 0xe0c030, spots: 0xe0c030, out: 'assassin', oc: 0x1e1e28, oc2: 0x101016, eyeC: 0xff4020, bulge: 1.0, glow: 1 },
        { name: 'Guerriero ranocchio', sex: 'm', h: 1.04, fat: .25, mus: 1, skin: 0x5a8a3a, belly: 0xd8e0a0, spots: 0x3a5a28, out: 'warrior', oc: 0x6a3a2a, oc2: 0x7a7a82, eyeC: 0xe8c020, bulge: 1.3 },
        { name: 'Warlock delle paludi', sex: 'm', h: 1.0, fat: 0, skin: 0x4a6a5a, belly: 0xa0b8a0, spots: 0x2a4a3a, out: 'warlock', oc: 0x1e2a24, oc2: 0x60ffa0, eyeC: 0x60ffa0, bulge: 1.2, glow: 1 },
        { name: 'Ranger delle ninfee', sex: 'm', h: 1.02, fat: .05, skin: 0x7aae4a, belly: 0xf0f4c0, spots: 0x4a7a2a, out: 'ranger', oc: 0x4a7a3a, oc2: 0x3a2a18, eyeC: 0xd0b020, bulge: 1.1 },
        { name: 'Stregona dello stagno', sex: 'f', h: .96, fat: 0, skin: 0x8ac0a0, belly: 0xf0f8e0, spots: 0x4a9a8a, out: 'sorcerer', oc: 0x3a6a9a, oc2: 0xf0e080, eyeC: 0x2a6a8a, bulge: 1.2, lash: 1 },
        { name: 'Serafina verdolina', sex: 'f', h: .97, fat: 0, skin: 0xb8d890, belly: 0xfafce8, spots: 0x8ab860, out: 'seraph', oc: 0xf8f6ec, oc2: 0xd4af37, eyeC: 0x60a0d0, bulge: 1.1, lash: 1 },
        { name: 'Ladra rossa', sex: 'f', h: .94, fat: -.1, skin: 0xc03a2a, belly: 0xf0d0a0, spots: 0x3a1a10, out: 'rogue', oc: 0x30263a, oc2: 0x160f1c, eyeC: 0xe8c020, bulge: 1.2, lash: 1 },
        { name: 'Druida della palude', sex: 'f', h: .97, fat: .1, skin: 0x7a9a4a, belly: 0xe0e8b0, spots: 0x4a6a2a, out: 'druid', oc: 0x6a8a3a, oc2: 0x4a3a20, eyeC: 0xd0c020, bulge: 1.2, lash: 1 },
        { name: 'Guardiana ranocchia', sex: 'f', h: 1.02, fat: .2, mus: 1, skin: 0x5a9a6a, belly: 0xe8f4d0, spots: 0x2a6a3a, out: 'guardian', oc: 0x2a5a7a, oc2: 0xc8d0d4, eyeC: 0xe0c020, bulge: 1.2, lash: 1 }
      ]
    },
    clank: {
      label: 'Clank', height: 1.6, skin: 0x8c97a3, dim: { leg: .33, hr: .072, neck: .035, tw: .1, arm: .03, legR: .045, up: .18, lo: .16, zr: .76, wm: 1.0 }, hood: false, hat: false, metal: true,
      V: [
        { name: 'Bardo meccanico', sex: 'm', h: 1, fat: 0, skin: 0xb8864a, hair: 'none', out: 'bard', oc: 0x6a2a8a, oc2: 0xd4af37, eyeC: 0x40e0ff, core: 0x40e0ff, ant: 1 },
        { name: 'Assassino silenzioso', sex: 'm', h: 1.03, fat: -.15, skin: 0x2e2e38, out: 'assassin', oc: 0x1a1a22, oc2: 0x0c0c10, eyeC: 0xff3030, core: 0xff3030, ant: 0 },
        { name: 'Guerriero d\'acciaio', sex: 'm', h: 1.06, fat: .2, mus: 1, skin: 0x8c97a3, out: 'warrior', oc: 0x9a2a2a, oc2: 0xb0b8c0, eyeC: 0xffb030, core: 0xffb030, ant: 0 },
        { name: 'Warlock a vapore', sex: 'm', h: 1.0, fat: -.05, skin: 0x4a4a5a, out: 'warlock', oc: 0x1e1428, oc2: 0xb060ff, eyeC: 0xc080ff, core: 0xc080ff, ant: 1, glow: 1 },
        { name: 'Ranger di rame', sex: 'm', h: 1.03, fat: 0, skin: 0xa86a3a, out: 'ranger', oc: 0x4a6a3a, oc2: 0x3a2a18, eyeC: 0x80ff60, core: 0x80ff60, ant: 1 },
        { name: 'Stregona ad ingranaggi', sex: 'f', h: .97, fat: -.05, skin: 0xc8a050, out: 'sorcerer', oc: 0x3a4a9a, oc2: 0xf0e080, eyeC: 0xff80c0, core: 0xff80c0, ant: 1 },
        { name: 'Serafina d\'argento', sex: 'f', h: .99, fat: -.05, skin: 0xd8dce4, out: 'seraph', oc: 0xf6f4ee, oc2: 0xd4af37, eyeC: 0x80d0ff, core: 0x80d0ff, ant: 0 },
        { name: 'Ladra di ottone', sex: 'f', h: .96, fat: -.1, skin: 0xb89040, out: 'rogue', oc: 0x30262a, oc2: 0x161014, eyeC: 0xffe040, core: 0xffe040, ant: 1 },
        { name: 'Druida di bronzo', sex: 'f', h: .98, fat: .05, skin: 0x7a6a3a, out: 'druid', oc: 0x5a8a3a, oc2: 0x4a3a20, eyeC: 0x80ff80, core: 0x80ff80, ant: 1 },
        { name: 'Guardiana di ferro', sex: 'f', h: 1.03, fat: .2, mus: 1, skin: 0x6a7480, out: 'guardian', oc: 0x2a4a8a, oc2: 0xd0d4dc, eyeC: 0x40c0ff, core: 0x40c0ff, ant: 0 }
      ]
    }
  };
  /* tipo di testa, viso e dettagli per razza */
  const HEADS = { fungril: 'fungril', galapa: 'galapa', human: 'human', elf: 'human', dwarf: 'human', halfling: 'human', goblin: 'human', orc: 'human', giant: 'human', infernis: 'human', faerie: 'human', faun: 'human', firbolg: 'firbolg', katari: 'katari', drakona: 'drakona', ribbit: 'ribbit', clank: 'clank' };
  const FACES = {
    human: { ear: 'round' }, elf: { ear: 'elf', jaw: .85, nose: .9, eyeS: 1.12, tilt: .18, chin: .9 },
    dwarf: { ear: 'round', nose: 1.55, brow: 1.5, jaw: 1.15, cheek: 1 }, halfling: { ear: 'elfS', cheek: 1.2, nose: .8, eyeS: 1.15, jaw: .95 },
    goblin: { ear: 'goblin', nose: 1.8, jaw: .9, eyeS: 1.35, tilt: .25, brow: 1.2 }, orc: { ear: 'orc', jaw: 1.4, brow: 1.4, nose: .95, cheek: .6 },
    giant: { ear: 'round', jaw: 1.2, brow: 1.5, nose: 1.2, chin: 1.2 }, infernis: { ear: 'elfS', jaw: .95, nose: .95, tilt: .15 },
    faerie: { ear: 'elf', eyeS: 1.7, jaw: .72, nose: .55, tilt: .12, chin: .8 }, faun: { ear: 'goat', jaw: .95, nose: .95, tilt: .1 }
  };
  const FOOT = { fungril: 'slipper', galapa: 'claw', faun: 'hoof', katari: 'paw', ribbit: 'pad', clank: 'metal', drakona: 'talon', goblin: 'shoe', orc: 'shoe', infernis: 'shoe' };
  Object.keys(RACES).forEach(k => { const R = RACES[k]; R.id = k; R.head = HEADS[k]; R.face = FACES[k]; R.foot = FOOT[k] || 'shoe'; });
  RACES.fungril.nobust = 1; RACES.clank.nobust = 1; RACES.faun.legFur = 1; RACES.katari.legFur = 1; RACES.dwarf.hairy = 1;
  RACES.infernis.tailK = 'devil'; RACES.faun.tailK = 'goat'; RACES.katari.tailK = 'cat'; RACES.drakona.tailK = 'lizard';
  RACES.galapa.hood = false; RACES.fungril.height = 1.3; RACES.galapa.height = 1.3;

  /* ---------------------------------------------------------------- costruttore */
  function build(T, spec) {
    spec = spec || {};
    const R = RACES[spec.race || 'fungril'], V = Object.assign({}, R.V[(spec.variant | 0) % 10], spec.override || {});
    const col = Object.assign({ outfit: 0x7a5a3a, outfit2: 0x4a3a28, cloak: 0x6a2a2a, metal: 0xa8b0b8, wood: 0x6a4a2a }, spec.c || {});
    const skin = spec.skin != null ? spec.skin : (V.skin != null ? V.skin : R.skin), fem = V.sex === 'f';
    const matCache = {}, MT = (c, o) => { const k = c + JSON.stringify(o || {}); return matCache[k] || (matCache[k] = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .85, metalness: 0 }, o || {}))); };
    const METAL = (c) => MT(c, { roughness: .35, metalness: .7 });
    const root = new T.Group(), parts = {};
    const grp = (par, x, y, z) => { const g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); par.add(g); return g; };
    const S = (g, r, x, y, z, m, sx, sy, sz) => { const o = new T.Mesh(new T.SphereGeometry(r, 16, 12), m); o.position.set(x, y, z); o.scale.set(sx || 1, sy || 1, sz || 1); g.add(o); return o; };
    const B = (g, w, h, d, x, y, z, m, rx, ry, rz) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); g.add(o); return o; };
    const CY = (g, rt, rb, h, x, y, z, m, seg) => { const o = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 14), m); o.position.set(x, y, z); g.add(o); return o; };
    const CO = (g, r, h, x, y, z, m, rx, ry, rz, seg) => { const o = new T.Mesh(new T.LatheGeometry([new T.Vector2(r, -h / 2), new T.Vector2(.002, h / 2)], seg || 8), m); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); g.add(o); return o; };
    /* orienta un oggetto con asse +y lungo la direzione (dx,dy,dz) */
    const ORI = (o, dx, dy, dz) => { const l = Math.hypot(dx, dy, dz) || 1; o.rotation.set(Math.atan2(dz / l, dy / l), 0, -Math.asin(dx / l)); };
    const SEG = (g, a, b, r0, r1, m, sph) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz), p = grp(g, a[0], a[1], a[2]); ORI(p, dx, dy, dz); const o = new T.Mesh(new T.CylinderGeometry(r1, r0, l, 10), m); o.position.y = l / 2; p.add(o); if (sph !== false) S(g, r0, a[0], a[1], a[2], m); return p; };
    const LIMB = (g, r0, r1, L, m) => { const o = new T.Mesh(new T.CylinderGeometry(r0, r1, L, 12), m); o.position.y = -L / 2; g.add(o); return o; };

    /* ---------- strumenti per superfici lisce ---------- */
    const V2 = (x, y) => new T.Vector2(x, y);
    const spl = (pts, n) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(j => .5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); } } out.push(pts[pts.length - 1]); return out; };
    /* solido di rotazione liscio: pts = [[raggio, y], ...] con y crescente */
    const LA = (g, pts, m, x, y, z, sz, seg) => { const o = new T.Mesh(new T.LatheGeometry(spl(pts, 4).map(p => V2(Math.max(.002, p[0]), p[1])), seg || 24), m); o.position.set(x || 0, y || 0, z || 0); o.scale.z = sz || 1; g.add(o); return o; };
    const ES = (a, b, c, dx, dy, dz) => { const k = 1 / Math.sqrt((dx / a) * (dx / a) + (dy / b) * (dy / b) + (dz / c) * (dz / c)); return [dx * k, dy * k, dz * k]; };   /* punto sulla superficie di un ellissoide */
    const OPEN = (c, o) => MT(c, Object.assign({ roughness: .8, side: T.DoubleSide || 2 }, o || {}));
    /* solido di rotazione parziale (phi0 = inizio, phiL = ampiezza; fronte = 0, dietro = PI) */
    const LAp = (g, pts, m, x, y, z, sz, seg, phi0, phiL) => { const o = new T.Mesh(new T.LatheGeometry(spl(pts, 4).map(p => V2(Math.max(.002, p[0]), p[1])), seg || 24, phi0, phiL), m); o.position.set(x || 0, y || 0, z || 0); o.scale.z = sz || 1; g.add(o); return o; };
    /* punta/corno/artiglio liscio: base a (x,y,z), lunghezza h verso la direzione (dx,dy,dz) */
    const CN = (g, r, h, x, y, z, m, dx, dy, dz, seg) => { const o = new T.Mesh(new T.LatheGeometry([V2(r, 0), V2(r * .82, h * .22), V2(r * .52, h * .58), V2(.002, h)], seg || 8), m); o.position.set(x, y, z); ORI(o, dx || 0, dy == null ? 1 : dy, dz || 0); g.add(o); return o; };
    /* catena affusolata di segmenti lungo i punti pts (r0 -> r1) */
    const CH = (g, pts, r0, r1, m, sph) => { for (let i = 0; i < pts.length - 1; i++) { const t0 = i / (pts.length - 1), t1 = (i + 1) / (pts.length - 1); SEG(g, pts[i], pts[i + 1], r0 + (r1 - r0) * t0, r0 + (r1 - r0) * t1, m, sph !== false); } };
    const GLOW = (c, k) => MT(c, { emissive: c, emissiveIntensity: k || .8, roughness: .3 });
    const GL = (c, k) => OPEN(c, { emissive: c, emissiveIntensity: k || .8, transparent: true, opacity: .9 });

    const sk = R.metal ? METAL(skin) : MT(skin), skD = R.metal ? METAL(shade(skin, .78)) : MT(shade(skin, .78)), skL = R.metal ? METAL(shade(skin, 1.12)) : MT(shade(skin, 1.12)), dark = MT(0x1c1414), white = MT(0xfbf8f2, { roughness: .4 });
    /* ---------- vestito scelto (calcolato subito perche' serve anche ai piedi) ---------- */
    const STY = { bard: 'tunic', assassin: 'leather', druid: 'tunic', guardian: 'plate', ranger: 'leather', rogue: 'leather', seraph: 'tunic', sorcerer: 'robe', warlock: 'robe', warrior: 'chain', wizard: 'robe', witch: 'robe', brawler: 'wrap' };
    const sel = spec.outfit != null && spec.outfit !== 'auto' ? spec.outfit : (V.out || 'none');
    const style = STY[sel] ? sel : null;
    const outfit = (style && fem && ['bard', 'druid', 'rogue', 'ranger', 'warrior', 'assassin', 'sorcerer', 'warlock', 'wizard', 'witch'].includes(style)) ? 'corset' : (style === 'seraph' ? 'plate' : (STY[sel] || sel));
    const colO = spec.c && spec.c.outfit != null ? spec.c.outfit : (V.oc != null ? V.oc : col.outfit), colO2 = spec.c && spec.c.outfit2 != null ? spec.c.outfit2 : (V.oc2 != null ? V.oc2 : col.outfit2);
    const isF = R.head === 'fungril', isG = R.head === 'galapa';
    const topCover = (R.hood && !isF && ['assassin', 'rogue', 'ranger', 'warlock'].includes(style)) || (R.hat && !isF && ['wizard', 'witch'].includes(style));

    /* ---------- proporzioni ---------- */
    const Hn = R.height * V.h, fat = Math.max(-.3, (V.fat || 0) + (spec.fat || 0));
    const DD = Object.assign({ leg: .3, hr: .092, neck: .035, tw: .12, arm: .036, legR: .052, up: .17, lo: .15, zr: .78, wm: 1.05 }, R.dim || {});
    let H = Hn; const D = {};
    const calcD = () => {
      D.legL = H * DD.leg; D.hipY = D.legL + .04; D.torsoH = H * .3; D.chestY = D.hipY + D.torsoH * .75; D.shY = D.hipY + D.torsoH * .95;
      D.headR = H * DD.hr; D.neck = DD.neck * (H / 1.5 > .6 ? H / 1.5 : .6); D.headY = D.shY + D.neck + D.headR * .9;
      const wm = (1 + .5 * fat) * DD.wm, sxm = fem ? .9 : 1;
      D.tw = H * DD.tw * wm * sxm * (V.mus ? 1.12 : 1); D.td = D.tw * DD.zr; D.ww = D.tw * (fem ? .82 : .95) * (1 + .15 * fat); D.hw = D.tw * (fem ? 1.08 : .98);
      D.upL = H * DD.up; D.loL = H * DD.lo; D.armR = H * DD.arm * (1 + .25 * fat) * (V.mus ? 1.25 : 1); D.legR = H * DD.legR * (1 + .25 * fat);
      D.hipX = D.hw * .5; D.shX = D.tw * .98 + D.armR * .55; D.zr = D.td / D.tw;
    };
    for (let it = 0; it < 4; it++) { calcD(); const top = D.headY + D.headR * 1.04; H *= Hn / top; } calcD();
    const stoop = V.stoop || 0, TH = D.torsoH;
    const neckR = D.headR * (isF ? .5 : .62);

    /* ---------- gambe ---------- */
    const hips = grp(root, 0, D.hipY, 0);
    const furM = V.fur != null ? MT(V.fur, { roughness: .95 }) : sk, legM = R.legFur ? furM : sk;
    const bareFoot = outfit === 'none', bootM = OPEN(mix(V.oc2 != null ? V.oc2 : 0x3a2a1a, 0x2a1a10, .45), { roughness: .7 });
    const rh = D.legR * 1.15, rk = D.legR * .72, rc = D.legR * .82, ra = D.legR * .55, Lt = D.legL * .52, Ls = D.legL * .5;
    [-1, 1].forEach(q => {
      const lg = grp(hips, q * D.hipX, 0, 0);
      LA(lg, [[rk, -Lt], [(rk + rh) / 2 * 1.04, -Lt * .5], [rh, -Lt * .12], [rh * .92, .03]], legM, 0, 0, 0, 1);
      const kn = grp(lg, 0, -Lt, 0); S(kn, rk, 0, 0, 0, legM);
      LA(kn, [[ra, -Ls], [ra * 1.1, -Ls * .8], [rc, -Ls * .38], [rk * 1.02, 0]], legM, 0, 0, 0, 1);
      const ft = grp(kn, 0, -Ls, 0), lr = D.legR, kind = R.foot;
      if (kind === 'slipper') { S(ft, lr * 1.0, 0, -.01, lr * .55, skL, 1.0, .5, 1.8); }
      else if (kind === 'claw') { S(ft, lr * .85, 0, -.01, lr * .6, skD, 1.1, .55, 1.9); [-1, 0, 1].forEach(k => CO(ft, lr * .2, lr * .55, k * lr * .42, -.02, lr * 1.75, MT(0xe8e0c0), PI / 2, 0, 0, 6)); }
      else if (kind === 'hoof') { S(ft, lr * .8, 0, -.02, lr * .4, MT(0x2a2018, { roughness: .4 }), 1, .6, 1.4); }
      else if (kind === 'paw') { S(ft, lr * .95, 0, -.012, lr * .7, legM, 1.0, .55, 1.7); [-1, 0, 1].forEach(k => S(ft, lr * .3, k * lr * .42, -.02, lr * 1.55, legM, 1, .8, 1)); }
      else if (kind === 'pad') { S(ft, lr * .8, 0, -.012, lr * .8, sk, 1.15, .45, 1.9); [-1, 0, 1].forEach(k => { SEG(ft, [k * lr * .5, -.012, lr * 1.2], [k * lr * .75, -.016, lr * 2.2], lr * .28, lr * .26, sk, false); S(ft, lr * .36, k * lr * .78, -.014, lr * 2.3, MT(V.belly != null ? V.belly : 0xe8f0b0), 1, .45, 1); }); }
      else if (kind === 'metal') { B(ft, lr * 2.0, lr * .9, lr * 3.4, 0, -.01, lr * .9, sk); B(ft, lr * 1.5, lr * .3, lr * 1.2, 0, -.01 - lr * .35, lr * 2.2, skD); }
      else if (kind === 'talon') { S(ft, lr * .8, 0, -.01, lr * .6, skD, 1.0, .55, 1.8); [-1, 0, 1].forEach(k => { S(ft, lr * .26, k * lr * .45, -.015, lr * 1.6, skD, 1, .8, 1.4); CN(ft, lr * .16, lr * .7, k * lr * .45, -.016, lr * 2.0, MT(0xe8dcc0), 0, -.3, 1, 5); }); }
      else { /* scarpa / stivale */
        S(ft, lr * .95, 0, -.012, lr * .62, bareFoot ? sk : bootM, 1.0, .58, 1.95);
        if (!bareFoot) { if (fem) { LA(kn, [[ra * 1.26, -Ls * .98], [ra * 1.34, -Ls * .62], [rc * 1.22, -Ls * .3], [rk * 1.2, -Ls * .02], [rk * 1.26, .0]], bootM, 0, 0, 0, 1); if (style === 'druid') LA(kn, [[rk * 1.32, -Ls * .12], [rk * 1.42, -Ls * .06], [rk * 1.32, .02]], MT(0xe0d4b8, { roughness: 1 }), 0, 0, 0, 1); } else LA(kn, [[ra * 1.26, -Ls * .98], [ra * 1.34, -Ls * .62], [rc * 1.2, -Ls * .34], [rc * 1.28, -Ls * .3]], bootM, 0, 0, 0, 1); }
        if (R.feetHair && bareFoot) { for (let i = 0; i < 7; i++) S(ft, lr * .3, (i - 3) * lr * .28, -.006, lr * (.4 + (i % 3) * .5), MT(V.hairC != null ? V.hairC : 0x5a3a1a), 1, .7, 1); }
      }
      if (R.feetHair && !bareFoot && kind === 'shoe') { for (let i = 0; i < 6; i++) S(ft, lr * .3, (i - 2.5) * lr * .3, -.004, lr * (1.8 + (i % 2) * .15), MT(V.hairC != null ? V.hairC : 0x5a3a1a), 1, .8, 1); }
      if (R.metal) { LA(lg, [[rk * 1.18, -Lt * .02], [rk * 1.18, Lt * .02]], skD, 0, 0, 0, 1); LA(kn, [[rk * 1.2, -.01], [rk * 1.2, .012]], skD, 0, 0, 0, 1); }
      parts[q > 0 ? 'legR' : 'legL'] = lg; parts[q > 0 ? 'shinR' : 'shinL'] = kn;
    });

    /* ---------- busto: un unico solido liscio ---------- */
    const torso = grp(root, 0, D.hipY, 0); parts.torso = torso; torso.rotation.x = stoop * .4;
    const tp = (off, tTop, yBot) => {
      const P = [[D.hw * .9, -.08], [D.hw * 1.0, -.02], [D.hw * (fem ? 1.05 : .99), TH * .1], [D.ww * 1.0, TH * .33], [(D.ww + D.tw) / 2 * 1.0, TH * .54], [D.tw * 1.0, TH * .76], [D.tw * .94, TH * .9], [D.tw * .62, TH * 1.0], [neckR * 1.7, TH * 1.05], [neckR * 1.2, TH * 1.1]];
      let out = P.filter(p => p[1] <= (tTop == null ? 9 : tTop * TH) + 1e-6).map(p => [p[0] + off, p[1]]); if (yBot != null) out = out.filter(p => p[1] >= yBot).map(p => p);
      return out;
    };
    LA(torso, tp(0), sk, 0, 0, 0, D.zr);
    if (fem && !R.nobust) { [-1, 1].forEach(q => S(torso, D.tw * .3, q * D.tw * .4, TH * .7, D.td * .62, sk, 1, 1, .8)); }
    if (V.bumps) { let sd = 7; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < V.bumps; i++) { const a = rn() * 4 - 2, y = TH * (.15 + rn() * .6); S(torso, .01 + rn() * .008, Math.sin(a) * D.tw * .95, y, Math.cos(a) * D.td * .98, skD, 1, 1, .55); } }

    /* ---------- testa ---------- */
    const neck = grp(torso, 0, TH * 1.0, 0); LA(neck, [[neckR * 1.15, -.02], [neckR, .02], [neckR * .95, D.neck + .03]], sk, 0, 0, 0, 1); parts.neck = neck;
    const head = grp(neck, 0, D.neck + D.headR * .8, 0); parts.head = head; head.rotation.x = stoop * .35;
    const hr = D.headR;
    const eyeOn = (q, c, rad, dir, er, ec, flat) => { const p = ES(rad[0], rad[1], rad[2], q * dir[0], dir[1], dir[2]), x = c[0] + p[0], y = c[1] + p[1], z = c[2] + p[2], n = [q * dir[0] / rad[0], dir[1] / rad[1], dir[2] / rad[2]], nl = Math.hypot(n[0], n[1], n[2]);
      const e1 = S(head, er, x, y, z, white, 1, 1.15, .55); const e2 = S(head, er * .62, x + n[0] / nl * er * .35, y + n[1] / nl * er * .35, z + n[2] / nl * er * .35, MT(ec || 0x2a1a10, V.glow ? { emissive: ec || 0x2a1a10, emissiveIntensity: .9, roughness: .2 } : { roughness: .2 }), 1, 1.15, .6); S(head, er * .2, x + n[0] / nl * er * .6 + er * .15, y + n[1] / nl * er * .6 + er * .25, z + n[2] / nl * er * .6, white, 1, 1, .6); return [x, y, z]; };
    const lash = (q, p, er) => { for (let i = 0; i < 3; i++) SEG(head, [p[0] + q * er * .6, p[1] + er * .5, p[2] + er * .2], [p[0] + q * er * (1.1 + i * .2), p[1] + er * (.8 + i * .4), p[2] + er * .25], .004, .002, dark, false); };
    if (R.head === 'fungril') {
      /* FUNGRIL: testina ovale, occhi piccoli e scuri; cappello grande che scende sulla fronte; anello al collo */
      const rad = [hr * .95, hr * 1.1, hr * .92];
      S(head, hr, 0, 0, 0, sk, .95, 1.1, .92); S(head, hr * .5, 0, -hr * .5, hr * .28, skL, 1, .75, .8);
      S(head, hr * .1, 0, -hr * .12, hr * .88, skL, 1, .9, .8);                                      /* nasino */
      [-1, 1].forEach(q => { const p = eyeOn(q, [0, 0, 0], rad, [.42, -.04, .88], hr * .13 * V.eye, V.eyeC); if (V.lash) lash(q, p, hr * .13 * V.eye); const c = ES(rad[0], rad[1], rad[2], q * .62, -.32, .72); S(head, hr * .13, c[0], c[1], c[2] * .98, MT(0xe89a8a), 1, 1, .3); });
      B(head, hr * .24, hr * .03, hr * .05, 0, -hr * .45, hr * .8, MT(0x6a3a30));
      /* cappello */
      const cap = grp(head, 0, hr * .42, 0); parts.cap = cap; const capR = hr * 3.1 * V.capS, cc = MT(V.capC, { roughness: .55 }), cc2 = MT(V.capC2 || mix(V.capC, 0xffffff, .25), { roughness: .6 }), under = MT(mix(V.capC, 0xf4ead0, .72));
      let ap = .6, R0 = capR;
      const hemi = (r, sy, m) => { const o = new T.Mesh(new T.SphereGeometry(r, 28, 14, 0, PI * 2, 0, PI / 2), m); o.scale.set(1, sy, 1); cap.add(o); return o; };
      if (V.cap === 'dome') { hemi(capR, .7, cc); ap = .7; }
      else if (V.cap === 'parasol') { R0 = capR * 1.25; hemi(R0, .3, cc); ap = .3; const r = new T.Mesh(new T.TorusGeometry(R0 * .99, R0 * .018, 6, 36), cc2); r.rotation.x = PI / 2; r.position.y = -.002; cap.add(r); S(cap, R0 * .06, 0, R0 * .3, 0, cc2, 1, .8, 1); }
      else if (V.cap === 'flat') { R0 = capR * 1.15; hemi(R0, .42, cc); ap = .42; const r = new T.Mesh(new T.TorusGeometry(R0 * .97, R0 * .06, 8, 36), cc2); r.rotation.x = PI / 2; r.position.y = .0; cap.add(r); }
      else if (V.cap === 'ruffled') { R0 = capR * 1.1; hemi(R0, .5, cc); ap = .5; for (let i = 0; i < 22; i++) { const a = i / 22 * PI * 2, w = .75 + .25 * Math.sin(i * 2.1); S(cap, R0 * .17, Math.cos(a) * R0 * .96, -.01 + .02 * Math.sin(i * 1.7), Math.sin(a) * R0 * .96, cc2, 1.3, .55, 1.3 * w); } }
      else if (V.cap === 'morel') { R0 = capR * .62; hemi(R0, 1.9, cc); ap = 1.9; let sd = 3; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 34; i++) { const lat = .12 + rn() * 1.25, lon = rn() * PI * 2, nx = Math.sin(lat) * Math.cos(lon), ny = Math.cos(lat), nz = Math.sin(lat) * Math.sin(lon); const p = S(cap, R0 * (.1 + rn() * .06), nx * R0 * .97, ny * R0 * 1.9 * .97, nz * R0 * .97, MT(shade(V.capC, .5)), 1, .5, 1); ORI(p, nx, ny / 1.9, nz); } }
      else if (V.cap === 'witch') { R0 = capR * 1.25; const br = new T.Mesh(new T.CylinderGeometry(R0, R0 * 1.02, .018, 36), cc); br.position.y = .0; cap.add(br); const cn = CO(cap, R0 * .5, R0 * 1.15, 0, R0 * .58, -R0 * .04, cc, -.12, 0, 0, 24); const bd = new T.Mesh(new T.CylinderGeometry(R0 * .51, R0 * .52, R0 * .12, 24), cc2); bd.position.y = R0 * .08; cap.add(bd); CO(cap, R0 * .11, R0 * .4, 0, R0 * 1.3, -R0 * .12, cc, -.55, 0, 0, 12); ap = 0; }
      /* lamelle sotto il cappello */
      const rimR = (V.cap === 'witch' || V.cap === 'morel') ? R0 : R0 * .98;
      if (V.cap !== 'witch' && V.cap !== 'morel') { CY(cap, rimR, rimR, .006, 0, -.004, 0, under, 32); if (V.gills) for (let i = 0; i < 44; i++) { const a = i / 44 * PI * 2; B(cap, rimR * .85, .008, .004, Math.cos(a) * rimR * .45, -.011, Math.sin(a) * rimR * .45, MT(shade(mix(V.capC, 0xf0e0c0, .55), .8)), 0, -a, 0); } }
      /* pois o squame sulla calotta */
      if (V.spots && ap > 0) { let sd = 11; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647, sm = MT(V.spC || 0xf2e8d0, { roughness: .5 }); for (let i = 0; i < V.spots; i++) { const lat = .12 + rn() * 1.15, lon = rn() * PI * 2, nx = Math.sin(lat) * Math.cos(lon), ny = Math.cos(lat), nz = Math.sin(lat) * Math.sin(lon), r = R0 * (V.scales ? .06 + rn() * .05 : .05 + rn() * .05); const p = S(cap, r, nx * R0, ny * R0 * ap, nz * R0, sm, V.scales ? 1.6 : 1, .3, V.scales ? 1.0 : 1); ORI(p, nx, ny / ap, nz); } }
      else if (V.spots && V.cap === 'witch') { let sd = 13; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647, sm = MT(V.spC, { emissive: V.spC, emissiveIntensity: .35 }); for (let i = 0; i < V.spots; i++) { const ang = rn() * PI * 2, h = .1 + rn() * .8, rr = R0 * .5 * (1 - h) * 1.0; S(cap, R0 * .035, Math.cos(ang) * rr, R0 * .58 - R0 * .575 + h * R0 * 1.15, Math.sin(ang) * rr - R0 * .04 * h, sm, 1, 1, 1); } }
      /* velo di micelio: fili che scendono dal bordo, tranne davanti al viso */
      if (V.veil) { const vm = MT(mix(V.capC, 0xf4f0e4, .6)); for (let i = 0; i < 26; i++) { const a = PI * .62 + i / 25 * (PI * 2 - PI * 1.24), x = Math.cos(a), z = Math.sin(a); SEG(cap, [x * R0 * .96, -.01, z * R0 * .96], [x * R0 * 1.02, -.28 - (i % 4) * .035, z * R0 * 1.02], .004, .003, vm, false); } }
      if (V.beard) { for (let i = 0; i < 11; i++) { const a = -.9 + i * .18; SEG(head, [Math.sin(a) * hr * .5, -hr * .6, hr * .75], [Math.sin(a) * hr * .6, -hr * 1.9 - (i % 3) * hr * .2, hr * .85], hr * .08, hr * .015, MT(0xf4f0e4), false); } }
      /* anello al collo */
      if (V.ring) { const rg = new T.Mesh(new T.CylinderGeometry(hr * .6, hr * 1.25, hr * .45, 20, 1, true), MT(mix(skin, 0xffffff, .35), { side: T.DoubleSide || 2 })); rg.position.set(0, -hr * 1.05, 0); head.add(rg); }
    } else if (R.head === 'galapa') {
      /* GALAPA: testa tondeggiante, muso a ellissoide, occhi sulla superficie, sopracciglia forti */
      const rad = [hr, hr * .95, hr * 1.05], hc = [0, 0, -hr * .05], k = V.snout;
      S(head, hr, 0, 0, -hr * .05, sk, 1, .95, 1.05);
      const tip = hr * (1.05 + .5 * k), back = hr * .1, cz = (tip + back) / 2, c = (tip - back) / 2, a = hr * .5, b = hr * .4, cy = -hr * .22;
      S(head, a, 0, cy, cz, sk, 1, b / a, c / a);                                                     /* muso superiore */
      S(head, a * .9, 0, cy - b * .75, cz - c * .08, skL, 1, (b * .55) / (a * .9), c * .9 / (a * .9)); /* mascella chiara */
      B(head, a * 1.5, hr * .028, c * 1.55, 0, cy - b * .32, cz - c * .02, MT(0x2a1a1a));               /* linea della bocca */
      [-1, 1].forEach(q => { const p = ES(a, b, c, q * .28, .95, .78); S(head, hr * .045, p[0], cy + p[1] * .98, cz + p[2], dark, 1, .7, 1.3); });   /* narici sul muso */
      if (V.beak) CO(head, hr * .24, hr * .45, 0, cy, tip - hr * .08, MT(0xd8c070, { roughness: .4 }), PI / 2, 0, 0, 5);
      [-1, 1].forEach(q => { const p = eyeOn(q, hc, rad, [.66, .34, .66], hr * .2, 0x3a2a10); const br = S(head, hr * .24, p[0], p[1] + hr * .17 * V.brow, p[2] + hr * .02, skD, 1.35, .5 + .1 * V.brow, .95); br.rotation.z = -q * .22; if (V.lash) lash(q, p, hr * .2); });
    } else {
      /* ====== TESTE DELLE ALTRE RAZZE ====== */
      const kind = R.head, fc = Object.assign({ jaw: 1, nose: 1, brow: 1, eyeS: 1, ear: 'round', cheek: 0, chin: 1, tilt: 0 }, R.face || {});
      const hairOK = V.hair && V.hair !== 'bald' && V.hair !== 'none', hairM = OPEN(V.hairC != null ? V.hairC : 0x3a2a1a, { roughness: .75 }), hairS = MT(V.hairC != null ? V.hairC : 0x3a2a1a, { roughness: .75 });
      const bellyM = MT(V.belly != null ? V.belly : mix(skin, 0xffffff, .4)), ivory = MT(0xece4cc, { roughness: .4 }), mouthC = MT(0x6a2a2a), lipC = MT(fem ? 0xb8505e : mix(skin, 0x7a3030, .45));
      const rad0 = [hr * .94, hr * 1.04, hr * 1.0];
      /* decalcomania sulla superficie dell'ellissoide (per macchie e strisce) */
      const decal = (rad, c, dir, w, hgt, d, m) => { const p = ES(rad[0], rad[1], rad[2], dir[0], dir[1], dir[2]), n = [p[0] / rad[0] / rad[0], p[1] / rad[1] / rad[1], p[2] / rad[2] / rad[2]], o = S(head, 1, c[0] + p[0] * 1.0, c[1] + p[1], c[2] + p[2], m, w, d * hr * .12, hgt); ORI(o, n[0], n[1], n[2]); return o; };
      const earOn = (type, q) => {
        const x = q * rad0[0] * .96;
        if (type === 'round') { S(head, hr * .2, x, -hr * .08, -hr * .06, sk, .5, 1, .8); S(head, hr * .11, x * 1.05, -hr * .08, -hr * .02, skD, .4, .9, .7); }
        else if (type === 'elf') { const e = CN(head, hr * .2, hr * 1.05, x, hr * .02, -hr * .05, sk, q * 1, .5, -.35, 8); e.scale.z = .4; }
        else if (type === 'elfS') { const e = CN(head, hr * .19, hr * .55, x, hr * .0, -hr * .05, sk, q * 1, .55, -.3, 8); e.scale.z = .45; }
        else if (type === 'goblin') { const e = CN(head, hr * .34, hr * 1.7, x, hr * .02, -hr * .05, sk, q * 1, .28, -.2, 8); e.scale.z = .3; const e2 = CN(head, hr * .2, hr * 1.2, x * 1.03, hr * .0, -hr * .02, skD, q * 1, .28, -.2, 8); e2.scale.z = .15; }
        else if (type === 'orc') { const e = CN(head, hr * .17, hr * .6, x, hr * .06, -hr * .08, sk, q * .8, 1, -.3, 8); e.scale.z = .5; }
        else if (type === 'goat') { const e = CN(head, hr * .22, hr * .95, x, hr * .1, -hr * .08, sk, q * 1, .08, -.2, 8); e.scale.z = .3; CN(head, hr * .12, hr * .6, x * 1.02, hr * .1, -hr * .05, MT(0xd8a0a0), q * 1, .08, -.2, 8).scale.z = .2; }
        else if (type === 'floppy') { const e = CN(head, hr * .32, hr * 1.2, x * .98, hr * .45, -hr * .1, sk, q * .55, -1, -.15, 8); e.scale.z = .35; }
        else if (type === 'floppyF') { const e = CN(head, hr * .36, hr * 1.3, x * .98, hr * .3, -hr * .1, sk, q * .95, -.45, -.15, 8); e.scale.z = .3; CN(head, hr * .22, hr * .9, x, hr * .28, -hr * .06, MT(0xd8a0a8), q * .95, -.45, -.15, 8).scale.z = .2; }
        else if (type === 'cat') { const e = CN(head, hr * .36, hr * .9, q * hr * .58, hr * .78, hr * .02, sk, q * .3, 1, -.12, 7); e.scale.z = .5; const e2 = CN(head, hr * .24, hr * .6, q * hr * .58, hr * .8, hr * .1, MT(0xe0a0a0), q * .3, 1, -.12, 7); e2.scale.z = .3; }
      };
      const eyeMat = V.eyeC != null ? V.eyeC : 0x2a1a10;
      const hornOn = (k, sc) => {
        if (!k || k === 'none') return; const hm = MT(0xd8cdb0, { roughness: .45 }), s = hr * (sc || 1), P = {
          back: [[.35, .8, .1], [.45, 1.35, -.2], [.4, 1.55, -.75], [.3, 1.5, -1.25]], ram: [[.7, .65, .0], [1.15, .95, .05], [1.4, .4, .1], [1.25, -.1, .25], [.95, .05, .4]],
          goat: [[.3, .9, 0], [.36, 1.6, -.1], [.2, 2.25, -.45]], bull: [[.85, .55, 0], [1.3, .75, 0], [1.6, 1.2, 0], [1.55, 1.75, .05]], small: [[.35, .9, .15], [.4, 1.25, .12], [.4, 1.5, .08]]
        }[k]; if (!P) return;
        [-1, 1].forEach(q => CH(head, P.map(p => [q * p[0] * s, p[1] * s, p[2] * s]), s * (k === 'small' ? .13 : .17), s * .025, hm));
      };
      const hairOn = (st) => {
        if (topCover && ['mohawk', 'wild', 'curly', 'bun', 'ponytail', 'braid'].includes(st)) st = 'short';
        if (!st || st === 'bald' || st === 'none') return;
        const cap = (th, tilt, big) => { const o = new T.Mesh(new T.SphereGeometry(hr * (big || 1.07), 22, 14, 0, PI * 2, 0, th), hairM); o.position.set(0, hr * .05, -hr * .05); o.scale.set(.99, 1.05, 1.06); o.rotation.x = tilt; head.add(o); return o; };
        if (st === 'mohawk') { for (let t = -1.35; t <= 1.4; t += .27) { const d = [0, Math.cos(t), Math.sin(t)]; CN(head, hr * .15, hr * .55 * (1 - Math.abs(t) * .18), 0, d[1] * hr * .98, d[2] * hr * .98, hairS, 0, d[1], d[2], 6); } return; }
        if (st === 'short') cap(1.55, -.5); else if (st === 'long') { cap(1.55, -.5); LAp(head, [[hr * 1.22, -hr * 3.1], [hr * 1.16, -hr * 2.2], [hr * 1.13, -hr * 1.2], [hr * 1.09, -hr * .3], [hr * 1.06, hr * .35]], hairM, 0, 0, 0, 1, 22, PI * .5 - .25, PI + .5); }
        else if (st === 'ponytail') { cap(1.55, -.5); CH(head, [[0, hr * .3, -hr * .98], [0, -hr * .1, -hr * 1.5], [0, -hr * 1.1, -hr * 1.8], [0, -hr * 2.3, -hr * 1.8], [0, -hr * 3.0, -hr * 1.6]], hr * .24, hr * .05, hairS); S(head, hr * .1, 0, hr * .1, -hr * 1.2, MT(0xd4af37), 1, 1, 1); }
        else if (st === 'bun') { cap(1.55, -.5); S(head, hr * .4, 0, hr * .98, -hr * .4, hairS); S(head, hr * .1, 0, hr * .62, -hr * .3, MT(0xd4af37)); }
        else if (st === 'braid') { cap(1.55, -.5); for (let i = 0; i < 11; i++) S(head, hr * (.19 - i * .006), hr * (.5 + Math.sin(i * 1.1) * .07), -hr * (.15 + i * .27), -hr * (.85 + i * .04), hairS, 1, .8, 1); }
        else if (st === 'curly') { cap(1.55, -.5, 1.0); let sd = 9; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 30; i++) { const lat = .15 + rn() * 1.45, lon = rn() * PI * 2, d = [Math.sin(lat) * Math.cos(lon), Math.cos(lat), Math.sin(lat) * Math.sin(lon)]; if (d[2] > .35 && d[1] < .6) continue; S(head, hr * (.2 + rn() * .08), d[0] * hr * 1.0, d[1] * hr * 1.0 + hr * .08, d[2] * hr * 1.0 - hr * .05, hairS); } }
        else if (st === 'wild') { cap(1.5, -.45); let sd = 4; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 16; i++) { const lat = .2 + rn() * 1.35, lon = rn() * PI * 2, d = [Math.sin(lat) * Math.cos(lon), Math.cos(lat), Math.sin(lat) * Math.sin(lon)]; if (d[2] > .5) continue; CN(head, hr * .2, hr * (.7 + rn() * .6), d[0] * hr * .95, d[1] * hr * .95, d[2] * hr * .95, hairS, d[0], d[1] + .3, d[2] - .3, 6); } }
      };
      const beardOn = (st, jc, jr) => {
        if (!st || st === 'none') return;
        if (st === 'short') { S(head, hr * .6, 0, -hr * .84, hr * .24, hairS, 1, .42, 1.02); }
        else if (st === 'full' || st === 'braids') { S(head, hr * .64, 0, -hr * .86, hr * .22, hairS, 1, .5, 1.04); S(head, hr * .5, 0, -hr * 1.6, hr * .5, hairS, .95, 1.5, .62); if (st === 'braids') { [-1, 1].forEach(q => { CH(head, [[q * hr * .2, -hr * 1.9, hr * .85], [q * hr * .25, -hr * 2.5, hr * .95], [q * hr * .2, -hr * 3.1, hr * .9]], hr * .12, hr * .06, hairS); S(head, hr * .09, q * hr * .2, -hr * 3.15, hr * .9, MT(0xd4af37)); }); } }
        else if (st === 'goatee') { S(head, hr * .2, 0, -hr * 1.0, hr * .52, hairS, .85, 1.4, .8); CN(head, hr * .16, hr * .6, 0, -hr * 1.2, hr * .55, hairS, 0, -1, .2, 6); }
        if (st !== 'goatee') [-1, 1].forEach(q => S(head, hr * .15, q * hr * .15, -hr * .34, hr * .93, hairS, 1.2, .6, .7));
      };
      const fangsOn = (len, up) => { const p = ES(hr * .6, hr * .55, hr * .62, 0, .08 * hr, 1); [-1, 1].forEach(q => CN(head, hr * .065 * (up > 1 ? 1.25 : 1), hr * .42 * len, q * hr * .27, -hr * .54, hr * .22 + p[2] - hr * .02, ivory, q * .12, 1, .35, 6)); };
      const glowEye = V.glow ? { emissive: eyeMat, emissiveIntensity: .9, roughness: .2 } : null;

      if (kind === 'human') {
        const jaw = fc.jaw * (fem ? .9 : 1), jc = [0, -hr * .5, hr * .22], jr = [hr * .6 * jaw, hr * .55, hr * .62];
        S(head, hr, 0, 0, 0, sk, .94, 1.04, 1.0);
        S(head, jr[0], jc[0], jc[1], jc[2], sk, 1, jr[1] / jr[0], jr[2] / jr[0]);
        [-1, 1].forEach(q => S(head, hr * .22 * (1 + fc.cheek * .5), q * hr * .5, -hr * .28, hr * .6, sk, 1, 1, .9));
        S(head, hr * .17 * fc.chin, 0, -hr * .98, hr * .5, sk, 1.2, .8, 1);
        const nz = hr * .95;
        S(head, hr * .1 * fc.nose, 0, -hr * .02, nz - .05 * hr, skL, .9, 1.7, 1.1); S(head, hr * .13 * fc.nose, 0, -hr * .22, nz + .02 * hr * fc.nose, skL, 1, .9, 1.1);
        [-1, 1].forEach(q => S(head, hr * .07 * fc.nose, q * hr * .1 * fc.nose, -hr * .24, nz - .03 * hr, skL, 1, .8, .9));
        const er = hr * .15 * fc.eyeS * (fem ? 1.08 : 1);
        [-1, 1].forEach(q => {
          const p = eyeOn(q, [0, 0, 0], rad0, [.43 + (fc.eyeS > 1.3 ? .05 : 0), .05, .9], er, eyeMat); if (V.lash || (fem && !R.nolash)) lash(q, p, er);
          const bp = ES(rad0[0], rad0[1], rad0[2], q * .45, .32 + fc.brow * .02, .85), bm = hairOK && fc.brow < 1.2 ? hairS : skD, bo = S(head, hr * .2, bp[0], bp[1], bp[2] + hr * .02, bm, 1.4, .3 + .1 * fc.brow, .8); bo.rotation.z = -q * (fc.tilt + (fc.brow > 1.2 ? .12 : .02)); if (fc.brow > 1.15 && hairOK) { const b2 = S(head, hr * .17, bp[0], bp[1] + hr * .03, bp[2] + hr * .04, hairS, 1.4, .3, .7); b2.rotation.z = bo.rotation.z; }
          earOn(fc.ear, q);
        });
        const mp = ES(jr[0], jr[1], jr[2], 0, .09 * hr, 1), my = jc[1] + mp[1], mz = jc[2] + mp[2];
        B(head, hr * (V.tusk ? .46 : .34), hr * .035, hr * .03, 0, my, mz + .002, mouthC); S(head, hr * .1, 0, my - hr * .04, mz - hr * .01, lipC, 2.4, .55, .7);
        if (V.tusk) fangsOn(V.tusk, 1.2); if (V.fang) fangsOn(.5, 1);
        hornOn(V.horn); if (V.hair) hairOn(V.hair); beardOn(V.beard, jc, jr);
        if (R.id === 'faerie') { [-1, 1].forEach(q => { CH(head, [[q * hr * .2, hr * .92, hr * .6], [q * hr * .35, hr * 1.6, hr * .7], [q * hr * .55, hr * 2.2, hr * .55]], hr * .03, hr * .02, dark, false); S(head, hr * .07, q * hr * .55, hr * 2.2, hr * .55, GLOW(V.wc2 || 0xffe080, .9)); }); }
        if (R.id === 'infernis' && !V.horn) hornOn('small');
        if (R.id === 'faun') { }
      } else if (kind === 'firbolg') {
        S(head, hr, 0, 0, 0, sk, 1, 1.02, 1.0);
        S(head, hr * .5, 0, -hr * .4, hr * .72, sk, .88, .74, 1.3);                                       /* muso lungo */
        S(head, hr * .4, 0, -hr * .72, hr * .62, skL, .9, .55, 1.15);                                          /* mento */
        const noseM = MT(V.nose != null ? V.nose : 0x6a3a4a, { roughness: .5 });
        S(head, hr * .27, 0, -hr * .26, hr * 1.33, noseM, 1.6, .75, .5); [-1, 1].forEach(q => S(head, hr * .05, q * hr * .22, -hr * .22, hr * 1.43, dark, .8, 1.4, .5));
        B(head, hr * .55, hr * .035, hr * .03, 0, -hr * .6, hr * 1.2, mouthC);
        const er = hr * .15; [-1, 1].forEach(q => { const p = eyeOn(q, [0, 0, 0], rad0, [.68, .12, .72], er, eyeMat); if (fem) lash(q, p, er); const bp = ES(rad0[0], rad0[1], rad0[2], q * .68, .42, .6), bo = S(head, hr * .2, bp[0], bp[1], bp[2], hairOK ? hairS : skD, 1.4, .4, .8); bo.rotation.z = -q * .15; earOn('floppyF', q); });
        hornOn(V.horn, .95); if (V.hair) hairOn(V.hair);
        if (V.hair !== 'bald') { }
      } else if (kind === 'katari') {
        const mk = V.mark || 'none', mc = MT(V.markC != null ? V.markC : 0x5a3a1a, { roughness: .9 }), hs = [0, 0, 0];
        S(head, hr, 0, 0, 0, sk, 1.04, .98, .98);
        S(head, hr * .42, 0, -hr * .34, hr * .78, mk === 'mask' ? mc : bellyM, 1.15, .8, .8);               /* muso */
        S(head, hr * .24, 0, -hr * .68, hr * .6, bellyM, 1.1, .7, .8);
        [-1, 1].forEach(q => S(head, hr * .24, q * hr * .42, -hr * .3, hr * .72, mk === 'mask' ? mc : bellyM, 1, .9, .8));
        S(head, hr * .1, 0, -hr * .16, hr * 1.12, MT(0xd88a8a), 1.3, .8, .7);
        SEG(head, [0, -hr * .24, hr * 1.1], [0, -hr * .42, hr * 1.06], hr * .012, hr * .012, dark, false); [-1, 1].forEach(q => SEG(head, [0, -hr * .42, hr * 1.06], [q * hr * .16, -hr * .5, hr * 1.0], hr * .012, hr * .012, dark, false));
        const er = hr * .21, rd = [hr * 1.04, hr * .98, hr * .98];
        [-1, 1].forEach(q => { const p = eyeOn(q, [0, 0, 0], rd, [.5, .15, .86], er, eyeMat); B(head, er * .15, er * 1.3, .004, p[0] + q * er * .08, p[1], p[2] + er * .78, dark); if (fem) lash(q, p, er); earOn('cat', q);
          for (let i = 0; i < 3; i++) SEG(head, [q * hr * .35, -hr * (.34 + i * .06), hr * 1.0], [q * hr * (1.3 + i * .1), -hr * (.3 + i * .22) , hr * .85], hr * .006, hr * .004, MT(0xf0ece0), false);
          S(head, hr * .2, q * hr * .85, -hr * .35, hr * .45, sk, .8, 1, .9); });
        if (mk === 'tabby') { [-.3, 0, .3].forEach(k => decal(rd, hs, [k, 1, .55], hr * .05, hr * .2, .3, mc)); [-1, 1].forEach(q => { decal(rd, hs, [q * .75, .3, .5], hr * .2, hr * .04, .3, mc); decal(rd, hs, [q * .8, .0, .45], hr * .2, hr * .04, .3, mc); }); }
        else if (mk === 'spots') { let sd = 5; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 9; i++) decal(rd, hs, [(rn() - .5) * 1.6, .3 + rn() * .9, .3 + rn() * .5], hr * .08, hr * .08, .25, mc); }
        else if (mk === 'calico') { decal(rd, hs, [-.5, .8, .3], hr * .5, hr * .5, .3, mc); decal(rd, hs, [.6, .3, .5], hr * .3, hr * .3, .3, MT(0x3a2a20)); }
        else if (mk === 'mask') { decal(rd, hs, [0, 0, 1], hr * .55, hr * .35, .3, mc); }
        hornOn(V.horn);
      } else if (kind === 'drakona') {
        const sn = V.snout || 1.4, a = hr * .42, b = hr * .34, c = hr * .5 * sn, cz = hr * .72 + c * .55, cy = -hr * .22;
        S(head, hr * .92, 0, 0, 0, sk, 1.02, 1.0, 1.05);
        S(head, a, 0, cy, cz, sk, 1, b / a, c / a);                                                          /* muso */
        S(head, a * .95, 0, cy - b * .72, cz - c * .1, bellyM, 1, (b * .5) / (a * .95), c * .92 / (a * .95)); /* mascella */
        B(head, a * 1.9, hr * .028, c * 1.6, 0, cy - b * .3, cz - c * .02, MT(0x2a1010));
        for (let i = 0; i < 6; i++) { const z = cz - c * .8 + i * c * .3; [-1, 1].forEach(q => CN(head, hr * .035, hr * .13, q * a * .78, cy - b * .3, z, ivory, 0, -1, .05, 5)); }
        [-1, 1].forEach(q => { const p = ES(a, b, c, q * .3, .9, .8); S(head, hr * .05, p[0], cy + p[1] * .98, cz + p[2], dark, 1, .7, 1.3); S(head, hr * .13, q * hr * .52, cy + hr * .35, cz - c * .45, skD, 1, .7, 1.2); });
        const er = hr * .2; [-1, 1].forEach(q => { const p = eyeOn(q, [0, 0, 0], rad0, [.7, .32, .55], er, eyeMat); B(head, er * .14, er * 1.5, .004, p[0] + q * er * .45, p[1], p[2] + er * .62, dark); const br = S(head, hr * .24, p[0], p[1] + er * 1.0, p[2] + hr * .06, skD, 1.4, .5, 1.2); br.rotation.z = -q * .35; });
        [-3, -2, -1, 0, 1, 2, 3].forEach(i => { const ang = i * .42; CN(head, hr * .13, hr * (.95 - Math.abs(i) * .1), Math.sin(ang) * hr * .85, hr * .05, -hr * .75, skD, Math.sin(ang) * .85, .25 + (3 - Math.abs(i)) * .06, -1, 6); });
        [-1, 1].forEach(q => CN(head, hr * .1, hr * .5, q * hr * .85, -hr * .45, -hr * .1, skD, q * 1, -.1, -.5, 6));
        hornOn(V.horn);
      } else if (kind === 'ribbit') {
        const bg = V.bulge || 1.1;
        S(head, hr, 0, 0, 0, sk, 1.28, .72, .98);
        [-1, 1].forEach(q => S(head, hr * .32, q * hr * .7, -hr * .22, hr * .62, sk, 1, .8, .9));
        let pr = null; for (let i = 0; i <= 10; i++) { const x = (i / 10 - .5) * 2.2 * hr, z = hr * .98 * Math.sqrt(Math.max(.05, 1 - (x / (1.28 * hr)) ** 2 - .18)), pt = [x, -hr * .3 + Math.abs(x) * .1 * (1 / hr) * hr * 0 + (Math.abs(x) / hr) ** 2 * hr * .12, z]; if (pr) SEG(head, pr, pt, hr * .018, hr * .018, MT(0x3a2018), false); pr = pt; }
        [-1, 1].forEach(q => { S(head, hr * .045, q * hr * .22, hr * .02, hr * .98, dark, 1, 1, .6);
          const ex = q * hr * .62, ey = hr * .55, ez = hr * .4, r = hr * .3 * bg;
          S(head, r * 1.12, ex, ey - r * .1, ez - r * .1, sk, 1, .8, 1);                                     /* palpebra */
          S(head, r, ex, ey, ez, white, 1, 1, 1);
          S(head, r * .66, ex, ey, ez + r * .5, MT(eyeMat, V.glow ? { emissive: eyeMat, emissiveIntensity: .8, roughness: .2 } : { roughness: .2 }), 1, 1, .7); B(head, r * 1.0, r * .2, .004, ex, ey, ez + r * .98, dark); S(head, r * .16, ex + q * r * .12, ey + r * .25, ez + r * 1.0, white, 1, 1, .6);
          if (fem || V.lash) lash(q, [ex, ey + r * .3, ez + r * .7], r * .55); });
        S(head, hr * .55, 0, -hr * .62, hr * .35, bellyM, 1.05, .8, .9);                                      /* sacco gola */
        if (V.spots != null) { let sd = 6; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647, sm = MT(V.spots); for (let i = 0; i < 8; i++) { const lon = (rn() - .5) * 2.6, y = .2 + rn() * .6; S(head, hr * (.06 + rn() * .06), Math.sin(lon) * hr * 1.2 * .9, hr * y * .5 + hr * .12, hr * .85 * Math.cos(lon) * (1 - y * .5) - hr * .1, sm, 1, .35, 1); } }
      } else if (kind === 'clank') {
        const mm = METAL(skin), dk = MT(shade(skin, .45), { roughness: .5, metalness: .6 }), lt = METAL(mix(skin, 0xffffff, .25));
        B(head, hr * 1.7, hr * 1.5, hr * 1.5, 0, 0, 0, mm); B(head, hr * 1.5, hr * 1.7, hr * 1.3, 0, 0, 0, mm); B(head, hr * 1.9, hr * 1.2, hr * 1.2, 0, 0, 0, mm);
        [-1, 1].forEach(sx => [-1, 1].forEach(sy => [-1, 1].forEach(sz => S(head, hr * .2, sx * hr * .8, sy * hr * .7, sz * hr * .68, mm))));
        B(head, hr * 1.45, hr * .5, hr * .08, 0, hr * .12, hr * .76, MT(0x101418, { roughness: .2, metalness: .5 }));
        const ec = GLOW(eyeMat, 1.0); [-1, 1].forEach(q => { B(head, hr * .5, hr * .24, hr * .04, q * hr * .38, hr * .14, hr * .8, ec); S(head, hr * .07, q * hr * .38, hr * .14, hr * .83, white, 1, 1, .5); });
        for (let i = 0; i < 4; i++) B(head, hr * (.55 - i * .04), hr * .04, hr * .04, 0, -hr * (.38 + i * .1), hr * .76, dk);
        [-1, 1].forEach(q => { const e = CY(head, hr * .32, hr * .32, hr * .16, q * hr * .98, 0, 0, dk, 14); e.rotation.z = PI / 2; const e2 = CY(head, hr * .18, hr * .18, hr * .2, q * hr * 1.02, 0, 0, lt, 12); e2.rotation.z = PI / 2; });
        B(head, hr * 1.2, hr * .05, hr * 1.2, 0, hr * .62, 0, dk); B(head, hr * .05, hr * .05, hr * 1.2, 0, hr * .78, 0, dk);
        if (V.ant) { CH(head, [[hr * .5, hr * .75, 0], [hr * .5, hr * 1.4, 0], [hr * .6, hr * 1.9, 0]], hr * .05, hr * .03, dk, false); S(head, hr * .1, hr * .6, hr * 1.95, 0, ec); }
        if (V.glow) hairOn('none');
      }
    }
    /* ---------- braccia ---------- */
    const rs = D.armR * 1.08, re = D.armR * .8, rw = D.armR * .58, Lu = D.upL, Lf = D.loL;
    const mkArm = q => {
      const sh = grp(torso, q * D.shX, TH * .95 - D.armR * .4, 0); sh.rotation.z = q * .1; S(sh, rs * 1.02, 0, 0, 0, sk);
      LA(sh, [[re, -Lu], [(re + rs) / 2 * 1.02, -Lu * .5], [rs, -Lu * .1], [rs * .95, .0]], sk, 0, 0, 0, 1);
      const el = grp(sh, 0, -Lu, 0); S(el, re, 0, 0, 0, sk);
      LA(el, [[rw, -Lf], [(rw + re) / 2 * 1.08, -Lf * .62], [re * 1.0, 0]], sk, 0, 0, 0, 1);
      const hd = grp(el, 0, -Lf, 0); S(hd, rw * 1.2, 0, -rw * .8, 0, sk, 1, 1.15, .65);
      const hsk = isG ? skD : sk, clawM = MT(0xe8e0c0); for (let k = -1; k <= 1; k++) { SEG(hd, [k * rw * .5, -rw * 1.5, rw * .1], [k * rw * .62, -rw * 3.0, rw * .3], rw * .38, rw * .26, hsk, false); if (R.claws) CN(hd, rw * .2, rw * .9, k * rw * .62, -rw * 3.0, rw * .3, clawM, 0, -1, .1, 5); if (R.pads) S(hd, rw * .42, k * rw * .62, -rw * 3.1, rw * .3, MT(V.belly != null ? V.belly : 0xe8f0b0), 1, .5, 1); }
      SEG(hd, [q * rw * 1.0, -rw * .9, rw * .3], [q * rw * 1.5, -rw * 1.9, rw * .65], rw * .4, rw * .28, hsk, false);
      parts[q > 0 ? 'armR' : 'armL'] = sh; parts[q > 0 ? 'foreR' : 'foreL'] = el; parts[q > 0 ? 'handR' : 'handL'] = hd; return sh;
    };
    mkArm(1); mkArm(-1);

    /* ---------- profilo del busto (per fasce, cinghie, mantelli) ---------- */
    const rAt = y => { const P = tp(0); for (let i = 0; i < P.length - 1; i++) if (y <= P[i + 1][1]) { const t = (y - P[i][1]) / ((P[i + 1][1] - P[i][1]) || 1); return P[i][0] + (P[i + 1][0] - P[i][0]) * Math.max(0, Math.min(1, t)); } return P[P.length - 1][0]; };
    const surf = (y, a, off) => { const r = rAt(y) + (off || 0); return [Math.sin(a) * r, y, Math.cos(a) * r * D.zr]; };    /* a=0 davanti, PI dietro */
    const strap = (m, a0, a1, y0, y1, w, off, n, leaf) => { let p = null; for (let i = 0; i <= n; i++) { const t = i / n, q = surf(y0 + (y1 - y0) * t, a0 + (a1 - a0) * t, off); if (p) SEG(torso, p, q, w, w, m, true); if (leaf && i % 2 === 1) { const o = S(torso, w * 2.4, q[0] + (i % 4 === 1 ? .02 : -.02), q[1], q[2] + .015, leaf, 1, .45, 1.6); o.rotation.z = i * 1.3; } p = q; } };
    const hasShell = isG, BZ = -(rAt(TH * .7) * D.zr + .045);

    /* ---------- coda ---------- */
    if (isG) {
      const sh = grp(torso, 0, D.torsoH * .55, -D.td * .55); parts.shell = sh; const sr = D.tw * 1.55 * V.shS, scm = MT(V.shC, { roughness: .55, side: T.DoubleSide || 2 }), sc2 = MT(V.shC2, { roughness: .6 });
      const dome = new T.Mesh(new T.SphereGeometry(sr, 24, 14, 0, PI * 2, 0, PI / 2), scm); dome.rotation.x = -PI / 2; dome.scale.set(1, .62, 1.1); dome.position.z = -sr * .15; sh.add(dome);
      const zc = -sr * .15;
      const rim = new T.Mesh(new T.TorusGeometry(sr * 1.0, sr * .09, 8, 28), sc2); rim.scale.set(1, 1.1, 1); rim.position.z = zc; sh.add(rim);
      const onN = (nx, ny, nz, size, flat, mm) => { const o = new T.Mesh(new T.CylinderGeometry(size, size, .012, flat), mm); o.position.set(nx * sr, ny * sr * 1.1, zc + nz * sr * .62); ORI(o, nx, ny / 1.1, nz / .62); sh.add(o); return o; };
      const onShell = (lat, lon, size, flat, mm) => onN(Math.sin(lat) * Math.cos(lon), Math.sin(lat) * Math.sin(lon), -Math.cos(lat), size, flat, mm);
      const pat = V.shell;
      if (pat === 'scutes') { onShell(0.0001, 0, sr * .26, 6, sc2); for (let i = 0; i < 6; i++) onShell(.62, i * PI / 3, sr * .22, 6, sc2); for (let i = 0; i < 12; i++) onShell(1.05, i * PI / 6 + .13, sr * .15, 6, sc2); }
      else if (pat === 'rings') { [.35, .7, 1.05].forEach(l => { for (let i = 0; i < 28; i++) onShell(l, i / 28 * PI * 2, sr * .055, 6, sc2); }); }
      else if (pat === 'stripes') { [-.6, -.3, 0, .3, .6].forEach(xk => { const w = Math.sqrt(1 - xk * xk); for (let t = -.92; t <= .93; t += .12) { const ny = t * w, nz = -Math.sqrt(Math.max(0, 1 - xk * xk - ny * ny)); onN(xk, ny, nz, sr * .05, 6, sc2); } }); }
      else if (pat === 'spots') { let sd = 5; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 12; i++) onShell(.15 + rn() * 1.0, rn() * PI * 2, sr * (.06 + rn() * .08), 10, sc2); }
      S(torso, D.tw * .78, 0, D.torsoH * .55, D.td * .5, MT(0xe8d8a0, { roughness: .6 }), 1, 1.1, .35);
      for (let i = 0; i < 3; i++) B(torso, D.tw * 1.3, .008, .01, 0, D.torsoH * (.35 + i * .18), D.td * 1.0, MT(0xa8986a), 0, 0, 0);
      const tail = grp(hips, 0, -.04, -D.hw * .8); parts.tail = tail; CO(tail, D.legR * .7, D.legL * .6, 0, -.05, -D.legL * .22, sk, -PI / 2.6, 0, 0, 8);
    }
    const tk = V.tailK || R.tailK;
    if (tk) {
      const tail = grp(hips, 0, -.02, -D.hw * .7); parts.tail = tail; const s = D.legL * 1.15, br = D.hw * .42;
      const T0 = {
        lizard: [[0, 0, -.05], [0, -.03, -.25], [0, -.12, -.5], [0, -.26, -.74], [0, -.33, -.98], [0, -.3, -1.2]],
        cat: [[0, 0, -.1], [0, -.1, -.4], [0, -.14, -.7], [0, -.02, -.95], [0, .28, -1.05], [0, .55, -.95]],
        devil: [[0, -.02, -.1], [0, -.25, -.35], [0, -.5, -.65], [0, -.45, -1.0], [0, -.28, -1.2]],
        goat: [[0, 0, -.05], [0, .03, -.2]]
      }[tk].map(p => p.map(v => v * s));
      const tm = tk === 'devil' ? MT(shade(skin, .8)) : (V.fur != null ? furM : sk);
      if (tk === 'lizard') CH(tail, T0, br, br * .08, sk); else if (tk === 'cat') { CH(tail, T0, D.legR * .55, D.legR * .5, sk); [1, 3].forEach(i => S(tail, D.legR * .6, T0[i][0], T0[i][1], T0[i][2], MT(V.markC != null ? V.markC : mix(skin, 0x000000, .45)), 1, 1, 1)); S(tail, D.legR * .55, T0[5][0], T0[5][1], T0[5][2], V.mark === 'none' ? sk : MT(V.markC != null ? V.markC : 0x333333)); }
      else if (tk === 'devil') { CH(tail, T0, D.legR * .3, D.legR * .14, tm); const e = T0[4]; S(tail, D.legR * .75, e[0], e[1] - D.legR * .3, e[2], tm, .3, 1.1, 1.1); CN(tail, D.legR * .6, D.legR * 1.3, e[0], e[1] - D.legR * .8, e[2], tm, 0, 1, 0, 3); }
      else { CH(tail, T0, D.legR * .5, D.legR * .35, tm); S(tail, D.legR * .55, T0[1][0], T0[1][1] + .02, T0[1][2] - .02, tm, 1, 1, 1.3); }
      if (tk === 'lizard') { for (let i = 0; i < 5; i++) { const a = T0[i], b = T0[i + 1]; CN(tail, br * (.5 - i * .07), br * (1.0 - i * .12), a[0], a[1] + br * .7, a[2], skD, 0, 1, -.3, 5); } }
    }
    if (R.head === 'drakona') {
      S(torso, D.tw * .78, 0, D.torsoH * .55, D.td * .52, MT(V.belly != null ? V.belly : 0xe0c090), 1, 1.12, .35);
      for (let i = 0; i < 4; i++) B(torso, D.tw * 1.2, .006, .01, 0, D.torsoH * (.3 + i * .16), D.td * 1.02, MT(shade(V.belly != null ? V.belly : 0xe0c090, .8)));
      for (let i = 0; i < 6; i++) CN(torso, D.tw * .14, D.tw * .35, 0, D.torsoH * (.95 - i * .16), -D.td * (.9 - i * .04), skD, 0, 1, -.7, 5);
    }
    if (R.head === 'katari' || R.head === 'ribbit') {
      const bm = MT(V.belly != null ? V.belly : mix(skin, 0xffffff, .4));
      S(torso, D.tw * .74, 0, D.torsoH * .55, D.td * .5, bm, 1, 1.1, .35);
    }
    if (R.head === 'katari' && (V.mark === 'tabby' || V.mark === 'spots' || V.mark === 'calico')) {
      const mc = MT(V.markC != null ? V.markC : 0x5a3a1a, { roughness: .9 }); let sd = 21; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      [-1, 1].forEach(q => { for (let i = 0; i < 4; i++) { const p = surf(TH * (.25 + i * .17), q * (1.15 + rn() * .3), .002); const o = S(torso, D.tw * .22, p[0], p[1], p[2], mc, 1, .12, V.mark === 'spots' ? .6 : .18); ORI(o, p[0], 0, p[2] / D.zr / D.zr); o.rotation.z += 0; } });
    }
    if (R.head === 'ribbit' && V.spots != null) { let sd = 17; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647, sm = MT(V.spots); for (let i = 0; i < 12; i++) { const p = surf(TH * (.15 + rn() * .7), (rn() < .5 ? 1 : -1) * (1.2 + rn() * 1.2) + (rn() < .3 ? PI : 0), .002), o = S(torso, D.tw * (.1 + rn() * .1), p[0], p[1], p[2], sm, 1, .2, 1); ORI(o, p[0], 0, p[2]); } }
    if (R.metal) {
      const dk = MT(shade(skin, .5), { roughness: .5, metalness: .6 }), core = V.core != null ? V.core : 0x40e0ff;
      [.12, .3, .5, .7, .88].forEach((f, i) => { const y = TH * f, r = rAt(y) + .006; LA(torso, [[r, y - .008], [r, y + .008]], dk, 0, 0, 0, D.zr); });
      const cp = surf(TH * .6, 0, .01); S(torso, D.tw * .22, cp[0], cp[1], cp[2] + .01, GLOW(core, 1.1), 1, 1, .6);
      const rg = new T.Mesh(new T.TorusGeometry(D.tw * .26, D.tw * .05, 8, 20), dk); rg.position.set(cp[0], cp[1], cp[2] + .012); torso.add(rg);
      [-1, 1].forEach(q => { const sh = parts[q > 0 ? 'armR' : 'armL'], el = parts[q > 0 ? 'foreR' : 'foreL']; LA(sh, [[rs * 1.25, -.012], [rs * 1.25, .012]], dk, 0, 0, 0, 1); LA(el, [[re * 1.22, -.01], [re * 1.22, .012]], dk, 0, 0, 0, 1); LA(el, [[rw * 1.4, -Lf * .98], [rw * 1.4, -Lf * .9]], dk, 0, 0, 0, 1); });
    }
    if (R.head === 'faun' || R.id === 'faun') { }
    /* ali di faerie */
    const wingsOn = (kind, c1, c2, sizeK, par, pz, py) => {
      const g = grp(par, 0, py, pz), W = Hn * .36 * (sizeK || 1), mat = OPEN(c1, { transparent: true, opacity: .62, roughness: .4, emissive: c1, emissiveIntensity: .25 }), mat2 = OPEN(c2, { transparent: true, opacity: .8, roughness: .4 }), vein = MT(shade(c2, .8));
      parts.wings = g;
      [-1, 1].forEach(q => {
        if (kind === 'butterfly') { const u = S(g, 1, q * W * .55, W * .32, -.02, mat, W * .62, W * .5, .006); u.rotation.z = -q * .6; S(g, 1, q * W * .62, W * .38, -.025, mat2, W * .28, W * .22, .004).rotation.z = -q * .6; const l = S(g, 1, q * W * .4, -W * .3, -.02, mat, W * .38, W * .34, .006); l.rotation.z = q * .5; S(g, 1, q * W * .42, -W * .32, -.025, mat2, W * .16, W * .14, .004).rotation.z = q * .5; SEG(g, [0, 0, -.01], [q * W * 1.0, W * .6, -.02], .005, .003, vein, false); }
        else if (kind === 'dragonfly') { [[.0, .55, .34, -.9], [.0, -.05, .3, -1.25]].forEach((w, i) => { const o = S(g, 1, q * W * (.6 + (i ? .15 : 0)), W * (w[1] * .7), -.02 - i * .01, mat, W * .12, W * .72 + i * .0, .005); o.rotation.z = q * (1.1 + i * .25); SEG(g, [0, 0, -.01], [q * W * (1.2 + i * .1), W * (.55 - i * .3), -.02], .004, .003, vein, false); }); }
        else { const u = S(g, 1, q * W * .5, W * .35, -.02, mat, W * .3, W * .75, .006); u.rotation.z = -q * .85; SEG(g, [0, 0, -.01], [q * W * .95, W * .85, -.02], .006, .004, vein, false); const l = S(g, 1, q * W * .42, -W * .22, -.02, mat, W * .22, W * .5, .006); l.rotation.z = q * .6; SEG(g, [0, 0, -.01], [q * W * .55, -W * .5, -.02], .005, .003, vein, false); }
      });
      return g;
    };
    const featherWings = (c1, c2, sizeK) => {
      const g = grp(torso, 0, TH * .8, BZ - .02), W = Hn * .36 * (sizeK || 1), fm = OPEN(c1, { roughness: .6 }), fm2 = OPEN(mix(c1, c2, .35), { roughness: .6 }); parts.wings = g;
      [-1, 1].forEach(q => { for (let row = 0; row < 2; row++) for (let i = 0; i < 7; i++) { const a = .3 + i * .3, Lf2 = W * (row ? .55 : 1.0) * (1 - i * .06), o = S(g, 1, q * Math.sin(a) * Lf2 * .5 + q * .06, Math.cos(a) * Lf2 * .5 + .02, -.03 - row * .012 - i * .002, row ? fm2 : fm, Hn * .055, Lf2 * .5, .012); o.rotation.z = -q * a; }
        CH(g, [[q * .05, 0, 0], [q * W * .35, W * .55, -.02], [q * W * .75, W * .55, -.03]], .016, .008, MT(shade(c1, .8)), false); });
      return g;
    };

    /* ---------- vestiti (superfici lisce che seguono il corpo) ---------- */
    const oc = OPEN(colO), oc2 = OPEN(colO2), leather = (style === 'assassin' || style === 'ranger' || style === 'rogue') ? OPEN(colO, { roughness: .9 }) : OPEN(0x5a3a28);
    const garment = (m, off, tTop) => LA(torso, tp(off, tTop), m, 0, 0, 0, D.zr);
    const skirt = (m, topR, botR, len, y0, flare) => { const g = LA(hips, [[botR, y0 - len], [(botR + topR) / 2 * (flare || 1.0), y0 - len * .5], [topR, y0]], m, 0, 0, 0, .86 + .3 * Math.max(0, fat)); return g; };
    const belt = (m) => { LA(torso, [[D.ww * 1.03, TH * .27], [D.ww * 1.03, TH * .33]], m, 0, 0, 0, D.zr * 1.02); B(torso, .05, .045, .02, 0, TH * .3, D.ww * D.zr * 1.06, METAL(0xd4af37)); };
    const sleeve = (q, len, m, grow) => { const s = parts[q > 0 ? 'armR' : 'armL']; LA(s, [[re * grow, -Lu * len], [(re + rs) / 2 * grow, -Lu * len * .5], [rs * grow * 1.03, -Lu * .08], [rs * grow, .02]], m, 0, 0, 0, 1); };
    const longSleeve = (q, m, grow, cuff) => { sleeve(q, 1.0, m, grow); const f = parts[q > 0 ? 'foreR' : 'foreL']; LA(f, [[rw * (cuff || grow), -Lf * .82], [(rw + re) / 2 * grow * 1.05, -Lf * .5], [re * grow, 0]], m, 0, 0, 0, 1); S(parts[q > 0 ? 'foreR' : 'foreL'], re * grow, 0, 0, 0, m); };
    if (outfit === 'tunic') {
      garment(oc, .014, .98); skirt(oc, D.hw * 1.02 + .014, D.hw * 1.35 + .05, D.legL * .62 * ({ bard: .6, druid: 1.35, seraph: 1.3 }[style] || 1), 0, 1.0); [-1, 1].forEach(q => sleeve(q, .62, oc, 1.1)); belt(oc2);
      LA(torso, [[neckR * 1.8, TH * 1.0], [neckR * 1.35, TH * 1.06], [neckR * 1.25, TH * 1.09]], oc2, 0, 0, 0, 1.0);
    } else if (outfit === 'leather') {
      garment(leather, .02, .96); belt(oc2); [-1, 1].forEach(q => { sleeve(q, .3, leather, 1.2); const f = parts[q > 0 ? 'foreR' : 'foreL'], k = parts[q > 0 ? 'shinR' : 'shinL'];
        LA(f, [[rw * 1.22, -Lf * .85], [rw * 1.32, -Lf * .5], [re * 1.15, -Lf * .12]], oc2, 0, 0, 0, 1);
        LA(k, [[ra * 1.25, -Ls * .92], [ra * 1.3, -Ls * .5], [rc * 1.15, -Ls * .12]], oc2, 0, 0, 0, 1); });
      skirt(oc, D.hw * 1.02 + .01, D.hw * 1.2 + .03, D.legL * .3, 0, 1.0);
      for (let i = -1; i <= 1; i++) B(torso, .022, TH * .38, .012, i * D.tw * .35, TH * .6, D.td * 1.0 * (1 + .14), oc2).rotation.x = -.1;
    } else if (outfit === 'chain') {
      const ma = OPEN(0x8a9098, { roughness: .45, metalness: .6 }); garment(ma, .024, .98); skirt(ma, D.hw * 1.02 + .024, D.hw * 1.3 + .05, D.legL * .5, 0, 1.0); belt(leather); [-1, 1].forEach(q => { sleeve(q, .75, ma, 1.14); });
      LA(torso, [[neckR * 2.3, TH * .99], [neckR * 1.6, TH * 1.06], [neckR * 1.3, TH * 1.1]], ma, 0, 0, 0, 1.05);
    } else if (outfit === 'plate') {
      const pm = OPEN(style === 'seraph' ? colO : col.metal, { roughness: .3, metalness: .6 }), gold = METAL(0xd4af37);
      garment(pm, .03, .95); if (fem && !R.nobust) [-1, 1].forEach(q => S(torso, D.tw * .345, q * D.tw * .4, TH * .7, D.td * .7, pm, 1, 1, .8)); LA(torso, [[D.hw * 1.07, TH * .06], [D.hw * 1.12, TH * .2], [D.ww * 1.1, TH * .3]], pm, 0, 0, 0, D.zr); skirt(pm, D.hw * 1.05 + .03, D.hw * 1.42 + .06, D.legL * .34, 0, 1.0); belt(oc2);
      B(torso, D.tw * .5, TH * .38, .012, 0, TH * .62, D.td * 1.1 * 1.04, gold).scale.z = .4;
      [-1, 1].forEach(q => { const s = parts[q > 0 ? 'armR' : 'armL'], f = parts[q > 0 ? 'foreR' : 'foreL'], k = parts[q > 0 ? 'shinR' : 'shinL'], lg = parts[q > 0 ? 'legR' : 'legL'];
        S(s, rs * 2.0, 0, .01, 0, pm, 1.15, .75, 1.15); LA(s, [[re * 1.18, -Lu * .8], [rs * 1.2, -Lu * .2]], pm, 0, 0, 0, 1);
        LA(f, [[rw * 1.4, -Lf * .9], [(rw + re) / 2 * 1.35, -Lf * .55], [re * 1.2, -Lf * .06]], pm, 0, 0, 0, 1);
        LA(k, [[ra * 1.35, -Ls * .95], [rc * 1.3, -Ls * .45], [rk * 1.3, -Ls * .02]], pm, 0, 0, 0, 1); S(k, rk * 1.28, 0, 0, D.legR * .1, pm, 1, .9, 1.05); });
    } else if (outfit === 'robe') {
      const pts = [[D.hw * 1.7 + .05, -D.hipY + .03], [D.hw * 1.4 + .04, -D.hipY * .6], [D.hw * 1.15 + .025, -D.hipY * .22], [D.hw * 1.04 + .015, -.04], ...tp(.014, .98).slice(2)];
      LA(torso, pts, oc, 0, 0, 0, D.zr * .96); belt(oc2); [-1, 1].forEach(q => longSleeve(q, oc, 1.22, 1.55));
      LA(torso, [[neckR * 2.0, TH * 1.0], [neckR * 1.45, TH * 1.07], [neckR * 1.3, TH * 1.1]], oc2, 0, 0, 0, 1);
    } else if (outfit === 'corset') {
      const L0 = { bard: .42, druid: .38, ranger: .4, warrior: .36, assassin: 1.0, rogue: 1.5, sorcerer: 1.5, warlock: 1.5, wizard: 1.5, witch: 1.5 }[style] || .5, lng = L0 > .9, len = Math.min(D.legL * L0, D.hipY - .015);
      LA(torso, tp(.016, .82).filter(p => p[1] >= TH * .1), oc, 0, 0, 0, D.zr);
      [-1, 1].forEach(q => S(torso, D.tw * .335, q * D.tw * .4, TH * .7, D.td * .67, oc, 1, 1, .8));
      belt(oc2);
      for (let i = 0; i < 5; i++) { const y = TH * (.2 + i * .1); B(torso, .05, .008, .006, 0, y, rAt(y) * D.zr + .03, oc2); }
      if (!lng) { skirt(oc2, D.hw * 1.02 + .014, D.hw * 1.55 + .06, len, 0, 1.1); for (let i = 0; i < 9; i++) { const a = -1.5 + i * .375, rr = D.hw * 1.4 + .05; const b = B(torso, .05, len * .92, .008, Math.sin(a) * rr, -len * .46, Math.cos(a) * rr * .9 * D.zr, oc, 0, a, 0); } }
      else { skirt(oc2, D.hw * 1.04 + .014, D.hw * 1.85 + .06, len, 0, 1.1); skirt(oc, D.hw * 1.06 + .03, D.hw * 1.58 + .05, len * .72, 0, 1.0); }
      if (['rogue', 'sorcerer', 'warlock', 'wizard', 'witch', 'assassin'].includes(style)) [-1, 1].forEach(q => longSleeve(q, oc2, 1.2, 1.35));
    } else if (outfit === 'wrap') {
      skirt(oc, D.hw * 1.02 + .012, D.hw * 1.17 + .03, D.legL * .5, 0, 1.0); belt(oc2);
      [.62, .7, .78, .86].forEach(f => { const y = TH * f, r = rAt(y) + .01; LA(torso, [[r, y - .02], [r, y + .02]], oc2, 0, 0, 0, D.zr); });
      [-1, 1].forEach(q => { const f = parts[q > 0 ? 'foreR' : 'foreL'], k = parts[q > 0 ? 'shinR' : 'shinL']; LA(f, [[rw * 1.3, -Lf * .98], [rw * 1.4, -Lf * .55], [re * 1.2, -Lf * .1]], oc2, 0, 0, 0, 1); LA(k, [[ra * 1.3, -Ls * .85], [rc * 1.25, -Ls * .45], [rk * 1.25, -Ls * .08]], oc, 0, 0, 0, 1); });
    }

    /* ---------- accessori delle classi Daggerheart ---------- */
    const gd = METAL(0xd4af37), stl = METAL(0xb8c0c8), lth = OPEN(0x5a3a28), lth2 = OPEN(0x3a2618), eyeG = V.eyeC != null ? V.eyeC : 0x8a40d0;
    const hoodOn = (m, m2) => {
      if (!R.hood || isF) return false;
      const hm = new T.Mesh(new T.SphereGeometry(hr * 1.3, 22, 14, PI / 2 + .75, PI * 2 - 1.5, 0, 2.05), m); hm.position.set(0, hr * .12, -hr * .1); hm.scale.set(1, 1.05, 1.12); head.add(hm); parts.hood = hm;
      const yR = TH + D.neck + hr * .3; LA(torso, [[D.tw * 1.5, TH * .72], [D.tw * 1.32, TH * .88], [D.tw * 1.05, TH * .98], [neckR * 2.1, TH * 1.07], [hr * 1.12, yR]], m, 0, 0, 0, D.zr * 1.04); return true;
    };
    const hatOn = (kind, m, m2) => {
      if (!R.hat || isF) return false;
      const hg = grp(head, 0, hr * (kind === 'feather' ? .5 : .6), -hr * .06); hg.rotation.x = -.14; parts.hat = hg;
      if (kind === 'feather') { LA(hg, [[hr * 1.2, 0], [hr * 1.13, hr * .1], [hr * .94, hr * .4], [hr * .5, hr * .58], [.01, hr * .62]], m, 0, 0, 0, 1); LA(hg, [[hr * 1.17, hr * .1], [hr * 1.14, hr * .2]], m2, 0, 0, 0, 1); CH(hg, [[hr * .85, hr * .3, -hr * .3], [hr * 1.2, hr * .8, -hr * .55], [hr * 1.45, hr * 1.2, -hr * 1.1], [hr * 1.5, hr * 1.3, -hr * 1.7]], hr * .04, hr * .015, m2); const v = S(hg, hr * .5, hr * 1.35, hr * 1.0, -hr * .8, m2, .22, 1, .05); v.rotation.set(.5, 0, -.5); return true; }
      const wz = kind === 'witch', br = wz ? 2.35 : 2.0;
      LA(hg, [[hr * br, -.004], [hr * br * .97, .012], [hr * 1.5, .035], [hr * 1.12, .06], [hr * 1.02, hr * .35], [hr * .86, hr * .9], [hr * .62, hr * 1.45]], m, 0, 0, 0, 1);
      const tg = grp(hg, 0, hr * 1.45, 0); tg.rotation.x = -.55; LA(tg, [[hr * .62, 0], [hr * .45, hr * .5], [hr * .26, hr * 1.0], [hr * .02, hr * (wz ? 1.5 : 1.35)]], m, 0, 0, 0, 1);
      LA(hg, [[hr * 1.1, hr * .12], [hr * 1.08, hr * .34]], m2, 0, 0, 0, 1);
      if (wz) B(hg, hr * .4, hr * .32, .02, 0, hr * .22, hr * 1.12, gd); else for (let i = 0; i < 5; i++) { const a = i * 1.3 + .4, y = hr * (.45 + i * .17), r = hr * (1.06 - y / hr * .22); S(hg, hr * .07, Math.sin(a) * r, y, Math.cos(a) * r, GLOW(0xffe060, .9)); }
      return true;
    };
    const capeOn = (m, len, flare, trim) => {
      if (hasShell) return; const y0 = TH * .99;
      const pts = [[D.hw * 1.12 + .09 + flare, -len], [D.hw * 1.0 + .07 + flare * .6, -len * .5], [rAt(TH * .2) + .055 + flare * .35, TH * .2], [rAt(TH * .62) + .04 + flare * .15, TH * .62], [rAt(y0) + .03, y0]];
      const g = LAp(torso, pts, m, 0, 0, 0, D.zr, 22, PI - 1.2, 2.4); parts.cape = g;
      if (trim) LAp(torso, [pts[0], [pts[0][0] + .003, -len + .035]], trim, 0, 0, 0, D.zr, 22, PI - 1.2, 2.4);
      [-1, 1].forEach(q => { const p = surf(TH * .98, q * 1.0, .03); S(torso, .022, p[0], p[1], p[2], gd); });
    };
    const mantle = (m, fur) => { LA(torso, [[D.tw * 1.5, TH * .74], [D.tw * 1.42, TH * .86], [D.tw * 1.15, TH * .97], [neckR * 2.0, TH * 1.06], [neckR * 1.5, TH * 1.1]], m, 0, 0, 0, D.zr * 1.05); if (fur) for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; S(torso, D.tw * .2, Math.sin(a) * D.tw * 1.5, TH * .74, Math.cos(a) * D.tw * 1.5 * D.zr * 1.05, fur, 1, .8, 1); } };
    const pouch = (a, m) => { const p = surf(TH * .28, a, .045), b = B(torso, .06, .07, .035, p[0], p[1] - .02, p[2], m); b.rotation.y = a; S(torso, .016, p[0] + Math.sin(a) * .02, p[1] + .012, p[2] + Math.cos(a) * .02, gd); };
    const pauld = (q, size, m, spikes, rimM) => { const s = parts[q > 0 ? 'armR' : 'armL']; S(s, rs * size, 0, .012, 0, m, 1.15, .7, 1.15); if (rimM) LA(s, [[rs * size * 1.12, -rs * size * .42], [rs * size * 1.18, -rs * size * .3], [rs * size * 1.1, -rs * size * .16]], rimM, 0, 0, 0, 1);
      if (spikes) [[0, .6, 0], [.7, .45, 0], [-.7, .45, 0], [0, .45, .7]].forEach(d => CN(s, rs * .24, rs * size * 1.1, d[0] * rs * size, d[1] * rs * size, d[2] * rs * size, m, d[0], 1, d[2], 6)); };
    const tabard = (m, trim, len) => {
      const pts = off => [[D.hw * 1.5 + off + .05, -len], [D.hw * 1.28 + off + .04, -len * .5], [D.hw * 1.12 + off + .035, -.01], ...tp(off).filter(p => p[1] >= TH * .1 && p[1] <= TH * .9)];
      LAp(torso, pts(.03), m, 0, 0, 0, D.zr, 20, -.5, 1.0); if (!hasShell) LAp(torso, pts(.032), m, 0, 0, 0, D.zr, 20, PI - .5, 1.0);
      [0, PI].forEach(a0 => { if (a0 && hasShell) return; LAp(torso, [[D.hw * 1.5 + .083, -len], [D.hw * 1.5 + .086, -len + .035]], trim, 0, 0, 0, D.zr, 20, a0 - .5, 1.0); });
      const p = surf(TH * .62, 0, .045); S(torso, D.tw * .17, p[0], p[1], p[2], trim, 1, 1, .35);
    };
    const bracer = (m) => [-1, 1].forEach(q => { const f = parts[q > 0 ? 'foreR' : 'foreL']; LA(f, [[rw * 1.32, -Lf * .92], [rw * 1.4, -Lf * .62], [rw * 1.3, -Lf * .34]], m, 0, 0, 0, 1); });
    const quiver = () => { if (hasShell) return; const g = grp(torso, D.tw * .45, TH * .8, BZ - .02); g.rotation.z = -.4; CY(g, .05, .042, .44, 0, 0, 0, lth2, 12); for (let i = 0; i < 4; i++) { const ox = (i - 1.5) * .02; CY(g, .006, .006, .22, ox, .3, ((i % 2) - .5) * .02, MT(0x8a6a3a), 6); S(g, .016, ox, .43, ((i % 2) - .5) * .02, MT(0xf0ece0), .5, 2, 1); } strap(lth2, -1.1, 1.1, TH * .97, TH * .18, .016, .02, 10); };
    const scarf = (m) => { LA(torso, [[neckR * 2.2, TH * .97], [neckR * 1.9, TH * 1.06], [neckR * 1.7, TH * 1.12]], m, 0, 0, 0, 1.05); if (!hasShell) { const b = B(torso, .07, .32, .015, D.tw * .2, TH * .72, BZ + .02, m); b.rotation.z = .1; } };
    if (style) {
      const mS = OPEN(shade(colO, .8)), mS2 = OPEN(shade(colO2, .85));
      switch (style) {
        case 'bard': capeOn(oc2, D.legL * .3, .02, gd); strap(oc2, -1.0, 1.0, TH * .96, TH * .12, .02, .02, 10); pouch(1.0, lth); pouch(-1.0, lth); if (!hatOn('feather', oc2, oc)) { CH(head, [[hr * .9, hr * .5, -hr * .1], [hr * 1.3, hr * 1.3, -hr * .3], [hr * 1.4, hr * 1.9, -hr * .8]], hr * .04, hr * .015, oc2); } bracer(lth); break;
        case 'assassin': if (!hoodOn(mS, mS2)) scarf(mS2); strap(lth2, 1.0, -1.0, TH * .95, TH * .2, .022, .02, 10); for (let i = 1; i < 6; i++) { const t = i / 6, p = surf(TH * (.95 - .75 * t), 1.0 - 2.0 * t, .03); CY(torso, .008, .008, .07, p[0], p[1], p[2] + .01, stl, 6); } bracer(stl); pouch(-1.1, lth2); break;
        case 'druid': mantle(OPEN(mix(colO2, 0x5a7a3a, .5), { roughness: 1 }), MT(mix(colO2, 0xe8dcc0, .55), { roughness: 1 })); strap(MT(0x4a7a2a), -1.0, 1.0, TH * .94, TH * .12, .014, .03, 12, MT(0x6aa040)); pouch(1.0, lth); pouch(-1.1, lth); [-1, 1].forEach(q => { const f = parts[q > 0 ? 'foreR' : 'foreL']; CH(f, [[0, -Lf * .3, rw * 1.3], [rw * 1.3, -Lf * .5, 0], [0, -Lf * .7, -rw * 1.3]], .007, .007, MT(0x4a7a2a), false); }); break;
        case 'guardian': [-1, 1].forEach(q => { pauld(q, 2.3, METAL(col.metal), false, gd); pauld(q, 1.7, METAL(shade(col.metal, .85)), false, null); }); tabard(oc, oc2, D.legL * .75); break;
        case 'seraph': [-1, 1].forEach(q => pauld(q, 2.0, gd, false, METAL(0xf4e8b0))); tabard(OPEN(colO2), gd, D.legL * .8); bracer(gd); if (!isF) { const hg = grp(head, 0, hr * .5, 0); const r = new T.Mesh(new T.TorusGeometry(hr * 1.02, .012, 8, 30), gd); r.rotation.x = PI / 2 - .15; hg.add(r); S(hg, hr * .1, 0, hr * .15, hr * 1.0, GLOW(0x80c0ff, .9)); } break;
        case 'sorcerer': capeOn(oc2, D.hipY * .9, .1, gd); strap(OPEN(shade(colO2, .9)), -1.0, 1.0, TH * .95, TH * .14, .02, .025, 10); { const p = surf(TH * .66, 0, .04); S(torso, D.tw * .17, p[0], p[1], p[2] + .005, GLOW(V.eyeC != null ? V.eyeC : 0xff6030, 1.1)); const r = new T.Mesh(new T.TorusGeometry(D.tw * .2, D.tw * .04, 8, 18), gd); r.position.set(p[0], p[1], p[2] + .01); torso.add(r); } [-1, 1].forEach(q => { const f = parts[q > 0 ? 'foreR' : 'foreL']; LA(f, [[rw * 1.75, -Lf * .98], [rw * 1.8, -Lf * .9]], gd, 0, 0, 0, 1); }); break;
        case 'warlock': if (!hoodOn(mS, mS2)) mantle(mS2, null); [-1, 1].forEach(q => pauld(q, 1.9, METAL(0x3a3040), true, null));
          { const gl = GLOW(eyeG, .95); for (let i = 0; i < 9; i++) { const a = -1.15 + i * .29, rr = D.hw * 1.52 + .045, b = B(torso, .026, .05, .008, Math.sin(a) * rr, -D.hipY * .72, Math.cos(a) * rr * .96 * D.zr, gl); b.rotation.y = a; } const p = surf(TH * .62, 0, .035); const sg = B(torso, .07, .07, .008, p[0], p[1], p[2] + .01, gl); sg.rotation.z = PI / 4; } break;
        case 'warrior': if (fem) { mantle(OPEN(mix(colO2, 0x5a3a20, .5), { roughness: 1 }), MT(0xcdb894, { roughness: 1 })); strap(lth2, -1.0, 1.0, TH * .8, TH * .2, .016, .03, 8); strap(lth2, 1.0, -1.0, TH * .8, TH * .2, .016, .03, 8); bracer(lth2); pouch(1.1, lth2); break; } pauld(1, 2.2, METAL(shade(col.metal, .9)), false, gd); pauld(-1, 1.6, METAL(shade(col.metal, .8)), false, null); tabard(oc, oc2, D.legL * .7); strap(lth2, 1.0, -1.0, TH * .94, TH * .24, .02, .06, 10); break;
        case 'ranger': if (!hoodOn(mS, mS2)) mantle(mS, MT(mix(colO, 0xe8dcc0, .4), { roughness: 1 })); capeOn(mS, D.legL * .5, .08, null); quiver(); bracer(lth2); pouch(1.1, lth2); break;
        case 'rogue': if (!hoodOn(mS, mS2)) scarf(mS2); capeOn(mS2, D.legL * .35, .04, null); strap(oc2, -1.0, 1.0, TH * .96, TH * .12, .02, .02, 10); pouch(1.0, lth2); pouch(-1.0, lth2); pouch(PI * .5 + .6, lth2); bracer(lth2); break;
        case 'wizard': if (!hatOn('wizard', oc, oc2)) mantle(oc2, null); pouch(1.0, lth); strap(oc2, -1.0, 1.0, TH * .96, TH * .14, .02, .025, 10); { const p = surf(TH * .6, 0, .04); S(torso, D.tw * .12, p[0], p[1], p[2], GLOW(0xffe060, .9)); } break;
        case 'witch': if (!hatOn('witch', oc, oc2)) mantle(oc2, null); mantle(oc2, null); pouch(1.0, lth); [-1, 1].forEach(q => { const p = surf(TH * .28, q * 1.2, .06); S(torso, .026, p[0], p[1] - .03, p[2], GL(q > 0 ? 0x60ff90 : 0xc060ff, .7)); CY(torso, .008, .008, .03, p[0], p[1] - .0, p[2], lth, 6); }); break;
        case 'brawler': strap(oc2, -1.0, 1.0, TH * .96, TH * .12, .024, .02, 10); bracer(oc2); break;
      }
    }
    if (V.wing && !hasShell) wingsOn(V.wing, V.wc != null ? V.wc : 0xbfe8ff, V.wc2 != null ? V.wc2 : 0xa05ad8, 1, torso, BZ - .02, TH * .78);
    if (V.wing && hasShell) { }
    if (spec.cloak != null || spec.cloakOn || (spec.cloak === undefined && V.cloakC != null && spec.cloakOn !== false && spec.noCloak !== true && false)) {
      const cm = OPEN(spec.cloak != null ? spec.cloak : col.cloak, { roughness: .9 });
      const sr0 = isG ? D.tw * 1.55 * V.shS : 0, zb = !isG ? -D.td * 1.25 : -(D.td * .55 + sr0 * .77 + .05), wd = !isG ? D.tw * 2.5 : Math.max(D.tw * 2.6, sr0 * 2.0), hh = D.shY * .82, top = TH * .98;
      const cl = grp(torso, 0, top, zb); parts.cloak = cl; const cp = B(cl, wd, hh, .025, 0, -hh / 2 + .03, 0, cm); cp.rotation.x = .06;
      B(cl, wd * .9, .04, .03, 0, .02, 0, OPEN(shade(spec.cloak != null ? spec.cloak : col.cloak, .7)));
      [-1, 1].forEach(q => SEG(torso, [q * D.tw * .8, top - .01, -D.td * .3], [q * wd * .46, top - .02, zb], .012, .012, cm, false));
    }

    /* ---------- armi e scudi ---------- */
    const hand = parts.handR, handL = parts.handL;
    const wood = MT(col.wood, { roughness: .8 }), steel = METAL(0xb8c0c8), gold = METAL(0xd4af37);
    const addWeapon = (kind) => {
      const g = grp(hand, 0, -D.armR * 1.1, D.armR * .3); parts.weapon = g; const L = Hn * .55;
      switch (kind) {
        case 'sword': CY(g, .012, .012, .12, 0, 0, 0, leather, 8); B(g, .2, .028, .035, 0, .07, 0, gold); B(g, .05, L * .75, .012, 0, .08 + L * .375, 0, steel); CO(g, .025, .08, 0, .08 + L * .75 + .04, 0, steel, 0, 0, 0, 4).scale.z = .25; S(g, .022, 0, -.07, 0, gold); break;
        case 'dagger': CY(g, .011, .011, .09, 0, 0, 0, leather, 8); B(g, .08, .02, .025, 0, .05, 0, gold); B(g, .035, L * .38, .01, 0, .06 + L * .19, 0, steel); CO(g, .018, .06, 0, .06 + L * .38 + .03, 0, steel, 0, 0, 0, 4).scale.z = .3; break;
        case 'axe': CY(g, .015, .015, L * 1.1, 0, L * .35, 0, wood, 8); B(g, .035, .16, .22, 0, L * .82, .09, steel); B(g, .03, .08, .09, 0, L * .82, -.07, steel); break;
        case 'mace': CY(g, .014, .014, L * .95, 0, L * .3, 0, wood, 8); S(g, .065, 0, L * .82, 0, steel); for (let i = 0; i < 6; i++) { const a = i * 1.047; CO(g, .018, .05, Math.cos(a) * .065, L * .82, Math.sin(a) * .065, steel, Math.sin(a) * 1.5, 0, -Math.cos(a) * 1.5, 5); } break;
        case 'hammer': CY(g, .015, .015, L * 1.05, 0, L * .3, 0, wood, 8); B(g, .2, .1, .1, 0, L * .82, 0, steel); break;
        case 'spear': CY(g, .014, .014, Hn * 1.1, 0, Hn * .35, 0, wood, 8); CO(g, .035, .22, 0, Hn * .9 + .08, 0, steel, 0, 0, 0, 6); break;
        case 'staff': CY(g, .016, .02, Hn * 1.05, 0, Hn * .3, 0, wood, 8); S(g, .06, 0, Hn * .86, 0, MT(0x6ab0ff, { emissive: 0x2a60b0, emissiveIntensity: .8, roughness: .2 })); [-1, 1].forEach(q => SEG(g, [0, Hn * .8, 0], [q * .07, Hn * .92, 0], .008, .006, wood, false)); break;
        case 'bow': { let p = null; for (let i = 0; i <= 10; i++) { const a = -1.2 + i * 2.4 / 10, pt = [0, Math.sin(a) * Hn * .3 + L * .2, Math.cos(a) * -.12]; if (p) SEG(g, p, pt, .011, .011, wood, false); p = pt; } SEG(g, [0, Math.sin(-1.2) * Hn * .3 + L * .2, -Math.cos(1.2) * .12], [0, Math.sin(1.2) * Hn * .3 + L * .2, -Math.cos(1.2) * .12], .003, .003, MT(0xe8dcc0), false); break; }
      }
    };
    const addShield = (kind) => {
      const g = grp(handL, 0, -D.armR * 1.0, D.armR * 1.0); parts.shield = g; const sc = MT(col.outfit, { roughness: .6 }), s2 = MT(col.outfit2, { roughness: .6 }), r = Hn * .17;
      if (kind === 'kite') { const b = B(g, r * 1.6, r * 2.1, .035, 0, 0, .06, sc); const tip = CO(g, r * .8, r * .8, 0, -r * 1.35, .06, sc, 0, 0, PI, 3); tip.scale.z = .3; B(g, r * 1.6, .03, .045, 0, r * .3, .06, s2); B(g, .03, r * 2.1, .045, 0, 0, .06, s2); S(g, .035, 0, 0, .09, gold, 1, 1, .6); }
      else { const d = CY(g, r, r, .04, 0, 0, .06, sc, 24); d.rotation.x = PI / 2; const rm = new T.Mesh(new T.TorusGeometry(r, .012, 6, 24), steel); rm.position.z = .06; g.add(rm); const bs = S(g, .045, 0, 0, .1, steel, 1, 1, .6); }
    };
    /* ---------- strumenti musicali (tenuti al petto/alla bocca; pose 'play') ---------- */
    const INSTR = ['lute', 'lyre', 'violin', 'flute', 'panpipe', 'horn', 'drum', 'tambourine'];
    const addInstr = (kind) => {
      const k = Hn / 1.75, zf = D.td * 1.15 + .06 * k, wd = MT(0x8a5a2a, { roughness: .7 }), wd2 = MT(0x5a3a1a, { roughness: .8 }), eb = MT(0x241810, { roughness: .6 }), br = METAL(0xd4af37), sk = MT(0xe8e0c8, { roughness: .9 });
      const wind = kind === 'flute' || kind === 'panpipe' || kind === 'horn', ins = grp(wind ? head : torso, 0, wind ? -D.headR * .5 : TH * .5, wind ? D.headR * .95 : zf); parts.weapon = ins; const Sz = (v) => v * k, bs = (a, b, r1, r2, m) => SEG(ins, [Sz(a[0]), Sz(a[1]), Sz(a[2])], [Sz(b[0]), Sz(b[1]), Sz(b[2])], Sz(r1), Sz(r2), m, false);
      if (kind === 'lute') { ins.position.set(Sz(.0), TH * .38, zf); ins.rotation.z = .55; S(ins, Sz(.2), 0, 0, 0, wd, 1, 1.18, .55); S(ins, Sz(.17), 0, 0, Sz(.07), MT(0xd6b878), .9, 1.1, .12); S(ins, Sz(.045), 0, Sz(.02), Sz(.1), eb, 1, 1, .4); B(ins, Sz(.06), Sz(.5), Sz(.025), 0, Sz(.5), Sz(.04), eb); B(ins, Sz(.08), Sz(.1), Sz(.04), 0, Sz(.82), Sz(.02), eb).rotation.x = -.4; for (let i = 0; i < 4; i++) bs([(i - 1.5) * .012, .12, .11], [(i - 1.5) * .012, .85, .06], .0015, .0015, sk); }
      else if (kind === 'lyre') { ins.position.set(Sz(-.06), TH * .45, zf + Sz(.04)); ins.rotation.z = -.15; S(ins, Sz(.13), 0, 0, 0, wd, 1, .85, .5); [-1, 1].forEach(q => { bs([q * .1, .05, 0], [q * .15, .25, 0], .012, .01, wd); bs([q * .15, .25, 0], [q * .14, .45, 0], .01, .01, wd); }); bs([-.14, .45, 0], [.14, .45, 0], .01, .01, eb); for (let i = 0; i < 6; i++) bs([(i - 2.5) * .035, .08, .02], [(i - 2.5) * .045, .45, .02], .0014, .0014, sk); }
      else if (kind === 'violin') { ins.position.set(Sz(-.1), TH * .98, zf - Sz(.02)); ins.rotation.set(-.3, .5, 1.25); S(ins, Sz(.1), 0, Sz(-.02), 0, MT(0xa5622a), 1, 1.35, .35); S(ins, Sz(.085), 0, Sz(.12), 0, MT(0xa5622a), 1, 1, .35); B(ins, Sz(.03), Sz(.2), Sz(.02), 0, Sz(.3), Sz(.01), eb); S(ins, Sz(.025), 0, Sz(.42), 0, wd2); bs([.0, .0, .04], [.0, .4, .04], .0014, .0014, sk); bs([.0, 0, .04], [0, .4, .04], .0014, .0014, sk); }
      else if (kind === 'flute') { ins.rotation.set(0, 0, .1); bs([-.3, 0, 0], [.3, 0, 0], .012, .012, MT(0xb98a4a)); [0, 1, 2, 3, 4].forEach(i => S(ins, Sz(.007), Sz(-.08 + i * .06), Sz(.012), 0, eb)); }
      else if (kind === 'panpipe') { for (let i = 0; i < 8; i++) { const h = .16 - i * .012; B(ins, Sz(.022), Sz(h), Sz(.022), Sz(-.09 + i * .026), Sz(-h / 2), 0, wd); } B(ins, Sz(.22), Sz(.012), Sz(.012), 0, Sz(-.04), Sz(.012), wd2); }
      else if (kind === 'horn') { ins.rotation.set(-.2, -.5, .1); let p = [0, 0, 0]; for (let i = 1; i <= 8; i++) { const a = i / 8, q = [Math.sin(a * 1.3) * .2, a * .05, a * .3 + Math.cos(a * 1.3) * -.0]; bs(p, q, .012 + a * .012, .012 + a * .02, MT(0xe8e0c8)); p = q; } S(ins, Sz(.045), Sz(p[0]), Sz(p[1]), Sz(p[2]), br, 1, 1, .4); }
      else if (kind === 'drum') { ins.position.set(0, TH * .15, zf + Sz(.12)); ins.rotation.x = -.35; CY(ins, Sz(.17), Sz(.17), Sz(.2), 0, Sz(-.1), 0, MT(0x7a3a22)); CY(ins, Sz(.175), Sz(.175), Sz(.015), 0, Sz(.1), 0, sk, 20); [-1, 1].forEach(q => { bs([q * .08, .45, .1], [q * .13, .12, .02], .007, .007, wd2); }); bs([-.17, .06, 0], [.17, .06, 0], .004, .004, MT(0x3a2a1a)); }
      else if (kind === 'tambourine') { ins.position.set(Sz(.25), TH * 1.2, zf + Sz(.02)); ins.rotation.x = -.2; const ring = new T.Mesh(new T.TorusGeometry(Sz(.12), Sz(.016), 6, 18), wd); ins.add(ring); const hd = new T.Mesh(new T.CircleGeometry(Sz(.12), 18), new T.MeshStandardMaterial({ color: 0xe8e0c8, side: T.DoubleSide || 2 })); ins.add(hd); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; S(ins, Sz(.016), Math.cos(a) * Sz(.12), Math.sin(a) * Sz(.12), 0, br, 1, 1, .3); } }
    };
    if (spec.weapon && INSTR.includes(spec.weapon)) addInstr(spec.weapon); else if (spec.weapon) addWeapon(spec.weapon);
    if (spec.shield) addShield(spec.shield);

    /* ---------- pose ---------- */
    const wvert = () => { /* arma verticale nella mano destra */ hand.rotation.x = -(parts.armR.rotation.x + parts.foreR.rotation.x) - .1; };
    const svert = () => { handL.rotation.x = -(parts.armL.rotation.x + parts.foreL.rotation.x); };
    const poses = {
      idle: () => { parts.armR.rotation.set(-.25, 0, .12); parts.foreR.rotation.set(-.9, 0, 0); parts.armL.rotation.set(-.15, 0, -.12); parts.foreL.rotation.set(-.35, 0, 0); hand.rotation.set(-.5, 0, 0); handL.rotation.set(0, 0, 0); if (spec.weapon) wvert(); if (spec.shield) { parts.armL.rotation.set(-.35, 0, -.1); parts.foreL.rotation.set(-1.1, 0, 0); svert(); handL.rotation.x -= .1; } },
      guard: () => { parts.armR.rotation.set(-.6, 0, .1); parts.foreR.rotation.set(-1.0, 0, 0); parts.armL.rotation.set(-.5, 0, -.2); parts.foreL.rotation.set(-1.2, 0, 0); if (spec.weapon) wvert(); if (spec.shield) svert(); },
      attack: () => { parts.armR.rotation.set(-2.2, 0, .2); parts.foreR.rotation.set(-.5, 0, 0); parts.armL.rotation.set(-.4, 0, -.3); parts.foreL.rotation.set(-1.0, 0, 0); torso.rotation.y = .25; if (spec.weapon) hand.rotation.x = -(parts.armR.rotation.x + parts.foreR.rotation.x) + .6; },
      play: () => { const w = spec.weapon; if (w === 'flute' || w === 'panpipe' || w === 'horn') { parts.armR.rotation.set(-.95, 0, .12); parts.foreR.rotation.set(-1.9, 0, 0); parts.armL.rotation.set(-.95, 0, -.12); parts.foreL.rotation.set(-1.9, 0, 0); } else if (w === 'lute') { parts.armR.rotation.set(-.7, 0, -.1); parts.foreR.rotation.set(-1.2, 0, 0); parts.armL.rotation.set(-1.2, 0, -.5); parts.foreL.rotation.set(-.8, 0, 0); } else if (w === 'violin') { parts.armR.rotation.set(-1.3, 0, .3); parts.foreR.rotation.set(-1.0, 0, 0); parts.armL.rotation.set(-1.9, 0, -.2); parts.foreL.rotation.set(-1.4, 0, 0); } else if (w === 'lyre') { parts.armR.rotation.set(-.9, 0, -.15); parts.foreR.rotation.set(-1.3, 0, 0); parts.armL.rotation.set(-.95, 0, -.3); parts.foreL.rotation.set(-1.0, 0, 0); } else if (w === 'drum') { parts.armR.rotation.set(-.8, 0, .25); parts.foreR.rotation.set(-1.3, 0, 0); parts.armL.rotation.set(-.8, 0, -.25); parts.foreL.rotation.set(-1.3, 0, 0); } else { parts.armR.rotation.set(-2.4, 0, .3); parts.foreR.rotation.set(-.9, 0, 0); parts.armL.rotation.set(-.2, 0, -.15); parts.foreL.rotation.set(-.4, 0, 0); } },
      cast: () => { parts.armR.rotation.set(-1.9, 0, .5); parts.foreR.rotation.set(-.4, 0, 0); parts.armL.rotation.set(-1.9, 0, -.5); parts.foreL.rotation.set(-.4, 0, 0); if (spec.weapon) wvert(); }
    };
    const pose = n => { torso.rotation.y = 0; if (INSTR.includes(spec.weapon) && (!n || n === 'idle' || n === 'play')) n = 'play'; (poses[n] || poses.idle)(); if (spec.shield && (n === 'attack' || n === 'cast')) { parts.armL.rotation.set(-.55, 0, -.15); parts.foreL.rotation.set(-1.2, 0, 0); svert(); } }; pose(spec.pose || 'idle');
    /* ---------- fantasma: trasparente, luminoso, senza gambe (coda di nebbia) e fluttuante ---------- */
    let ghostFloat = 0;
    if (spec.ghost) {
      if (spec.ghostTail !== false) { [parts.legR, parts.legL].forEach(l => { if (l) l.visible = false; }); const gc = spec.ghostC != null ? spec.ghostC : 0xb8d0e8; const tl = new T.Mesh(new T.LatheGeometry([new T.Vector2(.001, 0), new T.Vector2(D.hw * .5, D.hipY * .25), new T.Vector2(D.hw * 1.1, D.hipY * .62), new T.Vector2(D.hw * 1.35, D.hipY)], 14), new T.MeshStandardMaterial({ color: gc })); tl.position.y = .12 * Hn; hips.add(tl); tl.position.y = -D.hipY + .12 * Hn; }
      ghostFloat = .1 * Hn; root.position.y = ghostFloat;
      const gcol = spec.ghostC, gop = spec.ghostO != null ? spec.ghostO : .6;
      root.traverse(m => { if (m.material && m.material.clone) { const mt = m.material.clone(); mt.transparent = true; mt.opacity = gop; mt.depthWrite = false; mt.side = T.DoubleSide || 2; if (gcol != null && mt.color) { const c0 = mt.color.getHex(), mix = (a, b, f) => { const r = (a >> 16 & 255) * (1 - f) + (b >> 16 & 255) * f, g = (a >> 8 & 255) * (1 - f) + (b >> 8 & 255) * f, bl = (a & 255) * (1 - f) + (b & 255) * f; return (r << 16) | (g << 8) | bl | 0; }; mt.color.setHex(mix(c0, gcol, .65)); } if (mt.emissive) { mt.emissive.setHex(gcol != null ? gcol : 0x80a0ff); mt.emissiveIntensity = .35; } m.material = mt; } });
      if (spec.ghostEyes !== false) [-1, 1].forEach(q => S(head, D.headR * .13, q * D.headR * .36, D.headR * .1, D.headR * .92, MT(0xe8ffff, { emissive: 0x80f0ff, emissiveIntensity: 1.6 })));
    }
    /* ---------- ANIMAZIONI: pg.play(nome,opts) + pg.update(t) ---------- */
    const ANIMS = ['idle', 'walk', 'run', 'guard', 'attack', 'cast', 'play', 'talk', 'wave', 'cheer', 'hit', 'die'];
    const ONE = { attack: 1.3, cast: 2.2, wave: 2.6, cheer: 2.2, hit: .7 };
    const snap = {}; ['torso', 'head', 'neck', 'legR', 'legL', 'shinR', 'shinL', 'tail', 'cloak', 'cape'].forEach(k => { const p = parts[k]; if (p) snap[k] = [p.rotation.x, p.rotation.y, p.rotation.z]; });
    const st = { by: null, name: (spec.pose && ANIMS.includes(spec.pose)) ? spec.pose : 'idle', t0: null, opts: {}, last: 0, x: 0, z: 0, yaw: null, ox: null, oz: null };
    const holdFix = () => { if (spec.weapon && !INSTR.includes(spec.weapon)) wvert(); if (spec.shield) svert(); };
    const PR = parts, flip = (a, b) => Math.sin(a) * b;
    function play(name, opts) { if (!ANIMS.includes(name)) name = 'idle'; st.name = name; st.opts = opts || {}; st.t0 = null; if (name === 'idle' || ONE[name]) { root.rotation.x = 0; root.rotation.z = 0; } }
    function update(t) {
      const dt = Math.min(.1, Math.max(0, t - st.last)); st.last = t; if (st.t0 == null) st.t0 = t; let u = t - st.t0, nm = st.name, o = st.opts;
      if (ONE[nm] && u > ONE[nm] && !o.loop) { st.name = nm = 'idle'; st.opts = o = {}; st.t0 = t; u = 0; }
      for (const k in snap) PR[k].rotation.set(snap[k][0], snap[k][1], snap[k][2]);
      if (st.by == null) st.by = root.position.y; let bounce = 0, tw = 0;
      const legs = !spec.ghost && PR.legR, br = Math.sin(t * 1.8);
      const isMus = INSTR.includes(spec.weapon);
      if (nm === 'idle' && isMus) nm = 'play';
      if (nm !== 'die') { root.rotation.x = 0; root.rotation.z = 0; }
      if (nm === 'idle') {
        poses.idle(); PR.torso.rotation.x += br * .012; PR.head.rotation.x += br * .01; PR.armR.rotation.z += br * .015; PR.armL.rotation.z -= br * .015;
        PR.head.rotation.y = Math.sin(t * .45) * .25 * (Math.sin(t * .17) > 0 ? 1 : .35); PR.torso.rotation.y = Math.sin(t * .3) * .05; root.rotation.z = Math.sin(t * .5) * .012; PR.armR.rotation.x += Math.sin(t * .9) * .03; PR.armL.rotation.x += Math.cos(t * .8) * .03; holdFix();
      } else if (nm === 'guard') {
        poses.guard(); PR.torso.rotation.x += br * .012; PR.torso.rotation.y = Math.sin(t * 1.1) * .05; PR.head.rotation.y = Math.sin(t * .6) * .15; PR.armR.rotation.x += Math.sin(t * 2.1) * .04; if (legs) { PR.legR.rotation.x -= .2; PR.legL.rotation.x += .15; } if (spec.weapon) wvert(); if (spec.shield) svert();
      } else if (nm === 'walk' || nm === 'run') {
        const run = nm === 'run', ph = t * Math.PI * 2 * (run ? 1.55 : 1.0), s = Math.sin(ph), c = Math.cos(ph), A = run ? .95 : .55;
        poses.idle(); if (run) { PR.foreR.rotation.x = -1.5; PR.foreL.rotation.x = -1.5; PR.torso.rotation.x += .16; PR.head.rotation.x -= .08; }
        if (legs) { PR.legR.rotation.x += -s * A; PR.legL.rotation.x += s * A; if (PR.shinR) { PR.shinR.rotation.x += Math.max(0, c) * (run ? 1.5 : .9); PR.shinL.rotation.x += Math.max(0, -c) * (run ? 1.5 : .9); } }
        const aw = run ? .8 : .45; PR.armL.rotation.x += s * aw * (spec.shield ? .2 : 1); PR.armR.rotation.x += -s * aw * (spec.weapon ? .3 : 1); PR.torso.rotation.y = s * (run ? .2 : .1); PR.head.rotation.y = -s * .05; PR.torso.rotation.z = c * .02;
        bounce = Math.abs(s) * (run ? .05 : .022) * Hn; if (PR.tail) PR.tail.rotation.y += Math.sin(ph) * .25; if (PR.cloak) PR.cloak.rotation.x += Math.abs(s) * (run ? .25 : .08); if (PR.cape) PR.cape.rotation.x += Math.abs(s) * (run ? .25 : .08); holdFix();
        if (o.move) { const sp = o.speed || (run ? 3.6 : 1.4) * Hn / 1.75; if (st.ox == null) { st.ox = root.position.x; st.oz = root.position.z; st.yaw = root.rotation.y; } const rad = o.radius || 0; if (rad) st.yaw += sp / rad * dt; st.x += Math.sin(st.yaw) * sp * dt; st.z += Math.cos(st.yaw) * sp * dt; root.position.x = st.ox + st.x; root.position.z = st.oz + st.z; root.rotation.y = st.yaw; }
      } else if (nm === 'attack') {
        const c = u / ONE.attack; let r; if (c < .3) r = (c / .3) ** 1.5; else if (c < .48) r = 1 - ((c - .3) / .18) * 1.1; else r = -.1 + (c - .48) / .52 * .1; const rec = c > .48 ? (c - .48) / .52 : 0;
        poses.guard(); PR.armR.rotation.set(lerpv(-.5, -2.6, r < 0 ? 0 : r) + (r < 0 ? 0 : 0), 0, .2); PR.foreR.rotation.set(lerpv(-.2, -.7, Math.max(0, r)), 0, 0); PR.torso.rotation.y = lerpv(.35, -.3, Math.max(0, r)) * (1 - rec * .7); PR.torso.rotation.x += .1 * (1 - Math.max(0, r)); PR.head.rotation.y = -PR.torso.rotation.y * .5;
        if (spec.weapon) PR.handR.rotation.x = -(PR.armR.rotation.x + PR.foreR.rotation.x) - .1 + (1 - Math.max(0, r)) * .8; if (spec.shield) { PR.armL.rotation.set(-.6, 0, -.2); PR.foreL.rotation.set(-1.2, 0, 0); svert(); }
        if (legs) { const lg = Math.sin(clampv(c / .5, 0, 1) * Math.PI) * .45; PR.legR.rotation.x -= lg; PR.legL.rotation.x += lg * .5; if (PR.shinL) PR.shinL.rotation.x += lg * .6; }
      } else if (nm === 'cast') {
        const c = u / ONE.cast, up = Math.min(1, c / .35), th = c > .65 ? Math.min(1, (c - .65) / .15) * (c > .85 ? 1 - (c - .85) / .15 : 1) : 0, tr = Math.sin(t * 22) * .035 * up;
        poses.cast(); PR.armR.rotation.set(lerpv(-.2, -1.9, up) + th * .5, 0, lerpv(.12, .5, up) - th * .4 + tr); PR.armL.rotation.set(lerpv(-.2, -1.9, up) + th * .5, 0, -lerpv(.12, .5, up) + th * .4 - tr); PR.torso.rotation.x += -.12 * up + th * .2; PR.head.rotation.x += -.2 * up + th * .1; bounce = th * .02 * Hn; holdFix();
        if (spec.shield) { PR.armL.rotation.set(-.55, 0, -.15); PR.foreL.rotation.set(-1.2, 0, 0); svert(); }
      } else if (nm === 'play') {
        poses.play(); const w = spec.weapon, b = Math.sin(t * 3.2); PR.torso.rotation.z = Math.sin(t * 1.6) * .05; PR.head.rotation.z = Math.sin(t * 1.6) * .06; PR.head.rotation.x += Math.sin(t * 3.2) * .03; PR.torso.rotation.x += Math.abs(b) * .015;
        if (w === 'lute' || w === 'lyre') { PR.foreR.rotation.x += Math.sin(t * 11) * .22; PR.armR.rotation.x += Math.sin(t * 5.5) * .05; PR.foreL.rotation.x += Math.sin(t * 1.6) * .12; PR.armL.rotation.z += Math.sin(t * 1.6) * .06; }
        else if (w === 'violin') { PR.armR.rotation.x += Math.sin(t * 3.2) * .22; PR.foreR.rotation.x += Math.sin(t * 3.2 + 1) * .38; PR.armL.rotation.x += Math.sin(t * 6.5) * .03; PR.head.rotation.z += .15; }
        else if (w === 'drum' || w === 'tambourine') { const p = Math.sin(t * 6.4), q = Math.sin(t * 6.4 + Math.PI); PR.armR.rotation.x += Math.max(0, p) * .55 - .15; PR.foreR.rotation.x += Math.max(0, p) * .35; PR.armL.rotation.x += Math.max(0, q) * .55 - .15; PR.foreL.rotation.x += Math.max(0, q) * .35; if (w === 'tambourine') { PR.armR.rotation.z += Math.sin(t * 20) * .08; PR.armL.rotation.z += Math.sin(t * 20 + 1) * .08; } PR.torso.rotation.y = Math.sin(t * 3.2) * .1; }
        else { PR.head.rotation.x += Math.max(0, Math.sin(t * 1.4)) * -.12; PR.head.rotation.y = Math.sin(t * .9) * .12; PR.armR.rotation.z += Math.sin(t * 9) * .03; PR.armL.rotation.z -= Math.sin(t * 9) * .03; PR.torso.rotation.x -= Math.max(0, Math.sin(t * 1.4)) * .1; }
        if (legs) { const tap = Math.max(0, Math.sin(t * 3.2 * Math.PI)); PR.legR.rotation.x -= tap * .12; if (PR.shinR) PR.shinR.rotation.x += tap * .25; }
        bounce = Math.abs(b) * .008 * Hn;
      } else if (nm === 'talk') {
        poses.idle(); PR.armR.rotation.x = -.9 + Math.sin(t * 2.3) * .4; PR.foreR.rotation.x = -1.2 + Math.sin(t * 3.1) * .3; PR.armR.rotation.z = .25; PR.head.rotation.x += Math.sin(t * 2.6) * .07; PR.head.rotation.y = Math.sin(t * .8) * .2; PR.torso.rotation.y = Math.sin(t * .8) * .08; PR.torso.rotation.x += br * .01; if (spec.weapon) PR.handR.rotation.x = -(PR.armR.rotation.x + PR.foreR.rotation.x) - .1; if (spec.shield) svert();
      } else if (nm === 'wave') {
        poses.idle(); const c = Math.min(1, u / .4); PR.armR.rotation.set(lerpv(-.25, -.3, c), 0, lerpv(.12, 2.55, c)); PR.foreR.rotation.set(-.35 * c, 0, Math.sin(t * 9) * .5 * c); PR.head.rotation.z = -.1 * c; PR.head.rotation.y = .15 * c; PR.handR.rotation.x = 0; if (spec.weapon) { /* arma abbassata */ } if (spec.shield) svert();
      } else if (nm === 'cheer') {
        poses.idle(); const c = Math.min(1, u / .25), jmp = Math.abs(Math.sin(t * 7)); PR.armR.rotation.set(-.3 * c, 0, lerpv(.12, 2.7, c) + Math.sin(t * 7) * .12); PR.armL.rotation.set(-.3 * c, 0, -lerpv(.12, 2.7, c) - Math.sin(t * 7) * .12); PR.foreR.rotation.x = -.3; PR.foreL.rotation.x = -.3; PR.head.rotation.x -= .15; bounce = jmp * .12 * Hn * .5; if (legs) { PR.legR.rotation.x += jmp * .2; PR.legL.rotation.x += jmp * .2; if (PR.shinR) { PR.shinR.rotation.x += jmp * .5; PR.shinL.rotation.x += jmp * .5; } }
      } else if (nm === 'hit') {
        const c = u / ONE.hit, k = Math.sin(c * Math.PI); poses.guard(); PR.torso.rotation.x += -.45 * k; PR.head.rotation.x += -.35 * k; PR.armR.rotation.z += .5 * k; PR.armL.rotation.z -= .5 * k; PR.armR.rotation.x += .5 * k; PR.armL.rotation.x += .5 * k; root.rotation.z = Math.sin(c * 9) * .05 * (1 - c); if (legs) { PR.legR.rotation.x += .2 * k; PR.legL.rotation.x -= .25 * k; } holdFix();
      } else if (nm === 'die') {
        const k = Math.min(1, u / 1.1), e = k * k * (3 - 2 * k); poses.idle(); PR.armR.rotation.z = .12 + .9 * e; PR.armL.rotation.z = -.12 - .9 * e; PR.armR.rotation.x = -.25 + .6 * e; PR.armL.rotation.x = -.15 + .6 * e; PR.head.rotation.x += .15 * e; root.rotation.x = -e * Math.PI / 2; root.position.y = st.by + e * .12 * Hn; if (legs) { PR.legR.rotation.x = .1 * e; PR.legL.rotation.x = -.15 * e; } if (PR.tail) PR.tail.rotation.x += e * .2; if (spec.weapon) wvert(); return;
      }
      root.position.y = st.by + (spec.ghost ? Math.sin(t * 1.6) * .035 * Hn : 0) + bounce;
    }
    function lerpv(a, b, k) { return a + (b - a) * k; } function clampv(v, a, b) { return Math.max(a, Math.min(b, v)); }
    root.scale.setScalar ? root.scale.setScalar(spec.scale || 1) : root.scale.set(spec.scale || 1, spec.scale || 1, spec.scale || 1);
    return { root, parts, pose, update, play, anims: ANIMS.slice(), state: st, height: Hn * (spec.scale || 1), info: { race: spec.race || 'fungril', variant: (spec.variant | 0) % 10, name: V.name, sex: V.sex }, dims: D };
  }
  const LABELS = { bard: 'Bardo', assassin: 'Assassino', druid: 'Druido', guardian: 'Guardiano', ranger: 'Ranger', rogue: 'Ladro', seraph: 'Seraph', sorcerer: 'Stregone', warlock: 'Warlock', warrior: 'Guerriero', wizard: 'Mago', witch: 'Strega', brawler: 'Lottatore', none: 'Nessuno', tunic: 'Tunica', leather: 'Cuoio', chain: 'Maglia', plate: 'Piastre', robe: 'Veste' };
  /* Preset ispirati ai mostri: stesso aspetto, ma come personaggio (razze compatibili) */
  const PRESETS = [
    { id: 'guardia_arciere', name: 'Guardia arciere', races: ['human','elf'], variant: 4, outfit: 'ranger', weapon: 'bow', c: { outfit: 0x2a4a8a, outfit2: 0x3a2a18 } },
    { id: 'guardia_lama', name: 'Guardia con lama', races: ['human','elf'], variant: 9, outfit: 'guardian', weapon: 'sword', shield: 'kite', c: { outfit: 0x2a4a8a, outfit2: 0xc0c8d0 } },
    { id: 'capoguardia', name: 'Capoguardia', races: ['human','elf'], variant: 2, outfit: 'guardian', weapon: 'spear', cloak: 0x2a4a8a, c: { outfit: 0x2a4a8a, outfit2: 0xc0c8d0, metal: 0xc8d0d8 } },
    { id: 'jk_tirapiedi', name: 'Jagged Knife – Tirapiedi', races: ['human','elf'], variant: 0, outfit: 'tunic', weapon: 'dagger', c: { outfit: 0x7a2020, outfit2: 0x1a1a1a } },
    { id: 'jk_bandito', name: 'Jagged Knife – Bandito', races: ['human','elf'], variant: 4, outfit: 'rogue', weapon: 'sword', c: { outfit: 0x7a2020, outfit2: 0x1a1a1a } },
    { id: 'jk_bandita', name: 'Jagged Knife – Bandita', races: ['human','elf'], variant: 7, outfit: 'rogue', weapon: 'sword', c: { outfit: 0x7a2020, outfit2: 0x1a1a1a } },
    { id: 'jk_spaccaginocchia', name: 'Jagged Knife – Spaccaginocchia', races: ['human','elf'], variant: 2, outfit: 'brawler', weapon: 'mace', c: { outfit: 0x7a2020, outfit2: 0x1a1a1a } },
    { id: 'jk_malefica', name: 'Jagged Knife – Malefica', races: ['human','elf'], variant: 5, outfit: 'witch', weapon: 'staff', c: { outfit: 0x7a2020, outfit2: 0x1a1a1a } },
    { id: 'jk_luogotenente', name: 'Jagged Knife – Luogotenente', races: ['human','elf'], variant: 2, outfit: 'warrior', weapon: 'axe', cloak: 0x7a2020, c: { outfit: 0x7a2020, outfit2: 0x1a1a1a } },
    { id: 'jk_ombra', name: 'Jagged Knife – Ombra', races: ['human','elf'], variant: 1, outfit: 'assassin', weapon: 'dagger', c: { outfit: 0x1a1214, outfit2: 0x7a2020 } },
    { id: 'jk_cecchina', name: 'Jagged Knife – Cecchina', races: ['human','elf'], variant: 7, outfit: 'ranger', weapon: 'bow', c: { outfit: 0x7a2020, outfit2: 0x1a1a1a } },
    { id: 'mercante', name: 'Mercante', races: ['human','elf'], variant: 0, outfit: 'bard', c: { outfit: 0x2a6a4a, outfit2: 0xd4af37 }, fat: .35 },
    { id: 'mercante_f', name: 'Mercante (donna)', races: ['human','elf'], variant: 5, outfit: 'bard', c: { outfit: 0x2a6a4a, outfit2: 0xd4af37 } },
    { id: 'anziano', name: 'Anziano del villaggio', races: ['human','elf'], variant: 3, outfit: 'druid', weapon: 'staff', c: { outfit: 0x7a8a5a, outfit2: 0x4a3a1a }, override: { hairC: 0xe8e8e8, beard: 'full', stoop: .3, skin: 0xc9a888, glow: 0 } },
    { id: 'druido_foresta', name: 'Druido della foresta', races: ['human','elf'], variant: 8, outfit: 'druid', weapon: 'staff', c: { outfit: 0x4a7a3a } },
    { id: 'briarwhip', name: 'Ranger Briarwhip', races: ['human','elf'], variant: 4, outfit: 'ranger', weapon: 'bow', cloak: 0x3a5a2a, c: { outfit: 0x3a5a2a } },
    { id: 'cortigiana', name: 'Cortigiana', races: ['human','elf'], variant: 5, outfit: 'bard', weapon: 'dagger', c: { outfit: 0x6a2a8a, outfit2: 0xd4af37 } },
    { id: 'nobile', name: 'Nobile minore', races: ['human','elf'], variant: 0, outfit: 'tunic', weapon: 'dagger', c: { outfit: 0x8a2a4a, outfit2: 0xd4af37 }, fat: .3 },
    { id: 'pirata_picchiatore', name: 'Pirata picchiatore', races: ['human','elf'], variant: 2, outfit: 'brawler', weapon: 'axe', c: { outfit: 0x8a6a3a, outfit2: 0x2a2a30 }, fat: .4 },
    { id: 'pirata_predone', name: 'Pirata predone', races: ['human','elf'], variant: 4, outfit: 'rogue', weapon: 'sword', c: { outfit: 0x7a5a3a, outfit2: 0x2a2a30 } },
    { id: 'mercenario', name: 'Mercenario', races: ['human','elf'], variant: 2, outfit: 'leather', weapon: 'sword', c: { outfit: 0x6a5a3a } },
    { id: 'spadamaga', name: 'Spadamaga', races: ['human','elf'], variant: 5, outfit: 'sorcerer', weapon: 'sword', c: { outfit: 0x2a3a8a, outfit2: 0xc0a030 } },
    { id: 'maestro_armi', name: "Maestro d'armi", races: ['human','elf'], variant: 2, outfit: 'warrior', weapon: 'sword', c: { outfit: 0x4a4a52, outfit2: 0x8a2a2a } },
    { id: 'predatrice', name: 'Predatrice con giavellotti', races: ['human','elf'], variant: 7, outfit: 'rogue', weapon: 'dagger', c: { outfit: 0x4a5a3a } },
    { id: 'mago_guerra', name: 'Mago da guerra', races: ['human','elf'], variant: 3, outfit: 'wizard', weapon: 'staff', c: { outfit: 0x8a2a2a, outfit2: 0x2a1a1a } },
    { id: 'cacciatore_ghiacci', name: 'Cacciatore dei ghiacci', races: ['human','elf'], variant: 4, outfit: 'ranger', weapon: 'bow', c: { outfit: 0xd8e4ec, outfit2: 0x6a7a8a } },
    { id: 'adepto_culto', name: 'Adepto del culto', races: ['human','elf'], variant: 3, outfit: 'warlock', weapon: 'staff', c: { outfit: 0x3a1a4a, outfit2: 0x8a2aa0 } },
    { id: 'giullare_lama', name: 'Giullare della lama danzante', races: ['human','elf'], variant: 5, outfit: 'bard', weapon: 'dagger', c: { outfit: 0xc03060, outfit2: 0x30a0c0 } },
    { id: 'soldato_silvano', name: 'Soldato silvano', races: ['faerie'], variant: 4, outfit: 'ranger', weapon: 'spear', c: { outfit: 0x4a6a30, outfit2: 0x5a3a20, metal: 0x6a5a40 } },
    { id: 'minotauro', name: 'Minotauro devastatore', races: ['firbolg'], variant: 2, outfit: 'leather', weapon: 'hammer', c: { outfit: 0x5a3a2a }, override: { skin: 0x6a4a3a, horn: 'bull', hairC: 0x2a1a10 } },
    { id: 'orco_caverne', name: 'Orco delle caverne', races: ['giant'], variant: 2, outfit: 'tunic', weapon: 'mace', c: { outfit: 0x6a5a40 }, fat: .5, override: { skin: 0x8a9a6a } },
    { id: 'gigante_corrotto', name: 'Gigante corrotto', races: ['giant'], variant: 2, outfit: 'chain', weapon: 'hammer', c: { outfit: 0x4a4a52 }, override: { skin: 0x7a8a82 } },
    { id: 'costrutto_clank', name: 'Costrutto', races: ['clank'], variant: 2, outfit: 'plate', weapon: 'hammer', c: { outfit: 0x7a7468, metal: 0x8a8e96 }, fat: .3 },
    { id: 'mu_bardo_liuto', grp: 'Musicisti', name: "Bardo con liuto", races: ['human','elf'], variant: 2, outfit: 'bard', weapon: 'lute', c: { outfit: 0x6a2a5a, outfit2: 0xd4af37 } },
    { id: 'mu_bardo_liuto_f', grp: 'Musicisti', name: "Bardessa con liuto", races: ['human','elf'], variant: 7, outfit: 'bard', weapon: 'lute', c: { outfit: 0x2a5a6a, outfit2: 0xe8c85a } },
    { id: 'mu_menestrello', grp: 'Musicisti', name: "Menestrello con lira", races: ['human','elf'], variant: 3, outfit: 'bard', weapon: 'lyre', c: { outfit: 0x3a6a3a, outfit2: 0xe8d9a0 } },
    { id: 'mu_lirista', grp: 'Musicisti', name: "Suonatrice di lira", races: ['human','elf'], variant: 8, outfit: 'bard', weapon: 'lyre', c: { outfit: 0xc8b890, outfit2: 0x8a6a3a } },
    { id: 'mu_violinista', grp: 'Musicisti', name: "Violinista di taverna", races: ['human','elf'], variant: 1, outfit: 'tunic', weapon: 'violin', c: { outfit: 0x8a3a2a, outfit2: 0x3a2a1a } },
    { id: 'mu_violinista_f', grp: 'Musicisti', name: "Violinista", races: ['human','elf'], variant: 6, outfit: 'tunic', weapon: 'violin', c: { outfit: 0x3a4a7a, outfit2: 0xe8dcc0 } },
    { id: 'mu_flautista', grp: 'Musicisti', name: "Flautista", races: ['human','elf'], variant: 4, outfit: 'tunic', weapon: 'flute', c: { outfit: 0x5a7a3a, outfit2: 0x4a3a1a } },
    { id: 'mu_flautista_f', grp: 'Musicisti', name: "Flautista (siringa)", races: ['human','elf'], variant: 9, outfit: 'druid', weapon: 'panpipe', c: { outfit: 0x7a8a5a, outfit2: 0x4a3a1a } },
    { id: 'mu_cornista', grp: 'Musicisti', name: "Cornista della guardia", races: ['human','elf'], variant: 0, outfit: 'guardian', weapon: 'horn', c: { outfit: 0x2a4a8a, outfit2: 0xc0c8d0 } },
    { id: 'mu_tamburino', grp: 'Musicisti', name: "Tamburino", races: ['human','elf'], variant: 3, outfit: 'tunic', weapon: 'drum', c: { outfit: 0x9a3a2a, outfit2: 0xe8dcc0 } },
    { id: 'mu_tamburellista', grp: 'Musicisti', name: "Danzatrice con tamburello", races: ['human','elf'], variant: 7, outfit: 'bard', weapon: 'tambourine', c: { outfit: 0xc8503a, outfit2: 0xd4af37 } },
    { id: 'mu_liutaio', grp: 'Musicisti', name: "Liutaio (con liuto in mano)", races: ['human','elf'], variant: 3, outfit: 'tunic', weapon: 'lute', c: { outfit: 0x8a6a3a, outfit2: 0x4a3a1a }, override: { hairC: 0x8a8a8a } },
    { id: 'mu_bardo_faerie', grp: 'Musicisti', name: "Bardo silvano con flauto", races: ['faerie'], variant: 0, outfit: 'bard', weapon: 'flute', c: { outfit: 0x4a8a5a, outfit2: 0xd8e8a0 } },
    { id: 'mu_bardo_firbolg', grp: 'Musicisti', name: "Cornista firbolg", races: ['firbolg'], variant: 2, outfit: 'tunic', weapon: 'horn', c: { outfit: 0x5a4a2a, outfit2: 0xa88a4a } },
    { id: 'mu_tamburo_gigante', grp: 'Musicisti', name: "Tamburino gigante", races: ['giant'], variant: 2, outfit: 'tunic', weapon: 'drum', c: { outfit: 0x7a3a2a, outfit2: 0x2a2a2a } },
    { id: 'mu_clank_musicista', grp: 'Musicisti', name: "Clank musicista (liuto)", races: ['clank'], variant: 0, outfit: 'tunic', weapon: 'lute' },
    { id: 'gh_liutaio', grp: 'Fantasmi', name: "Fantasma del liutaio", races: ['human','elf'], variant: 3, outfit: 'tunic', weapon: 'lute', ghost: 1, ghostC: 0xb0c8e0, ghostO: 0.6, c: { outfit: 0x8a6a3a } },
    { id: 'gh_bardo', grp: 'Fantasmi', name: "Spettro del bardo", races: ['human','elf'], variant: 2, outfit: 'bard', weapon: 'lute', ghost: 1, ghostC: 0xc8b0e8, ghostO: 0.6 },
    { id: 'gh_fanciulla', grp: 'Fantasmi', name: "Fantasma di fanciulla", races: ['human','elf'], variant: 7, outfit: 'robe', weapon: undefined, ghost: 1, ghostC: 0xd8e8f0, ghostO: 0.55 },
    { id: 'gh_dama', grp: 'Fantasmi', name: "Dama pallida", races: ['human','elf'], variant: 8, outfit: 'robe', weapon: undefined, ghost: 1, ghostC: 0xe8d8e8, ghostO: 0.55, cloak: 0x3a2a4a },
    { id: 'gh_cavaliere', grp: 'Fantasmi', name: "Cavaliere spettrale", races: ['human','elf'], variant: 2, outfit: 'plate', weapon: 'sword', ghost: 1, ghostC: 0x90b0c8, ghostO: 0.65, shield: 'kite' },
    { id: 'gh_soldato', grp: 'Fantasmi', name: "Soldato dannato", races: ['human','elf'], variant: 0, outfit: 'chain', weapon: 'spear', ghost: 1, ghostC: 0xa0b8a0, ghostO: 0.6 },
    { id: 'gh_sacerdote', grp: 'Fantasmi', name: "Sacerdote spettrale", races: ['human','elf'], variant: 4, outfit: 'robe', weapon: 'staff', ghost: 1, ghostC: 0xc0d0f0, ghostO: 0.6 },
    { id: 'gh_ladro', grp: 'Fantasmi', name: "Ombra senza pace", races: ['human','elf'], variant: 1, outfit: 'rogue', weapon: 'dagger', ghost: 1, ghostC: 0x7088a8, ghostO: 0.5, cloak: 0x202838 },
    { id: 'gh_anziano', grp: 'Fantasmi', name: "Anziano defunto", races: ['human','elf'], variant: 3, outfit: 'druid', weapon: 'staff', ghost: 1, ghostC: 0xc8d0c0, ghostO: 0.55 },
    { id: 'gh_bambino', grp: 'Fantasmi', name: "Fantasma di bambino", races: ['human','elf'], variant: 5, outfit: 'tunic', weapon: undefined, ghost: 1, ghostC: 0xe0f0f8, ghostO: 0.55, scale: .62 },
    { id: 'gh_banshee', grp: 'Fantasmi', name: "Banshee", races: ['elf'], variant: 8, outfit: 'robe', weapon: undefined, ghost: 1, ghostC: 0xa8f0e8, ghostO: 0.6, cloak: 0x1a3a3a },
    { id: 'gh_spettro_nano', grp: 'Fantasmi', name: "Spettro minatore", races: ['human','elf'], variant: 2, outfit: 'tunic', weapon: 'mace', ghost: 1, ghostC: 0xd8c070, ghostO: 0.55 },
    { id: 'gh_viandante', grp: 'Fantasmi', name: "Viandante senza volto", races: ['human','elf'], variant: 0, outfit: 'tunic', weapon: undefined, ghost: 1, ghostC: 0x8898b0, ghostO: 0.45, ghostEyes: false },
    { id: 'cv_marcus', grp: 'Assemblea dei cavalli', name: "Sir Marcus Delacur", races: ['human'], variant: 2, outfit: 'plate', weapon: 'sword', shield: 'kite', cloak: 0x7a1a1a, c: { outfit: 0xb8c0c8, outfit2: 0x7a1a1a, metal: 0xc8d0d8 } },
    { id: 'cv_marcus_scudiero', grp: 'Assemblea dei cavalli', name: "Scudiero di Marcus", races: ['human'], variant: 0, outfit: 'chain', weapon: 'spear', c: { outfit: 0x7a1a1a, outfit2: 0x3a2a18 } },
    { id: 'cv_stalliere', grp: 'Assemblea dei cavalli', name: "Stalliere", races: ['human'], variant: 1, outfit: 'tunic', weapon: undefined, c: { outfit: 0x8a7a50, outfit2: 0x4a3a20 } },
    { id: 'cv_stalliera', grp: 'Assemblea dei cavalli', name: "Stalliera", races: ['human'], variant: 7, outfit: 'tunic', weapon: undefined, c: { outfit: 0x5a7a50, outfit2: 0x4a3a20 } },
    { id: 'tv_gorak_cuoco', grp: 'Taverna', name: "Gorak, cuoco troll", races: ['giant'], variant: 2, outfit: 'tunic', weapon: undefined, fat: 1, c: { outfit: 0xe8e0d0, outfit2: 0x6a4a2a } },
    { id: 'tv_oste', grp: 'Taverna', name: "Oste", races: ['human'], variant: 3, outfit: 'tunic', weapon: undefined, fat: 1, c: { outfit: 0x8a6a3a, outfit2: 0xe8e0d0 } },
    { id: 'tv_cameriera', grp: 'Taverna', name: "Cameriera", races: ['human'], variant: 7, outfit: 'tunic', weapon: undefined, c: { outfit: 0x7a3a3a, outfit2: 0xf0ece0 } },
    { id: 'tv_medico', grp: 'Taverna', name: "Medico (camice bianco)", races: ['human','elf'], variant: 3, outfit: 'robe', weapon: undefined, c: { outfit: 0xf2f0e8, outfit2: 0xb8b4a8 } },
    { id: 'tv_portantino', grp: 'Taverna', name: "Portantino", races: ['human'], variant: 0, outfit: 'tunic', weapon: undefined, c: { outfit: 0xe8e4d8, outfit2: 0x8a8a8a } }
  ];
  const list = () => Object.keys(RACES).map(k => ({ id: k, label: RACES[k].label, variants: RACES[k].V.map((v, i) => ({ index: i, name: v.name, sex: v.sex })) }));
  return { build, list, PRESETS, RACES, LABELS, CLASSES: ['bard', 'assassin', 'druid', 'guardian', 'ranger', 'rogue', 'seraph', 'sorcerer', 'warlock', 'warrior', 'wizard', 'witch', 'brawler'], OUTFITS: ['none', 'tunic', 'leather', 'chain', 'plate', 'robe'], WEAPONS: ['none', 'sword', 'axe', 'mace', 'spear', 'dagger', 'staff', 'hammer', 'bow', 'lute', 'lyre', 'violin', 'flute', 'panpipe', 'horn', 'drum', 'tambourine'], SHIELDS: ['none', 'round', 'kite'], POSES: ['idle', 'guard', 'attack', 'cast', 'play'] };
});
