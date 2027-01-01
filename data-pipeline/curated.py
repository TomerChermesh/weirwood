"""Hand-curated reference data: sources, eras, regions, swords, flagship events and canon corrections.

Facts follow the books (ASOIAF, Dunk & Egg, Fire & Blood, The World of Ice & Fire, The Rise of the Dragon).
Summaries are written fresh for Weirwood. TV-only material is flagged, never silently merged.
"""

SOURCES = [
    ('AGOT', 'A Game of Thrones', 'novel', 1996),
    ('ACOK', 'A Clash of Kings', 'novel', 1998),
    ('ASOS', 'A Storm of Swords', 'novel', 2000),
    ('AFFC', 'A Feast for Crows', 'novel', 2005),
    ('ADWD', 'A Dance with Dragons', 'novel', 2011),
    ('TWOW', 'The Winds of Winter (sample chapters)', 'novel', None),
    ('THK', 'The Hedge Knight', 'novella', 1998),
    ('TSS', 'The Sworn Sword', 'novella', 2003),
    ('TMK', 'The Mystery Knight', 'novella', 2010),
    ('TPATQ', 'The Princess and the Queen', 'novella', 2013),
    ('TRP', 'The Rogue Prince', 'novella', 2014),
    ('TSOD', 'The Sons of the Dragon', 'novella', 2017),
    ('TWOIAF', 'The World of Ice & Fire', 'history', 2014),
    ('FAB', 'Fire & Blood', 'history', 2018),
    ('TROD', 'The Rise of the Dragon', 'companion', 2022),
    ('GOT_TV', 'Game of Thrones (HBO)', 'tv', 2011),
    ('HOTD_TV', 'House of the Dragon (HBO)', 'tv', 2022),
    ('AKOTSK_TV', 'A Knight of the Seven Kingdoms (HBO)', 'tv', 2026),
]

# slug, name, start, end, summary (original text)
ERAS = [
    ('dawn-age', 'The Dawn Age', -12000, -10000,
     'Before written history: the children of the forest and the giants share an empty Westeros until the First Men cross the Arm of Dorne with bronze and horses. War between them ends only with the Pact on the Isle of Faces.'),
    ('age-of-heroes', 'The Age of Heroes', -10000, -6000,
     'The age of legend. The great houses of the First Men are founded, the Long Night falls and is broken, the Night\'s Watch is raised and Brandon the Builder raises the Wall.'),
    ('coming-of-the-andals', 'The Coming of the Andals', -6000, -4000,
     'Andal warriors with iron weapons and the seven-pointed star carved on their flesh cross the narrow sea, cut down the weirwoods and overthrow every First Men kingdom south of the Neck.'),
    ('hundred-kingdoms', 'The Hundred Kingdoms', -4000, -2,
     'Petty kingdoms merge into seven. Valyria rises in the east and falls in the Doom, Nymeria brings the Rhoynar to Dorne, and the last Targaryens wait on Dragonstone.'),
    ('aegons-conquest', 'Aegon\'s Conquest', -2, 37,
     'Aegon Targaryen and his sister-wives land at the mouth of the Blackwater with three dragons. Six of the seven kingdoms bow; the Iron Throne is forged from the swords of the fallen.'),
    ('reign-of-the-old-king', 'The Reign of the Old King', 37, 103,
     'Aenys the weak and Maegor the Cruel give way to Jaehaerys the Conciliator and Good Queen Alysanne, whose long peace builds roads, laws and the realm itself.'),
    ('dance-of-the-dragons', 'The Dance of the Dragons', 103, 131,
     'Viserys I\'s golden reign leaves two heirs - his daughter Rhaenyra and his son Aegon. Their civil war sets dragon against dragon and ends with most of the dragons dead.'),
    ('dragonless-kings', 'The Dragonless Kings', 131, 196,
     'A broken dynasty rules without dragons: the boy king Aegon III, Daeron the Young Dragon\'s conquest of Dorne, Baelor the Blessed\'s piety and Aegon the Unworthy\'s legitimised bastards.'),
    ('blackfyre-rebellions', 'The Blackfyre Rebellions', 196, 260,
     'Daemon Blackfyre claims the throne with the Conqueror\'s sword. Five rebellions and the Great Spring Sickness shape the age of Ser Duncan the Tall and Prince Aegon, called Egg.'),
    ('fall-of-the-dragons', 'The Fall of the Dragons', 260, 283,
     'Fire at Summerhall, the mad reign of Aerys II and the abduction of Lyanna Stark bring Robert Baratheon\'s rebellion and the end of three hundred years of Targaryen rule.'),
    ('reign-of-the-stag', 'The Reign of the Stag', 283, 298,
     'King Robert I rules from the Iron Throne with Jon Arryn as Hand. Balon Greyjoy rebels and is broken; across the sea the last Targaryens grow up in exile.'),
    ('war-of-the-five-kings', 'The War of the Five Kings', 298, 302,
     'Robert dies, Eddard Stark is beheaded and five kings claim the realm, while dragons wake in the east and the Others stir beyond the Wall. The story of A Song of Ice and Fire.'),
]

