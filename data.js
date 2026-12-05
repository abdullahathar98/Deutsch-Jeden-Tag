// Course content. Words in [brackets] are the key words a gap drill asks for.
// Each sentence: [German, English, optional list of other correct German answers].
// English hints in brackets — (du), (Sie), (female), (male) — are shown as small tags.
// Every sentence becomes a review card once its pattern is practised.
window.PATTERNS = [
{
  id: 'p1', lvl: 'A1', title: 'Verb endings (present tense)',
  goal: 'Say what you, I, we… do right now or usually.',
  rules: [
    'Remove <b>-en</b> from the verb (wohn<i>en</i>) and add the ending for the person.',
    '<table class="mini"><tr><td>ich</td><td>wohn<b>e</b></td><td>wir</td><td>wohn<b>en</b></td></tr><tr><td>du</td><td>wohn<b>st</b></td><td>ihr</td><td>wohn<b>t</b></td></tr><tr><td>er / sie / es</td><td>wohn<b>t</b></td><td>sie / Sie</td><td>wohn<b>en</b></td></tr></table>',
    'Stem ends in -t or -d? Add an extra <b>-e-</b>: du arbeit<b>e</b>st, er arbeit<b>e</b>t.',
    'Some verbs change their vowel with <b>du</b> and <b>er/sie/es</b>: fahren → f<b>ä</b>hrt, sprechen → spr<b>i</b>cht, nehmen → n<b>imm</b>t, essen → <b>i</b>sst, sehen → s<b>ie</b>ht.',
    'Learn <b>sein</b> and <b>haben</b> by heart: bin, bist, ist, sind, seid, sind — habe, hast, hat, haben, habt, haben.',
    '<b>seit</b> + present tense: <i>Ich wohne seit drei Jahren hier</i> = I <u>have been living</u> here for three years.'
  ],
  tip: 'There is no “-ing” form. “I am living” is just <i>ich wohne</i>, never <i>ich bin wohne</i>.',
  s: [
    ['Ich [wohne] seit drei Jahren in Deutschland.', 'I have been living in Germany for three years.'],
    ['[Sprichst] du Deutsch?', 'Do you speak German? (du)'],
    ['Der Bus [fährt] um acht Uhr.', 'The bus leaves at eight o\'clock.'],
    ['Was [kostet] das?', 'What does that cost?'],
    ['Ich [nehme] den Apfelkuchen.', 'I\'ll take the apple cake.'],
    ['Sie [ist] sehr freundlich.', 'She is very friendly.'],
    ['Wir [haben] heute viel zu tun.', 'We have a lot to do today.'],
    ['Meine Nachbarin [arbeitet] im Krankenhaus.', 'My neighbour (female) works in the hospital.', ['Mein Nachbar arbeitet im Krankenhaus.']],
    ['Er [isst] kein Fleisch.', 'He doesn\'t eat meat.'],
    ['Ihr [seid] zu spät.', 'You (all) are late.']
  ]
},
{
  id: 'p2', lvl: 'A1', title: 'The verb is always in position 2',
  goal: 'Start sentences with time or place, like Germans do.',
  rules: [
    'In a normal sentence the conjugated verb is <b>always in position 2</b>.',
    'Position 1 can be the subject <i>or</i> a time, a place, or another word. If something else comes first, the subject moves <b>right after the verb</b>.',
    '<i>Ich <b>fahre</b> morgen nach Berlin.</i> → <i>Morgen <b>fahre</b> ich nach Berlin.</i> (never “Morgen ich fahre”)',
    'One position can be several words: <i>Am nächsten Montag</i> is one position.',
    '<b>und, aber, oder, denn</b> don\'t count: <i>Ich bin müde, aber ich <b>arbeite</b>.</i>'
  ],
  tip: 'In Urdu the verb comes at the end: <i>“Main kal Berlin jaaun ga.”</i> In a German main sentence the verb jumps to slot 2. Think: <b>1 – VERB – rest</b>.',
  s: [
    ['Morgen [fahre] ich nach Berlin.', 'Tomorrow I\'m going to Berlin.'],
    ['Heute [habe] ich einen Termin.', 'Today I have an appointment.'],
    ['Am Wochenende [besuchen] wir unsere Freunde.', 'At the weekend we visit our friends.'],
    ['Jetzt [verstehe] ich das.', 'Now I understand that.'],
    ['Um neun Uhr [beginnt] der Kurs.', 'The course starts at nine o\'clock.'],
    ['Im Sommer [ist] es hier sehr schön.', 'In summer it is very nice here.'],
    ['Leider [habe] ich keine Zeit.', 'Unfortunately I have no time.'],
    ['Nach der Arbeit [gehe] ich einkaufen.', 'After work I go shopping.'],
    ['Am Montag [arbeite] ich von zu Hause.', 'On Monday I work from home.'],
    ['Dann [nehmen] Sie die zweite Straße links.', 'Then take the second street on the left. (Sie)']
  ]
},
{
  id: 'p3', lvl: 'A1', title: 'Asking questions',
  goal: 'Ask for information at the doctor, the station, the office.',
  rules: [
    'W-question: <b>W-word + verb + subject</b>: <i>Wo wohnst du?</i>',
    'Yes/no question: <b>verb first</b>: <i>Wohnst du hier?</i>',
    'W-words: wer (who), was (what), wo (where), woher (from where), wohin (where to), wann (when), warum (why), wie (how), wie viel (how much), wie lange (how long), welche (which).',
    'Polite “you” is <b>Sie</b> (capital S) with the -en form: <i>Haben Sie Zeit?</i>',
    'There is no “do” in German questions: “Do you speak German?” = <i>Sprechen Sie Deutsch?</i>'
  ],
  s: [
    ['Wo [wohnen] Sie?', 'Where do you live? (Sie)'],
    ['[Haben] Sie einen Termin?', 'Do you have an appointment? (Sie)'],
    ['Wann [kommt] der nächste Zug?', 'When is the next train coming?'],
    ['[Kann] ich mit Karte bezahlen?', 'Can I pay by card?'],
    ['Wie lange [dauert] das?', 'How long does that take?'],
    ['[Gibt] es hier eine Apotheke?', 'Is there a pharmacy here?'],
    ['Warum [lernst] du Deutsch?', 'Why are you learning German? (du)'],
    ['Was [machen] Sie beruflich?', 'What do you do for a living? (Sie)'],
    ['[Ist] dieser Platz frei?', 'Is this seat free?'],
    ['Wie viel [kostet] die Fahrkarte?', 'How much does the ticket cost?']
  ]
},
{
  id: 'p4', lvl: 'A1', title: 'nicht or kein?',
  goal: 'Say no correctly.',
  rules: [
    '<b>kein</b> negates a noun that would have <i>ein</i> or no article: <i>Ich habe ein Auto → Ich habe <b>kein</b> Auto. Ich habe Zeit → Ich habe <b>keine</b> Zeit.</i>',
    '<b>kein</b> takes the same endings as ein/eine: kein Mann, keine Frau, kein Kind, keine Kinder — accusative masculine: <b>keinen</b>.',
    '<b>nicht</b> negates everything else: verbs, adjectives, and nouns with der/die/das/mein.',
    '<b>nicht</b> goes at the end, or right before the word it negates: <i>Ich komme heute <b>nicht</b>. Das ist <b>nicht</b> mein Auto.</i>'
  ],
  s: [
    ['Ich habe [keine] Zeit.', 'I have no time.'],
    ['Das ist [nicht] mein Auto.', 'That is not my car.'],
    ['Ich verstehe das [nicht].', 'I don\'t understand that.'],
    ['Er hat [kein] Auto.', 'He doesn\'t have a car.'],
    ['Heute komme ich [nicht].', 'I\'m not coming today.'],
    ['Es gibt hier [keinen] Parkplatz.', 'There is no parking space here.'],
    ['Ich trinke [keinen] Kaffee.', 'I don\'t drink coffee.'],
    ['Das Essen ist [nicht] scharf.', 'The food is not spicy.'],
    ['Sie haben [keine] Kinder.', 'They have no children.'],
    ['Ich bin [nicht] müde.', 'I\'m not tired.']
  ]
},
{
  id: 'p5', lvl: 'A1', title: 'Accusative: der → den',
  goal: 'Say what you need, buy, have or are looking for.',
  rules: [
    'The thing you have, need, buy, see, or look for is in the <b>accusative</b>.',
    'Only <b>masculine</b> changes: der → <b>den</b>, ein → <b>einen</b>, kein → <b>keinen</b>, mein → <b>meinen</b>.',
    'Feminine, neuter and plural stay the same: <i>die Tasche, das Formular, die Kinder</i>.',
    'Accusative verbs: haben, brauchen, kaufen, suchen, nehmen, sehen, finden, fragen, <b>es gibt</b>.',
    'Always learn a noun <b>with its article</b>: der Termin, die Rechnung, das Formular.'
  ],
  s: [
    ['Ich brauche [einen] Termin.', 'I need an appointment.'],
    ['Ich suche [den] Bahnhof.', 'I\'m looking for the station.'],
    ['Wir kaufen [einen] Tisch.', 'We are buying a table.'],
    ['Hast du [einen] Stift?', 'Do you have a pen? (du)'],
    ['Ich frage [den] Vermieter.', 'I\'ll ask the landlord.'],
    ['Sie nimmt [die] Tasche.', 'She takes the bag.'],
    ['Ich trinke [einen] Tee.', 'I\'ll have a tea.'],
    ['Er hat [einen] Bruder und [eine] Schwester.', 'He has a brother and a sister.'],
    ['Wir haben [das] Formular schon.', 'We already have the form.'],
    ['Ich brauche [den] Schlüssel.', 'I need the key.']
  ]
},
{
  id: 'p6', lvl: 'A1', title: 'Modal verbs: can, must, want',
  goal: 'Say what you can, must, want or would like to do.',
  rules: [
    'Modal verb in <b>position 2</b>, the second verb (infinitive) goes to <b>the very end</b>: <i>Ich <b>muss</b> heute <b>arbeiten</b>.</i>',
    '<b>können</b> (can), <b>müssen</b> (must), <b>wollen</b> (want), <b>möchten</b> (would like), <b>dürfen</b> (may), <b>sollen</b> (should).',
    'ich and er/sie/es have the same form, without -t: <i>ich kann, er kann; ich muss, sie muss; ich will, er will</i>.',
    '<b>man</b> = one / people: <i>Hier darf man nicht rauchen.</i>'
  ],
  tip: 'The end part works like Urdu! <i>“Mujhe kal kaam karna hai”</i> → <i>Ich muss morgen <b>arbeiten</b>.</i> The main verb waits at the end.',
  s: [
    ['Ich [muss] heute zum Arzt [gehen].', 'I have to go to the doctor today.', ['Ich muss heute zur Ärztin gehen.', 'Heute muss ich zum Arzt gehen.', 'Heute muss ich zur Ärztin gehen.']],
    ['[Kannst] du mir [helfen]?', 'Can you help me? (du)'],
    ['Wir [wollen] im Sommer in den Urlaub [fahren].', 'We want to go on holiday in summer.'],
    ['Hier [darf] man nicht [rauchen].', 'You\'re not allowed to smoke here.', ['Man darf hier nicht rauchen.', 'Hier dürfen Sie nicht rauchen.', 'Sie dürfen hier nicht rauchen.', 'Hier darfst du nicht rauchen.', 'Du darfst hier nicht rauchen.']],
    ['Ich [möchte] einen Termin [machen].', 'I would like to make an appointment.'],
    ['Sie [sollen] das Formular [ausfüllen].', 'You are supposed to fill out the form. (Sie)'],
    ['[Können] Sie das bitte [wiederholen]?', 'Can you repeat that, please? (Sie)', ['Können Sie das wiederholen, bitte?']],
    ['Ich [kann] leider nicht [kommen].', 'Unfortunately I can\'t come.'],
    ['Du [musst] die Miete bis zum Dritten [bezahlen].', 'You must pay the rent by the third. (du)'],
    ['Ich [will] besser Deutsch [sprechen].', 'I want to speak better German.']
  ]
},
{
  id: 'p7', lvl: 'A1', title: 'Separable verbs: anrufen, einkaufen',
  goal: 'Talk about your daily routine.',
  rules: [
    'Many verbs have a prefix: <i>an|rufen, ein|kaufen, auf|stehen, an|fangen, aus|füllen, ab|holen, um|ziehen, zu|machen, auf|machen, an|kommen</i>.',
    'In a normal sentence the prefix goes <b>to the end</b>: <i>Ich <b>rufe</b> dich morgen <b>an</b>.</i>',
    'With a modal verb the verb stays together at the end: <i>Ich muss dich morgen <b>anrufen</b>.</i>',
    'The stress is always on the prefix: <b>AN</b>rufen, <b>EIN</b>kaufen. Listen for it!'
  ],
  s: [
    ['Ich [rufe] morgen [an].', 'I\'ll call tomorrow.'],
    ['Der Zug [kommt] um zehn Uhr [an].', 'The train arrives at ten o\'clock.'],
    ['Wann [fängt] der Kurs [an]?', 'When does the course start?'],
    ['Ich [kaufe] am Samstag [ein].', 'I go shopping on Saturday.'],
    ['Bitte [füllen] Sie dieses Formular [aus].', 'Please fill out this form.'],
    ['Wir [ziehen] nächsten Monat [um].', 'We are moving next month.'],
    ['Ich [stehe] jeden Tag um sechs Uhr [auf].', 'I get up at six o\'clock every day.'],
    ['[Machst] du bitte das Fenster [zu]?', 'Could you close the window, please? (du)', ['Machst du das Fenster bitte zu?']],
    ['Sie [holt] die Kinder um drei Uhr [ab].', 'She picks up the children at three o\'clock.'],
    ['Der Laden [macht] um acht Uhr [auf].', 'The shop opens at eight o\'clock.']
  ]
},
{
  id: 'p8', lvl: 'A2', title: 'Talking about the past (Perfekt)',
  goal: 'Say what you did yesterday or last week.',
  rules: [
    'The spoken past: <b>haben/sein</b> in position 2 + <b>participle at the end</b>: <i>Ich <b>habe</b> gestern <b>gearbeitet</b>.</i>',
    'Regular verbs: <b>ge- + stem + -t</b>: machen → gemacht, kaufen → gekauft, arbeiten → gearbeitet.',
    'Irregular verbs end in <b>-en</b>: essen → gegessen, finden → gefunden, sprechen → gesprochen, kommen → gekommen.',
    'Separable verbs put <b>ge</b> in the middle: anrufen → an<b>ge</b>rufen, einkaufen → ein<b>ge</b>kauft.',
    'No <b>ge-</b> for verbs ending in -ieren or starting with be-/ver-/er-: studiert, bezahlt, verstanden, vergessen.',
    'Use <b>sein</b> for movement from A to B and for change: gehen, fahren, kommen, fliegen, umziehen — and bleiben, sein, passieren. Everything else uses <b>haben</b>.'
  ],
  s: [
    ['Ich [habe] gestern lange [gearbeitet].', 'I worked late yesterday.'],
    ['Wir [sind] nach Hamburg [gefahren].', 'We went to Hamburg.'],
    ['[Hast] du schon [gegessen]?', 'Have you eaten yet? (du)'],
    ['Ich [habe] die Rechnung schon [bezahlt].', 'I have already paid the bill.'],
    ['Sie [ist] zu Hause [geblieben].', 'She stayed at home.'],
    ['Ich [habe] das nicht [verstanden].', 'I didn\'t understand that.'],
    ['Er [hat] mich [angerufen].', 'He called me.'],
    ['Wann [bist] du nach Deutschland [gekommen]?', 'When did you come to Germany? (du)'],
    ['Wir [haben] eine neue Wohnung [gefunden].', 'We found a new apartment.'],
    ['Ich [habe] meinen Schlüssel [vergessen].', 'I forgot my key.']
  ]
},
{
  id: 'p9', lvl: 'A2', title: 'Dative: mit, bei, zu, von…',
  goal: 'Say who you go with, where you go, who you help.',
  rules: [
    'These always take the dative: <b>mit, bei, zu, von, nach, aus, seit, gegenüber</b>.',
    '<table class="mini"><tr><td>der → <b>dem</b></td><td>die → <b>der</b></td></tr><tr><td>das → <b>dem</b></td><td>plural → <b>den</b> (+n)</td></tr><tr><td>ein → <b>einem</b></td><td>eine → <b>einer</b></td></tr></table>',
    'Short forms: zu dem = <b>zum</b>, zu der = <b>zur</b>, bei dem = <b>beim</b>, von dem = <b>vom</b>.',
    'Pronouns: mir, dir, ihm, ihr, uns, euch, ihnen, <b>Ihnen</b>.',
    'Dative verbs: helfen, danken, gefallen, gehören, antworten, schmecken. <i>Das gefällt mir</i> = I like that.'
  ],
  tip: '<i>“Mujhe yeh pasand hai”</i> works exactly like <i>“Das gefällt <b>mir</b>.”</i> — <b>mujhe = mir</b>. Same idea in both languages!',
  s: [
    ['Ich fahre mit [dem] Bus.', 'I go by bus.'],
    ['Ich gehe [zum] Arzt.', 'I\'m going to the doctor.', ['Ich gehe zur Ärztin.']],
    ['Sie wohnt bei [ihrer] Schwester.', 'She lives with her sister.'],
    ['Ich komme gerade von [der] Arbeit.', 'I\'m just coming from work.'],
    ['Kannst du [mir] helfen?', 'Can you help me? (du)'],
    ['Das Kleid gefällt [mir].', 'I like the dress.'],
    ['Ich danke [Ihnen].', 'Thank you. (polite)'],
    ['Ich wohne seit [einem] Jahr hier.', 'I have been living here for one year.'],
    ['Wir gehen [zur] Bank.', 'We are going to the bank.'],
    ['Ich spreche mit [dem] Vermieter.', 'I\'m speaking with the landlord.']
  ]
},
{
  id: 'p10', lvl: 'A2', title: 'Wo? or Wohin? (in, an, auf…)',
  goal: 'Say where something is and where it goes.',
  rules: [
    'Two-way prepositions: <b>in, an, auf, über, unter, vor, hinter, neben, zwischen</b>.',
    '<b>Wo?</b> (location, no movement) → <b>dative</b>: <i>Ich bin <b>im</b> Supermarkt.</i>',
    '<b>Wohin?</b> (moving to a place) → <b>accusative</b>: <i>Ich gehe <b>in den</b> Supermarkt.</i>',
    'Short forms: in dem = <b>im</b>, in das = <b>ins</b>, an dem = <b>am</b>, an das = <b>ans</b>.',
    'Verb pairs: liegen (Wo?) / legen (Wohin?), stehen / stellen, hängen / hängen.'
  ],
  s: [
    ['Ich bin [im] Supermarkt.', 'I am in the supermarket.'],
    ['Ich gehe [in den] Supermarkt.', 'I\'m going to the supermarket.'],
    ['Das Buch liegt auf [dem] Tisch.', 'The book is lying on the table.'],
    ['Ich lege das Buch auf [den] Tisch.', 'I put the book on the table.'],
    ['Wir wohnen [in der] Stadtmitte.', 'We live in the city centre.'],
    ['Die Kinder spielen [im] Park.', 'The children are playing in the park.'],
    ['Ich hänge das Bild an [die] Wand.', 'I hang the picture on the wall.'],
    ['Das Bild hängt an [der] Wand.', 'The picture is hanging on the wall.'],
    ['Wir fahren am Wochenende [ans] Meer.', 'We are going to the sea at the weekend.'],
    ['Das Auto steht vor [dem] Haus.', 'The car is in front of the house.']
  ]
},
{
  id: 'p11', lvl: 'A2', title: 'weil, dass, wenn: verb to the end',
  goal: 'Give reasons and connect ideas.',
  rules: [
    'After <b>weil</b> (because), <b>dass</b> (that), <b>wenn</b> (if/when), <b>ob</b> (whether) the conjugated verb goes <b>to the end</b>.',
    '<i>Ich bleibe zu Hause, weil ich krank <b>bin</b>.</i>',
    'Two verbs? The conjugated one is last: <i>…, weil ich arbeiten <b>muss</b>. …, weil ich gearbeitet <b>habe</b>.</i>',
    'If the sentence starts with the weil/wenn part, the main part starts with its verb: <i>Wenn es regnet, <b>bleibe</b> ich zu Hause.</i>',
    'Always a <b>comma</b> before weil, dass, wenn, ob.'
  ],
  tip: 'Good news: this is <b>Urdu word order</b>! <i>“…kyunke main beemar hoon”</i> → <i>“…, weil ich krank bin.”</i> Verb at the end — you already know this feeling.',
  s: [
    ['Ich komme später, weil ich einen Termin [habe].', 'I\'m coming later because I have an appointment.'],
    ['Ich glaube, dass das richtig [ist].', 'I think that is correct.'],
    ['Wenn es [regnet], bleibe ich zu Hause.', 'If it rains, I stay at home.'],
    ['Ich lerne Deutsch, weil ich hier [arbeiten] [möchte].', 'I\'m learning German because I want to work here.'],
    ['Er sagt, dass er krank [ist].', 'He says that he is sick.'],
    ['Ruf mich an, wenn du Zeit [hast].', 'Call me when you have time. (du)'],
    ['Ich weiß nicht, ob der Laden heute offen [ist].', 'I don\'t know if the shop is open today.'],
    ['Sie ist müde, weil sie schlecht geschlafen [hat].', 'She is tired because she slept badly.'],
    ['Ich hoffe, dass ich die Prüfung [bestehe].', 'I hope that I pass the exam.'],
    ['Wenn ich Zeit [habe], koche ich gern.', 'When I have time, I like to cook.']
  ]
},
{
  id: 'p12', lvl: 'A2', title: 'Reflexive verbs: sich freuen',
  goal: 'Talk about feelings, meetings and registration.',
  rules: [
    'Some verbs need a “self” pronoun: sich freuen, sich fühlen, sich beeilen, sich anmelden, sich interessieren, sich erinnern, sich treffen, sich setzen.',
    'ich <b>mich</b>, du <b>dich</b>, er/sie/es <b>sich</b>, wir <b>uns</b>, ihr <b>euch</b>, sie/Sie <b>sich</b>.',
    'The pronoun comes right after the verb (or after the subject): <i>Ich freue <b>mich</b>. Morgen treffen wir <b>uns</b>.</i>',
    '<b>sich freuen auf</b> = look forward to (future). <b>sich freuen über</b> = be happy about (now/past).'
  ],
  s: [
    ['Ich freue [mich] auf das Wochenende.', 'I\'m looking forward to the weekend.'],
    ['Wir müssen [uns] beeilen.', 'We have to hurry.'],
    ['Wie fühlst du [dich]?', 'How do you feel? (du)'],
    ['Ich habe [mich] für den Kurs angemeldet.', 'I signed up for the course.'],
    ['Er interessiert [sich] für Fußball.', 'He is interested in football.'],
    ['Setzen Sie [sich] bitte.', 'Please sit down. (Sie)', ['Bitte setzen Sie sich.']],
    ['Ich erinnere [mich] nicht.', 'I don\'t remember.'],
    ['Sie ärgert [sich] über den Lärm.', 'She is annoyed about the noise.'],
    ['Ich muss [mich] bei der Stadt ummelden.', 'I have to change my registration with the city.'],
    ['Wir treffen [uns] um sieben Uhr.', 'We are meeting at seven o\'clock.']
  ]
},
{
  id: 'p13', lvl: 'A2', title: 'war, hatte, konnte, musste',
  goal: 'The past of sein, haben and modal verbs.',
  rules: [
    'For <b>sein, haben</b> and the <b>modal verbs</b>, Germans use the simple past (Präteritum), even when speaking.',
    'sein: <b>war</b>, warst, war, waren, wart, waren. haben: <b>hatte</b>, hattest, hatte, hatten, hattet, hatten.',
    'Modals drop the umlaut and add -te: können → <b>konnte</b>, müssen → <b>musste</b>, dürfen → <b>durfte</b>, wollen → <b>wollte</b>, sollen → <b>sollte</b>.',
    'ich and er/sie/es are the same: <i>ich war, er war; ich konnte, sie konnte</i>.',
    'For all other verbs in speaking, use the Perfekt (pattern 8).'
  ],
  s: [
    ['Gestern [war] ich krank.', 'Yesterday I was sick.'],
    ['Wir [hatten] keine Zeit.', 'We had no time.'],
    ['Ich [konnte] nicht schlafen.', 'I couldn\'t sleep.'],
    ['Er [musste] lange warten.', 'He had to wait a long time.'],
    ['Wo [warst] du?', 'Where were you? (du)'],
    ['Das Wetter [war] schön.', 'The weather was nice.'],
    ['Sie [wollte] mich anrufen.', 'She wanted to call me.'],
    ['[Hattest] du einen schönen Tag?', 'Did you have a nice day? (du)'],
    ['Früher [durfte] man hier parken.', 'You used to be allowed to park here.', ['Früher durften Sie hier parken.', 'Früher durftest du hier parken.', 'Man durfte hier früher parken.']],
    ['Der Arzt [hatte] heute keinen Termin frei.', 'The doctor (male) had no free appointment today.', ['Die Ärztin hatte heute keinen Termin frei.']]
  ]
},
{
  id: 'p14', lvl: 'A2', title: 'Comparing: größer, am besten',
  goal: 'Compare prices, places and preferences.',
  rules: [
    'Comparative: adjective + <b>-er</b> + <b>als</b>: <i>billig → billig<b>er</b> als</i>.',
    'Short adjectives often get an umlaut: alt → <b>ä</b>lter, groß → gr<b>ö</b>ßer, jung → j<b>ü</b>nger, kalt → k<b>ä</b>lter, warm → w<b>ä</b>rmer.',
    'Superlative: <b>am …-sten</b>: am schnellsten, am billigsten. Before a noun: der beste, die schnellste…',
    'Irregular: gut – <b>besser</b> – am besten; gern – <b>lieber</b> – am liebsten; viel – <b>mehr</b> – am meisten.',
    'Equal: <b>so … wie</b>: <i>Er ist so alt wie ich.</i>'
  ],
  s: [
    ['Berlin ist [größer] als München.', 'Berlin is bigger than Munich.'],
    ['Ich trinke [lieber] Tee als Kaffee.', 'I prefer tea to coffee.'],
    ['Diese Wohnung ist [billiger].', 'This apartment is cheaper.'],
    ['Er ist so alt [wie] ich.', 'He is as old as me.'],
    ['Im Winter ist es hier [kälter] als in meiner Heimat.', 'In winter it is colder here than in my home country.'],
    ['Das ist der [beste] Bäcker in der Stadt.', 'That is the best bakery in town.', ['Das ist die beste Bäckerei in der Stadt.']],
    ['Am [liebsten] esse ich Reis.', 'Most of all I like eating rice.'],
    ['Können Sie bitte [langsamer] sprechen?', 'Can you speak more slowly, please? (Sie)', ['Können Sie langsamer sprechen, bitte?']],
    ['Mein Deutsch wird [besser].', 'My German is getting better.'],
    ['Der Zug ist [schneller] als der Bus.', 'The train is faster than the bus.']
  ]
},
{
  id: 'p15', lvl: 'B1', title: 'Polite German: könnten, würde, hätte',
  goal: 'Sound polite at the office, doctor and shops.',
  rules: [
    'Polite requests: <b>Könnten Sie …? Würden Sie …? Ich hätte gern …</b>',
    '<b>würde</b> + infinitive at the end = would: <i>Ich <b>würde</b> gern einen Termin <b>machen</b>.</i>',
    'Forms: ich würde, könnte, hätte, wäre, möchte, sollte.',
    'Unreal wishes: <i>Wenn ich Zeit <b>hätte</b>, <b>würde</b> ich kommen.</i>',
    'Advice: <i>An deiner Stelle würde ich … / Du solltest …</i>'
  ],
  tip: 'One “könnten” instead of “können” makes you sound polite instantly — very useful at the Ausländerbehörde.',
  s: [
    ['[Könnten] Sie mir bitte helfen?', 'Could you please help me? (Sie)'],
    ['Ich [hätte] gern ein Brötchen.', 'I would like a bread roll.'],
    ['Ich [würde] gern einen Termin vereinbaren.', 'I would like to arrange an appointment.'],
    ['Wenn ich mehr Zeit [hätte], [würde] ich mehr lernen.', 'If I had more time, I would study more.'],
    ['[Würden] Sie das bitte langsamer sagen?', 'Would you say that more slowly, please? (Sie)'],
    ['An deiner Stelle [würde] ich zum Arzt gehen.', 'In your place I would go to the doctor. (du)', ['An deiner Stelle würde ich zur Ärztin gehen.']],
    ['Es [wäre] schön, wenn du kommen könntest.', 'It would be nice if you could come. (du)'],
    ['[Könnte] ich das Fenster aufmachen?', 'Could I open the window?'],
    ['Ich [hätte] eine Frage.', 'I have a question. (polite)'],
    ['Wir [sollten] früher losfahren.', 'We should leave earlier.']
  ]
},
{
  id: 'p16', lvl: 'B1', title: 'Relative clauses: der, die, das',
  goal: 'Describe people and things in more detail.',
  rules: [
    'A relative clause describes a noun. The pronoun is usually <b>der, die, das</b> (plural <b>die</b>).',
    'Gender comes from the noun; case comes from its role in the clause: <i>der Mann, <b>der</b> hier wohnt</i> (subject) · <i>der Mann, <b>den</b> ich kenne</i> (accusative) · <i>der Mann, mit <b>dem</b> ich arbeite</i> (dative).',
    'Verb at the end, like in weil-clauses. Commas around it.',
    'Dative forms: dem, der, dem, plural <b>denen</b>.'
  ],
  s: [
    ['Das ist die Frau, [die] neben mir wohnt.', 'That is the woman who lives next to me.'],
    ['Der Arzt, [den] ich kenne, ist sehr gut.', 'The doctor (male) I know is very good.', ['Die Ärztin, die ich kenne, ist sehr gut.']],
    ['Das ist das Formular, [das] ich brauche.', 'That is the form that I need.'],
    ['Der Kurs, [der] morgen beginnt, ist voll.', 'The course that starts tomorrow is full.'],
    ['Wo ist der Brief, [den] du bekommen hast?', 'Where is the letter that you received? (du)'],
    ['Ich suche eine Wohnung, [die] nicht zu teuer ist.', 'I\'m looking for an apartment that isn\'t too expensive.'],
    ['Das ist der Mann, mit [dem] ich arbeite.', 'That is the man I work with.'],
    ['Die Kollegin, [der] ich geholfen habe, ist nett.', 'The colleague (female) I helped is nice.', ['Der Kollege, dem ich geholfen habe, ist nett.']],
    ['Das Restaurant, [das] du empfohlen hast, war super.', 'The restaurant you recommended was great. (du)'],
    ['Kennst du jemanden, [der] gut Deutsch spricht?', 'Do you know someone who speaks German well? (du)']
  ]
},
{
  id: 'p17', lvl: 'B1', title: 'deshalb, trotzdem, obwohl, um … zu',
  goal: 'Connect sentences like at B1 level.',
  rules: [
    '<b>deshalb</b> (so / that\'s why), <b>trotzdem</b> (anyway), <b>dann</b>, <b>danach</b>, <b>sonst</b> take position 1 → <b>verb right after</b>: <i>…, deshalb <b>bleibe</b> ich zu Hause.</i>',
    '<b>obwohl</b> (although) works like weil → <b>verb at the end</b>: <i>Obwohl ich müde <b>bin</b>, …</i>',
    '<b>um … zu</b> + infinitive = in order to: <i>Ich lerne Deutsch, <b>um</b> eine Arbeit <b>zu finden</b>.</i>',
    '<b>zu</b> + infinitive after: <i>Es ist wichtig, … / Ich habe vergessen, … / Ich habe keine Zeit, …</i> Separable verbs put zu in the middle: an<b>zu</b>rufen, ein<b>zu</b>kaufen.'
  ],
  s: [
    ['Ich bin krank, deshalb [bleibe] ich zu Hause.', 'I\'m sick, so I\'m staying at home.'],
    ['Es regnet, trotzdem [gehen] wir spazieren.', 'It\'s raining, but we\'re going for a walk anyway.'],
    ['Obwohl ich müde [bin], lerne ich noch.', 'Although I\'m tired, I\'m still studying.'],
    ['Der Bus war spät, deshalb [bin] ich zu spät gekommen.', 'The bus was late, that\'s why I was late.'],
    ['Obwohl es teuer [ist], kaufe ich es.', 'Although it is expensive, I\'m buying it.'],
    ['Ich habe wenig Zeit, trotzdem [lerne] ich jeden Tag.', 'I have little time, but I still study every day.'],
    ['Ich lerne Deutsch, um eine Arbeit zu [finden].', 'I\'m learning German in order to find a job.'],
    ['Ich gehe zur Apotheke, um Medikamente zu [kaufen].', 'I\'m going to the pharmacy to buy medicine.'],
    ['Ich habe vergessen, dich [anzurufen].', 'I forgot to call you. (du)'],
    ['Es ist wichtig, pünktlich zu [sein].', 'It is important to be on time.']
  ]
},
{
  id: 'p18', lvl: 'B1', title: 'Passive: official letters',
  goal: 'Understand letters from offices, landlords and banks.',
  rules: [
    'Official letters use the passive everywhere: <i>Ihr Antrag <b>wird</b> bearbeitet.</i>',
    'Present: <b>werden</b> + participle at the end: <i>Die Wohnung <b>wird</b> renoviert.</i>',
    'Past: <b>wurde</b> + participle: <i>Der Termin <b>wurde</b> verschoben.</i>',
    'With a modal: <b>muss … werden</b>: <i>Das Formular muss unterschrieben werden.</i>',
    'werden: ich werde, du wirst, er wird, wir werden, ihr werdet, sie werden.'
  ],
  s: [
    ['Der Brief [wird] morgen [geschickt].', 'The letter will be sent tomorrow.'],
    ['Hier [wird] Deutsch [gesprochen].', 'German is spoken here.'],
    ['Die Wohnung [wird] [renoviert].', 'The apartment is being renovated.'],
    ['Der Antrag [wurde] [abgelehnt].', 'The application was rejected.'],
    ['Das Paket [wurde] gestern [geliefert].', 'The parcel was delivered yesterday.'],
    ['Die Rechnung [muss] bis Freitag [bezahlt] werden.', 'The bill must be paid by Friday.'],
    ['Ihr Antrag [wird] [bearbeitet].', 'Your application is being processed. (Sie)'],
    ['Die Kinder [werden] um drei Uhr [abgeholt].', 'The children are picked up at three o\'clock.'],
    ['Das Formular [muss] [unterschrieben] werden.', 'The form must be signed.'],
    ['Der Termin [wurde] [verschoben].', 'The appointment was postponed.']
  ]
}
];

