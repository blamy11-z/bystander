import type { Translation } from '../types';

// Spanish. Same steps, in the same order, as the scenario files.
export const es: Translation = {
  cpr: {
    title: 'No respira',
    keywords: ['no respira', 'parada cardiaca', 'se desplomó', 'inconsciente', 'rcp', 'infarto', 'sin pulso'],
    steps: [
      { text: 'Asegúrate de que es seguro acercarte: tráfico, fuego, electricidad, agua.' },
      { text: 'Toca sus hombros y pregunta en voz alta: «¿Me oye?»' },
      { text: '¿No responde? Llama ya al número de emergencias y pon el altavoz.' },
      {
        text: 'Inclina la cabeza hacia atrás, eleva el mentón y comprueba si respira con normalidad durante un máximo de 10 segundos. Boquear o respirar lento y ruidoso NO es normal. Si dudas, empieza la RCP.',
        say: 'Comprueba si respira con normalidad hasta 10 segundos. Si dudas, empieza la RCP.',
        label: 'Comprobar respiración',
        done: 'Diez segundos. ¿No respira con normalidad? Empieza la RCP.',
      },
      { text: '¿Respira con normalidad? No empieces la RCP: ponle de lado.' },
      { text: 'Si hay alguien más, pídele que traiga un desfibrilador (DEA).' },
      {
        text: 'Talón de una mano en el centro del pecho, la otra encima, dedos entrelazados, brazos rectos. Presiona fuerte, unos 5–6 cm, 100–120 veces por minuto. Deja que el pecho vuelva a subir del todo.',
        say: 'Presiona fuerte y rápido en el centro del pecho. Sigue mi ritmo.',
      },
      { text: '¿Sabes dar insuflaciones? Haz 30 compresiones y luego 2 insuflaciones. ¿No sabes? Sigue presionando sin parar.' },
      { text: 'Cuando llegue el DEA, enciéndelo y haz lo que te diga.' },
      { text: 'No pares hasta que lleguen los profesionales o la persona empiece a respirar con normalidad.' },
    ],
  },
  choking: {
    title: 'Atragantamiento',
    keywords: ['atragantado', 'se atraganta', 'no puede respirar', 'atascado en la garganta', 'heimlich'],
    steps: [
      { text: 'Pregunta: «¿Te estás atragantando?» Si puede toser, dile que siga tosiendo.' },
      { text: '¿No puede toser ni hablar? Inclínale hacia delante y dale hasta 5 golpes secos entre los omóplatos con el talón de la mano.' },
      { text: '¿Sigue atascado? Ponte detrás, coloca un puño entre el ombligo y las costillas, agárralo con la otra mano y tira con fuerza hacia dentro y hacia arriba, hasta 5 veces.' },
      { text: 'Alterna 5 golpes en la espalda y 5 compresiones abdominales. Llama al número de emergencias.' },
      { text: 'No metas los dedos a ciegas en la boca.' },
      { text: 'Si pierde el conocimiento, túmbale y empieza la RCP.' },
      { text: 'Aunque haya funcionado, debe verle un médico: las compresiones pueden causar lesiones.' },
    ],
  },
  bleeding: {
    title: 'Hemorragia grave',
    keywords: ['hemorragia', 'sangre', 'sangra', 'corte', 'herida', 'apuñalado', 'torniquete'],
    steps: [
      { text: 'Presiona fuerte directamente sobre la herida con la mano. Usa guantes o una bolsa de plástico si los tienes.' },
      { text: 'Llama al número de emergencias con el altavoz mientras sigues presionando.' },
      { text: 'Mete un apósito o un paño limpio en la herida y presiona con fuerza encima. No lo levantes para mirar.' },
      { text: '¿El brazo o la pierna sigue sangrando mucho? Pon un torniquete por encima de la herida y apriétalo hasta que pare. Anota la hora.' },
      { text: 'Cuando la hemorragia esté controlada, venda con firmeza. Mantén a la persona abrigada y tumbada.' },
    ],
  },
  recovery: {
    title: 'Inconsciente pero respira',
    keywords: ['respira pero inconsciente', 'se desmayó', 'desmayo', 'posición lateral', 'borracho'],
    steps: [
      { text: 'Llama al número de emergencias y pon el altavoz.' },
      { text: 'Si cayó desde altura o recibió un golpe (coche, caída, golpe), no la muevas salvo que corra peligro. Mantén quietos la cabeza y el cuello.' },
      { text: 'Si no, ponla de lado: el brazo cercano en ángulo recto, la mano lejana bajo su mejilla, dobla la rodilla lejana y gírala hacia ti.' },
      { text: 'Inclina un poco la cabeza hacia atrás para mantener abierta la vía aérea.' },
      { text: 'Sigue vigilando la respiración. Si se detiene o boquea, ponla boca arriba y empieza la RCP.' },
    ],
  },
  stroke: {
    title: 'Ictus',
    keywords: ['ictus', 'derrame', 'cara torcida', 'habla rara', 'brazo débil', 'entumecido'],
    steps: [
      { text: 'Cara: pídele que sonría. ¿Se cae un lado?' },
      { text: 'Brazos: pídele que levante los dos brazos. ¿Uno cae?' },
      { text: 'Habla: pídele que repita una frase sencilla. ¿Habla arrastrando las palabras o de forma extraña?' },
      { text: 'Tiempo: ante cualquiera de estos signos, llama al número de emergencias ahora mismo. Anota cuándo empezaron los síntomas.' },
      { text: 'Quédate con la persona y mantenla cómoda. Si pierde el conocimiento pero respira con normalidad, ponla de lado.' },
    ],
  },
  anaphylaxis: {
    title: 'Alergia grave',
    keywords: ['alergia', 'alérgica', 'anafilaxia', 'hinchazón', 'epipen', 'picadura'],
    steps: [
      { text: 'Signos: respiración ruidosa o silbidos, hinchazón de labios o lengua, sarpullido, sensación de desmayo, a menudo justo después de un alimento o una picadura.' },
      { text: 'Llama ya al número de emergencias.' },
      { text: 'Mantenla sentada o tumbada. No la dejes levantarse ni caminar.' },
      { text: 'Si tiene un autoinyector de adrenalina, ayúdala a usarlo en la parte externa del muslo enseguida.' },
      {
        text: '¿No mejora en 5 minutos? Pon una segunda dosis si la hay.',
        label: 'Desde la primera dosis',
        done: 'Cinco minutos desde la primera dosis. ¿No mejora? Pon la segunda dosis.',
      },
      { text: 'Si pierde el conocimiento y no respira con normalidad, empieza la RCP.' },
    ],
  },
  seizure: {
    title: 'Convulsiones',
    keywords: ['convulsión', 'convulsiones', 'ataque', 'epilepsia', 'temblando'],
    steps: [
      { text: 'Aparta los objetos duros o afilados. No sujetes a la persona.' },
      { text: 'Pon algo blando bajo la cabeza. Afloja lo que apriete el cuello.' },
      { text: 'No le metas nada en la boca.' },
      {
        text: 'Mide el tiempo. Llama al número de emergencias si dura más de 5 minutos, es la primera crisis, se ha herido o tienes dudas.',
        say: 'Estoy midiendo la crisis. Si dura más de 5 minutos, pide ayuda.',
        label: 'Duración de la crisis',
        done: 'Cinco minutos. Si la crisis no ha parado, llama ya al número de emergencias.',
      },
      { text: 'Cuando paren las sacudidas, comprueba la respiración. ¿Respira con normalidad? Ponla de lado.' },
      { text: '¿No respira con normalidad? Empieza la RCP.' },
    ],
  },
  burns: {
    title: 'Quemadura',
    keywords: ['quemadura', 'quemado', 'se quemó', 'escaldado', 'fuego', 'agua hirviendo'],
    steps: [
      { text: 'Aléjate de la fuente de calor si es seguro. Apaga las llamas.' },
      {
        text: 'Enfría la quemadura con agua corriente fresca durante 20 minutos (al menos 10). Sin hielo.',
        label: 'Enfriando',
        done: 'Veinte minutos de enfriamiento.',
      },
      { text: 'Quita anillos, relojes y ropa cerca de la quemadura, salvo que estén pegados a la piel.' },
      { text: 'Llama al número de emergencias si la quemadura es grande, profunda, en la cara, el cuello o los genitales, o si es por químicos, electricidad o llamas.' },
      { text: 'Cubre sin apretar con film transparente o un paño limpio y húmedo. No envuelvas apretado un brazo o una pierna. No revientes las ampollas.' },
      { text: 'Mantén a la persona abrigada, sobre todo si es un niño: enfriar una quemadura grande puede enfriarle demasiado.' },
    ],
  },
  opioid: {
    title: 'Sobredosis',
    keywords: ['sobredosis', 'opioide', 'heroína', 'fentanilo', 'naloxona', 'narcan'],
    steps: [
      { text: 'Signos: respiración muy lenta o ausente, no se despierta, pupilas muy pequeñas.' },
      { text: 'Llama al número de emergencias con el altavoz.' },
      { text: '¿No respira con normalidad? Empieza la RCP ya.' },
      { text: 'Si hay naloxona en espray nasal, dásela. Sigue el prospecto para una segunda dosis.' },
      { text: '¿Respira con normalidad? Ponla de lado y sigue vigilando la respiración.' },
    ],
  },
};