# slug, name, capital, summary
REGIONS = [
    ('the-north', 'The North', 'Winterfell', 'The largest of the kingdoms: cold, vast and thinly peopled, ruled by the Starks for eight thousand years. Its people keep the old gods of the forest.'),
    ('the-iron-islands', 'The Iron Islands', 'Pyke', 'A harsh archipelago off the western coast whose ironborn reavers worship the Drowned God and live by the Old Way of raid and thrall.'),
    ('the-riverlands', 'The Riverlands', 'Riverrun', 'Fertile country cut by the forks of the Trident, fought over by every neighbour. Ruled from Riverrun by House Tully since the Conquest.'),
    ('the-vale', 'The Vale of Arryn', 'The Eyrie', 'A mountain-ringed valley guarded by the Bloody Gate, home of the Arryns, oldest line of Andal nobility.'),
    ('the-westerlands', 'The Westerlands', 'Casterly Rock', 'Hill country rich in gold and silver mines, ruled by the Lannisters of Casterly Rock.'),
    ('the-reach', 'The Reach', 'Highgarden', 'The most fertile and populous region, land of chivalry, vineyards and the Citadel of Oldtown. Ruled by the Tyrells after the Gardeners burned on the Field of Fire.'),
    ('the-stormlands', 'The Stormlands', "Storm's End", 'Rain-lashed coast and deep forest between the Reach and the narrow sea, seat of the Storm Kings and later of House Baratheon.'),
    ('dorne', 'Dorne', 'Sunspear', 'The sun-baked south, never conquered by dragons. Rhoynish customs give women equal inheritance; the Martells rule as princes.'),
    ('the-crownlands', 'The Crownlands', "King's Landing", 'The lands around Blackwater Bay held directly by the crown, with King\'s Landing, Dragonstone and the islands of the narrow sea.'),
    ('beyond-the-wall', 'Beyond the Wall', None, 'The haunted forest, the Frostfangs and the Lands of Always Winter: home of the free folk, giants, the children of the forest - and the Others.'),
    ('essos', 'Essos', None, 'The great eastern continent: the Free Cities, the Dothraki sea, Slaver\'s Bay and the ruins of the Valyrian Freehold.'),
    ('valyria', 'Valyria', None, 'The smoking ruin of the dragonlord Freehold, destroyed in the Doom about a century before the Conquest.'),
    ('sothoryos', 'Sothoryos', None, 'The jungle continent south of the Summer Sea, largely unexplored and deadly to those who try.'),
]

