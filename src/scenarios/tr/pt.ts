import type { Translation } from '../types';

// Portuguese (Brazil). Same steps, in the same order, as the scenario files.
export const pt: Translation = {
  cpr: {
    title: 'Não respira',
    keywords: ['não respira', 'parada cardíaca', 'desmaiou e caiu', 'inconsciente', 'rcp', 'infarto', 'sem pulso'],
    steps: [
      { text: 'Veja se é seguro se aproximar: trânsito, fogo, eletricidade, água.' },
      { text: 'Toque nos ombros e pergunte alto: “Você está me ouvindo?”' },
      { text: 'Não responde? Ligue agora para o número de emergência e coloque no viva-voz.' },
      {
        text: 'Incline a cabeça para trás, levante o queixo e veja se a pessoa respira normalmente por até 10 segundos. Suspiros ou respiração lenta e ruidosa NÃO são normais. Na dúvida, comece a RCP.',
        say: 'Veja se respira normalmente por até 10 segundos. Na dúvida, comece a RCP.',
        label: 'Verificar a respiração',
        done: 'Dez segundos. Não respira normalmente? Comece a RCP.',
      },
      { text: 'Respira normalmente? Não comece a RCP: vire a pessoa de lado.' },
      { text: 'Se houver mais alguém, peça para buscar um desfibrilador (DEA).' },
      {
        text: 'Base de uma mão no centro do peito, a outra por cima, dedos entrelaçados, braços retos. Empurre forte, cerca de 5–6 cm, 100 a 120 vezes por minuto. Deixe o peito voltar totalmente.',
        say: 'Empurre forte e rápido no centro do peito. Siga o meu ritmo.',
      },
      { text: 'Sabe fazer ventilações? Faça 30 compressões e depois 2 ventilações. Não sabe? Continue empurrando sem parar.' },
      { text: 'Quando o DEA chegar, ligue-o e faça o que ele disser.' },
      { text: 'Não pare até os profissionais assumirem ou a pessoa voltar a respirar normalmente.' },
    ],
  },
  choking: {
    title: 'Engasgo',
    keywords: ['engasgou', 'engasgado', 'não consegue respirar', 'preso na garganta', 'heimlich'],
    steps: [
      { text: 'Pergunte: “Você está engasgado?” Se a pessoa consegue tossir, diga para continuar tossindo.' },
      { text: 'Não consegue tossir nem falar? Incline a pessoa para frente e dê até 5 golpes firmes entre as escápulas com a base da mão.' },
      { text: 'Ainda preso? Fique atrás, ponha um punho entre o umbigo e as costelas, segure-o com a outra mão e puxe com força para dentro e para cima, até 5 vezes.' },
      { text: 'Alterne 5 golpes nas costas e 5 compressões abdominais. Ligue para o número de emergência.' },
      { text: 'Não enfie os dedos na boca às cegas.' },
      { text: 'Se a pessoa desmaiar, deite-a e comece a RCP.' },
      { text: 'Mesmo que tenha funcionado, ela deve ver um médico: as compressões podem causar lesões.' },
    ],
  },
  bleeding: {
    title: 'Sangramento grave',
    keywords: ['sangramento', 'sangue', 'sangrando', 'corte', 'ferida', 'esfaqueado', 'torniquete'],
    steps: [
      { text: 'Pressione forte diretamente sobre a ferida com a mão. Use luvas ou um saco plástico, se tiver.' },
      { text: 'Ligue para o número de emergência no viva-voz enquanto continua pressionando.' },
      { text: 'Coloque uma gaze ou um pano limpo dentro da ferida e pressione firme por cima. Não levante para olhar.' },
      { text: 'Braço ou perna ainda sangra muito? Coloque um torniquete acima da ferida e aperte até o sangramento parar. Anote a hora.' },
      { text: 'Com o sangramento controlado, enfaixe com firmeza. Mantenha a pessoa aquecida e deitada.' },
    ],
  },
  recovery: {
    title: 'Inconsciente, mas respira',
    keywords: ['respira mas inconsciente', 'desmaiou', 'desmaio', 'posição lateral', 'bêbado'],
    steps: [
      { text: 'Ligue para o número de emergência e coloque no viva-voz.' },
      { text: 'Se a pessoa caiu de uma altura ou foi atingida (carro, queda, pancada), não a mova, a não ser que esteja em perigo. Mantenha a cabeça e o pescoço parados.' },
      { text: 'Caso contrário, vire-a de lado: o braço mais próximo em ângulo reto, a mão mais distante sob a bochecha dela, dobre o joelho mais distante e puxe-a na sua direção.' },
      { text: 'Incline a cabeça um pouco para trás para manter a via aérea aberta.' },
      { text: 'Continue observando a respiração. Se parar ou virar suspiros, vire a pessoa de barriga para cima e comece a RCP.' },
    ],
  },
  stroke: {
    title: 'AVC',
    keywords: ['avc', 'derrame', 'boca torta', 'fala enrolada', 'braço fraco', 'dormente'],
    steps: [
      { text: 'Rosto: peça para sorrir. Um lado cai?' },
      { text: 'Braços: peça para levantar os dois braços. Um deles desce?' },
      { text: 'Fala: peça para repetir uma frase simples. A fala está enrolada ou estranha?' },
      { text: 'Tempo: com qualquer um desses sinais, ligue agora para o número de emergência. Anote quando os sintomas começaram.' },
      { text: 'Fique com a pessoa e deixe-a confortável. Se ficar inconsciente mas respirar normalmente, vire-a de lado.' },
    ],
  },
  anaphylaxis: {
    title: 'Alergia grave',
    keywords: ['alergia', 'alérgica', 'anafilaxia', 'inchaço', 'caneta de adrenalina', 'picada'],
    steps: [
      { text: 'Sinais: respiração ruidosa ou chiado, inchaço nos lábios ou na língua, manchas na pele, sensação de desmaio, muitas vezes logo após um alimento ou uma picada.' },
      { text: 'Ligue agora para o número de emergência.' },
      { text: 'Mantenha a pessoa sentada ou deitada. Não deixe que ela se levante ou ande.' },
      { text: 'Se ela tiver uma caneta autoinjetora de adrenalina, ajude a aplicar logo na parte de fora da coxa.' },
      {
        text: 'Sem melhora em 5 minutos? Dê uma segunda dose, se houver.',
        label: 'Desde a primeira dose',
        done: 'Cinco minutos desde a primeira dose. Sem melhora? Dê a segunda dose.',
      },
      { text: 'Se ficar inconsciente e não respirar normalmente, comece a RCP.' },
    ],
  },
  seizure: {
    title: 'Convulsão',
    keywords: ['convulsão', 'convulsionando', 'ataque', 'epilepsia', 'tremendo'],
    steps: [
      { text: 'Afaste objetos duros ou pontiagudos. Não segure a pessoa.' },
      { text: 'Ponha algo macio sob a cabeça. Afrouxe o que estiver apertado no pescoço.' },
      { text: 'Não coloque nada na boca da pessoa.' },
      {
        text: 'Marque o tempo. Ligue para o número de emergência se durar mais de 5 minutos, for a primeira crise, a pessoa se machucar ou você tiver dúvida.',
        say: 'Estou marcando o tempo da crise. Se durar mais de 5 minutos, peça ajuda.',
        label: 'Tempo da crise',
        done: 'Cinco minutos. Se a crise não parou, ligue agora para o número de emergência.',
      },
      { text: 'Quando os tremores pararem, verifique a respiração. Respira normalmente? Vire-a de lado.' },
      { text: 'Não respira normalmente? Comece a RCP.' },
    ],
  },
  burns: {
    title: 'Queimadura',
    keywords: ['queimadura', 'queimou', 'queimado', 'escaldado', 'fogo', 'água fervendo'],
    steps: [
      { text: 'Afaste-se da fonte de calor, se for seguro. Apague as chamas.' },
      {
        text: 'Resfrie a queimadura em água corrente fria por 20 minutos (no mínimo 10). Sem gelo.',
        label: 'Resfriando',
        done: 'Vinte minutos de resfriamento concluídos.',
      },
      { text: 'Tire anéis, relógios e roupas perto da queimadura, a não ser que estejam grudados na pele.' },
      { text: 'Ligue para o número de emergência se a queimadura for grande, profunda, no rosto, pescoço ou genitais, ou causada por produtos químicos, eletricidade ou chamas.' },
      { text: 'Cubra sem apertar com filme plástico ou um pano limpo e úmido. Não enrole apertado em volta de um braço ou perna. Não estoure bolhas.' },
      { text: 'Mantenha a pessoa aquecida, principalmente uma criança: resfriar uma queimadura grande pode deixá-la fria demais.' },
    ],
  },
  opioid: {
    title: 'Overdose',
    keywords: ['overdose', 'opioide', 'heroína', 'fentanil', 'naloxona', 'narcan'],
    steps: [
      { text: 'Sinais: respiração muito lenta ou ausente, não acorda, pupilas muito pequenas.' },
      { text: 'Ligue para o número de emergência no viva-voz.' },
      { text: 'Não respira normalmente? Comece a RCP agora.' },
      { text: 'Se houver naloxona em spray nasal, aplique. Siga a bula para uma segunda dose.' },
      { text: 'Respira normalmente? Vire a pessoa de lado e continue observando a respiração.' },
    ],
  },
};
