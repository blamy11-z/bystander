import type { Translation } from '../types';

// French. Same steps, in the same order, as the scenario files.
export const fr: Translation = {
  cpr: {
    title: 'Ne respire pas',
    keywords: ['ne respire pas', 'arrêt cardiaque', 'effondré', 'inconscient', 'massage cardiaque', 'crise cardiaque', 'pas de pouls'],
    steps: [
      { text: 'Vérifiez qu’il n’y a pas de danger pour approcher : circulation, feu, électricité, eau.' },
      { text: 'Touchez ses épaules et demandez fort : « Vous m’entendez ? »' },
      { text: 'Pas de réponse ? Appelez maintenant le numéro d’urgence et mettez le haut-parleur.' },
      {
        text: 'Basculez la tête en arrière, levez le menton et regardez s’il respire normalement pendant 10 secondes au plus. Des halètements ou une respiration lente et bruyante, ce n’est PAS normal. En cas de doute, commencez le massage.',
        say: 'Regardez s’il respire normalement, 10 secondes au plus. En cas de doute, commencez le massage.',
        label: 'Vérifier la respiration',
        done: 'Dix secondes. Pas de respiration normale ? Commencez le massage cardiaque.',
      },
      { text: 'Respire normalement ? Ne commencez pas le massage : mettez la personne sur le côté.' },
      { text: 'Si quelqu’un d’autre est là, envoyez-le chercher un défibrillateur (DAE).' },
      {
        text: 'Talon d’une main au centre de la poitrine, l’autre main par-dessus, doigts croisés, bras tendus. Appuyez fort, environ 5 à 6 cm, 100 à 120 fois par minute. Laissez la poitrine remonter complètement.',
        say: 'Appuyez fort et vite au centre de la poitrine. Suivez mon rythme.',
      },
      { text: 'Formé aux insufflations ? Faites 30 compressions, puis 2 insufflations. Pas formé ? Continuez à appuyer sans vous arrêter.' },
      { text: 'Quand le DAE arrive, allumez-le et suivez ses instructions.' },
      { text: 'Ne vous arrêtez pas avant l’arrivée des secours ou tant que la personne ne respire pas normalement.' },
    ],
  },
  choking: {
    title: 'Étouffement',
    keywords: ['s’étouffe', 'étouffement', 'ne peut pas respirer', 'coincé dans la gorge', 'heimlich'],
    steps: [
      { text: 'Demandez : « Vous vous étouffez ? » Si la personne peut tousser, dites-lui de continuer à tousser.' },
      { text: 'Ne peut ni tousser ni parler ? Penchez-la en avant et donnez jusqu’à 5 claques vigoureuses entre les omoplates avec le talon de la main.' },
      { text: 'Toujours coincé ? Placez-vous derrière, mettez un poing entre le nombril et les côtes, saisissez-le avec l’autre main et tirez fort vers vous et vers le haut, jusqu’à 5 fois.' },
      { text: 'Alternez 5 claques dans le dos et 5 compressions abdominales. Appelez le numéro d’urgence.' },
      { text: 'Ne fouillez pas la bouche à l’aveugle avec les doigts.' },
      { text: 'Si la personne perd connaissance, allongez-la et commencez le massage cardiaque.' },
      { text: 'Même si ça a marché, elle doit voir un médecin : les compressions peuvent causer des blessures.' },
    ],
  },
  bleeding: {
    title: 'Hémorragie grave',
    keywords: ['hémorragie', 'saigne', 'sang', 'coupure', 'plaie', 'poignardé', 'garrot'],
    steps: [
      { text: 'Appuyez fort directement sur la plaie avec la main. Utilisez des gants ou un sac plastique si vous en avez.' },
      { text: 'Appelez le numéro d’urgence en haut-parleur tout en continuant d’appuyer.' },
      { text: 'Enfoncez une compresse ou un tissu propre dans la plaie et appuyez fermement dessus. Ne soulevez pas pour regarder.' },
      { text: 'Le bras ou la jambe saigne encore beaucoup ? Posez un garrot au-dessus de la plaie et serrez jusqu’à l’arrêt du saignement. Notez l’heure.' },
      { text: 'Une fois le saignement arrêté, faites un pansement serré. Gardez la personne au chaud et allongée.' },
    ],
  },
  recovery: {
    title: 'Inconscient mais respire',
    keywords: ['respire mais inconscient', 's’est évanoui', 'évanoui', 'position latérale', 'ivre'],
    steps: [
      { text: 'Appelez le numéro d’urgence et mettez le haut-parleur.' },
      { text: 'Si la personne est tombée de haut ou a été heurtée (voiture, chute, coup), ne la bougez pas sauf danger. Gardez la tête et le cou immobiles.' },
      { text: 'Sinon, mettez-la sur le côté : le bras proche à angle droit, la main éloignée sous sa joue, pliez le genou éloigné et faites-la rouler vers vous.' },
      { text: 'Basculez légèrement la tête en arrière pour garder les voies respiratoires ouvertes.' },
      { text: 'Continuez à surveiller la respiration. Si elle s’arrête ou devient haletante, remettez la personne sur le dos et commencez le massage cardiaque.' },
    ],
  },
  stroke: {
    title: 'AVC',
    keywords: ['avc', 'attaque cérébrale', 'visage déformé', 'parle mal', 'bras faible', 'engourdi'],
    steps: [
      { text: 'Visage : demandez-lui de sourire. Un côté tombe-t-il ?' },
      { text: 'Bras : demandez-lui de lever les deux bras. L’un retombe-t-il ?' },
      { text: 'Parole : demandez-lui de répéter une phrase simple. Parle-t-elle mal ou bizarrement ?' },
      { text: 'Temps : au moindre de ces signes, appelez tout de suite le numéro d’urgence. Notez l’heure du début des symptômes.' },
      { text: 'Restez avec la personne et installez-la confortablement. Si elle perd connaissance mais respire normalement, mettez-la sur le côté.' },
    ],
  },
  anaphylaxis: {
    title: 'Allergie grave',
    keywords: ['allergie', 'allergique', 'anaphylaxie', 'gonflement', 'stylo adrénaline', 'piqûre'],
    steps: [
      { text: 'Signes : respiration bruyante ou sifflante, gonflement des lèvres ou de la langue, éruption, malaise, souvent juste après un aliment ou une piqûre.' },
      { text: 'Appelez maintenant le numéro d’urgence.' },
      { text: 'Gardez la personne assise ou allongée. Ne la laissez pas se lever ni marcher.' },
      { text: 'Si elle a un stylo auto-injecteur d’adrénaline, aidez-la à l’utiliser tout de suite sur l’extérieur de la cuisse.' },
      {
        text: 'Pas mieux au bout de 5 minutes ? Donnez une deuxième dose s’il y en a une.',
        label: 'Depuis la première dose',
        done: 'Cinq minutes depuis la première dose. Pas mieux ? Donnez la deuxième dose.',
      },
      { text: 'Si elle perd connaissance et ne respire pas normalement, commencez le massage cardiaque.' },
    ],
  },
  seizure: {
    title: 'Convulsions',
    keywords: ['convulsions', 'crise', 'épilepsie', 'tremble', 'convulse'],
    steps: [
      { text: 'Écartez les objets durs ou tranchants. Ne maintenez pas la personne.' },
      { text: 'Mettez quelque chose de mou sous sa tête. Desserrez ce qui serre le cou.' },
      { text: 'Ne mettez rien dans sa bouche.' },
      {
        text: 'Chronométrez. Appelez le numéro d’urgence si la crise dure plus de 5 minutes, si c’est la première, si la personne est blessée ou en cas de doute.',
        say: 'Je chronomètre la crise. Si elle dure plus de 5 minutes, appelez les secours.',
        label: 'Durée de la crise',
        done: 'Cinq minutes. Si la crise n’est pas finie, appelez maintenant le numéro d’urgence.',
      },
      { text: 'Quand les secousses s’arrêtent, vérifiez la respiration. Respire normalement ? Mettez-la sur le côté.' },
      { text: 'Ne respire pas normalement ? Commencez le massage cardiaque.' },
    ],
  },
  burns: {
    title: 'Brûlure',
    keywords: ['brûlure', 'brûlé', 's’est brûlé', 'ébouillanté', 'feu', 'eau bouillante'],
    steps: [
      { text: 'Éloignez-vous de la source de chaleur si c’est sans danger. Éteignez les flammes.' },
      {
        text: 'Refroidissez la brûlure sous l’eau courante fraîche pendant 20 minutes (au moins 10). Pas de glace.',
        label: 'Refroidissement',
        done: 'Vingt minutes de refroidissement, c’est fait.',
      },
      { text: 'Retirez bagues, montres et vêtements près de la brûlure, sauf s’ils collent à la peau.' },
      { text: 'Appelez le numéro d’urgence si la brûlure est étendue, profonde, sur le visage, le cou ou les parties génitales, ou due à un produit chimique, à l’électricité ou à des flammes.' },
      { text: 'Couvrez sans serrer avec du film alimentaire ou un linge propre et humide. Ne serrez pas autour d’un membre. Ne percez pas les cloques.' },
      { text: 'Gardez la personne au chaud, surtout un enfant : refroidir une grande brûlure peut le refroidir trop.' },
    ],
  },
  opioid: {
    title: 'Overdose',
    keywords: ['overdose', 'opioïde', 'héroïne', 'fentanyl', 'naloxone', 'narcan'],
    steps: [
      { text: 'Signes : respiration très lente ou absente, impossible à réveiller, pupilles minuscules.' },
      { text: 'Appelez le numéro d’urgence en haut-parleur.' },
      { text: 'Ne respire pas normalement ? Commencez le massage cardiaque maintenant.' },
      { text: 'S’il y a de la naloxone en spray nasal, donnez-la. Suivez la notice pour une deuxième dose.' },
      { text: 'Respire normalement ? Mettez la personne sur le côté et continuez à surveiller sa respiration.' },
    ],
  },
};