# slug, name, valyrian, house page, wiki page, summary, reforged_from, canon, wielders [(page, from, to)]
SWORDS = [
    ('ice', 'Ice', True, 'House Stark', 'Ice', 'The Valyrian steel greatsword of House Stark, as wide as a man\'s hand and nearly as tall as a boy. Eddard Stark carried it to execute deserters; after his death Tywin Lannister had it melted down.', None, 'books',
     [('Eddard Stark', None, 299), ('Ilyn Payne', 299, 299)]),
    ('oathkeeper', 'Oathkeeper', True, 'House Lannister', 'Oathkeeper', 'One of two swords forged from Ice. Jaime Lannister gave it to Brienne of Tarth to keep his oath to Catelyn Stark and find her daughters.', 'ice', 'books',
     [('Jaime Lannister', 300, 300), ('Brienne of Tarth', 300, None)]),
    ('widows-wail', "Widow's Wail", True, 'House Lannister', "Widow's Wail", 'The second sword forged from Ice, a wedding gift from Tywin to King Joffrey, who used it to hack apart a book. It passed to Tommen after Joffrey\'s death.', 'ice', 'books',
     [('Joffrey Baratheon', 300, 300), ('Tommen Baratheon', 300, None)]),
    ('longclaw', 'Longclaw', True, 'House Mormont', 'Longclaw', 'The bastard sword of House Mormont, given a new white-wolf pommel when Lord Commander Jeor Mormont gave it to Jon Snow for saving his life.', None, 'books',
     [('Jorah Mormont', None, 298), ('Jeor Mormont', None, 298), ('Jon Snow', 298, None)]),
    ('blackfyre', 'Blackfyre', True, 'House Targaryen', 'Blackfyre', 'The sword of Aegon the Conqueror, borne by Targaryen kings until Aegon IV gave it to his bastard Daemon, who took its name and claimed the throne. It went into exile with Bittersteel.', None, 'books',
     [('Aegon I Targaryen', -2, 37), ('Aenys I Targaryen', 37, 42), ('Maegor I Targaryen', 42, 48), ('Jaehaerys I Targaryen', 48, 103), ('Daemon Blackfyre', 184, 196), ('Aegor Rivers', 196, 260)]),
    ('dark-sister', 'Dark Sister', True, 'House Targaryen', 'Dark Sister', 'Queen Visenya\'s slender longsword, a lady\'s blade. Later carried by Prince Daemon Targaryen in the Dance and by Brynden Rivers, Bloodraven, who took it to the Wall.', None, 'books',
     [('Visenya Targaryen', -2, 44), ('Baelon Targaryen', None, 101), ('Daemon Targaryen', None, 130), ('Brynden Rivers', None, None)]),
    ('lady-forlorn', 'Lady Forlorn', True, 'House Corbray', 'Lady Forlorn', 'The Valyrian blade of House Corbray of Heart\'s Home in the Vale, now carried by the dangerous Ser Lyn Corbray.', None, 'books',
     [('Lyn Corbray', None, None)]),
    ('heartsbane', 'Heartsbane', True, 'House Tarly', 'Heartsbane', 'The ancestral greatsword of House Tarly of Horn Hill, which Lord Randyll swore his gentle son Samwell would never inherit.', None, 'books',
     [('Randyll Tarly', None, None)]),
    ('lamentation', 'Lamentation', True, 'House Royce', 'Lamentation', 'The Valyrian steel sword of the Royces of Runestone, carried by Bronze Yohn Royce.', None, 'books',
     [('Yohn Royce', None, None)]),
    ('nightfall', 'Nightfall', True, 'House Harlaw', 'Nightfall', 'The Valyrian blade of House Harlaw, borne by Ser Harras Harlaw, the Knight of Grey Garden.', None, 'books', []),
    ('red-rain', 'Red Rain', True, 'House Drumm', 'Red Rain', 'A Valyrian steel longsword taken in a reaving by an ancestor of House Drumm of Old Wyk, carried by Lord Dunstan Drumm at the Kingsmoot.', None, 'books', []),
    ('brightroar', 'Brightroar', True, 'House Lannister', 'Brightroar', 'The lost Valyrian greatsword of House Lannister, carried by King Tommen II on his doomed voyage to the ruins of Valyria.', None, 'books', []),
    ('orphan-maker', 'Orphan-Maker', True, 'House Toland', 'Orphan-Maker', 'The ancestral Valyrian blade of House Toland of Ghost Hill in Dorne.', None, 'books', []),
    ('dawn', 'Dawn', False, 'House Dayne', 'Dawn', 'Not Valyrian steel but forged from the heart of a fallen star, milk-pale and as strong. Only a knight of House Dayne judged worthy may wield it, as the Sword of the Morning.', None, 'books',
     [('Arthur Dayne', None, 283)]),
    ('needle', 'Needle', False, 'House Stark', 'Needle', 'A slim castle-forged smallsword made by Mikken at Jon Snow\'s request as a parting gift for Arya Stark, who names it and learns to fight with it in the Braavosi style.', None, 'books',
     [('Arya Stark', 298, None)]),
    ('lightbringer', 'Lightbringer', False, None, 'Lightbringer', 'The burning sword of the legendary hero Azor Ahai, tempered in the heart of his wife Nissa Nissa to fight the darkness. Stannis Baratheon\'s glowing sword is claimed to be it reborn.', None, 'books', []),
]

