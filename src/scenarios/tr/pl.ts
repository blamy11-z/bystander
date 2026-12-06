import type { Translation } from '../types';

// Polish. Same steps, in the same order, as the scenario files.
export const pl: Translation = {
  cpr: {
    title: 'Nie oddycha',
    keywords: ['nie oddycha', 'zatrzymanie krążenia', 'zasłabł', 'nieprzytomny', 'rko', 'zawał', 'brak tętna'],
    steps: [
      { text: 'Upewnij się, że możesz bezpiecznie podejść: ruch uliczny, ogień, prąd, woda.' },
      { text: 'Potrząśnij za ramiona i głośno zapytaj: „Czy pan mnie słyszy?”' },
      { text: 'Brak reakcji? Dzwoń teraz na numer alarmowy i włącz głośnik.' },
      {
        text: 'Odchyl głowę do tyłu, unieś żuchwę i przez maksymalnie 10 sekund sprawdź, czy oddycha normalnie. Pojedyncze westchnienia albo wolny, głośny oddech to NIE jest normalny oddech. W razie wątpliwości zacznij RKO.',
        say: 'Sprawdź oddech, najwyżej 10 sekund. W razie wątpliwości zacznij RKO.',
        label: 'Sprawdzanie oddechu',
        done: 'Dziesięć sekund. Nie oddycha normalnie? Zacznij RKO.',
      },
      { text: 'Oddycha normalnie? Nie zaczynaj RKO: ułóż poszkodowanego na boku.' },
      { text: 'Jeśli ktoś jest obok, poślij go po defibrylator (AED).' },
      {
        text: 'Nadgarstek jednej dłoni na środku klatki piersiowej, druga dłoń na niej, palce splecione, ręce proste. Uciskaj mocno, na 5–6 cm, 100–120 razy na minutę. Pozwól klatce w pełni się unieść.',
        say: 'Uciskaj mocno i szybko na środku klatki. W moim rytmie.',
      },
      { text: 'Umiesz robić oddechy ratownicze? 30 uciśnięć, potem 2 oddechy. Nie umiesz? Uciskaj bez przerwy.' },
      { text: 'Gdy przyniosą AED, włącz go i rób, co mówi.' },
      { text: 'Nie przerywaj, dopóki nie przejmą ratownicy albo poszkodowany nie zacznie normalnie oddychać.' },
    ],
  },
  choking: {
    title: 'Zadławienie',
    keywords: ['zadławił', 'dławi się', 'nie może oddychać', 'utknęło w gardle', 'heimlich'],
    steps: [
      { text: 'Zapytaj: „Czy się zadławiłeś?” Jeśli może kaszleć, niech dalej kaszle.' },
      { text: 'Nie może kaszleć ani mówić? Pochyl go do przodu i wykonaj do 5 mocnych uderzeń nasadą dłoni między łopatki.' },
      { text: 'Nadal utknęło? Stań z tyłu, połóż pięść między pępkiem a żebrami, chwyć ją drugą ręką i mocno pociągnij do siebie i w górę, do 5 razy.' },
      { text: 'Na zmianę 5 uderzeń w plecy i 5 uciśnięć nadbrzusza. Dzwoń na numer alarmowy.' },
      { text: 'Nie wkładaj palców do ust na ślepo.' },
      { text: 'Jeśli straci przytomność, połóż go i zacznij RKO.' },
      { text: 'Nawet jeśli pomogło, musi iść do lekarza: uciśnięcia mogą spowodować obrażenia.' },
    ],
  },
  bleeding: {
    title: 'Silne krwawienie',
    keywords: ['krwawienie', 'krwawi', 'krew', 'rana', 'skaleczenie', 'dźgnięty', 'opaska uciskowa'],
    steps: [
      { text: 'Mocno uciśnij ranę bezpośrednio dłonią. Użyj rękawiczek albo foliowej torebki, jeśli masz.' },
      { text: 'Zadzwoń na numer alarmowy na głośniku i nie przestawaj uciskać.' },
      { text: 'Wciśnij w ranę opatrunek albo czysty materiał i mocno uciskaj z góry. Nie podnoś, żeby sprawdzić.' },
      { text: 'Ręka lub noga nadal mocno krwawi? Załóż opaskę uciskową powyżej rany i zaciskaj, aż krwawienie ustanie. Zapisz godzinę.' },
      { text: 'Gdy krwawienie ustanie, mocno zabandażuj. Okryj poszkodowanego i niech leży.' },
    ],
  },
  recovery: {
    title: 'Nieprzytomny, ale oddycha',
    keywords: ['oddycha ale nieprzytomny', 'zemdlał', 'omdlenie', 'pozycja bezpieczna', 'pijany'],
    steps: [
      { text: 'Zadzwoń na numer alarmowy i włącz głośnik.' },
      { text: 'Jeśli spadł z wysokości albo został uderzony (samochód, upadek, cios), nie ruszaj go, chyba że grozi mu niebezpieczeństwo. Unieruchom głowę i szyję.' },
      { text: 'W przeciwnym razie ułóż go na boku: bliższa ręka pod kątem prostym, dalsza dłoń pod jego policzkiem, ugnij dalsze kolano i przeturlaj go do siebie.' },
      { text: 'Lekko odchyl głowę do tyłu, żeby drogi oddechowe były drożne.' },
      { text: 'Stale sprawdzaj oddech. Jeśli ustanie albo zamieni się w westchnienia, połóż go na plecach i zacznij RKO.' },
    ],
  },
  stroke: {
    title: 'Udar',
    keywords: ['udar', 'opadający kącik ust', 'bełkocze', 'słaba ręka', 'drętwieje'],
    steps: [
      { text: 'Twarz: poproś o uśmiech. Czy jedna strona opada?' },
      { text: 'Ręce: poproś o uniesienie obu rąk. Czy jedna opada?' },
      { text: 'Mowa: poproś o powtórzenie prostego zdania. Czy mowa jest bełkotliwa albo dziwna?' },
      { text: 'Czas: przy którymkolwiek z tych objawów dzwoń natychmiast na numer alarmowy. Zapamiętaj, kiedy zaczęły się objawy.' },
      { text: 'Zostań przy nim i zadbaj o wygodę. Jeśli straci przytomność, ale oddycha normalnie, ułóż go na boku.' },
    ],
  },
  anaphylaxis: {
    title: 'Ciężka alergia',
    keywords: ['alergia', 'uczulenie', 'anafilaksja', 'obrzęk', 'adrenalina', 'użądlenie'],
    steps: [
      { text: 'Objawy: głośny lub świszczący oddech, obrzęk warg lub języka, wysypka, osłabienie, często zaraz po jedzeniu albo użądleniu.' },
      { text: 'Dzwoń teraz na numer alarmowy.' },
      { text: 'Niech siedzi albo leży. Nie pozwól mu wstawać ani chodzić.' },
      { text: 'Jeśli ma automatyczny wstrzykiwacz z adrenaliną, pomóż mu od razu wbić go w zewnętrzną część uda.' },
      {
        text: 'Po 5 minutach nie lepiej? Podaj drugą dawkę, jeśli jest.',
        label: 'Od pierwszej dawki',
        done: 'Pięć minut od pierwszej dawki. Nie lepiej? Podaj drugą dawkę.',
      },
      { text: 'Jeśli straci przytomność i nie oddycha normalnie, zacznij RKO.' },
    ],
  },
  seizure: {
    title: 'Drgawki',
    keywords: ['drgawki', 'atak', 'napad', 'padaczka', 'trzęsie się'],
    steps: [
      { text: 'Odsuń twarde i ostre przedmioty. Nie przytrzymuj poszkodowanego.' },
      { text: 'Podłóż coś miękkiego pod głowę. Poluzuj to, co uciska szyję.' },
      { text: 'Niczego nie wkładaj mu do ust.' },
      {
        text: 'Mierz czas. Dzwoń na numer alarmowy, jeśli atak trwa dłużej niż 5 minut, jest pierwszy, poszkodowany jest ranny albo masz wątpliwości.',
        say: 'Mierzę czas ataku. Jeśli potrwa dłużej niż 5 minut, wezwij pomoc.',
        label: 'Czas ataku',
        done: 'Pięć minut. Jeśli atak nie ustał, dzwoń teraz na numer alarmowy.',
      },
      { text: 'Gdy drgawki ustaną, sprawdź oddech. Oddycha normalnie? Ułóż go na boku.' },
      { text: 'Nie oddycha normalnie? Zacznij RKO.' },
    ],
  },
  burns: {
    title: 'Oparzenie',
    keywords: ['oparzenie', 'oparzył', 'poparzony', 'ogień', 'wrzątek'],
    steps: [
      { text: 'Odsuń się od źródła ciepła, jeśli to bezpieczne. Ugaś płomienie.' },
      {
        text: 'Chłodź oparzenie pod chłodną bieżącą wodą przez 20 minut (co najmniej 10). Bez lodu.',
        label: 'Chłodzenie',
        done: 'Dwadzieścia minut chłodzenia minęło.',
      },
      { text: 'Zdejmij pierścionki, zegarek i ubranie przy oparzeniu, chyba że przywarły do skóry.' },
      { text: 'Dzwoń na numer alarmowy, jeśli oparzenie jest duże, głębokie, na twarzy, szyi lub narządach płciowych albo od chemikaliów, prądu lub ognia.' },
      { text: 'Przykryj luźno folią spożywczą albo czystym wilgotnym materiałem. Nie owijaj ciasno kończyny. Nie przebijaj pęcherzy.' },
      { text: 'Pilnuj, żeby poszkodowany nie zmarzł, zwłaszcza dziecko: chłodzenie dużego oparzenia może je wychłodzić.' },
    ],
  },
  opioid: {
    title: 'Przedawkowanie',
    keywords: ['przedawkowanie', 'przedawkował', 'opioidy', 'heroina', 'fentanyl', 'nalokson'],
    steps: [
      { text: 'Objawy: bardzo wolny oddech albo brak oddechu, nie da się go obudzić, bardzo wąskie źrenice.' },
      { text: 'Zadzwoń na numer alarmowy na głośniku.' },
      { text: 'Nie oddycha normalnie? Zacznij RKO teraz.' },
      { text: 'Jeśli jest nalokson w sprayu do nosa, podaj go. Drugą dawkę podaj według ulotki.' },
      { text: 'Oddycha normalnie? Ułóż go na boku i stale sprawdzaj oddech.' },
    ],
  },
};
