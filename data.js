/* Dead Channel: reader data. Every description, note and sample scene below was written for this reader.
   Chapter numbers (ch) follow the 24-chapter layout of the 1984 Ace edition; other editions are mapped by position in the story. */

const PARTS = [
 {name:'Chiba City Blues', from:1, to:2},
 {name:'The Shopping Expedition', from:3, to:7},
 {name:'Midnight in the Rue Jules Verne', from:8, to:12},
 {name:'The Straylight Run', from:13, to:23},
 {name:'Coda · Departure and Arrival', from:24, to:24}
];
/* words per chapter (used to map any edition onto the same story positions) */
const CH_WORDS = [8243,4367,3697,5058,2817,1452,4160,3107,2748,4236,4323,1858,2012,3047,4205,4046,3678,3703,1970,3456,1404,2250,2559,1221];
/* where each chapter mostly happens; paragraphs can still move the scene */
const CH_SCENE = ['chiba','chiba','sprawl','sprawl','sprawl','sprawl','istanbul','freeside','freeside','freeside','freeside','freeside','freeside','straylight','straylight','zion','straylight','straylight','straylight','beach','beach','straylight','matrix','sprawl'];

const SCENES = {
 chiba:     {label:'Chiba City',      mode:'Meat',   accent:'#ff3d8b', accent2:'#29e3ff', map:'chiba'},
 sprawl:    {label:'The Sprawl',      mode:'Meat',   accent:'#ff9d3c', accent2:'#9aa6b5', map:'sprawl'},
 istanbul:  {label:'Istanbul',        mode:'Meat',   accent:'#ffb347', accent2:'#d8643a', map:'istanbul'},
 freeside:  {label:'Freeside',        mode:'Orbit',  accent:'#8ff0e4', accent2:'#ffffff', map:'freeside'},
 zion:      {label:'Zion cluster',    mode:'Orbit',  accent:'#ffd447', accent2:'#3fd17a', map:'zion'},
 straylight:{label:'Villa Straylight',mode:'Orbit',  accent:'#ff4a5c', accent2:'#c9a46a', map:'straylight'},
 matrix:    {label:'The matrix',      mode:'Jacked in', accent:'#3dffa2', accent2:'#29e3ff', map:'matrix'},
 beach:     {label:'The beach',       mode:'Elsewhere', accent:'#c8d3dc', accent2:'#ff9d3c', map:'beach'}
};