# Characters whose sheet titles come from the TV shows rather than the books.
TV_ONLY_TITLES = {
    'Bran Stark': ['King of the Andals and the First Men ("Bran the Broken")'],
    'Sansa Stark': ['Queen in the North'],
    'Jon Snow': ['King in the North'],
    'Gendry': ['Lord of Storm\'s End'],
    'Bronn': ['Lord of Highgarden', 'Master of Coin'],
    'Brienne of Tarth': ['Lord Commander of the Kingsguard'],
    'Eddison Tollett': ['Lord Commander of the Night\'s Watch'],
    'Samwell Tarly': ['Grand Maester'],
    'Qyburn': ['Grand Maester', 'Hand of the Queen'],
    'Cersei Lannister': ['Queen of the Andals and the First Men', 'Lady of Casterly Rock'],
    'Asha Greyjoy': ['Queen of the Iron Islands'],
    'Tormund': ['Wildling Leader'],
}

# Notes for well-known book/TV divergences on core characters.
NOTES = {
    'Jon Snow': 'Raised as the bastard of Eddard Stark. The books strongly hint, and the TV series states, that his parents were Rhaegar Targaryen and Lyanna Stark.',
    'Asha Greyjoy': 'Called "Yara" in the TV series.',
    'Bran Stark': 'In the TV series he becomes king. In the published books he is training as a greenseer beyond the Wall.',
    'Sansa Stark': 'In the published books she is hiding in the Vale as Alayne Stone.',
    'Gendry': 'A bastard of Robert Baratheon; in the books he is a smith with the brotherhood without banners and has not been legitimised.',
}

# Characters that exist only in the TV series and were in the original sheet.
TV_ONLY_CHARACTERS = {'Alton Lannister'}

# Names used in this file's lists → the wiki page title they live under.
CURATED_ALIASES = {
    'Brienne of Tarth': 'Brienne Tarth',
    'Ramsay Bolton': 'Ramsay Snow',
    'Aemon Targaryen': 'Aemon Targaryen (son of Maekar I)',
    'Daemon Blackfyre': 'Daemon I Blackfyre',
    'Tormund Giantsbane': 'Tormund',
}

