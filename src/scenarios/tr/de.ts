import type { Translation } from '../types';

// German. Same steps, in the same order, as the scenario files.
export const de: Translation = {
  cpr: {
    title: 'Atmet nicht',
    keywords: ['atmet nicht', 'herzstillstand', 'zusammengebrochen', 'bewusstlos', 'wiederbelebung', 'herzinfarkt', 'kein puls'],
    steps: [
      { text: 'Achte darauf, dass du gefahrlos hingehen kannst: Verkehr, Feuer, Strom, Wasser.' },
      { text: 'Fass die Person an den Schultern und frag laut: „Hören Sie mich?“' },
      { text: 'Keine Reaktion? Ruf jetzt den Notruf und stell das Handy auf Lautsprecher.' },
      {
        text: 'Kopf nach hinten neigen, Kinn anheben und höchstens 10 Sekunden lang prüfen, ob die Person normal atmet. Schnappatmung oder langsames, lautes Atmen ist NICHT normal. Im Zweifel: mit der Herzdruckmassage beginnen.',
        say: 'Prüfe höchstens 10 Sekunden, ob die Person normal atmet. Im Zweifel beginnen.',
        label: 'Atmung prüfen',
        done: 'Zehn Sekunden. Keine normale Atmung? Beginne mit der Herzdruckmassage.',
      },
      { text: 'Atmet normal? Keine Herzdruckmassage: bring die Person in die stabile Seitenlage.' },
      { text: 'Ist noch jemand da, schick ihn los, einen Defibrillator (AED) zu holen.' },
      {
        text: 'Handballen einer Hand in die Mitte der Brust, die andere Hand darauf, Finger verschränkt, Arme gestreckt. Fest drücken, etwa 5–6 cm, 100- bis 120-mal pro Minute. Den Brustkorb ganz zurückkommen lassen.',
        say: 'Drück fest und schnell in die Mitte der Brust. Folge meinem Takt.',
      },
      { text: 'Kannst du beatmen? 30-mal drücken, dann 2-mal beatmen. Kannst du es nicht? Drück ohne Pause weiter.' },
      { text: 'Wenn der AED da ist, schalte ihn ein und folge seinen Anweisungen.' },
      { text: 'Hör nicht auf, bis der Rettungsdienst übernimmt oder die Person wieder normal atmet.' },
    ],
  },
  choking: {
    title: 'Ersticken',
    keywords: ['erstickt', 'verschluckt', 'bekommt keine luft', 'im hals stecken', 'heimlich'],
    steps: [
      { text: 'Frag: „Haben Sie sich verschluckt?“ Kann die Person husten, soll sie weiter husten.' },
      { text: 'Kann nicht husten oder sprechen? Beug sie nach vorn und gib bis zu 5 kräftige Schläge mit dem Handballen zwischen die Schulterblätter.' },
      { text: 'Steckt es noch fest? Stell dich dahinter, leg eine Faust zwischen Nabel und Rippen, umfass sie mit der anderen Hand und zieh kräftig nach innen und oben, bis zu 5-mal.' },
      { text: 'Wechsle zwischen 5 Rückenschlägen und 5 Oberbauchkompressionen. Ruf den Notruf.' },
      { text: 'Greif nicht blind mit den Fingern in den Mund.' },
      { text: 'Wird die Person bewusstlos, leg sie hin und beginne mit der Herzdruckmassage.' },
      { text: 'Auch wenn es geklappt hat, muss sie zum Arzt: Die Kompressionen können verletzen.' },
    ],
  },
  bleeding: {
    title: 'Starke Blutung',
    keywords: ['blutung', 'blutet', 'blut', 'schnitt', 'wunde', 'messerstich', 'abbinden'],
    steps: [
      { text: 'Drück mit der Hand fest direkt auf die Wunde. Nimm Handschuhe oder eine Plastiktüte, wenn du hast.' },
      { text: 'Ruf den Notruf auf Lautsprecher und drück dabei weiter.' },
      { text: 'Stopf eine Kompresse oder ein sauberes Tuch in die Wunde und drück fest darauf. Nicht anheben, um nachzusehen.' },
      { text: 'Blutet Arm oder Bein weiter stark? Leg oberhalb der Wunde ein Tourniquet an und zieh es fest, bis die Blutung stoppt. Notier die Uhrzeit.' },
      { text: 'Steht die Blutung, verbinde fest. Halte die Person warm und lass sie liegen.' },
    ],
  },
  recovery: {
    title: 'Bewusstlos, atmet aber',
    keywords: ['atmet aber bewusstlos', 'ohnmächtig', 'umgekippt', 'stabile seitenlage', 'betrunken'],
    steps: [
      { text: 'Ruf den Notruf und stell das Handy auf Lautsprecher.' },
      { text: 'Ist die Person aus der Höhe gestürzt oder wurde sie getroffen (Auto, Sturz, Schlag), beweg sie nur bei Gefahr. Halte Kopf und Hals ruhig.' },
      { text: 'Sonst bring sie in die Seitenlage: nahen Arm im rechten Winkel ablegen, ferne Hand unter ihre Wange, fernes Knie beugen und die Person zu dir ziehen.' },
      { text: 'Kopf leicht nach hinten neigen, damit die Atemwege frei bleiben.' },
      { text: 'Prüf weiter die Atmung. Hört sie auf oder wird sie zur Schnappatmung, dreh die Person auf den Rücken und beginne mit der Herzdruckmassage.' },
    ],
  },
  stroke: {
    title: 'Schlaganfall',
    keywords: ['schlaganfall', 'hängender mundwinkel', 'verwaschene sprache', 'arm schwach', 'taub'],
    steps: [
      { text: 'Gesicht: Bitte die Person zu lächeln. Hängt eine Seite?' },
      { text: 'Arme: Bitte sie, beide Arme zu heben. Sinkt einer ab?' },
      { text: 'Sprache: Lass sie einen einfachen Satz nachsprechen. Klingt er verwaschen oder seltsam?' },
      { text: 'Zeit: Bei auch nur einem Zeichen sofort den Notruf wählen. Merk dir, wann die Beschwerden begonnen haben.' },
      { text: 'Bleib bei der Person und mach es ihr bequem. Wird sie bewusstlos, atmet aber normal, bring sie in die Seitenlage.' },
    ],
  },
  anaphylaxis: {
    title: 'Schwere Allergie',
    keywords: ['allergie', 'allergisch', 'anaphylaxie', 'schwellung', 'adrenalin pen', 'stich'],
    steps: [
      { text: 'Zeichen: lautes oder pfeifendes Atmen, geschwollene Lippen oder Zunge, Ausschlag, Schwächegefühl, oft direkt nach einem Essen oder einem Stich.' },
      { text: 'Ruf jetzt den Notruf.' },
      { text: 'Lass die Person sitzen oder liegen. Sie soll nicht aufstehen oder gehen.' },
      { text: 'Hat sie einen Adrenalin-Autoinjektor, hilf ihr, ihn sofort in die Außenseite des Oberschenkels zu setzen.' },
      {
        text: 'Nach 5 Minuten nicht besser? Gib eine zweite Dosis, wenn vorhanden.',
        label: 'Seit der ersten Dosis',
        done: 'Fünf Minuten seit der ersten Dosis. Nicht besser? Gib die zweite Dosis.',
      },
      { text: 'Wird sie bewusstlos und atmet nicht normal, beginne mit der Herzdruckmassage.' },
    ],
  },
  seizure: {
    title: 'Krampfanfall',
    keywords: ['krampfanfall', 'anfall', 'krämpfe', 'epilepsie', 'zuckt'],
    steps: [
      { text: 'Räum harte oder spitze Gegenstände weg. Halt die Person nicht fest.' },
      { text: 'Leg etwas Weiches unter den Kopf. Lockere, was am Hals eng ist.' },
      { text: 'Steck ihr nichts in den Mund.' },
      {
        text: 'Miss die Zeit. Ruf den Notruf, wenn der Anfall länger als 5 Minuten dauert, es der erste ist, die Person verletzt ist oder du unsicher bist.',
        say: 'Ich messe die Zeit. Dauert der Anfall länger als 5 Minuten, ruf Hilfe.',
        label: 'Dauer des Anfalls',
        done: 'Fünf Minuten. Hat der Anfall nicht aufgehört, ruf jetzt den Notruf.',
      },
      { text: 'Wenn das Zucken aufhört, prüf die Atmung. Atmet normal? Bring die Person in die Seitenlage.' },
      { text: 'Atmet nicht normal? Beginne mit der Herzdruckmassage.' },
    ],
  },
  burns: {
    title: 'Verbrennung',
    keywords: ['verbrennung', 'verbrannt', 'verbrüht', 'feuer', 'kochendes wasser'],
    steps: [
      { text: 'Geh weg von der Hitzequelle, wenn das sicher ist. Lösch Flammen.' },
      {
        text: 'Kühl die Verbrennung 20 Minuten (mindestens 10) unter kühlem fließendem Wasser. Kein Eis.',
        label: 'Kühlen',
        done: 'Zwanzig Minuten gekühlt.',
      },
      { text: 'Nimm Ringe, Uhren und Kleidung nahe der Verbrennung ab, außer sie kleben an der Haut.' },
      { text: 'Ruf den Notruf, wenn die Verbrennung groß oder tief ist, im Gesicht, am Hals oder im Intimbereich liegt oder durch Chemikalien, Strom oder Flammen entstand.' },
      { text: 'Deck sie locker mit Frischhaltefolie oder einem sauberen, feuchten Tuch ab. Nicht fest um Arm oder Bein wickeln. Blasen nicht aufstechen.' },
      { text: 'Halte die Person warm, besonders ein Kind: Kühlen einer großen Verbrennung kann es zu sehr auskühlen.' },
    ],
  },
  opioid: {
    title: 'Überdosis',
    keywords: ['überdosis', 'opioid', 'heroin', 'fentanyl', 'naloxon', 'narcan'],
    steps: [
      { text: 'Zeichen: sehr langsame oder keine Atmung, nicht aufzuwecken, winzige Pupillen.' },
      { text: 'Ruf den Notruf auf Lautsprecher.' },
      { text: 'Atmet nicht normal? Beginne jetzt mit der Herzdruckmassage.' },
      { text: 'Gibt es Naloxon-Nasenspray, gib es. Für eine zweite Dosis folge der Packungsbeilage.' },
      { text: 'Atmet normal? Bring die Person in die Seitenlage und prüf weiter die Atmung.' },
    ],
  },
};