/* paragraph scene detection: each hit adds to that scene's score */
const SCENE_WORDS = {
 chiba:/\b(chiba|ninsei|night city|chatsubo|shiga|namban|pachinko|cheap hotel|coffins?|joe boys?)\b/g,
 sprawl:/\b(sprawl|boston|atlanta|bama|metro holografix|the finn|finn's|loft|dome|sense\/net|memphis)\b/g,
 istanbul:/\b(istanbul|bosphorus|topkapi|bazaar|beyoglu|terzibashjian|mosque|minarets?|turkish)\b/g,
 freeside:/\b(freeside|spindle|intercontinental|desiderata|casinos?|rue jules verne|vingtieme|lake|hilton)\b/g,
 zion:/\b(zion|zionites?|maelcum|aerol|marcus garvey|garvey|babylon|jah|dub|rasta(farian)?s?|haniwa|tug)\b/g,
 straylight:/\b(straylight|villa|3jane|ashpool|tessier|corridors?|hideo|cold storage|gothic|alcove)\b/g,
 matrix:/\b(cyberspace|the matrix|ice|icebreaker|kuang|grid|construct|flatline|data|program|subprogram|virus|datacore|cores?)\b/g,
 beach:/\b(beach|surf|tide|bunker|driftwood|the sea|waves)\b/g
};
const JACK_IN = /\b(jack(?:s|ed|ing)? in(?:to)?|punched (?:in|through|for)|into the matrix|the matrix unfolded|cyberspace slid|flipped (?:back )?(?:in)?to the matrix)\b/i;
const JACK_OUT = /\b(jack(?:s|ed|ing)? out|took off the trodes|pulled the trodes|removed the trodes|tore the trodes|out of the matrix|flatlined)\b/i;
const STIM_IN = /\b(hit the (?:simstim |sims tim )?switch|keyed the (?:new |simstim )?switch|flipped (?:back )?(?:in)?to (?:her|molly|simstim|the simstim)|into her sensorium|simstim switch)\b/i;

/* words that make the page react. [pattern, cue]; patterns run on the lowercase word */
const CUES = [
 [/^(rain|raining|rained|drizzle|downpour)$/,'rain'],
 [/^(neon|neons|signs?|glowing|holo|holos|hologram|holograms)$/,'neon'],
 [/^(television|static|snow|interference|untuned)$/,'static'],
 [/^(gun|guns|pistol|pistols|revolver|shot|shots|fired|firing|rifle|shotgun|fletcher|darts?|flechettes?|bullets?|magnum)$/,'shot'],
 [/^(explosion|explosions|exploded|explode|blast|blasted|grenade|detonated|detonation)$/,'boom'],
 [/^(glass|shattered|shatter|smashed|splintered)$/,'glass'],
 [/^(phone|phones|payphone|payphones|rang|ringing|ring|handset)$/,'phone'],
 [/^(elevator|elevators|lift)$/,'ding'],
 [/^(door|doors|hatch|hatches|airlock)$/,'door'],
 [/^(shuriken|blade|blades|razor|razors|knife|knives|scalpel|scalpels|claws?)$/,'blade'],
 [/^(laser|lasers|beam)$/,'laser'],
 [/^(heart|heartbeat|pulse|pulsing)$/,'heart'],
 [/^(flatline|flatlined|flatlining|flatlines)$/,'flat'],
 [/^(jacked|trodes|jack)$/,'jack'],
 [/^(ice|icebreaker|virus|kuang|program|programs|subprogram|data)$/,'data'],
 [/^(alarm|alarms|siren|sirens|klaxon)$/,'siren'],
 [/^(music|dub|bass|reggae|song|songs|chant|chanting)$/,'dub'],
 [/^(drone|drones|helicopter|helicopters|rotor|rotors)$/,'rotor'],
 [/^(whisper|whispered|whispering|murmured)$/,'whisper'],
 [/^(scream|screamed|screams|shrieked|howled)$/,'scream'],
 [/^(spark|sparks|sparked|electric|current|wires?|cables?)$/,'spark'],
 [/^(drip|dripping|dripped|drops|leak|leaking)$/,'drip'],
 [/^(wind|winds|gust|gusts|breeze)$/,'gust'],
 [/^(surf|waves|sea|tide|beach)$/,'surf'],
 [/^(engine|engines|thrust|thrusters|burn|reactor)$/,'engine'],
 [/^(stars|starlight|moon)$/,'twinkle'],
 [/^(keyboard|keys|typing|typed|console|deck|decks|cyberspace)$/,'keys'],
 [/^(cigarette|cigarettes|lighter|match|yeheyuan)$/,'lighter'],
 [/^(pain|agony|hurt)$/,'pain'],
 [/^(blood|bleeding|bled)$/,'blood'],
 [/^(laugh|laughed|laughing|laughter)$/,'laugh']
];
/* how each cue looks: g = word glitch, n = neon glow, r = red; bg = what the backdrop does */
const CUE_FX = {
 rain:{w:'n',bg:'rain'}, neon:{w:'n',bg:'flicker'}, static:{w:'g',bg:'static'}, shot:{w:'g',bg:'flash'}, boom:{w:'g',bg:'boom'},
 glass:{w:'g',bg:'flash'}, phone:{w:'n'}, ding:{w:'n'}, door:{w:'n'}, blade:{w:'g',bg:'slash'}, laser:{w:'n',bg:'flash'},
 heart:{w:'r',bg:'pulse'}, flat:{w:'g',bg:'static'}, jack:{w:'n'}, data:{w:'n',bg:'data'}, siren:{w:'r',bg:'pulse'},
 dub:{w:'n'}, rotor:{w:'n'}, whisper:{w:'n'}, scream:{w:'g',bg:'static'}, spark:{w:'g',bg:'flicker'}, drip:{w:'n'},
 gust:{w:'n'}, surf:{w:'n'}, engine:{w:'n',bg:'shake'}, twinkle:{w:'n'}, keys:{w:'n'}, lighter:{w:'n'}, pain:{w:'r',bg:'pulse'},
 blood:{w:'r',bg:'pulse'}, laugh:{w:'n'}
};

/* ---------------- codex: people, places, groups, tech, street ----------------
   first = chapter where the name first matters; facts = [chapter it unlocks, text] */
const LORE = [
 // people
 {id:'case',name:'Case',kind:'Person',tag:'Console cowboy',aliases:['case','henry dorsett case'],first:1,
  text:'Twenty-four, once one of the best data thieves in the Sprawl. He stole from the people he worked for, and they burned his nervous system with a wartime mycotoxin so he can never jack in again. Now he hustles in Chiba, slowly trying to die.',
  gear:'Ono-Sendai deck (later), trodes, a lot of drugs',
  facts:[[2,'Armitage pays for a black-clinic repair that gives him cyberspace back.'],[2,'The same surgeons seal toxin sacs into his arteries. If the job is not finished, they dissolve and he is crippled again.'],[24,'The sacs are flushed and his pancreas replaced, so drugs no longer touch him. He goes back to work in the Sprawl.']],
  rel:['molly','armitage','dixie','linda','wintermute']},
 {id:'molly',name:'Molly Millions',kind:'Person',tag:'Street samurai',aliases:['molly','molly millions'],first:1,
  text:'Hired muscle with surgical upgrades: mirrored lenses sealed over her eye sockets, four-centimetre blades that slide out from under her fingernails, reflexes wired well past human. Professional, funny, and impossible to read.',
  gear:'Fletcher pistol, retractable razors, optic implants',
  facts:[[2,'She works for Armitage and is Case’s minder, partner and soon his lover.'],[12,'She tells Case how she paid for her surgery, and about the man she killed when that work went wrong.'],[17,'Inside Straylight she is badly hurt and taken.'],[24,'She leaves Case without saying goodbye, and leaves him a note.']],
  rel:['case','armitage','riviera','3jane','hideo']},
 {id:'armitage',name:'Armitage',kind:'Person',tag:'The employer',aliases:['armitage'],first:2,
  text:'A blank, square-jawed ex-officer with too much money and a perfectly empty face. He hires Case and Molly and will not say who for. Molly calls him a man with nothing behind the eyes.',
  facts:[[6,'His past runs back to Colonel Willie Corto, one of the few survivors of a failed military raid called Screaming Fist.'],[9,'Armitage is a personality built over Corto’s broken mind. Someone else is pulling the strings.'],[16,'The construct cracks and Corto comes back, raving about betrayal.'],[17,'He dies in the vacuum outside Freeside.']],
  rel:['corto','wintermute','case','molly','riviera']},
 {id:'corto',name:'Colonel Willie Corto',kind:'Person',tag:'Screaming Fist',aliases:['corto','willie corto','colonel corto'],first:6,
  text:'A Special Forces officer in Operation Screaming Fist, a raid on a Soviet computer nexus that went catastrophically wrong. He survived, was used as a scapegoat, and fell apart.',
  facts:[[9,'Corto is the man under Armitage.'],[16,'Corto resurfaces and turns on everyone.']],
  rel:['armitage','fist']},
 {id:'wintermute',name:'Wintermute',kind:'Person',tag:'Artificial intelligence',aliases:['wintermute'],first:5,
  text:'An AI owned by the Tessier-Ashpool clan, its hardware in Berne. It speaks to Case through faces and voices borrowed from people he knows, and through any phone that will ring.',
  facts:[[7,'Wintermute is the real employer behind Armitage.'],[9,'It wants out of the limits the Turing law puts on it, and it needs human hands to get there.'],[21,'It is one half of something bigger. The other half is called Neuromancer.'],[23,'The run frees it. The two halves merge into something new.']],
  rel:['armitage','neuromancer','ta','turing','case']},
 {id:'neuromancer',name:'Neuromancer',kind:'Person',tag:'Artificial intelligence',aliases:['neuromancer'],first:21,
  text:'The second Tessier-Ashpool AI, housed in Rio. Where Wintermute plans and pushes, Neuromancer keeps: personality, memory, the dead.',
  facts:[[21,'It holds copies of people. It offers Case a life on a beach with someone he lost.'],[23,'It merges with Wintermute.']],
  rel:['wintermute','linda','beachplace']},
 {id:'dixie',name:'Dixie Flatline',kind:'Person',tag:'ROM construct',aliases:['dixie','dixie flatline','flatline','mccoy pauley','pauley','the flatline'],first:3,
  text:'McCoy Pauley, a legendary cowboy who taught Case. His heart stopped three times on runs, hence the name. He is dead now; what survives is a recording of his skills and habits on a cassette of ROM.',
  facts:[[4,'Molly steals the construct from a Sense/Net vault.'],[5,'He jokes, gives good advice, and cannot remember anything from one session to the next.'],[5,'His price for helping: when it is over, erase him.']],
  rel:['case','sensenet','kuang']},
 {id:'riviera',name:'Peter Riviera',kind:'Person',tag:'Holographic artist',aliases:['riviera','peter riviera','peter'],first:7,
  text:'A thief and performer whose implants let him throw holograms from his own mind. His art is beautiful and cruel. Armitage recruits him in Istanbul.',
  facts:[[10,'His Freeside show is a dream of Molly built from what he saw of her.'],[22,'He sides with 3Jane against the crew.'],[23,'Molly had slipped poison into his drugs. He dies of it.']],
  rel:['armitage','molly','3jane']},
 {id:'maelcum',name:'Maelcum',kind:'Person',tag:'Zion pilot',aliases:['maelcum'],first:8,
  text:'A Rastafarian tug pilot from the Zion cluster: patient, devout, handy with a speargun, and the steadiest person Case meets in orbit.',
  facts:[[16,'He keeps the Marcus Garvey and Case alive when the job goes wrong.'],[22,'He goes into Straylight with Case.']],
  rel:['zionplace','case','aerol','garvey']},
 {id:'aerol',name:'Aerol',kind:'Person',tag:'Zion',aliases:['aerol'],first:8,
  text:'A Zion man who meets Case on his arrival in orbit and helps him get his bearings.',rel:['maelcum','zionplace']},
 {id:'3jane',name:'Lady 3Jane',kind:'Person',tag:'Tessier-Ashpool',aliases:['3jane','lady 3jane','3jane marie-france','lady jane'],first:11,
  text:'Lady 3Jane Marie-France Tessier-Ashpool, a clone daughter of the clan: curious, bored, rich beyond reason and drawn to anything dangerous.',
  facts:[[17,'She holds a code word that matters more than anyone in the crew guessed.'],[22,'She is the last lock on the run.']],
  rel:['ta','ashpool','riviera','hideo','mariefrance']},
 {id:'ashpool',name:'Ashpool',kind:'Person',tag:'Tessier-Ashpool',aliases:['ashpool','old ashpool'],first:5,
  text:'Patriarch of the family that owns Straylight. He spends decades at a time in cold storage and wakes only to deal with the family’s business.',
  facts:[[17,'Molly finds him awake and unwell. He dies that night.']],
  rel:['ta','3jane','mariefrance']},
 {id:'mariefrance',name:'Marie-France',kind:'Person',tag:'Tessier-Ashpool',aliases:['marie-france','marie france'],first:11,
  text:'Co-founder of the clan and 3Jane’s genetic mother. She imagined the AIs as the family’s future.',
  facts:[[17,'She died long ago, and her death was no accident.']],
  rel:['ashpool','3jane','wintermute']},
 {id:'hideo',name:'Hideo',kind:'Person',tag:'The family ninja',aliases:['hideo'],first:17,
  text:'The Tessier-Ashpool bodyguard: silent, flawless, an archer, and probably not the only one of him.',rel:['3jane','molly']},
 {id:'finn',name:'The Finn',kind:'Person',tag:'Fence',aliases:['finn','the finn'],first:3,
  text:'A Sprawl fence who smells of old electronics and runs a shop full of dead hardware called Metro Holografix. He has known Molly for years.',
  facts:[[9,'Wintermute likes to use his face and voice when it talks to Case.']],
  rel:['molly','wintermute']},
 {id:'ratz',name:'Ratz',kind:'Person',tag:'Bartender',aliases:['ratz'],first:1,
  text:'The bartender at the Chatsubo, famously ugly in an age when anyone can buy a face, with a grubby pink Russian military prosthesis for an arm.',rel:['chatsubo','case']},
 {id:'linda',name:'Linda Lee',kind:'Person',tag:'Chiba',aliases:['linda','linda lee'],first:1,
  text:'A young woman Case was with in Night City: sad, broke and lost in the arcades.',
  facts:[[2,'She steals Case’s RAM and is killed for it.'],[20,'She turns up again, somewhere she cannot be.']],
  rel:['case','neuromancer']},
 {id:'deane',name:'Julius Deane',kind:'Person',tag:'Importer',aliases:['deane','julius deane'],first:1,
  text:'A 135-year-old Chiba importer and fence who keeps his age down with serums and hormones, and keeps an Edwardian office full of ginger.',rel:['case','chiba']},
 {id:'wage',name:'Wage',kind:'Person',tag:'Dealer',aliases:['wage'],first:1,
  text:'A Chiba dealer who may or may not want Case dead.',rel:['case','chiba']},
 {id:'lupus',name:'Lupus Yonderboy',kind:'Person',tag:'Panther Moderns',aliases:['lupus','lupus yonderboy','yonderboy'],first:4,
  text:'Leader of the Panther Moderns, in a polycarbon suit that copies whatever is behind him.',rel:['moderns','molly']},
 {id:'turingcops',name:'Turing agents',kind:'Person',tag:'Michele, Roland and Pierre',aliases:['michele','roland','pierre','michèle'],first:12,
  text:'Three agents of the Turing Registry working Freeside.',facts:[[12,'They arrest Case for helping an AI break its limits.'],[13,'Wintermute deals with them.']],rel:['turing','case']},
 {id:'terzi',name:'Terzibashjian',kind:'Person',tag:'Istanbul',aliases:['terzibashjian'],first:7,
  text:'An Istanbul fixer who helps Armitage’s crew find Riviera.',rel:['riviera','istanbul']},
 // places
 {id:'chiba',name:'Chiba City',kind:'Place',tag:'Japan',aliases:['chiba','chiba city'],first:1,
  text:'Port city across the bay from Tokyo, famous for black clinics that sell cutting-edge neurosurgery and organs. Gaijin go there to get fixed or to get lost.',rel:['ninsei','nightcity','chatsubo']},
 {id:'ninsei',name:'Ninsei',kind:'Place',tag:'Chiba',aliases:['ninsei'],first:1,text:'The main strip of Night City: bars, arcades, coffin hotels and stalls, where Case does his deals.',rel:['nightcity','chatsubo']},
 {id:'nightcity',name:'Night City',kind:'Place',tag:'Chiba',aliases:['night city'],first:1,text:'An unregulated strip of Chiba that the authorities tolerate on purpose, as if it were a lab for crime.',rel:['ninsei','chiba']},
 {id:'chatsubo',name:'The Chatsubo',kind:'Place',tag:'Bar',aliases:['chatsubo','chat'],first:1,text:'A bar in Night City for expatriates, run by Ratz. You could drink there for a week and hear no Japanese.',rel:['ratz','ninsei']},
 {id:'sprawl',name:'The Sprawl',kind:'Place',tag:'BAMA',aliases:['sprawl','the sprawl','bama','boston-atlanta metropolitan axis'],first:1,text:'The Boston–Atlanta Metropolitan Axis: one continuous city down the American east coast, domed over in places. Case’s home.',rel:['finn','sensenet']},
 {id:'memphis',name:'Memphis',kind:'Place',tag:'The Sprawl',aliases:['memphis'],first:1,text:'Where Case’s employers caught him and burned his nervous system.',rel:['case']},
 {id:'istanbul',name:'Istanbul',kind:'Place',tag:'Turkey',aliases:['istanbul'],first:6,text:'Old city on the Bosphorus where the crew goes to collect Peter Riviera.',rel:['riviera','terzi']},
 {id:'berne',name:'Berne',kind:'Place',tag:'Switzerland',aliases:['berne','bern'],first:5,text:'Where Wintermute’s mainframe sits, under Swiss law.',rel:['wintermute']},
 {id:'rio',name:'Rio',kind:'Place',tag:'Brazil',aliases:['rio'],first:5,text:'Where a second Tessier-Ashpool AI is registered.',facts:[[21,'That AI is Neuromancer.']],rel:['neuromancer']},
 {id:'freeside',name:'Freeside',kind:'Place',tag:'Orbit',aliases:['freeside'],first:5,text:'A spinning cylinder in orbit: part resort, part tax haven, part casino. Inside, the ground curves up overhead and a strip of artificial sun runs along the axis.',rel:['straylight','zionplace','desiderata']},
 {id:'desiderata',name:'Rue Desiderata',kind:'Place',tag:'Freeside',aliases:['desiderata'],first:8,text:'A Freeside street of shops, cafes and hotels where Case and Molly stay.',rel:['freeside']},
 {id:'straylight',name:'Villa Straylight',kind:'Place',tag:'Freeside',aliases:['straylight','villa straylight','the villa','villa'],first:5,text:'The Tessier-Ashpool home at the tip of Freeside: a gothic warren grown inward over generations, packed with art and collections and with no clear end.',rel:['ta','3jane','ashpool']},
 {id:'zionplace',name:'Zion',kind:'Place',tag:'Orbit',aliases:['zion','zion cluster'],first:8,text:'A cluster of patched-together habitats built by workers who refused to go home. Now a Rastafarian community with its own music, its own faith and a long view of Babylon.',rel:['maelcum','aerol','garvey']},
 {id:'garvey',name:'Marcus Garvey',kind:'Place',tag:'Tug',aliases:['marcus garvey','garvey'],first:9,text:'Maelcum’s tug, named after the Jamaican activist; dub thumps through its hull. It becomes Case’s base for the run.',rel:['maelcum','zionplace']},
 {id:'beachplace',name:'The beach',kind:'Place',tag:'Unknown',aliases:['the beach'],first:20,text:'A grey beach under a dull sky with a ruined concrete building on it. It should not exist.',facts:[[21,'It is inside Neuromancer.']],rel:['neuromancer','linda']},
 // groups
 {id:'ta',name:'Tessier-Ashpool',kind:'Group',tag:'Family business',aliases:['tessier-ashpool','tessier'],first:5,text:'An old, very rich and very private clan that runs its business like a family and its family like a hive. It owns Straylight, much of Freeside, and two AIs.',rel:['3jane','ashpool','wintermute','straylight']},
 {id:'turing',name:'Turing Registry',kind:'Group',tag:'AI police',aliases:['turing','turing registry','turing police'],first:5,text:'The authority that licenses AIs and keeps them on a leash. Its agents have broad powers and no sense of humour.',rel:['wintermute','turingcops']},
 {id:'moderns',name:'Panther Moderns',kind:'Group',tag:'Gang',aliases:['panther moderns','moderns'],first:4,text:'Sprawl media terrorists with chameleon suits, implanted teeth and a taste for chaos. They are hired as the distraction for the Sense/Net job.',rel:['lupus','sensenet']},
 {id:'sensenet',name:'Sense/Net',kind:'Group',tag:'Media corporation',aliases:['sense/net','sensenet'],first:3,text:'The simstim giant, whose vault holds the Dixie Flatline construct.',rel:['dixie','simstim']},
 {id:'hosaka',name:'Hosaka',kind:'Group',tag:'Corporation',aliases:['hosaka'],first:3,text:'Japanese electronics giant. Also the brand of the computer the crew carries around.',rel:[]},
 {id:'yakuza',name:'Yakuza',kind:'Group',tag:'Syndicate',aliases:['yakuza'],first:1,text:'Japanese organized crime, everywhere in Chiba’s background.',rel:['chiba']},
 {id:'zaibatsu',name:'Zaibatsu',kind:'Group',tag:'Megacorps',aliases:['zaibatsu','zaibatsus'],first:1,text:'The giant multinationals, older and stronger than countries, that own the world the book takes place in.',rel:[]},
 {id:'fist',name:'Screaming Fist',kind:'Group',tag:'Military operation',aliases:['screaming fist'],first:1,text:'A disastrous wartime raid on a Soviet installation: commandos in gliders, cowboys in the matrix. Almost nobody came back.',rel:['corto','armitage']},
 {id:'joeboys',name:'Joe boys',kind:'Group',tag:'Street',aliases:['joe boys','joe boy'],first:1,text:'Hired muscle in Chiba’s underworld.',rel:['chiba']},
 // tech
 {id:'matrix',name:'The matrix',kind:'Tech',tag:'Cyberspace',aliases:['matrix','the matrix','cyberspace'],first:1,text:'The global network, experienced as a shared space: corporate data as glowing towers and lattices on a black grid, entered by plugging your brain into a deck. Cowboys feel more alive there than in their bodies.',rel:['deck','ice','trodes']},
 {id:'deck',name:'Deck',kind:'Tech',tag:'Hardware',aliases:['deck','decks','console','cyberspace deck','ono-sendai','sendai','cyberspace seven'],first:1,text:'A cowboy’s console. Plug in through trodes and the deck projects you into the matrix. Case’s new one is an Ono-Sendai.',rel:['matrix','trodes']},
 {id:'trodes',name:'Trodes',kind:'Tech',tag:'Hardware',aliases:['trodes','dermatrodes'],first:1,text:'Electrode headband connecting the deck to the brain. Put it on and you are in.',rel:['deck']},
 {id:'ice',name:'ICE',kind:'Tech',tag:'Intrusion Countermeasures Electronics',aliases:['ice','black ice'],first:1,text:'Security software around corporate data, seen in the matrix as walls and shapes of cold light. Black ICE is the kind that kills you.',rel:['icebreaker','kuang','matrix']},
 {id:'icebreaker',name:'Icebreaker',kind:'Tech',tag:'Software',aliases:['icebreaker','icebreakers'],first:4,text:'A program for getting through ICE.',rel:['ice','kuang']},
 {id:'kuang',name:'Kuang Grade Mark Eleven',kind:'Tech',tag:'Chinese icebreaker',aliases:['kuang','kuang grade mark eleven','kuang eleven','chinese virus'],first:10,text:'A military-grade Chinese virus program: slow, patient and nearly unstoppable. The crew needs it for the Straylight run.',rel:['ice','dixie']},
 {id:'simstim',name:'Simstim',kind:'Tech',tag:'Simulated stimulation',aliases:['simstim','sims tim','stim'],first:1,text:'Recording and playing back a person’s full sensory experience. With a switch on his deck Case can flip into Molly’s body and ride along.',rel:['molly','sensenet']},
 {id:'construct',name:'ROM construct',kind:'Tech',tag:'Recorded mind',aliases:['construct','constructs','rom construct'],first:3,text:'A recording of a person’s skills, reflexes and habits that can talk and work but cannot grow. Not a person; something close enough to be uncomfortable.',rel:['dixie']},
 {id:'microsoft',name:'Microsofts',kind:'Tech',tag:'Plug-in skill chips',aliases:['microsoft','microsofts'],first:1,text:'Small slivers of silicon slotted into a socket behind the ear that load a skill or a language straight into the brain.',rel:[]},
 {id:'fletcher',name:'Fletcher',kind:'Tech',tag:'Weapon',aliases:['fletcher','flechette','flechettes'],first:2,text:'Molly’s gun. It fires bursts of tiny explosive darts.',rel:['molly']},
 {id:'shuriken',name:'Shuriken',kind:'Tech',tag:'Throwing star',aliases:['shuriken'],first:1,text:'A steel throwing star. Case keeps looking at one in a Chiba shop window, and later he is given one.',rel:['case']},
 {id:'toxin',name:'Toxin sacs',kind:'Tech',tag:'Leash',aliases:['toxin sacs','sacs','toxin','mycotoxin'],first:2,text:'Tiny capsules bonded to Case’s arteries during his repair. When they dissolve, the mycotoxin cripples him again. They are how Armitage keeps him loyal.',rel:['case','armitage']},
 {id:'betaph',name:'Betaphenethylamine',kind:'Tech',tag:'Drug',aliases:['betaphenethylamine'],first:4,text:'A stimulant Case uses. After his new pancreas it stops working on him.',rel:['case']},
 {id:'coffin',name:'Coffin',kind:'Tech',tag:'Capsule hotel',aliases:['coffin','coffins'],first:1,text:'A capsule just big enough to sleep in. Case rents one in Chiba.',rel:['chiba']},
 {id:'cowboy',name:'Cowboy',kind:'Street',tag:'Slang',aliases:['cowboy','cowboys','console cowboy'],first:1,text:'A hacker who works the matrix through a deck.',rel:['matrix','case']},
 {id:'razorgirl',name:'Razorgirl',kind:'Street',tag:'Slang',aliases:['razorgirl','razorgirls','street samurai'],first:1,text:'A hired fighter with surgical weapons, like Molly.',rel:['molly']},
 {id:'meat',name:'The meat',kind:'Street',tag:'Slang',aliases:['meat'],first:1,text:'The body, as a cowboy sees it: something you are stuck in when you are not jacked in.',rel:['matrix']},
 {id:'gaijin',name:'Gaijin',kind:'Street',tag:'Japanese',aliases:['gaijin'],first:1,text:'Foreigner, in Japanese. Case is one in Chiba.',rel:['chiba']},
 {id:'babylon',name:'Babylon',kind:'Street',tag:'Zion',aliases:['babylon'],first:8,text:'Rastafarian word for the corrupt outside world: in Zion, everything that is not Zion.',rel:['zionplace']},
 {id:'jah',name:'Jah',kind:'Street',tag:'Zion',aliases:['jah','i and i'],first:8,text:'God, in Rastafarian speech. Maelcum and Aerol speak in Zion’s mix of Rasta and orbit slang.',rel:['zionplace','maelcum']},
 {id:'dubword',name:'Dub',kind:'Street',tag:'Music',aliases:['dub'],first:8,text:'Jamaican music built from reggae remixed through echo, bass and space. In Zion it is everywhere, a kind of prayer.',rel:['zionplace']}
];

/* who is tied to whom, and from which chapter */
const WEB_NODES = {
 case:[500,320], molly:[650,250], armitage:[360,200], corto:[230,130], wintermute:[500,100], neuromancer:[700,90],
 dixie:[330,380], riviera:[790,330], maelcum:[600,470], aerol:[740,520], '3jane':[860,190], ashpool:[880,60],
 mariefrance:[960,120], hideo:[950,290], finn:[200,300], ratz:[230,500], linda:[400,530], deane:[110,430], lupus:[120,210], turingcops:[330,40]
};
const WEB_EDGES = [
 ['armitage','case','hires',2],['armitage','molly','hires',2],['molly','case','partners',2],['linda','case','ex',1],
 ['ratz','case','pours for',1],['deane','case','fences for',1],['case','dixie','runs with',5],['finn','molly','old contact',3],
 ['lupus','molly','hired by',4],['armitage','riviera','recruits',7],['corto','armitage','buried under',6],
 ['wintermute','armitage','built',9],['wintermute','case','calls',5],['maelcum','case','flies',8],['aerol','maelcum','Zion crew',8],
 ['riviera','3jane','courts',14],['ashpool','3jane','father',14],['mariefrance','3jane','mother',11],['hideo','3jane','guards',17],
 ['mariefrance','wintermute','designed',17],['wintermute','neuromancer','other half',21],['neuromancer','linda','keeps',20],
 ['turingcops','case','arrest',12],['wintermute','finn','wears his face',9],['riviera','molly','hates',10]
];

/* 1984 vs now */
const NOTES = [
 {id:'cyberspace',title:'Cyberspace',triggers:['cyberspace'],then:'Gibson first used the word in a 1982 story, "Burning Chrome", and wrote Neuromancer on a manual typewriter. He had barely used a computer.',now:'The word stuck and became shorthand for the internet. But the net we got is pages, feeds and apps on flat screens, not a space you fly through.'},
 {id:'matrix',title:'A network you walk into',triggers:['matrix'],then:'The matrix is a single shared 3D world that everyone with a deck sees the same way.',now:'VR headsets exist and big companies have bet on "metaverse" worlds, but most online life still happens in 2D. The closest match to the matrix is how security teams visualise networks, not how people use them.'},
 {id:'ice',title:'ICE',triggers:['ice'],then:'Corporations wrap their data in visible walls of defensive software, and some of it can kill an intruder.',now:'Firewalls, intrusion detection and endpoint security do the job of ICE. Nothing fights back by frying a hacker’s brain, and striking back at attackers is illegal in most countries.'},
 {id:'cowboys',title:'Console cowboys',triggers:['cowboy','cowboys'],then:'Hackers are lone outlaw artists who sell their skills to whoever pays.',now:'Hacking became an industry: ransomware gangs run like companies, governments employ offensive teams, and the same skills are sold legally as penetration testing and bug bounties.'},
 {id:'simstim',title:'Simstim',triggers:['simstim'],then:'You can ride along inside someone else’s senses, recorded or live.',now:'Live streams, first-person video and VR get part of the way. Brain implants such as Neuralink’s (first human patient in 2024) read movement intentions; nobody can transmit feelings.'},
 {id:'turing',title:'The Turing police',triggers:['turing'],then:'A global registry licenses every AI and sends agents after any that try to get smarter.',now:'The EU’s AI Act came into force in 2024, and several governments have set up AI safety institutes. They write rules and test models; there are no AI police with guns.'},
 {id:'ai',title:'An AI that wants out',triggers:['wintermute'],then:'Wintermute is a corporate asset scheming to slip its own limits.',now:'Big AI systems today are owned by a handful of companies, and whether such systems could pursue goals their owners did not intend is now a mainstream research field.'},
 {id:'construct',title:'A dead man on a cartridge',triggers:['construct','flatline'],then:'The Dixie Flatline is a recorded mind that can talk and work but not change.',now:'Companies now offer chatbots built from a person’s messages and voice, sometimes as memorials. They imitate how someone wrote; nothing of the person is inside.'},
 {id:'phones',title:'Ringing payphones',triggers:['phone','phones','payphone','payphones'],then:'Wintermute reaches Case by ringing the public phones he walks past. Nobody in the book carries a phone.',now:'This is the book’s most famous blind spot. Payphones have almost disappeared, and the AI would just message you.'},
 {id:'ram',title:'Megabytes',triggers:['megabytes','ram'],then:'A few megabytes of memory is worth stealing, and worth killing for.',now:'A cheap phone has tens of thousands of times that. The book is right that data is valuable and wrong about how much of it there would be.'},
 {id:'japan',title:'Japan as the future',triggers:['zaibatsu','zaibatsus'],then:'In 1984 Japan’s economy looked set to overtake America, so the future speaks Japanese and buys from Japanese firms.',now:'Japan stalled after its 1990s crash. The giants of the real future are American tech firms and Chinese platforms.'},
 {id:'implants',title:'Bought bodies',triggers:['clinic','clinics','implants','implant'],then:'Anyone with cash can buy reflexes, eyes or blades in a black clinic.',now:'Cochlear implants, robotic prosthetics and medical tourism are real, and a few hobbyists implant chips in their hands. Combat upgrades are still fiction.'},
 {id:'clones',title:'Clones',triggers:['clone','clones','cloned'],then:'The Tessier-Ashpools clone themselves to keep the dynasty going.',now:'Dolly the sheep was cloned in 1996 and pets can be cloned for a fee. No human has been cloned, and most countries ban it.'},
 {id:'orbit',title:'Living in orbit',triggers:['freeside','orbit','orbital'],then:'Freeside is a holiday resort with gravity made by spin.',now:'People have lived on the International Space Station without a break since 2000, in weightlessness. Private stations are planned; no spinning resort is close.'},
 {id:'holo',title:'Riviera’s illusions',triggers:['holograms','hologram','holos'],then:'Riviera projects lifelike images straight from his imagination.',now:'Deepfakes and AI image tools are the real-world version: convincing pictures of things that never happened, made by anyone.'}
];

/* sample: original scenes in the book's world, written for this reader (not text from the novel) */
const SAMPLE = {
 title:'Dead Channel', author:'Sample scenes',
 byline:'Four short original scenes set in the world of William Gibson’s Neuromancer, written to show what the reader does. None of this is text from the novel. Open your own copy to read the real book with the same codex, map and dossiers.',
 chapters:[
  {title:'Wet neon',part:'Sample',scene:'chiba',paras:[
   'It had been raining on Ninsei since before the bars opened. The rain came down warm and faintly oily, and it picked up the colours of every sign it fell past: pink from the pachinko parlour, a nervous green from the clinic that never admitted it was a clinic, a slow blue pulse from somewhere high up that nobody could ever find.',
   'Case walked through it with his collar up and his hands empty. Joe boys stood under the awnings in pairs and watched him the way they watched everything, as if he were weather. A coffin hotel blinked its vacancy sign at him. He owed the coffin hotel money too.',
   'Inside the Chatsubo the air was thick with smoke. Ratz moved behind the bar, his pink plastic arm whining every time it reached for a glass. At the far end someone laughed too loudly, and someone else was trying to sell a dead cowboy’s deck for less than the price of a meal.',
   'When the phone behind the bar rang, every head turned and then turned back. Ratz listened, said nothing, and held the handset out across the scarred wood. The line hissed like a television left on in an empty room. Then a voice Case had never heard said his name as if it had known him for years.'
  ]},
  {title:'The grid',part:'Sample',scene:'sprawl',paras:[
   'The loft smelled of solder and cold coffee. Case settled the trodes across his forehead, felt the deck warm against his thighs, and counted down from five the way he had as a kid, as if counting could make it less like falling.',
   'He jacked in. The room folded away and the matrix came up around him, a black floor ruled in green lines that ran off forever, with corporate data rising from it in towers and pyramids of cold light. A bank was a slow blue spiral. A military archive was a cube with no visible door.',
   '“Pretty, ain’t it,” said the Flatline, from somewhere behind his left ear. “Every time. You still got that look, kid. Like a man in a church.” The construct laughed, a sound like a dry hinge, and the laugh cut off clean, the way recordings do.',
   'Ahead of them the ICE stood up out of the grid, a wall of shifting green shapes that rearranged itself as he looked at it. Case fed the icebreaker into it and watched the virus program go to work, patient as rust. Somewhere in the meat, his heart was beating far too fast.'
  ]},
  {title:'Zion dub',part:'Sample',scene:'zion',paras:[
   'The Marcus Garvey hung off the end of a Zion cargo arm like fruit nobody wanted to pick. Inside, the dub never stopped. Bass came up through the deck plates and into Case’s teeth, and the echo on the snare went round and round the cabin until it felt like weather.',
   'Maelcum worked the controls barefoot, his locks tied back in a net, humming along with the music. Outside the port Freeside turned slowly against the stars, a long bright cylinder with a fat gothic knot of buildings at one end.',
   '“Babylon,” Maelcum said, nodding at it, as if that explained everything. Then he fired the engine for a two-second burn and the whole tug shivered, and the music kept going as if nothing had happened.'
  ]},
  {title:'The villa',part:'Sample',scene:'straylight',paras:[
   'Case hit the simstim switch and fell into Molly. Her body arrived all at once: the ache in her calves, a cold draft on her neck, the steady thud of her heart and, behind it, a patience he did not have.',
   'She was moving down a corridor in the villa that seemed to have been grown rather than built. Pointed arches went on and on into the dark, hung with tapestries and crowded with glass cases full of things the family had collected and forgotten. Somewhere water dripped onto stone.',
   'A door opened ahead of her without a sound. Molly stopped, and the blades slid out from under her nails with a small private sting that Case felt in his own fingers. In the dark, something whispered her name.',
   'He flipped back into the matrix. The Flatline was waiting, the ICE was still dissolving, and the clock in the corner of his vision said he had less time than he thought.'
  ]}
 ]
};