# Sheet name → wiki page title where they differ.
SHEET_NAME_FIX = {
    'Meestre Pycelle': 'Pycelle', "Jaeqen H'ghar": "Jaqen H'ghar", 'Jaharys II Targaryen': 'Jaehaerys II Targaryen',
    'Robert Baratheon': 'Robert I Baratheon', 'Yara Greyjoy': 'Asha Greyjoy', 'Joffrey Baratheon': 'Joffrey Baratheon',
    'Tommen Baratheon': 'Tommen Baratheon', 'Gendry Baratheon': 'Gendry', 'Tormund Giantsbane': 'Tormund',
    'High Sparrow': 'High Sparrow', 'Daemon I Blackfyre': 'Daemon Blackfyre', 'Daemon II Blackfyre': 'Daemon II Blackfyre',
    'Duncan the Tall': 'Duncan the Tall', 'Aegon V Targaryen': 'Aegon V Targaryen', 'Hodor': 'Hodor',
    'Ermesande Hayford': 'Ermesande Hayford', 'Criston Cole': 'Criston Cole', 'Cregan Stark': 'Cregan Stark',
}

# ---- dragons -------------------------------------------------------------------------------------------------
# Dragons the crawl missed (legends) - slug, name, colours, hatched, died, death place, wiki page, summary
EXTRA_DRAGONS = [
    ('nagga', 'Nagga', None, None, None, 'Old Wyk', 'Nagga',
     'A sea dragon of ironborn legend from the Age of Heroes, said to have been slain by the Grey King. Her great bones are claimed to form the Grey King\'s Hall on Old Wyk, where the Kingsmoot meets.'),
    ('urrax', 'Urrax', None, None, None, None, 'Urrax',
     'A dragon of the First Men\'s legends, killed by Serwyn of the Mirror Shield, who crept up behind a mirrored shield and drove a spear through its eye.'),
]

# Riders the infoboxes do not link: (dragon page, character page)
EXTRA_DRAGON_RIDERS = [
    ('Stormcloud', 'Aegon III Targaryen'),
    ('Sheepstealer', 'Nettles'),
    ('Terrax', 'Jaenara Belaerys'),
]

# Characters the crawl missed but the chronicle needs: page title → fields
EXTRA_CHARACTERS = {
    'Nettles': dict(gender='female', birth_year=113, birth_place='Driftmark', culture='Crownlands', aliases=['Netty'],
                    summary='A dark-skinned dragonseed girl of Driftmark who tamed the wild Sheepstealer with daily gifts of mutton and rode for Rhaenyra in the Dance. Accused of bewitching Prince Daemon, she flew away and was never seen again.'),
    'Jaenara Belaerys': dict(gender='female', culture='Valyrian',
                             summary='A dragonrider of the Valyrian Freehold who flew her dragon Terrax deeper into Sothoryos than anyone before her, returning after three years to report a land as vast as Essos.'),
}

