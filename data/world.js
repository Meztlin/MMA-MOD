// Countries, families, and the short random lines used around births, deaths and quiet years.
(() => {
  const w = s => s.split(' ');

  OL.countries = {
    Australia: { f: w('Matilda Isla Georgia Tahlia Bronte Skye'), m: w('Lachlan Angus Jarrah Hamish Darcy Cooper'), last: w('Whitlock Barlow Tranter Kingsford Mulcahy') },
    Brazil: { f: w('Marina Beatriz Luana Yara Camila Helena'), m: w('Thiago Rafael Caio Mateus Davi Heitor'), last: w('Moreira Tavares Azevedo Pinheiro Barros') },
    Canada: { f: w('Maeve Chloe Aurora Sadie Noemie Wren'), m: w('Emile Beckett Tristan Rowan Felix Owen'), last: w('Lavoie Mackenzie Bouchard Fraser Penner') },
    Egypt: { f: w('Nour Salma Farida Habiba Mariam Dalia'), m: w('Youssef Karim Omar Tarek Ziad Hany'), last: w('Mansour Shafik Fahmy Naguib Sabry') },
    France: { f: w('Colette Margaux Ines Elodie Apolline Lise'), m: w('Bastien Lucien Remy Gaspard Theo Armand'), last: w('Marchand Delorme Fournier Perrin Vasseur') },
    Germany: { f: w('Frieda Lotte Greta Annika Paula Heike'), m: w('Anselm Jonas Emil Matthis Konrad Lars'), last: w('Brandt Vogel Lindner Kessler Ostermann') },
    India: { f: w('Ananya Meera Kavya Ishani Diya Rukmini'), m: w('Arjun Rohan Vikram Kabir Dev Aarav'), last: w('Iyer Deshmukh Banerjee Chauhan Pillai') },
    Ireland: { f: w('Aoife Niamh Saoirse Orla Ciara Roisin'), m: w('Cillian Oisin Declan Eoin Fionn Ronan'), last: w('Gallagher Brennan Keane Devlin Tierney') },
    Italy: { f: w('Ginevra Chiara Fiamma Bianca Alessia Rosa'), m: w('Matteo Luca Enzo Dario Pietro Silvio'), last: w('Ferraro Bellini Conti Marchetti Serra') },
    Japan: { f: w('Hana Yui Sakura Mio Akari Rin'), m: w('Haruto Sota Ren Kaito Daiki Yuma'), last: w('Hayashi Mori Fujita Okada Nishimura') },
    Kenya: { f: w('Wanjiru Akinyi Zawadi Nyambura Makena Achieng'), m: w('Kamau Otieno Kiprop Mwangi Baraka Juma'), last: w('Njoroge Odhiambo Kariuki Mutua Cheruiyot') },
    Mexico: { f: w('Ximena Valeria Renata Lucia Paloma Itzel'), m: w('Santiago Emiliano Diego Joaquin Tomas Andres'), last: w('Cervantes Navarro Salgado Ibarra Montes') },
    Netherlands: { f: w('Fenna Sanne Lieke Noor Maud Tess'), m: w('Daan Sem Bram Thijs Joris Ruben'), last: w('Dekker Visser Bakker Hoekstra Mulder') },
    Nigeria: { f: w('Adaeze Folake Ngozi Temi Zainab Ifeoma'), m: w('Chidi Tunde Emeka Segun Musa Obinna'), last: w('Okafor Adeyemi Balogun Eze Danjuma') },
    'United Kingdom': { f: w('Poppy Imogen Freya Harriet Nell Beth'), m: w('Alfie Rupert Callum Rhys Jasper Edwin'), last: w('Pemberton Ashworth Llewellyn Thorne Hargreaves') },
    'United States': { f: w('Savannah June Harper Delilah Naomi Quinn'), m: w('Wyatt Jamal Elliot Mason Desmond Theodore'), last: w('Calloway Bishop Whitaker Reyes Sinclair') },
  };

  OL.families = {
    'Night-shift bakers': { text: 'They run a bakery at 3 a.m. You smell faintly of rye.' },
    'Retired circus folk': { text: 'Your cot is a repurposed cannon. It has been certified. Mostly.' },
    'Competitive gardeners': { text: 'You are the second most photographed thing in the house, after a marrow.' },
    'Lighthouse keepers': { text: 'Your night light is visible from eleven miles out.' },
    'Small-town lawyers': { text: 'Your birth announcement has footnotes.' },
    'Ferry mechanics': { text: 'Your first lullaby is a diesel engine that nearly starts.' },
    'Failed inventors': { text: 'The pram has six gears and no brakes.' },
    'Quiet accountants': { text: 'You are entered in the household ledger under "ongoing".' },
    'Wedding musicians': { text: 'You have heard the same eight love songs four hundred times.' },
    'Goat farmers': { text: 'A goat gets to you before the photographer does.' },
    'Royals of a very small country': { royal: true, text: 'Four trumpeters announce you. Two of them are related to you.' },
  };

  OL.births = [
    'The midwife says you look like a very small judge.',
    'You arrive nine days late and offer no explanation.',
    'It is raining so hard that the doctor arrives by canoe.',
    'You sneeze before you cry. Everyone claps.',
    'You grab the doctor\'s glasses and refuse to negotiate.',
    'The power goes out for one minute. You are delivered by torchlight.',
  ];

  // Each one finishes the sentence "You die at 81, ...".
  OL.deaths = {
    old: [
      'asleep in your favourite chair, halfway through a good biscuit',
      'peacefully, having just won an argument',
      'in bed, with the window open and the radio on low',
      'of old age, which you had been warned about',
      'mid-nap, with a cat of unclear ownership on your feet',
    ],
    sudden: [
      'after a disagreement with a flight of stairs',
      'when a stage piano is delivered to the wrong floor, quickly',
      'of a heart that had done its best',
      'on an icy path you had been meaning to grit',
    ],
    illness: [
      'after a long illness, with better jokes than the doctors',
      'when your health finally gives out',
      'in hospital, having memorised the ceiling',
    ],
  };

  OL.griefs = [
    'You keep the voicemail.',
    'The kitchen is too quiet.',
    'Someone brings a casserole. Then nine more people do.',
    'You find a shopping list in familiar handwriting and have to sit down.',
    'You tell the good stories first.',
  ];

  // First match wins, so the last one must always be true.
  OL.titles = [
    { name: 'The Quiet One at Number 9', when: l => l.kills >= 5 },
    { name: 'The Unsolved Case', when: l => l.flags.blood && !l.flags.record },
    { name: 'The Century Club', when: l => l.age >= 100 },
    { name: 'Gone Too Soon', when: l => l.age < 35 },
    { name: 'The Crowned Head of Nine Square Miles', when: l => l.flags['top-royal'] },
    { name: 'The Name on the Trophy', when: l => l.flags['top-athlete'] },
    { name: 'The Song Stuck in Everyone\'s Head', when: l => l.flags['top-musician'] },
    { name: 'The Face on Every Poster', when: l => l.flags['top-actor'] },
    { name: 'The One Who Ran the Country', when: l => l.flags['top-politician'] },
    { name: 'The Name on the Building', when: l => l.flags['top-business'] },
    { name: 'The Shadow Behind the Dry Cleaner\'s', when: l => l.flags['top-crime'] },
    { name: 'The Patron Saint of Next Door', when: l => l.stats.karma >= 85 },
    { name: 'The Cautionary Tale', when: l => l.stats.karma <= 15 },
    { name: 'The Full House', when: (l, happy, kids) => kids >= 4 },
    { name: 'The Living Anecdote', when: l => l.moments.length >= 10 },
    { name: 'The Sunny Side', when: (l, happy) => happy >= 72 },
    { name: 'The Long Sigh', when: (l, happy) => happy <= 40 },
    { name: 'The Walking Library', when: l => l.stats.smarts >= 85 },
    { name: 'The Unreasonably Fit Pensioner', when: l => l.age >= 65 && l.stats.fitness >= 65 },
    { name: 'The Mattress Full of Cash', when: l => l.money >= 100000 },
    { name: 'A Perfectly Good Life', when: () => true },
  ];

  const quiet = (from, to, lines) => lines.forEach(text => OL.flavor.push({ age: [from, to], text }));
  quiet(0, 4, [
    'You spend most of the year studying your own feet. Findings are inconclusive.',
    'You learn a new word and use it on the postman 40 times.',
    'A spoon becomes your closest confidant.',
    'You refuse all food that is not beige.',
    'You discover the lid. Then the thing under the lid. Huge year.',
  ]);
  quiet(5, 12, [
    'You lose a tooth, find it, and lose it again.',
    'You spend the summer as a pirate with strict office hours.',
    'You collect 61 bottle caps. You will not be explaining why.',
    'You grow four centimetres and out of every shoe you own.',
    'You start a detective agency. Your only case is your own missing sock.',
    'A substitute teacher calls you by the wrong name for a term. You answer to it.',
  ]);
  quiet(13, 17, [
    'You sleep until noon and call it research.',
    'You write a poem about rain. It is not about rain.',
    'You change your handwriting twice.',
    'You perfect a sigh that can be heard two rooms away.',
    'Your voice does something new in the middle of a presentation.',
  ]);
  quiet(18, 39, [
    'You buy a plant. The plant has concerns.',
    'You own a drawer that is only cables now.',
    'You learn to cook one dish and serve it to everyone you know.',
    'You say "we should catch up soon" 34 times.',
    'You assemble a shelf. It leans, like it is listening.',
    'You read the first chapter of nine books.',
  ]);
  quiet(40, 64, [
    'You make a noise when you sit down now. When did that start?',
    'You develop a strong opinion about gravel.',
    'You are asked for directions and give them magnificently.',
    'You find the good scissors. You hide the good scissors.',
    'You wave at someone who was waving at someone else. You move towns, mentally.',
  ]);
  quiet(65, 130, [
    'You feed the birds. They have started bringing friends.',
    'You tell a story about 1 fish. It is now 3 fish.',
    'You beat a teenager at cards and are not gracious about it.',
    'You take a nap so good that you tell people about it.',
    'Your knees forecast rain. Your knees are correct.',
    'You reorganise the photographs and lose an entire afternoon to one of them.',
  ]);
})();