// Writing tasks. p = the pattern it practises (optional).
window.TASKS = [
  { p: 'p1', t: 'Introduce yourself: your name, where you live, since when, and what you do every day.', h: 'Ich heiße … Ich wohne seit …' },
  { p: 'p2', t: 'Describe your week. Start every sentence with a time: Am Montag…, Am Dienstag…, Am Abend…', h: 'Am Montag gehe ich …' },
  { p: 'p3', t: 'You are at the Bürgeramt. Write 5 questions you could ask the person at the counter.', h: 'Wie lange …? Welche Unterlagen …?' },
  { p: 'p5', t: 'Write your shopping list as sentences: what do you need and what are you buying this week?', h: 'Ich brauche einen … Ich kaufe …' },
  { p: 'p6', t: 'What do you want to do this year? What must you do? What can you already do in German?', h: 'Ich will … Ich muss … Ich kann …' },
  { p: 'p7', t: 'Describe your morning: when do you get up, what do you do, when do you go shopping?', h: 'Ich stehe um … auf.' },
  { p: 'p8', t: 'What did you do last weekend? Write at least 5 sentences.', h: 'Am Samstag habe ich … Dann bin ich …' },
  { p: 'p9', t: 'How do you get to the supermarket, the doctor and the city centre? Who do you go with?', h: 'Ich fahre mit dem … zum …' },
  { p: 'p10', t: 'Describe your living room: where are the things?', h: 'Das Sofa steht … An der Wand hängt …' },
  { p: 'p11', t: 'Why are you learning German? Give 3 reasons with weil.', h: 'Ich lerne Deutsch, weil …' },
  { p: 'p13', t: 'Write about a bad day you had: what was the problem, what did you have to do?', h: 'Gestern war … Ich musste …' },
  { p: 'p14', t: 'Compare your home city with the city where you live now.', h: '… ist größer als … Im Winter ist es …' },
  { p: 'p15', t: 'Write a short message to a doctor\'s practice: you need an appointment this week.', h: 'Sehr geehrte Damen und Herren, ich hätte gern …' },
  { p: 'p15', t: 'Write to your landlord: the heating has not been working since Monday. Ask politely for help.', h: 'Sehr geehrte/r Frau/Herr …, seit Montag …' },
  { p: 'p11', t: 'Write to your course teacher: you are sick today and can\'t come. Say what you will do.', h: 'Liebe/r …, leider kann ich heute nicht kommen, weil …' },
  { p: 'p15', t: 'B1 exam style: A friend wants to move to Germany and asks for advice. Give 3 tips.', h: 'An deiner Stelle würde ich … Du solltest …' },
  { p: 'p16', t: 'Describe 3 people in your life using relative clauses.', h: 'Meine Nachbarin ist eine Frau, die …' },
  { p: 'p17', t: 'B1 exam style: Invite a friend to a party. Say when, where, why, and what they should bring.', h: 'Liebe/r …, ich möchte dich einladen, …' },
  { p: null, t: 'Diary: write about your day today. What did you do, how do you feel, what is your plan for tomorrow?', h: 'Heute habe ich …' }
];