DRAGON_SUMMARIES = {
    'Balerion': 'The Black Dread, the largest dragon ever seen in Westeros, whose fire melted the towers of Harrenhal. Aegon the Conqueror rode him; he outlived three riders and died of old age in 94 AC.',
    'Vhagar': 'Visenya\'s dragon in the Conquest and, two centuries later, the oldest and largest dragon alive. Ridden by Aemond in the Dance, she killed Arrax and died above the Gods Eye locked with Caraxes.',
    'Meraxes': 'Queen Rhaenys\'s silver-scaled, golden-eyed dragon, killed over Hellholt by a scorpion bolt through the eye in the First Dornish War.',
    'Caraxes': 'The Blood Wyrm: a long, lean red dragon ridden by Prince Daemon, who died with his rider killing Vhagar above the Gods Eye.',
    'Syrax': 'Rhaenyra\'s yellow she-dragon, pampered and battle-shy, killed by the mob during the Storming of the Dragonpit.',
    'Sunfyre': 'Aegon II\'s golden dragon, said to be the most beautiful ever seen. Crippled in battle, he ate Rhaenyra on Dragonstone and died of his wounds soon after.',
    'Meleys': 'The Red Queen, ridden by Princess Rhaenys, who died fighting Sunfyre and Vhagar at Rook\'s Rest.',
    'Dreamfyre': 'A pale blue she-dragon ridden by Rhaena and later Queen Helaena, killed when the Dragonpit dome collapsed during the riot.',
    'Seasmoke': 'The pale grey dragon of the Velaryons, ridden by Laenor and then by the dragonseed Addam of Hull; he fell at the Second Battle of Tumbleton.',
    'Vermithor': 'The Bronze Fury, King Jaehaerys\'s great dragon, claimed by the dragonseed Hugh Hammer and killed at Tumbleton.',
    'Silverwing': 'Good Queen Alysanne\'s gentle dragon, later ridden by the dragonseed Ulf the White. After the Dance she went wild near Red Lake.',
    'Sheepstealer': 'A wild brown dragon of Dragonstone with a taste for mutton, tamed by the dragonseed girl Nettles.',
    'Cannibal': 'A wild black dragon of Dragonstone that fed on carrion and young dragons. No one ever rode him, and he vanished after the Dance.',
    'Grey Ghost': 'A shy, smoke-pale wild dragon of Dragonstone who fed on fish and was killed by Sunfyre.',
    'Tessarion': 'The Blue Queen, ridden by young Daeron the Daring, who fell at the Second Battle of Tumbleton.',
    'Moondancer': 'A slender pale green dragon ridden by Baela Targaryen, killed fighting Sunfyre over Dragonstone.',
    'Arrax': 'Prince Lucerys Velaryon\'s young dragon, torn apart by Vhagar over Shipbreaker Bay - the first dragon to die in the Dance.',
    'Vermax': 'Jacaerys Velaryon\'s dragon, brought down in the Battle of the Gullet.',
    'Stormcloud': 'The young dragon of Aegon III, who carried the boy out of the Battle of the Gullet and died of his wounds.',
    'Quicksilver': 'King Aenys I\'s dragon, later ridden by his son Aegon, whom Maegor killed on Balerion at the Gods Eye.',
    'Drogon': 'The largest and fiercest of Daenerys\'s three dragons, black and red, named for Khal Drogo. He carried her out of Daznak\'s Pit.',
    'Rhaegal': 'Daenerys\'s green and bronze dragon, named for her brother Rhaegar, chained beneath Meereen.',
    'Viserion': 'Daenerys\'s cream and gold dragon, named for her brother Viserys, chained beneath Meereen.',
    'Last dragon': 'The last dragon of the Targaryen line, a small, sickly green she-dragon who died in 153 AC. None hatched again until Daenerys.',
    'Terrax': 'A dragon of the Valyrian Freehold, ridden by Jaenara Belaerys on her three-year flight into Sothoryos.',
}

# Colours as the books describe them (wiki page title → description). Body colour first, then wings/markings.
# Dragons whose colours the books never give are left out rather than guessed.
DRAGON_COLOURS = {
    'Balerion': 'Black scales and wings, black flame swirled with red',
    'Vhagar': 'Bronze with greenish-blue highlights, bright green eyes',
    'Meraxes': 'Silver scales, golden eyes',
    'Quicksilver': 'Silver-white scales',
    'Caraxes': 'Blood red, long and lean',
    'Syrax': 'Yellow scales',
    'Sunfyre': 'Gold scales, pink wing membranes',
    'Dreamfyre': 'Pale blue scales with silver markings',
    'Meleys': 'Scarlet scales, pink wings, copper crest and horns',
    'Seasmoke': 'Pale silver-grey',
    'Vermithor': 'Bronze scales, tan wings',
    'Silverwing': 'Silver scales',
    'Tessarion': 'Cobalt blue wings, copper claws, crest and belly',
    'Moondancer': 'Pale green, pearl horns, crest and wing bones',
    'Grey Ghost': 'Pale grey-white, the colour of morning mist',
    'Sheepstealer': 'Mud brown',
    'Rhaegal': 'Green and bronze',
    'Viserion': 'Cream and gold',
    'Last dragon': 'Green, small and sickly',
}


