// Hej hej! – Lektionsinhalte
// Jede Lektion: Wörter, Grammatik-Tipp mit Übungen, Satzbau, Dialog, Kultur-Kärtchen.
// Wort-Felder: id, sv (Schwedisch), de (Deutsch), art ("en"/"ett" bei Nomen), best (bestimmte Form),
//              pl (Plural), bsp (Beispielsatz sv), bspDe (Beispielsatz de), tipp (Aussprache/Hinweis)

window.KURS = {
  stufen: [
    { id: "A1", titel: "A1 – Grundlagen", untertitel: "Erste Schritte für Urlaub und Alltag" },
    { id: "A2", titel: "A2 – Alltag & Reisen", untertitel: "Sicher unterwegs und im Gespräch" }
  ],

  lektionen: [
    // ------------------------------------------------------------------ L1
    {
      id: "L1", nr: 1, stufe: "A1",
      titel: "Hej! Begrüßen & Vorstellen",
      sv: "Hej!",
      ziel: "Ich kann jemanden begrüßen, mich vorstellen und fragen, wie es geht.",
      woerter: [
        { id: "l1-hej", sv: "hej", de: "hallo", tipp: "Das j klingt wie im deutschen „ja“." },
        { id: "l1-hejda", sv: "hej då", de: "tschüss", tipp: "„då“ spricht man wie „doh“." },
        { id: "l1-tack", sv: "tack", de: "danke", bsp: "Tack så mycket!", bspDe: "Vielen Dank!" },
        { id: "l1-ja", sv: "ja", de: "ja" },
        { id: "l1-nej", sv: "nej", de: "nein", tipp: "Klingt wie „nej“ mit kurzem e." },
        { id: "l1-jag", sv: "jag", de: "ich", tipp: "Meist gesprochen wie „ja“ – das g ist fast stumm." },
        { id: "l1-du", sv: "du", de: "du", tipp: "In Schweden duzt man fast alle." },
        { id: "l1-heter", sv: "jag heter", de: "ich heiße", bsp: "Jag heter Anna.", bspDe: "Ich heiße Anna." },
        { id: "l1-vadheter", sv: "Vad heter du?", de: "Wie heißt du?" },
        { id: "l1-varfran", sv: "Var kommer du från?", de: "Woher kommst du?", tipp: "„från“ klingt wie „frohn“." },
        { id: "l1-kommerfran", sv: "jag kommer från", de: "ich komme aus", bsp: "Jag kommer från Tyskland.", bspDe: "Ich komme aus Deutschland." },
        { id: "l1-hurmar", sv: "Hur mår du?", de: "Wie geht es dir?", tipp: "„mår“ klingt wie „mohr“." },
        { id: "l1-marbra", sv: "Jag mår bra.", de: "Mir geht es gut." }
      ],
      grammatik: {
        titel: "Das Verb bleibt immer gleich",
        text: "Gute Nachricht: Schwedische Verben ändern sich nicht nach der Person.\n\njag är – ich bin\ndu är – du bist\nhan / hon är – er / sie ist\nvi är – wir sind\nni är – ihr seid\nde är – sie sind\n\nGenauso: jag heter, du heter, hon heter …",
        uebungen: [
          { frage: "Hon ___ Lisa.", optionen: ["heter", "heta", "heterar"], richtig: 0, de: "Sie heißt Lisa." },
          { frage: "Vi ___ från Tyskland.", optionen: ["kommer", "kommen", "kommt"], richtig: 0, de: "Wir kommen aus Deutschland." },
          { frage: "„sie“ (Mehrzahl) heißt auf Schwedisch …", optionen: ["de", "hon", "ni"], richtig: 0 },
          { frage: "Du ___ trött.", optionen: ["är", "bist", "äro"], richtig: 0, de: "Du bist müde." }
        ]
      },
      aussprache: "å klingt wie ein langes o (wie in „Sohn“), ä wie ä, ö wie ö. Das j ist ein deutsches j.",
      satzbau: [
        { sv: "Jag heter Anna", de: "Ich heiße Anna", extra: ["du"] },
        { sv: "Jag kommer från Tyskland", de: "Ich komme aus Deutschland", extra: ["heter"] },
        { sv: "Hur mår du", de: "Wie geht es dir", extra: ["jag"] }
      ],
      dialog: {
        titel: "Auf dem Campingplatz",
        zeilen: [
          { wer: "Erik", sv: "Hej! Jag heter Erik. Vad heter du?", de: "Hallo! Ich heiße Erik. Wie heißt du?" },
          { wer: "Anna", sv: "Hej! Jag heter Anna.", de: "Hallo! Ich heiße Anna." },
          { wer: "Erik", sv: "Var kommer du från?", de: "Woher kommst du?" },
          { wer: "Anna", sv: "Jag kommer från Tyskland. Och du?", de: "Ich komme aus Deutschland. Und du?" },
          { wer: "Erik", sv: "Jag kommer från Sverige. Trevligt att träffas!", de: "Ich komme aus Schweden. Schön, dich kennenzulernen!" },
          { wer: "Anna", sv: "Detsamma!", de: "Gleichfalls!" }
        ],
        fragen: [
          { frage: "Wie heißt der Mann?", optionen: ["Erik", "Anna", "Lars"], richtig: 0 },
          { frage: "Woher kommt Anna?", optionen: ["aus Deutschland", "aus Schweden", "aus Norwegen"], richtig: 0 },
          { frage: "Was bedeutet „Trevligt att träffas!“?", optionen: ["Schön, dich kennenzulernen!", "Bis morgen!", "Wie geht es dir?"], richtig: 0 }
        ]
      },
      kultur: {
        titel: "Duzen ist normal",
        text: "In den 1960er-Jahren gab es in Schweden die „du-reformen“: Seitdem duzt man fast jeden – auch den Chef oder die Ärztin. Nur die Königsfamilie spricht man noch förmlich an."
      }
    },

    // ------------------------------------------------------------------ L2
    {
      id: "L2", nr: 2, stufe: "A1",
      titel: "Zahlen & Uhrzeit",
      sv: "Ett, två, tre",
      ziel: "Ich kann bis zehn zählen und nach der Uhrzeit fragen.",
      woerter: [
        { id: "l2-1", sv: "ett", de: "eins" },
        { id: "l2-2", sv: "två", de: "zwei", tipp: "Klingt wie „tvoh“." },
        { id: "l2-3", sv: "tre", de: "drei" },
        { id: "l2-4", sv: "fyra", de: "vier", tipp: "Das y ist ein spitzes ü." },
        { id: "l2-5", sv: "fem", de: "fünf" },
        { id: "l2-6", sv: "sex", de: "sechs" },
        { id: "l2-7", sv: "sju", de: "sieben", tipp: "Der sj-Laut: ein gehauchtes „hw“ – üben lohnt sich!" },
        { id: "l2-8", sv: "åtta", de: "acht", tipp: "Klingt wie „otta“." },
        { id: "l2-9", sv: "nio", de: "neun", tipp: "Oft gesprochen wie „nie-e“." },
        { id: "l2-10", sv: "tio", de: "zehn", tipp: "Oft gesprochen wie „tie-e“." },
        { id: "l2-klocka", sv: "Hur mycket är klockan?", de: "Wie spät ist es?" },
        { id: "l2-klockanar", sv: "klockan är", de: "es ist … Uhr", bsp: "Klockan är tre.", bspDe: "Es ist drei Uhr." },
        { id: "l2-idag", sv: "idag", de: "heute" },
        { id: "l2-imorgon", sv: "imorgon", de: "morgen", tipp: "Gesprochen etwa „imorron“." }
      ],
      grammatik: {
        titel: "Halb – wie im Deutschen",
        text: "Die Uhrzeit funktioniert fast wie im Deutschen:\n\nKlockan är tre. – Es ist drei Uhr.\nKlockan är halv fyra. – Es ist halb vier.\n\nWie bei uns bedeutet „halv fyra“ also 3:30 Uhr!\n\n„um drei Uhr“ heißt einfach: klockan tre.",
        uebungen: [
          { frage: "Es ist halb sechs (5:30).", optionen: ["Klockan är halv sex.", "Klockan är halv fem.", "Klockan är sex."], richtig: 0 },
          { frage: "„halv nio“ ist …", optionen: ["8:30 Uhr", "9:30 Uhr", "9:00 Uhr"], richtig: 0 },
          { frage: "Es ist zehn Uhr.", optionen: ["Klockan är tio.", "Klockan är tre.", "Klockan är halv tio."], richtig: 0 },
          { frage: "Der Bus kommt um sieben.", optionen: ["Bussen kommer klockan sju.", "Bussen kommer halv sju.", "Bussen kommer klockan sex."], richtig: 0 }
        ]
      },
      aussprache: "Achte auf den sj-Laut in „sju“: Lippen locker runden und wie „hw“ hauchen. Er ist typisch schwedisch.",
      satzbau: [
        { sv: "Klockan är tre", de: "Es ist drei Uhr", extra: ["två"] },
        { sv: "Hur mycket är klockan", de: "Wie spät ist es", extra: ["idag"] },
        { sv: "Klockan är halv tio", de: "Es ist halb zehn", extra: ["nio"] }
      ],
      dialog: {
        titel: "An der Bushaltestelle",
        zeilen: [
          { wer: "Anna", sv: "Ursäkta, hur mycket är klockan?", de: "Entschuldigung, wie spät ist es?" },
          { wer: "Lars", sv: "Klockan är halv tre.", de: "Es ist halb drei." },
          { wer: "Anna", sv: "Tack! Bussen kommer klockan tre.", de: "Danke! Der Bus kommt um drei." },
          { wer: "Lars", sv: "Då har du tid.", de: "Dann hast du Zeit." },
          { wer: "Anna", sv: "Ja. Hej då!", de: "Ja. Tschüss!" },
          { wer: "Lars", sv: "Hej då!", de: "Tschüss!" }
        ],
        fragen: [
          { frage: "Wie spät ist es?", optionen: ["halb drei", "drei Uhr", "halb vier"], richtig: 0 },
          { frage: "Wann kommt der Bus?", optionen: ["um drei", "um halb drei", "morgen"], richtig: 0 },
          { frage: "Was heißt „Ursäkta“?", optionen: ["Entschuldigung", "Danke", "Bitte"], richtig: 0 }
        ]
      },
      kultur: {
        titel: "24-Stunden-Uhr",
        text: "Fahrpläne und Öffnungszeiten stehen in Schweden in der 24-Stunden-Form: „kl. 14.30“. Im Gespräch sagt man aber meist „halv tre“."
      }
    },

    // ------------------------------------------------------------------ L3
    {
      id: "L3", nr: 3, stufe: "A1",
      titel: "Familie & Menschen",
      sv: "Min familj",
      ziel: "Ich kann von meiner Familie erzählen und nach Geschwistern fragen.",
      woerter: [
        { id: "l3-mamma", sv: "mamma", art: "en", best: "mamman", pl: "mammor", de: "Mutter" },
        { id: "l3-pappa", sv: "pappa", art: "en", best: "pappan", pl: "pappor", de: "Vater" },
        { id: "l3-barn", sv: "barn", art: "ett", best: "barnet", pl: "barn", de: "Kind" },
        { id: "l3-son", sv: "son", art: "en", best: "sonen", pl: "söner", de: "Sohn" },
        { id: "l3-dotter", sv: "dotter", art: "en", best: "dottern", pl: "döttrar", de: "Tochter" },
        { id: "l3-bror", sv: "bror", art: "en", best: "brodern", pl: "bröder", de: "Bruder" },
        { id: "l3-syster", sv: "syster", art: "en", best: "systern", pl: "systrar", de: "Schwester" },
        { id: "l3-syskon", sv: "syskon", art: "ett", best: "syskonet", pl: "syskon", de: "Geschwister(kind)", tipp: "„Har du syskon?“ – Hast du Geschwister?" },
        { id: "l3-man", sv: "man", art: "en", best: "mannen", pl: "män", de: "Mann / Ehemann" },
        { id: "l3-fru", sv: "fru", art: "en", best: "frun", pl: "fruar", de: "Ehefrau" },
        { id: "l3-familj", sv: "familj", art: "en", best: "familjen", pl: "familjer", de: "Familie", tipp: "Betonung auf der 2. Silbe: fa-MILJ." },
        { id: "l3-har", sv: "jag har", de: "ich habe", bsp: "Jag har två barn.", bspDe: "Ich habe zwei Kinder." }
      ],
      grammatik: {
        titel: "en oder ett – und mein: min, mitt, mina",
        text: "Schwedisch hat zwei Geschlechter:\n\nen-Wörter (ca. 75 %): en bror, en syster\nett-Wörter: ett barn, ett syskon\n\nTipp: Lerne jedes Nomen immer mit en/ett!\n\n„mein“ passt sich an:\nmin bror (en-Wort)\nmitt barn (ett-Wort)\nmina barn (Mehrzahl)\n\nGenauso: din / ditt / dina (dein).",
        uebungen: [
          { frage: "___ barn heter Ella.", optionen: ["Mitt", "Min", "Mina"], richtig: 0, de: "Mein Kind heißt Ella." },
          { frage: "___ syster bor i Malmö.", optionen: ["Min", "Mitt", "Mina"], richtig: 0, de: "Meine Schwester wohnt in Malmö." },
          { frage: "___ bröder är här.", optionen: ["Mina", "Min", "Mitt"], richtig: 0, de: "Meine Brüder sind hier." },
          { frage: "Welcher Artikel? ___ syskon", optionen: ["ett", "en"], richtig: 0 },
          { frage: "Welcher Artikel? ___ familj", optionen: ["en", "ett"], richtig: 0 }
        ]
      },
      aussprache: "Das y in „syster“ und „syskon“ ist ein sehr spitzes ü – Lippen stark runden.",
      satzbau: [
        { sv: "Jag har två barn", de: "Ich habe zwei Kinder", extra: ["mitt"] },
        { sv: "Min syster heter Eva", de: "Meine Schwester heißt Eva", extra: ["mitt"] },
        { sv: "Har du syskon", de: "Hast du Geschwister", extra: ["min"] }
      ],
      dialog: {
        titel: "Beim Abendessen",
        zeilen: [
          { wer: "Erik", sv: "Har du syskon?", de: "Hast du Geschwister?" },
          { wer: "Anna", sv: "Ja, jag har en bror och en syster.", de: "Ja, ich habe einen Bruder und eine Schwester." },
          { wer: "Erik", sv: "Vad heter din syster?", de: "Wie heißt deine Schwester?" },
          { wer: "Anna", sv: "Hon heter Lisa. Och du, har du barn?", de: "Sie heißt Lisa. Und du, hast du Kinder?" },
          { wer: "Erik", sv: "Ja, jag har två döttrar.", de: "Ja, ich habe zwei Töchter." }
        ],
        fragen: [
          { frage: "Wie viele Geschwister hat Anna?", optionen: ["zwei", "eins", "keine"], richtig: 0 },
          { frage: "Wie heißt Annas Schwester?", optionen: ["Lisa", "Eva", "Ella"], richtig: 0 },
          { frage: "Was hat Erik?", optionen: ["zwei Töchter", "zwei Söhne", "eine Schwester"], richtig: 0 }
        ]
      },
      kultur: {
        titel: "Mormor und farfar",
        text: "Schwedisch ist bei Großeltern ganz genau: mormor = Mutter der Mutter, farmor = Mutter des Vaters, morfar und farfar entsprechend."
      }
    },

    // ------------------------------------------------------------------ L4
    {
      id: "L4", nr: 4, stufe: "A1",
      titel: "Essen & Fika",
      sv: "Dags för fika!",
      ziel: "Ich kann im Café etwas bestellen und nach dem Preis fragen.",
      woerter: [
        { id: "l4-fika", sv: "fika", art: "en", best: "fikan", pl: "fikor", de: "Kaffeepause (mit Gebäck)", tipp: "Auch als Verb: „Ska vi fika?“ – Sollen wir Kaffee trinken gehen?" },
        { id: "l4-kaffe", sv: "kaffe", art: "ett", best: "kaffet", pl: "kaffe", de: "Kaffee" },
        { id: "l4-te", sv: "te", art: "ett", best: "teet", pl: "teer", de: "Tee" },
        { id: "l4-kanelbulle", sv: "kanelbulle", art: "en", best: "kanelbullen", pl: "kanelbullar", de: "Zimtschnecke" },
        { id: "l4-kaka", sv: "kaka", art: "en", best: "kakan", pl: "kakor", de: "Keks / Kuchen" },
        { id: "l4-smorgas", sv: "smörgås", art: "en", best: "smörgåsen", pl: "smörgåsar", de: "belegtes Brot" },
        { id: "l4-vatten", sv: "vatten", art: "ett", best: "vattnet", pl: "vatten", de: "Wasser" },
        { id: "l4-mjolk", sv: "mjölk", art: "en", best: "mjölken", de: "Milch", tipp: "Das j nach m spricht man mit: „mjölk“." },
        { id: "l4-kopp", sv: "kopp", art: "en", best: "koppen", pl: "koppar", de: "Tasse" },
        { id: "l4-villha", sv: "jag vill ha", de: "ich möchte (haben)", bsp: "Jag vill ha en kopp kaffe.", bspDe: "Ich möchte eine Tasse Kaffee." },
        { id: "l4-vadkostar", sv: "Vad kostar det?", de: "Was kostet das?" },
        { id: "l4-garna", sv: "gärna", de: "gern", tipp: "„Ja, gärna!“ – Ja, gern!" },
        { id: "l4-varsagod", sv: "varsågod", de: "bitte (schön) – beim Überreichen", tipp: "Gesprochen „var-schoh-gud“." }
      ],
      grammatik: {
        titel: "Der Artikel hängt hinten dran",
        text: "„der/die/das“ wird im Schwedischen ans Wort angehängt:\n\nen kopp → koppen (die Tasse)\nen kaka → kakan (der Kuchen)\nett glas → glaset (das Glas)\nett te → teet (der Tee)\n\nRegel: en-Wörter bekommen -en (nach Vokal nur -n), ett-Wörter bekommen -et (nach Vokal nur -t).",
        uebungen: [
          { frage: "en kopp → die Tasse", optionen: ["koppen", "koppet", "kopper"], richtig: 0 },
          { frage: "en kaka → der Kuchen", optionen: ["kakan", "kakaen", "kakat"], richtig: 0 },
          { frage: "ett glas → das Glas", optionen: ["glaset", "glasen", "glasan"], richtig: 0 },
          { frage: "en smörgås → das Brot", optionen: ["smörgåsen", "smörgåset", "smörgåsan"], richtig: 0 },
          { frage: "ett kaffe → der Kaffee", optionen: ["kaffet", "kaffen", "kaffeet"], richtig: 0 }
        ]
      },
      aussprache: "„smörgås“: ö wie in „Möhre“, å wie ein o. Betonung auf der ersten Silbe.",
      satzbau: [
        { sv: "Jag vill ha en kopp kaffe", de: "Ich möchte eine Tasse Kaffee", extra: ["ett"] },
        { sv: "Vad kostar en kanelbulle", de: "Was kostet eine Zimtschnecke", extra: ["vill"] },
        { sv: "Ja gärna", de: "Ja, gern", extra: ["tack"] }
      ],
      dialog: {
        titel: "Im Café",
        zeilen: [
          { wer: "Kellnerin", sv: "Hej! Vad vill du ha?", de: "Hallo! Was möchtest du?" },
          { wer: "Gast", sv: "Hej! Jag vill ha en kopp kaffe och en kanelbulle, tack.", de: "Hallo! Ich möchte eine Tasse Kaffee und eine Zimtschnecke, bitte." },
          { wer: "Kellnerin", sv: "Med mjölk?", de: "Mit Milch?" },
          { wer: "Gast", sv: "Ja, gärna. Vad kostar det?", de: "Ja, gern. Was kostet das?" },
          { wer: "Kellnerin", sv: "Det blir femtio kronor.", de: "Das macht fünfzig Kronen." },
          { wer: "Gast", sv: "Varsågod.", de: "Bitte schön." },
          { wer: "Kellnerin", sv: "Tack så mycket!", de: "Vielen Dank!" }
        ],
        fragen: [
          { frage: "Was bestellt der Gast?", optionen: ["Kaffee und eine Zimtschnecke", "Tee und Kuchen", "Wasser und ein Brot"], richtig: 0 },
          { frage: "Nimmt der Gast Milch?", optionen: ["ja", "nein"], richtig: 0 },
          { frage: "Wie viel kostet es?", optionen: ["50 Kronen", "15 Kronen", "5 Kronen"], richtig: 0 }
        ]
      },
      kultur: {
        titel: "Fika – mehr als Kaffee",
        text: "Fika ist eine schwedische Institution: eine Pause mit Kaffee und etwas Süßem, gern zweimal am Tag – auch auf der Arbeit. Am 4. Oktober ist „Kanelbullens dag“, der Tag der Zimtschnecke."
      }
    },

    // ------------------------------------------------------------------ geplante Lektionen
    // ------------------------------------------------------------------ L5
    {
      id: "L5", nr: 5, stufe: "A1",
      titel: "Einkaufen & Preise",
      sv: "I affären",
      ziel: "Ich kann beim Einkaufen nach Preisen fragen, Mengen nennen und bezahlen.",
      woerter: [
        { id: "l5-affar", sv: "affär", art: "en", best: "affären", pl: "affärer", de: "Geschäft, Laden" },
        { id: "l5-krona", sv: "krona", art: "en", best: "kronan", pl: "kronor", de: "Krone (Geld)", tipp: "Abgekürzt „kr“ oder „SEK“." },
        { id: "l5-apple", sv: "äpple", art: "ett", best: "äpplet", pl: "äpplen", de: "Apfel" },
        { id: "l5-banan", sv: "banan", art: "en", best: "bananen", pl: "bananer", de: "Banane" },
        { id: "l5-brod", sv: "bröd", art: "ett", best: "brödet", pl: "bröd", de: "Brot" },
        { id: "l5-ost", sv: "ost", art: "en", best: "osten", pl: "ostar", de: "Käse" },
        { id: "l5-pase", sv: "påse", art: "en", best: "påsen", pl: "påsar", de: "Tüte" },
        { id: "l5-hurmycket", sv: "Hur mycket kostar det?", de: "Wie viel kostet das?" },
        { id: "l5-dyr", sv: "dyr", de: "teuer" },
        { id: "l5-billig", sv: "billig", de: "billig, günstig" },
        { id: "l5-tar", sv: "jag tar", de: "ich nehme", bsp: "Jag tar två bananer.", bspDe: "Ich nehme zwei Bananen." },
        { id: "l5-kort", sv: "Kan jag betala med kort?", de: "Kann ich mit Karte bezahlen?" },
        { id: "l5-20", sv: "tjugo", de: "zwanzig", tipp: "tj klingt wie das „ch“ in „ich“: „chügo“." },
        { id: "l5-100", sv: "hundra", de: "hundert" }
      ],
      grammatik: {
        titel: "Die Mehrzahl – fünf Gruppen",
        text: "Die Mehrzahl hat im Schwedischen fünf Endungen. Keine Sorge – man lernt sie am besten mit den Wörtern:\n\n1. -or: en krona → kronor (en-Wörter auf -a)\n2. -ar: en ost → ostar, en påse → påsar\n3. -er: en banan → bananer\n4. -n: ett äpple → äpplen (ett-Wörter auf Vokal)\n5. keine Endung: ett bröd → bröd, ett barn → barn (ett-Wörter auf Konsonant)\n\nFaustregel: ett-Wort mit Konsonant am Ende → Mehrzahl bleibt gleich.",
        uebungen: [
          { frage: "en krona → två ___", optionen: ["kronor", "kronar", "kronen"], richtig: 0 },
          { frage: "en ost → två ___", optionen: ["ostar", "oster", "ostor"], richtig: 0 },
          { frage: "ett äpple → tre ___", optionen: ["äpplen", "äpplar", "äppler"], richtig: 0 },
          { frage: "ett bröd → två ___", optionen: ["bröd", "bröden", "brödar"], richtig: 0 },
          { frage: "en banan → fem ___", optionen: ["bananer", "bananar", "bananor"], richtig: 0 }
        ]
      },
      aussprache: "Der tj-Laut in „tjugo“ klingt fast wie das deutsche „ch“ in „ich“. Bei „kort“ bleibt das k hart, weil ein o folgt.",
      satzbau: [
        { sv: "Hur mycket kostar osten", de: "Wie viel kostet der Käse", extra: ["är"] },
        { sv: "Jag tar två äpplen", de: "Ich nehme zwei Äpfel", extra: ["äpple"] },
        { sv: "Kan jag betala med kort", de: "Kann ich mit Karte bezahlen", extra: ["har"] }
      ],
      dialog: {
        titel: "Auf dem Markt",
        zeilen: [
          { wer: "Verkäufer", sv: "Hej! Vad vill du ha?", de: "Hallo! Was möchtest du?" },
          { wer: "Kundin", sv: "Hej! Hur mycket kostar ett äpple?", de: "Hallo! Wie viel kostet ein Apfel?" },
          { wer: "Verkäufer", sv: "Fem kronor styck.", de: "Fünf Kronen pro Stück." },
          { wer: "Kundin", sv: "Då tar jag fyra äpplen och en ost.", de: "Dann nehme ich vier Äpfel und einen Käse." },
          { wer: "Verkäufer", sv: "Det blir hundra kronor. Vill du ha en påse?", de: "Das macht hundert Kronen. Möchtest du eine Tüte?" },
          { wer: "Kundin", sv: "Nej tack. Kan jag betala med kort?", de: "Nein danke. Kann ich mit Karte bezahlen?" },
          { wer: "Verkäufer", sv: "Ja, självklart.", de: "Ja, selbstverständlich." }
        ],
        fragen: [
          { frage: "Was kostet ein Apfel?", optionen: ["5 Kronen", "4 Kronen", "100 Kronen"], richtig: 0 },
          { frage: "Wie viele Äpfel kauft die Kundin?", optionen: ["vier", "fünf", "zwei"], richtig: 0 },
          { frage: "Möchte sie eine Tüte?", optionen: ["nein", "ja"], richtig: 0 },
          { frage: "Wie bezahlt sie?", optionen: ["mit Karte", "bar", "gar nicht"], richtig: 0 }
        ]
      },
      kultur: {
        titel: "Fast ohne Bargeld",
        text: "Schweden ist eines der bargeldärmsten Länder der Welt. Man zahlt mit Karte oder per Handy mit „Swish“. Manche Läden schreiben sogar an die Tür: „Vi tar inte emot kontanter“ – wir nehmen kein Bargeld."
      }
    },

    // ------------------------------------------------------------------ L6
    {
      id: "L6", nr: 6, stufe: "A1",
      titel: "Wohnen & Zuhause",
      sv: "Hemma",
      ziel: "Ich kann meine Wohnung beschreiben und sagen, wo etwas steht.",
      woerter: [
        { id: "l6-hus", sv: "hus", art: "ett", best: "huset", pl: "hus", de: "Haus" },
        { id: "l6-lagenhet", sv: "lägenhet", art: "en", best: "lägenheten", pl: "lägenheter", de: "Wohnung" },
        { id: "l6-rum", sv: "rum", art: "ett", best: "rummet", pl: "rum", de: "Zimmer" },
        { id: "l6-kok", sv: "kök", art: "ett", best: "köket", pl: "kök", de: "Küche", tipp: "k vor ö wird weich: klingt wie „chöök“." },
        { id: "l6-badrum", sv: "badrum", art: "ett", best: "badrummet", pl: "badrum", de: "Badezimmer" },
        { id: "l6-sovrum", sv: "sovrum", art: "ett", best: "sovrummet", pl: "sovrum", de: "Schlafzimmer", tipp: "sova = schlafen, rum = Zimmer" },
        { id: "l6-bord", sv: "bord", art: "ett", best: "bordet", pl: "bord", de: "Tisch" },
        { id: "l6-stol", sv: "stol", art: "en", best: "stolen", pl: "stolar", de: "Stuhl" },
        { id: "l6-sang", sv: "säng", art: "en", best: "sängen", pl: "sängar", de: "Bett" },
        { id: "l6-tradgard", sv: "trädgård", art: "en", best: "trädgården", pl: "trädgårdar", de: "Garten", tipp: "Das erste d ist stumm: „trä-gord“." },
        { id: "l6-bor", sv: "jag bor", de: "ich wohne", bsp: "Jag bor i en lägenhet.", bspDe: "Ich wohne in einer Wohnung." },
        { id: "l6-finns", sv: "det finns", de: "es gibt", bsp: "Det finns tre rum.", bspDe: "Es gibt drei Zimmer." },
        { id: "l6-stor", sv: "stor", de: "groß" },
        { id: "l6-liten", sv: "liten", de: "klein" }
      ],
      grammatik: {
        titel: "det finns – und wo ist was?",
        text: "„Es gibt“ heißt det finns:\nDet finns ett kök. – Es gibt eine Küche.\nFinns det en trädgård? – Gibt es einen Garten?\n\nWichtige Ortswörter:\ni – in: i köket (in der Küche)\npå – auf: på bordet (auf dem Tisch)\nunder – unter: under sängen\nbredvid – neben: bredvid stolen\n\nAchtung: Hinter i, på usw. steht meist die bestimmte Form (köket, bordet).",
        uebungen: [
          { frage: "Es gibt eine Küche.", optionen: ["Det finns ett kök.", "Det finns en kök.", "Det är finns ett kök."], richtig: 0 },
          { frage: "Koppen står ___ bordet.", optionen: ["på", "i", "under"], richtig: 0, de: "Die Tasse steht auf dem Tisch." },
          { frage: "Vi bor ___ en lägenhet.", optionen: ["i", "på", "bredvid"], richtig: 0, de: "Wir wohnen in einer Wohnung." },
          { frage: "Katten ligger ___ sängen.", optionen: ["under", "på", "i"], richtig: 0, de: "Die Katze liegt unter dem Bett." },
          { frage: "Stolen står ___ bordet.", optionen: ["bredvid", "i", "under"], richtig: 0, de: "Der Stuhl steht neben dem Tisch." }
        ]
      },
      aussprache: "k wird vor e, i, y, ä und ö weich wie das „ch“ in „ich“: kök, kyrka. Vor a, o, u, å bleibt es hart: kopp, kaka.",
      satzbau: [
        { sv: "Jag bor i en lägenhet", de: "Ich wohne in einer Wohnung", extra: ["på"] },
        { sv: "Det finns tre rum", de: "Es gibt drei Zimmer", extra: ["är"] },
        { sv: "Stolen står bredvid bordet", de: "Der Stuhl steht neben dem Tisch", extra: ["under"] }
      ],
      dialog: {
        titel: "Die neue Wohnung",
        zeilen: [
          { wer: "Lisa", sv: "Hej! Hur är din nya lägenhet?", de: "Hallo! Wie ist deine neue Wohnung?" },
          { wer: "Erik", sv: "Den är jättefin! Det finns tre rum och ett stort kök.", de: "Sie ist super schön! Es gibt drei Zimmer und eine große Küche." },
          { wer: "Lisa", sv: "Finns det en trädgård?", de: "Gibt es einen Garten?" },
          { wer: "Erik", sv: "Nej, men det finns en balkong.", de: "Nein, aber es gibt einen Balkon." },
          { wer: "Lisa", sv: "Och var ligger lägenheten?", de: "Und wo liegt die Wohnung?" },
          { wer: "Erik", sv: "I Göteborg, nära havet.", de: "In Göteborg, nahe am Meer." }
        ],
        fragen: [
          { frage: "Wie viele Zimmer hat die Wohnung?", optionen: ["drei", "zwei", "vier"], richtig: 0 },
          { frage: "Gibt es einen Garten?", optionen: ["Nein, aber einen Balkon.", "Ja, einen großen.", "Ja, und einen Balkon."], richtig: 0 },
          { frage: "Wo liegt die Wohnung?", optionen: ["in Göteborg", "in Stockholm", "in Malmö"], richtig: 0 }
        ]
      },
      kultur: {
        titel: "Die roten Häuser",
        text: "Die typischen roten Holzhäuser sind mit „Falu rödfärg“ gestrichen – einer Farbe aus den Resten der Kupfermine in Falun. Sie schützt das Holz und ist seit Jahrhunderten beliebt. Ein kleines Ferienhaus heißt „stuga“."
      }
    },

    // ------------------------------------------------------------------ L7
    {
      id: "L7", nr: 7, stufe: "A1",
      titel: "Tagesablauf & Wochentage",
      sv: "En vanlig dag",
      ziel: "Ich kann meinen Tag beschreiben und sagen, an welchem Tag ich etwas mache.",
      woerter: [
        { id: "l7-man", sv: "måndag", de: "Montag", tipp: "Wochentage schreibt man klein. Das g ist oft stumm: „månda“." },
        { id: "l7-tis", sv: "tisdag", de: "Dienstag" },
        { id: "l7-ons", sv: "onsdag", de: "Mittwoch", tipp: "Von Odin (Oden) – wie englisch „Wednesday“." },
        { id: "l7-tors", sv: "torsdag", de: "Donnerstag", tipp: "Von Thor – wie „Donnerstag“ vom Donnergott." },
        { id: "l7-fre", sv: "fredag", de: "Freitag" },
        { id: "l7-lor", sv: "lördag", de: "Samstag", tipp: "Eigentlich „Waschtag“ – früher wurde samstags gebadet." },
        { id: "l7-son", sv: "söndag", de: "Sonntag" },
        { id: "l7-vaknar", sv: "jag vaknar", de: "ich wache auf", tipp: "Grundform: vakna" },
        { id: "l7-ater", sv: "jag äter", de: "ich esse", tipp: "Grundform: äta" },
        { id: "l7-arbetar", sv: "jag arbetar", de: "ich arbeite", tipp: "Grundform: arbeta. Umgangssprachlich auch „jobbar“." },
        { id: "l7-sover", sv: "jag sover", de: "ich schlafe", tipp: "Grundform: sova" },
        { id: "l7-frukost", sv: "frukost", art: "en", best: "frukosten", pl: "frukostar", de: "Frühstück" },
        { id: "l7-morgon", sv: "på morgonen", de: "am Morgen", tipp: "Gesprochen etwa „po morronen“." },
        { id: "l7-kvall", sv: "på kvällen", de: "am Abend" }
      ],
      grammatik: {
        titel: "Das Verb steht an zweiter Stelle",
        text: "Wie im Deutschen steht das Verb im Hauptsatz an Position 2:\n\nJag arbetar på måndag.\nPå måndag arbetar jag.\nIdag äter jag frukost klockan sju.\n\nBeginnt der Satz mit einer Zeitangabe, rutscht „jag“ hinter das Verb – genau wie bei „Am Montag arbeite ich“.\n\nDas Präsens endet fast immer auf -r: jag vaknar, du äter, hon sover.",
        uebungen: [
          { frage: "Am Montag arbeite ich.", optionen: ["På måndag arbetar jag.", "På måndag jag arbetar.", "Arbetar på måndag jag."], richtig: 0 },
          { frage: "Am Abend esse ich.", optionen: ["På kvällen äter jag.", "På kvällen jag äter.", "Jag på kvällen äter."], richtig: 0 },
          { frage: "Hon ___ frukost klockan sju.", optionen: ["äter", "äta", "ätan"], richtig: 0, de: "Sie frühstückt um sieben." },
          { frage: "Welcher Tag kommt nach tisdag?", optionen: ["onsdag", "torsdag", "måndag"], richtig: 0 },
          { frage: "Wochentage schreibt man im Schwedischen …", optionen: ["klein", "groß"], richtig: 0 }
        ]
      },
      aussprache: "Bei den Wochentagen ist das g am Ende oft stumm: „månda, tisda, onsda“. Das kv in „kväll“ spricht man wie geschrieben.",
      satzbau: [
        { sv: "Jag arbetar på måndag", de: "Ich arbeite am Montag", extra: ["arbeta"] },
        { sv: "På kvällen äter jag", de: "Am Abend esse ich", extra: ["äta"] },
        { sv: "Idag vaknar jag klockan sex", de: "Heute wache ich um sechs Uhr auf", extra: ["vakna"] }
      ],
      dialog: {
        titel: "Hast du Zeit?",
        zeilen: [
          { wer: "Anna", sv: "Hej Erik! Vad gör du på lördag?", de: "Hallo Erik! Was machst du am Samstag?" },
          { wer: "Erik", sv: "På lördag arbetar jag.", de: "Am Samstag arbeite ich." },
          { wer: "Anna", sv: "Och på söndag?", de: "Und am Sonntag?" },
          { wer: "Erik", sv: "På söndag sover jag länge. Men på eftermiddagen har jag tid.", de: "Am Sonntag schlafe ich lange. Aber am Nachmittag habe ich Zeit." },
          { wer: "Anna", sv: "Bra! Ska vi fika klockan tre?", de: "Gut! Wollen wir um drei Uhr Kaffee trinken gehen?" },
          { wer: "Erik", sv: "Ja, gärna! Vi ses på söndag!", de: "Ja, gern! Wir sehen uns am Sonntag!" }
        ],
        fragen: [
          { frage: "Was macht Erik am Samstag?", optionen: ["Er arbeitet.", "Er schläft lange.", "Er trinkt Kaffee."], richtig: 0 },
          { frage: "Wann hat Erik Zeit?", optionen: ["Sonntagnachmittag", "Samstagabend", "Montagmorgen"], richtig: 0 },
          { frage: "Was wollen die beiden machen?", optionen: ["fika um drei Uhr", "frühstücken um sieben", "arbeiten"], richtig: 0 }
        ]
      },
      kultur: {
        titel: "Fredagsmys & Lördagsgodis",
        text: "Freitagabend ist „fredagsmys“: gemütlich mit der Familie vor dem Fernseher, oft mit Tacos und Chips. Und samstags gibt es für Kinder „lördagsgodis“ – Süßigkeiten aus der Selbstbedienungs-Theke."
      }
    },
    { id: "L8", nr: 8, stufe: "A1", titel: "Unterwegs & Weg fragen", sv: "Var ligger …?", bald: true },
    { id: "L9", nr: 9, stufe: "A1", titel: "Wetter, Jahreszeiten, Kleidung", sv: "Vädret", bald: true },
    { id: "L10", nr: 10, stufe: "A1", titel: "Freizeit & Hobbys", sv: "På fritiden", bald: true },
    { id: "L11", nr: 11, stufe: "A2", titel: "Reisen & Unterkunft", sv: "På resa", bald: true },
    { id: "L12", nr: 12, stufe: "A2", titel: "Erzählen, was war", sv: "I går", bald: true },
    { id: "L13", nr: 13, stufe: "A2", titel: "Gesundheit, Arzt, Apotheke", sv: "Jag har ont i …", bald: true },
    { id: "L14", nr: 14, stufe: "A2", titel: "Restaurant & Einladungen", sv: "Smaklig måltid!", bald: true },
    { id: "L15", nr: 15, stufe: "A2", titel: "Termine & Telefonieren", sv: "Ses vi?", bald: true },
    { id: "L16", nr: 16, stufe: "A2", titel: "Arbeit & Beruf", sv: "På jobbet", bald: true },
    { id: "L17", nr: 17, stufe: "A2", titel: "Natur & Allemansrätten", sv: "Ut i naturen", bald: true },
    { id: "L18", nr: 18, stufe: "A2", titel: "Feste: Midsommar, Lucia, Jul", sv: "Glad midsommar!", bald: true },
    { id: "L19", nr: 19, stufe: "A2", titel: "Meinungen & Vergleiche", sv: "Jag tycker att …", bald: true },
    { id: "L20", nr: 20, stufe: "A2", titel: "Dienstleistungen & Behörden", sv: "På kontoret", bald: true }
  ]
};