# Portraits made for Weirwood (AI-generated for the project, owned by Tomer Chermesh; see LICENSE).
# File names from the artist that differ from our slugs.
PORTRAIT_FILE_ALIASES = {
    'brienne-of-tarth': 'brienne-tarth',
    'robert-baratheon': 'robert-i-baratheon',
}
# Face box in the original painting as (centre x, centre y, width), found with OpenCV's frontal-face detector
# (data-pipeline/portraits.py --detect). Every crop scales and places the face the same way from these.
PORTRAIT_FACES = {
    'arya-stark': (440, 344, 141),
    'brienne-tarth': (458, 342, 160),
    'cersei-lannister': (456, 291, 155),
    'daenerys-targaryen': (450, 316, 157),
    'eddard-stark': (446, 299, 155),
    'jaime-lannister': (431, 377, 131),
    'oberyn-martell': (437, 333, 135),
    'renly-baratheon': (437, 326, 127),
    'robert-i-baratheon': (437, 328, 140),
    'sansa-stark': (445, 317, 150),
    'stannis-baratheon': (440, 320, 169),
    'tyrion-lannister': (436, 448, 173),
    'tywin-lannister': (430, 380, 132),
}


# Spoiler shield: the book (1 = A Game of Thrones ... 5 = A Dance with Dragons) in which a death in the main story is
# first revealed. Deaths not listed here fall back to a cautious rule by year in spoilers.py (298 AC -> 1,
# 299 AC -> 3, 300 AC and later -> 5), so an unlisted death may stay hidden longer than needed but never shows early.
DEATH_REVEALED_IN = {
    'jon-arryn': 1,
    'robert-i-baratheon': 1,
    'viserys-targaryen': 1,
    'eddard-stark': 1,
    'jory-cassel': 1,
    'drogo': 1,
    'rhaego': 1,
    'benjen-stark': 1,  # vanishes beyond the Wall
    'syrio-forel': 1,  # last seen facing the Kingsguard
    'cressen': 2,
    'renly-baratheon': 2,
    'rodrik-cassel': 2,
    'yoren': 2,
    'jeor-mormont': 3,
    'craster': 3,
    'hoster-tully': 3,
    'balon-greyjoy': 3,
    'robb-stark': 3,
    'catelyn-stark': 3,
    'ygritte': 3,
    'joffrey-baratheon': 3,
    'oberyn-martell': 3,
    'tywin-lannister': 3,
    'lysa-arryn': 3,
    'aemon-targaryen-son-of-maekar-i': 4,
    'gregor-clegane': 4,
    'sandor-clegane': 4,  # reported dead by the Elder Brother
    'arys-oakheart': 4,
    'janos-slynt': 5,
    'quentyn-martell': 5,
    'kevan-lannister': 5,
    'pycelle': 5,
}


# Characters whose "death" in the wiki data is a disappearance or a report rather than a death the books show.
# fate: 'missing' (vanished; death_year is the year last seen) or 'presumed_dead'. Notes are in our own words.
FATES = {
    'benjen-stark': ('missing', 'Went missing on a ranging beyond the Wall. His fate is not known.'),
    'syrio-forel': ('missing', 'Last seen facing Ser Meryn Trant with a wooden sword. The books do not say what became of him.'),
    'tyrek-lannister': ('missing', "Vanished during the bread riot in King's Landing and was never found."),
    'sandor-clegane': ('presumed_dead', 'Left badly wounded by the Trident and later said to have died. The books do not show his death.'),
    'aegon-targaryen-son-of-rhaegar': ('presumed_dead', "Reported killed as an infant in the Sack of King's Landing. The books leave room for doubt."),
    'duncan-the-tall': ('presumed_dead', 'Believed to have died in the fire at Summerhall.'),
    'jarman-buckwell': ('presumed_dead', 'Reported dead. The books do not show his death.'),
    'earl-harlaw': ('presumed_dead', 'Possibly killed at Deepwood Motte.'),
    'robb-rivers': ('presumed_dead', 'Said to have died at Tumbleton.'),
    'lord-westerling': ('presumed_dead', 'Possibly died in 59 AC. The record is uncertain.'),
}
