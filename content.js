/* KälteCoach – Lerninhalte (Prototyp)
   Alle fachlichen Inhalte verweisen auf Quellen in SOURCES.
   Prüfdatum aller Quellen: CHECKED. Erweiterung: weitere Lernfelder als Objekte in UNITS ergänzen. */
window.KC = window.KC || {};
KC.CHECKED = "2026-11-29";

KC.SOURCES = {
  rlp1: { t: `KMK-Rahmenlehrplan Mechatroniker/-in für Kältetechnik (Beschluss 15.03.2007)`, u: `https://www.kmk.org/fileadmin/Dateien/pdf/Bildung/BeruflicheBildung/rlp/Mechkaelte.pdf`, w: { de: `PDF S. 8, Übersicht der Lernfelder`, en: `PDF p. 8, overview of learning fields` } },
  rlp9: { t: `KMK-Rahmenlehrplan Mechatroniker/-in für Kältetechnik (Beschluss 15.03.2007)`, u: `https://www.kmk.org/fileadmin/Dateien/pdf/Bildung/BeruflicheBildung/rlp/Mechkaelte.pdf`, w: { de: `PDF S. 9, Lernfeld 1 (Ziel und Inhalte)`, en: `PDF p. 9, learning field 1 (objectives and content)` } },
  arp: { t: `Ausbildungsrahmenplan, Anlage zur KälteMechaAusbV`, u: `https://www.gesetze-im-internet.de/k_ltemechaausbv/anlage.html`, w: { de: `Abschnitt B, lfd. Nr. 3 „Prüfen und Messen“ b) und f); Abschnitt A, lfd. Nr. 4 b)`, en: `Section B, no. 3 "Testing and measuring" b) and f); Section A, no. 4 b)` } },
  kkm: { t: `Wikipedia: Kompressionskältemaschine`, u: `https://de.wikipedia.org/wiki/Kompressionsk%C3%A4ltemaschine`, w: { de: `Abschnitte zu Aufbau und Funktionsweise`, en: `sections on design and operation (German)` } },
  lat: { t: `Wikipedia: Latente Wärme`, u: `https://de.wikipedia.org/wiki/Latente_W%C3%A4rme`, w: { de: `Einleitung; sensible Wärme; Beispiel Wasser`, en: `introduction; sensible heat; water example (German)` } },
  cwk: { t: `Wikipedia: Spezifische Wärmekapazität`, u: `https://de.wikipedia.org/wiki/Spezifische_W%C3%A4rmekapazit%C3%A4t`, w: { de: `Definition und Formel; Wert für Wasser`, en: `definition and formula; value for water (German)` } },
  kel: { t: `Wikipedia: Kelvin`, u: `https://de.wikipedia.org/wiki/Kelvin`, w: { de: `Umrechnung und Temperaturdifferenzen`, en: `conversion and temperature differences (German)` } },
  drk: { t: `Wikipedia: Druck (Physik)`, u: `https://de.wikipedia.org/wiki/Druck_(Physik)`, w: { de: `Definition; Einheiten; Absolut- und Relativdruck`, en: `definition; units; absolute and relative pressure (German)` } },
  ued: { t: `Wikipedia: Überdruck`, u: `https://de.wikipedia.org/wiki/%C3%9Cberdruck`, w: { de: `Definition`, en: `definition (German)` } },
  lei: { t: `Wikipedia: Leistung (Physik)`, u: `https://de.wikipedia.org/wiki/Leistung_(Physik)`, w: { de: `Definition; Beispiel kWh; Wirkungsgrad`, en: `definition; kWh example; efficiency (German)` } },
  agg: { t: `Wikipedia: Aggregatzustand`, u: `https://de.wikipedia.org/wiki/Aggregatzustand`, w: { de: `Zustände, Übergänge, Phasendiagramm`, en: `states, transitions, phase diagram (German)` } },
  luf: { t: `Wikipedia: Luftfeuchtigkeit`, u: `https://de.wikipedia.org/wiki/Luftfeuchtigkeit`, w: { de: `Relative und absolute Luftfeuchtigkeit; Messgeräte`, en: `relative and absolute humidity; instruments (German)` } },
  tau: { t: `Wikipedia: Taupunkt`, u: `https://de.wikipedia.org/wiki/Taupunkt`, w: { de: `Definition; Kondensation an kalten Flächen`, en: `definition; condensation on cold surfaces (German)` } },
  beh: { t: `Wikipedia: Thermische Behaglichkeit`, u: `https://de.wikipedia.org/wiki/Thermische_Behaglichkeit`, w: { de: `Einflussgrößen; DIN EN ISO 7730`, en: `influencing factors; DIN EN ISO 7730 (German)` } },
  kmi: { t: `Wikipedia: Kältemittel`, u: `https://de.wikipedia.org/wiki/K%C3%A4ltemittel`, w: { de: `Definition; Bezeichnung; Sicherheitsgruppen; GWP`, en: `definition; designation; safety groups; GWP (German)` } },
  fgv: { t: `Umweltbundesamt: EU-Verordnung über fluorierte Treibhausgase`, u: `https://www.umweltbundesamt.de/themen/klima-energie/fluorierte-treibhausgase-fckw/rechtliche-grundlagen/eu-verordnung-ueber-fluorierte-treibhausgase`, w: { de: `Einleitung (Ablösung der VO 517/2014 am 11.03.2024)`, en: `introduction (replacement of Reg. 517/2014 on 11 Mar 2024) (German)` }, time: true },
  eur: { t: `EUR-Lex: Verordnung (EU) 2024/573 über fluorierte Treibhausgase`, u: `https://eur-lex.europa.eu/eli/reg/2024/573/oj/deu`, w: { de: `Amtsblatt L vom 20.02.2024`, en: `Official Journal L, 20 Feb 2024` }, time: true },
  din: { t: `DIN EN 1861:1998-07 – Kälteanlagen und Wärmepumpen: Systemfließbilder und RI-Fließbilder, Gestaltung und Symbole (Kurzbeschreibung)`, u: `https://standards.iteh.ai/catalog/standards/cen/65bcc8ff-34c7-4187-92a7-d754e03180b9/en-1861-1998`, w: { de: `Anwendungsbereich (Norm selbst kostenpflichtig)`, en: `scope (the standard itself is not free)` } },
  sch: { t: `haustechnikdialog SHKwissen: Schauglas`, u: `https://www.haustechnikdialog.de/SHKwissen/481/Schauglas`, w: { de: `Artikeltext`, en: `article text (German)` } },
  bos: { t: `Bosch Home Comfort: Warum kühlt eine Klimaanlage nicht?`, u: `https://www.bosch-homecomfort.com/de/de/wohngebaeude/wissen/ratgeber-kuehlen/klimaanlage/klimaanlage-kuehlt-nicht/`, w: { de: `Ursachen-Übersicht`, en: `overview of causes (German)` }, time: true },
  bbbk: { t: `BBBK Duisburg: Kälte- und Klimatechnik`, u: `https://www.bbbk.de/index.php/kaelte-und-klimatechnik.html`, w: { de: `Bildungsgang, Blockpläne`, en: `programme, block schedules` }, time: true }
};

/* Lernfelder laut KMK-Rahmenlehrplan, PDF S. 8 */
KC.FIELDS = [
  [1, 1, 80, `Analysieren von kälte- und klimatechnischen Anlagen und Prüfen von Funktionen`, `Analysing refrigeration and air-conditioning systems and testing functions`],
  [2, 1, 60, `Herstellen von Anlagenteilen kälte- und klimatechnischer Baugruppen`, `Manufacturing parts of refrigeration and air-conditioning assemblies`],
  [3, 1, 60, `Untersuchen und Prüfen der Funktion von elektrischen Anlagenteilen in Kälte- und Klimaanlagen`, `Examining and testing electrical components in refrigeration and AC systems`],
  [4, 1, 60, `Planen und Ausführen von elektrischen Installationen am Einphasenwechselstromnetz`, `Planning and carrying out electrical installations on single-phase AC mains`],
  [5, 1, 60, `Warten von kälte-, klima- und elektrotechnischen Anlagenteilen`, `Servicing refrigeration, AC and electrical components`],
  [6, 2, 80, `Planen einer Kälte- und Klimaanlage`, `Planning a refrigeration and air-conditioning system`],
  [7, 2, 60, `Verlegen von Rohrleitungen und Kanälen`, `Laying pipework and ducts`],
  [8, 2, 60, `Anschließen und Prüfen von Einphasenwechselstromantrieben für Kälte- und Klimaanlagen`, `Connecting and testing single-phase AC drives for refrigeration and AC systems`],
  [9, 2, 40, `Herstellen und Prüfen von elektromechanischen und elektronischen Steuerungen`, `Building and testing electromechanical and electronic controls`],
  [10, 2, 40, `In Betrieb nehmen von Kälte- und Klimaanlagen`, `Commissioning refrigeration and air-conditioning systems`],
  [11, 3, 80, `Auswählen und Montieren von Wärmeaustauschern, Drosselorganen und Bauteilen`, `Selecting and installing heat exchangers, expansion devices and components`],
  [12, 3, 40, `Auswählen und Montieren von Verdichtern`, `Selecting and installing compressors`],
  [13, 3, 60, `Auswählen und Anschließen von elektrischen Betriebsmitteln an das Dreiphasenwechselstromnetz`, `Selecting and connecting electrical equipment to three-phase AC mains`],
  [14, 3, 40, `Installieren, Einstellen und Prüfen von elektronischen Steuerungen und Regelungen`, `Installing, adjusting and testing electronic controls and regulation`],
  [15, 3, 60, `Bauen von klimatechnischen Anlagen und Systemen`, `Building air-conditioning plants and systems`],
  [16, 4, 60, `Bauen von kältetechnischen Anlagen und Systemen`, `Building refrigeration plants and systems`],
  [17, 4, 80, `Instandhalten und Entsorgen von kälte- und klimatechnischen Anlagen`, `Maintaining and disposing of refrigeration and AC systems`]
];

/* Bauteile im Kreislauf, Reihenfolge = Kältemittelweg */
KC.PARTS = [
  { id: `comp`, name: { de: `Verdichter`, en: `Compressor` },
    does: { de: `saugt das gasförmige Kältemittel an und verdichtet es. Dabei steigen der Druck und die Siedetemperatur.`, en: `draws in the gaseous refrigerant and compresses it. Pressure and boiling temperature rise.` },
    after: { de: `Gas mit hohem Druck`, en: `gas at high pressure` } },
  { id: `cond`, name: { de: `Verflüssiger`, en: `Condenser` },
    does: { de: `lässt das Kältemittel kondensieren. Es gibt dabei Wärme an die Umgebung ab und ist danach flüssig – noch unter hohem Druck.`, en: `lets the refrigerant condense. It releases heat to the surroundings and leaves as a liquid, still at high pressure.` },
    after: { de: `Flüssigkeit mit hohem Druck`, en: `liquid at high pressure` } },
  { id: `exp`, name: { de: `Expansionsorgan`, en: `Expansion device` },
    does: { de: `(Drosselorgan, z. B. Expansionsventil oder Kapillarrohr) entspannt das flüssige Kältemittel. Druck und Siedetemperatur sinken, ein Teil verdampft schon.`, en: `(throttling device, e.g. expansion valve or capillary tube) expands the liquid refrigerant. Pressure and boiling temperature drop; part of it already evaporates.` },
    after: { de: `Gemisch aus Flüssigkeit und Dampf mit niedrigem Druck`, en: `liquid–vapour mix at low pressure` } },
  { id: `evap`, name: { de: `Verdampfer`, en: `Evaporator` },
    does: { de: `lässt das Kältemittel bei niedriger Temperatur verdampfen. Dabei nimmt es Wärme aus dem zu kühlenden Raum auf und strömt als Gas zurück zum Verdichter.`, en: `lets the refrigerant evaporate at low temperature. It absorbs heat from the space being cooled and flows back to the compressor as a gas.` },
    after: { de: `Gas mit niedrigem Druck`, en: `gas at low pressure` } }
];

/* Spiel: was nach einem Bauteil als Nächstes passieren muss */
KC.NEED = {
  comp: { de: `Das Gas hat jetzt hohen Druck. Als Nächstes muss es Wärme abgeben und flüssig werden.`, en: `The gas is now at high pressure. Next it has to release heat and become liquid.` },
  cond: { de: `Das Kältemittel ist jetzt flüssig und hat hohen Druck. Als Nächstes muss der Druck sinken.`, en: `The refrigerant is now liquid at high pressure. Next the pressure has to drop.` },
  exp: { de: `Das Kältemittel hat jetzt niedrigen Druck und eine niedrige Siedetemperatur. Als Nächstes soll es Wärme aufnehmen und verdampfen.`, en: `The refrigerant now has low pressure and a low boiling temperature. Next it should absorb heat and evaporate.` },
  evap: { de: `Das Kältemittel ist jetzt Gas mit niedrigem Druck. Als Nächstes muss es angesaugt und verdichtet werden.`, en: `The refrigerant is now a gas at low pressure. Next it has to be drawn in and compressed.` }
};
KC.ROLE = {
  comp: { de: `Der Verdichter erhöht den Druck eines Gases.`, en: `The compressor raises the pressure of a gas.` },
  cond: { de: `Der Verflüssiger lässt Gas unter Wärmeabgabe flüssig werden.`, en: `The condenser turns gas into liquid by releasing heat.` },
  exp: { de: `Das Expansionsorgan senkt den Druck einer Flüssigkeit.`, en: `The expansion device lowers the pressure of a liquid.` },
  evap: { de: `Der Verdampfer lässt Kältemittel unter Wärmeaufnahme verdampfen.`, en: `The evaporator lets refrigerant evaporate by absorbing heat.` }
};

/* Lerneinheiten Lernfeld 1 */
KC.UNITS = [
 { id: `u1`, title: { de: `Aufgabe einer Kälte- und Klimaanlage`, en: `What refrigeration and AC systems do` },
   rlp: { de: `LF 1: Hauptkomponenten und Funktionsbeschreibungen; Raum- und Außenklima`, en: `LF 1: main components and functional descriptions; indoor and outdoor climate` },
   blocks: [
    { de: `Eine Kälteanlage <b>transportiert Wärme</b> von einem kälteren Ort, zum Beispiel einem Kühlraum, an einen wärmeren Ort, zum Beispiel die Umgebung. Von selbst fließt Wärme nur vom Warmen zum Kalten – deshalb braucht die Anlage dafür Energie, meist für den Verdichter.`, en: `A refrigeration system <b>moves heat</b> from a colder place, such as a cold room, to a warmer place, such as the surroundings. Heat only flows from warm to cold by itself – so the system needs energy to do this, usually for the compressor.`, src: [`dfh`, `ubf`, `kmi`] },
    { de: `Den Wärmetransport übernimmt das <b>Kältemittel</b>. Es nimmt im Verdampfer Wärme auf und gibt sie im Verflüssiger wieder ab.`, en: `The <b>refrigerant</b> carries the heat. It absorbs heat in the evaporator and releases it again in the condenser.`, src: [`dfh`, `ubf`, `kmi`] },
    { de: `In der <b>Klimatechnik</b> geht es zusätzlich um das Raumklima: Lufttemperatur, Luftfeuchte und Behaglichkeit. Diese Themen gehören laut Rahmenlehrplan ebenfalls zu Lernfeld 1 (Einheit 7).`, en: `<b>Air-conditioning</b> also deals with the indoor climate: air temperature, humidity and comfort. According to the framework curriculum, these topics are also part of learning field 1 (unit 7).`, src: [`rlp9`] }
   ],
   widget: `cycleHero`,
   quiz: [
    { q: { de: `Was macht eine Kälteanlage im Kern?`, en: `What does a refrigeration system basically do?` },
      o: [{ de: `Sie erzeugt Kälte aus Strom.`, en: `It turns electricity into cold.` }, { de: `Sie transportiert Wärme vom kälteren zum wärmeren Ort.`, en: `It moves heat from the colder to the warmer place.` }, { de: `Sie vernichtet Wärme im Verdampfer.`, en: `It destroys heat in the evaporator.` }],
      a: 1, why: { de: `„Kälte“ ist kein eigener Stoff. Die Anlage nimmt Wärme auf der kalten Seite auf und gibt sie auf der warmen Seite ab. Dafür braucht sie Energie.`, en: `"Cold" is not a substance. The system absorbs heat on the cold side and releases it on the warm side, which requires energy.` }, src: [`kmi`] },
    { q: { de: `Wo nimmt das Kältemittel Wärme aus dem Kühlraum auf?`, en: `Where does the refrigerant absorb heat from the cold room?` },
      o: [{ de: `Im Verflüssiger`, en: `In the condenser` }, { de: `Im Verdampfer`, en: `In the evaporator` }, { de: `Im Verdichter`, en: `In the compressor` }],
      a: 1, why: { de: `Im Verdampfer verdampft das Kältemittel bei niedriger Temperatur und nimmt dabei Wärme aus dem Kühlraum auf.`, en: `In the evaporator, the refrigerant evaporates at low temperature and absorbs heat from the cold room.` }, src: [`dfh`, `ubf`] }
   ] },

 { id: `u2`, title: { de: `Die vier Hauptbauteile`, en: `The four main components` },
   rlp: { de: `LF 1: Hauptkomponenten und Funktionsbeschreibungen von Kälteanlagen`, en: `LF 1: main components and functional descriptions of refrigeration systems` },
   blocks: [
    { de: `Ein einfacher Kältemittelkreislauf besteht aus vier Bauteilen: <b>Verdichter</b>, <b>Verflüssiger</b>, <b>Expansionsorgan</b> (Drosselorgan) und <b>Verdampfer</b>. Tippe im Schema auf ein Bauteil.`, en: `A simple refrigerant circuit has four components: <b>compressor</b>, <b>condenser</b>, <b>expansion device</b> (throttling device) and <b>evaporator</b>. Tap a component in the diagram.`, src: [`dfh`, `ubf`] }
   ],
   widget: `cycleTap`,
   quiz: [
    { q: { de: `Welches Bauteil senkt den Druck des flüssigen Kältemittels?`, en: `Which component lowers the pressure of the liquid refrigerant?` },
      o: [{ de: `Expansionsorgan`, en: `Expansion device` }, { de: `Verflüssiger`, en: `Condenser` }, { de: `Verdichter`, en: `Compressor` }],
      a: 0, why: { de: `Im Expansionsorgan (z. B. Expansionsventil oder Kapillarrohr) wird das Kältemittel entspannt: Druck und Siedetemperatur sinken.`, en: `In the expansion device (e.g. expansion valve or capillary tube) the refrigerant is expanded: pressure and boiling temperature drop.` }, src: [`dfh`, `ubf`] },
    { q: { de: `In welchem Zustand verlässt das Kältemittel normalerweise den Verflüssiger?`, en: `In which state does the refrigerant normally leave the condenser?` },
      o: [{ de: `Gasförmig, niedriger Druck`, en: `Gas, low pressure` }, { de: `Flüssig, hoher Druck`, en: `Liquid, high pressure` }, { de: `Fest`, en: `Solid` }],
      a: 1, why: { de: `Im Verflüssiger kondensiert das Kältemittel und gibt Wärme ab. Danach ist es flüssig – der Druck ist weiter hoch, weil es noch nicht entspannt wurde.`, en: `In the condenser the refrigerant condenses and releases heat. It leaves as a liquid – still at high pressure, because it has not been expanded yet.` }, src: [`dfh`, `ubf`] }
   ] },

 { id: `u3`, title: { de: `Der Kältemittelkreislauf`, en: `The refrigerant cycle` },
   rlp: { de: `LF 1: Kältemittelkreislauf; Hauptsätze der Thermodynamik`, en: `LF 1: refrigerant cycle; laws of thermodynamics` },
   blocks: [
    { de: `Das Kältemittel läuft immer im Kreis: Verdichter → Verflüssiger → Expansionsorgan → Verdampfer → zurück zum Verdichter.`, en: `The refrigerant always flows in a loop: compressor → condenser → expansion device → evaporator → back to the compressor.`, src: [`dfh`, `ubf`] },
    { de: `<b>Hochdruckseite:</b> vom Austritt des Verdichters bis zum Expansionsorgan. <b>Niederdruckseite:</b> vom Expansionsorgan bis zum Eintritt in den Verdichter.`, en: `<b>High-pressure side:</b> from the compressor outlet to the expansion device. <b>Low-pressure side:</b> from the expansion device to the compressor inlet.`, src: [`dfh`, `kkm`] },
    { de: `Der Trick: Die Temperatur, bei der ein Stoff siedet, hängt vom Druck ab. Bei niedrigem Druck verdampft das Kältemittel schon bei niedriger Temperatur – bei hohem Druck kondensiert es bei höherer Temperatur.`, en: `The key idea: the boiling temperature of a substance depends on pressure. At low pressure the refrigerant already evaporates at a low temperature – at high pressure it condenses at a higher temperature.`, src: [`dfh`, `agg`] }
   ],
   widget: `cycleSteps`,
   quiz: [
    { q: { de: `Wo beginnt die Hochdruckseite?`, en: `Where does the high-pressure side begin?` },
      o: [{ de: `Am Austritt des Verdichters`, en: `At the compressor outlet` }, { de: `Am Austritt des Verdampfers`, en: `At the evaporator outlet` }, { de: `Am Expansionsorgan`, en: `At the expansion device` }],
      a: 0, why: { de: `Der Verdichter erhöht den Druck. Ab seinem Austritt bis zum Expansionsorgan herrscht Hochdruck.`, en: `The compressor raises the pressure. From its outlet to the expansion device, the pressure is high.` }, src: [`dfh`, `ubf`] },
    { q: { de: `Warum kann das Kältemittel im Verdampfer schon bei niedriger Temperatur verdampfen?`, en: `Why can the refrigerant evaporate at a low temperature in the evaporator?` },
      o: [{ de: `Weil dort der Druck niedrig ist`, en: `Because the pressure there is low` }, { de: `Weil der Verdampfer beheizt wird`, en: `Because the evaporator is heated` }, { de: `Weil das Kältemittel dort fest ist`, en: `Because the refrigerant is solid there` }],
      a: 0, why: { de: `Die Siedetemperatur hängt vom Druck ab. Nach dem Expansionsorgan ist der Druck niedrig – also auch die Siedetemperatur.`, en: `Boiling temperature depends on pressure. After the expansion device the pressure is low – so the boiling temperature is low too.` }, src: [`dfh`, `agg`] }
   ] },

 { id: `u4`, title: { de: `Druck und Temperatur`, en: `Pressure and temperature` },
   rlp: { de: `LF 1: Druck; Temperatur`, en: `LF 1: pressure; temperature` },
   blocks: [
    { de: `<b>Druck</b> ist Kraft pro Fläche: p = F / A. Die SI-Einheit ist das Pascal (1 Pa = 1 N/m²). In der Technik ist auch das bar üblich: 1 bar = 100 000 Pa.`, en: `<b>Pressure</b> is force per area: p = F / A. The SI unit is the pascal (1 Pa = 1 N/m²). In engineering, the bar is also common: 1 bar = 100,000 Pa.`, src: [`drk`] },
    { de: `<b>Absolutdruck</b> wird gegenüber dem Vakuum gemessen. <b>Überdruck</b> wird gegenüber dem Luftdruck der Umgebung gemessen. Beispiel aus der Quelle: Ein Reifen mit 2 bar Überdruck bei 1 bar Luftdruck hat 3 bar Absolutdruck. Das Danfoss-Handbuch warnt: Manometer zeigen in der Regel Überdruck an.`, en: `<b>Absolute pressure</b> is measured against a vacuum. <b>Gauge pressure</b> is measured against the surrounding air pressure. Example from the source: a tyre at 2 bar gauge pressure with 1 bar air pressure has 3 bar absolute pressure. The Danfoss handbook warns that gauges usually show gauge pressure.`, src: [`dfh`, `drk`, `ued`] },
    { de: `<b>Temperatur:</b> 0 °C entsprechen 273,15 K. <b>Temperaturdifferenzen</b> haben in Kelvin und Grad Celsius denselben Zahlenwert und werden in Kelvin angegeben: Von 20 °C auf 25 °C sind es 5 K.`, en: `<b>Temperature:</b> 0 °C equals 273.15 K. <b>Temperature differences</b> have the same numerical value in kelvin and degrees Celsius and are stated in kelvin: from 20 °C to 25 °C is 5 K.`, src: [`kel`] }
   ],
   widget: `pressure`,
   quiz: [
    { q: { de: `Ein Messwert zeigt 4 bar Überdruck, der Luftdruck beträgt rund 1 bar. Wie hoch ist der Absolutdruck ungefähr?`, en: `A reading shows 4 bar gauge pressure; air pressure is about 1 bar. What is the absolute pressure, roughly?` },
      o: [{ de: `3 bar`, en: `3 bar` }, { de: `4 bar`, en: `4 bar` }, { de: `5 bar`, en: `5 bar` }],
      a: 2, why: { de: `Absolutdruck = Überdruck + Luftdruck der Umgebung, also etwa 4 bar + 1 bar = 5 bar (eigenes Rechenbeispiel nach dem Reifenbeispiel der Quelle).`, en: `Absolute pressure = gauge pressure + ambient air pressure, so about 4 bar + 1 bar = 5 bar (own example based on the tyre example in the source).` }, src: [`drk`] },
    { q: { de: `Ein Raum kühlt von 26 °C auf 21 °C ab. Wie groß ist die Temperaturdifferenz?`, en: `A room cools from 26 °C to 21 °C. What is the temperature difference?` },
      o: [{ de: `5 K`, en: `5 K` }, { de: `278,15 K`, en: `278.15 K` }, { de: `−5 °C`, en: `−5 °C` }],
      a: 0, why: { de: `Differenzen haben in K und °C denselben Zahlenwert und werden in Kelvin angegeben: 26 − 21 = 5 K. Die 273,15 brauchst du nur für absolute Temperaturen.`, en: `Differences have the same value in K and °C and are given in kelvin: 26 − 21 = 5 K. You only need 273.15 for absolute temperatures.` }, src: [`kel`] }
   ] },

 { id: `u5`, title: { de: `Wärme, Leistung, sensible und latente Wärme`, en: `Heat, power, sensible and latent heat` },
   rlp: { de: `LF 1: Kräfte, Arbeit, Leistung und Wirkungsgrad; sensible und latente Wärme`, en: `LF 1: forces, work, power and efficiency; sensible and latent heat` },
   blocks: [
    { de: `<b>Wärmemenge:</b> Q = c · m · ΔT. c ist die spezifische Wärmekapazität, ein Stoffwert. Für Wasser beträgt sie etwa 4,2 kJ/(kg·K): 1 kg Wasser um 1 K zu erwärmen braucht rund 4,2 kJ.`, en: `<b>Quantity of heat:</b> Q = c · m · ΔT. c is the specific heat capacity, a material property. For water it is about 4.2 kJ/(kg·K): heating 1 kg of water by 1 K takes about 4.2 kJ.`, src: [`cwk`] },
    { de: `<b>Leistung</b> ist Energie pro Zeit: P = W / t, Einheit Watt (1 W = 1 J/s). Beispiel aus der Quelle: 1 kWh in 1 Stunde entspricht 1 kW, dieselbe Energie in einer halben Stunde 2 kW. Aufgenommene und abgegebene Leistung unterscheiden sich durch den <b>Wirkungsgrad</b>.`, en: `<b>Power</b> is energy per time: P = W / t, unit watt (1 W = 1 J/s). Example from the source: 1 kWh in 1 hour equals 1 kW; the same energy in half an hour is 2 kW. Input and output power differ because of <b>efficiency</b>.`, src: [`lei`] },
    { de: `<b>Sensible (fühlbare) Wärme</b> verändert die Temperatur. <b>Latente Wärme</b> verändert den Aggregatzustand, ohne dass sich die Temperatur ändert. Beispiel: Siedendes Wasser nimmt weiter Energie auf, wird aber nicht heißer – es verdampft. Beim Kondensieren wird dieselbe Energie wieder frei. In der Kältetechnik heißt das Verdampfungswärme.`, en: `<b>Sensible heat</b> changes the temperature. <b>Latent heat</b> changes the state of matter without changing the temperature. Example: boiling water keeps absorbing energy but gets no hotter – it evaporates. When it condenses, the same energy is released again. In refrigeration this is called heat of evaporation.`, src: [`dfh`, `lat`] },
    { de: `Genau das nutzt die Kälteanlage: Beim Verdampfen nimmt das Kältemittel viel Wärme auf.`, en: `This is exactly what the refrigeration system uses: the refrigerant absorbs a lot of heat when it evaporates.`, src: [`dfh`, `lat`] }
   ],
   widget: `heat`,
   quiz: [
    { q: { de: `Wasser siedet und nimmt weiter Energie auf. Was passiert mit seiner Temperatur?`, en: `Water is boiling and keeps absorbing energy. What happens to its temperature?` },
      o: [{ de: `Sie steigt weiter.`, en: `It keeps rising.` }, { de: `Sie bleibt gleich, das Wasser verdampft.`, en: `It stays the same; the water evaporates.` }, { de: `Sie sinkt.`, en: `It drops.` }],
      a: 1, why: { de: `Die Energie geht in die Zustandsänderung (latente Wärme). Die Temperatur bleibt beim Sieden gleich.`, en: `The energy goes into the change of state (latent heat). The temperature stays constant while boiling.` }, src: [`lat`] },
    { q: { de: `Wie viel Wärme braucht man ungefähr, um 2 kg Wasser um 10 K zu erwärmen? (c ≈ 4,2 kJ/(kg·K))`, en: `About how much heat is needed to warm 2 kg of water by 10 K? (c ≈ 4.2 kJ/(kg·K))` },
      o: [{ de: `8,4 kJ`, en: `8.4 kJ` }, { de: `42 kJ`, en: `42 kJ` }, { de: `84 kJ`, en: `84 kJ` }],
      a: 2, why: { de: `Q = c · m · ΔT = 4,2 · 2 · 10 = 84 kJ (eigenes Rechenbeispiel mit dem Wert aus der Quelle).`, en: `Q = c · m · ΔT = 4.2 · 2 · 10 = 84 kJ (own example using the value from the source).` }, src: [`cwk`] }
   ] },

 { id: `u6`, title: { de: `Kältemittel und Aggregatzustände`, en: `Refrigerants and states of matter` },
   rlp: { de: `LF 1: Kältemittel; Tabellen und Diagramme`, en: `LF 1: refrigerants; tables and diagrams` },
   blocks: [
    { de: `Es gibt drei klassische <b>Aggregatzustände</b>: fest, flüssig, gasförmig. Übergänge: Schmelzen/Erstarren, <b>Verdampfen/Kondensieren</b>, Sublimieren/Resublimieren. Im Kältekreislauf sind Verdampfen und Kondensieren entscheidend.`, en: `There are three classic <b>states of matter</b>: solid, liquid, gas. Transitions: melting/freezing, <b>evaporating/condensing</b>, sublimation/deposition. In the refrigeration cycle, evaporating and condensing are what matter.`, src: [`agg`] },
    { de: `Ein <b>Kältemittel</b> ist das Arbeitsmedium, das im Kältekreis Wärme aufnimmt und abgibt. Bezeichnet wird es mit einer R-Nummer („Refrigerant“), z. B. R-717 für Ammoniak oder R-744 für CO₂.`, en: `A <b>refrigerant</b> is the working fluid that absorbs and releases heat in the refrigeration circuit. It is named with an R number ("refrigerant"), e.g. R-717 for ammonia or R-744 for CO₂.`, src: [`kmi`] },
    { de: `<b>Sicherheitsgruppen</b> (EN 378 / ISO 817): Der Buchstabe steht für die Giftigkeit (A = geringer, B = größer), die Ziffer für die Brennbarkeit (1 = keine Flammenausbreitung, 2L = gering, 2 = geringer, 3 = größer).`, en: `<b>Safety groups</b> (EN 378 / ISO 817): the letter stands for toxicity (A = lower, B = higher), the number for flammability (1 = no flame propagation, 2L = low, 2 = lower, 3 = higher).`, src: [`kmi`] },
    { de: `Das <b>GWP</b> (Treibhauspotenzial) gibt an, wie stark ein Stoff zum Treibhauseffekt beiträgt – CO₂ ist der Bezugswert 1. Fluorierte Treibhausgase regelt in der EU die Verordnung (EU) 2024/573, die am 11.03.2024 die Verordnung (EU) Nr. 517/2014 abgelöst hat.`, en: `<b>GWP</b> (global warming potential) shows how much a substance contributes to the greenhouse effect – CO₂ is the reference value 1. In the EU, fluorinated greenhouse gases are regulated by Regulation (EU) 2024/573, which replaced Regulation (EU) No 517/2014 on 11 March 2024.`, src: [`kmi`, `fgv`, `eur`], time: true },
    { de: `Hinweis: Eigenschaften und Vorschriften einzelner Kältemittel lernst du in späteren Lernfeldern und aus Herstellerunterlagen. Diese App nennt bewusst keine Füllmengen oder Grenzwerte.`, en: `Note: you will learn properties and rules for individual refrigerants in later learning fields and from manufacturer documents. This app deliberately gives no charge amounts or limit values.`, own: true }
   ],
   widget: `states`,
   quiz: [
    { q: { de: `Was bedeutet die Sicherheitsgruppe A2L?`, en: `What does safety group A2L mean?` },
      o: [{ de: `Geringere Giftigkeit, geringe Brennbarkeit`, en: `Lower toxicity, low flammability` }, { de: `Hohe Giftigkeit, nicht brennbar`, en: `High toxicity, non-flammable` }, { de: `Geringere Giftigkeit, keine Flammenausbreitung`, en: `Lower toxicity, no flame propagation` }],
      a: 0, why: { de: `A = geringere Giftigkeit, 2L = geringe Brennbarkeit (langsame Flammenausbreitung). „Keine Flammenausbreitung“ wäre A1.`, en: `A = lower toxicity, 2L = low flammability (slow flame propagation). "No flame propagation" would be A1.` }, src: [`kmi`] },
    { q: { de: `Welcher Übergang findet im Verflüssiger statt?`, en: `Which transition happens in the condenser?` },
      o: [{ de: `Verdampfen`, en: `Evaporating` }, { de: `Kondensieren`, en: `Condensing` }, { de: `Schmelzen`, en: `Melting` }],
      a: 1, why: { de: `Gasförmig → flüssig heißt Kondensieren. Genau das passiert im Verflüssiger.`, en: `Gas → liquid is called condensing. That is what happens in the condenser.` }, src: [`agg`, `dfh`] }
   ] },

 { id: `u7`, title: { de: `Raumklima, Luftfeuchte, Behaglichkeit`, en: `Indoor climate, humidity, comfort` },
   rlp: { de: `LF 1: Raum- und Außenklima; Behaglichkeit; Luftfeuchte`, en: `LF 1: indoor and outdoor climate; comfort; humidity` },
   blocks: [
    { de: `<b>Relative Luftfeuchte</b> (φ, in %) vergleicht den Wasserdampf in der Luft mit der Menge, die bei dieser Temperatur maximal möglich ist. Bei 100 % ist die Luft gesättigt. <b>Absolute Luftfeuchte</b> ist die Wasserdampfmasse pro Volumen, meist in g/m³.`, en: `<b>Relative humidity</b> (φ, in %) compares the water vapour in the air with the maximum possible at that temperature. At 100 % the air is saturated. <b>Absolute humidity</b> is the mass of water vapour per volume, usually in g/m³.`, src: [`luf`] },
    { de: `Warme Luft kann viel mehr Wasserdampf aufnehmen als kalte: bei 10 °C etwa 9,4 g/m³, bei 30 °C etwa 30,4 g/m³. Erwärmt man Luft, sinkt deshalb ihre relative Feuchte, obwohl gleich viel Wasser darin ist.`, en: `Warm air can hold much more water vapour than cold air: about 9.4 g/m³ at 10 °C, about 30.4 g/m³ at 30 °C. So when air is warmed, its relative humidity drops even though the water content stays the same.`, src: [`luf`] },
    { de: `Der <b>Taupunkt</b> ist die Temperatur, bei der die Luft gerade gesättigt ist (100 % relative Feuchte). Ist eine Fläche kälter als der Taupunkt der Luft, schlägt sich dort Wasser nieder. Deshalb nennt der Ausbildungsrahmenplan die Wärmedämmung „unter Berücksichtigung von Taupunkt und Korrosion“.`, en: `The <b>dew point</b> is the temperature at which air is just saturated (100 % relative humidity). If a surface is colder than the dew point of the air, water condenses on it. That is why the training framework plan mentions insulation "taking dew point and corrosion into account".`, src: [`tau`, `arp`] },
    { de: `<b>Behaglichkeit</b> hängt ab von Lufttemperatur, Temperatur der umgebenden Flächen (Strahlung), Luftfeuchte und Luftgeschwindigkeit (Zugluft) – und von Aktivität und Kleidung. Eine wichtige Norm dazu ist DIN EN ISO 7730. Das <b>Außenklima</b> (Temperatur und Feuchte der Außenluft) gehört laut Rahmenlehrplan ebenfalls zu LF 1.`, en: `<b>Comfort</b> depends on air temperature, the temperature of surrounding surfaces (radiation), humidity and air velocity (draughts) – plus activity and clothing. An important standard is DIN EN ISO 7730. The <b>outdoor climate</b> (temperature and humidity of outside air) is also part of LF 1 according to the framework curriculum.`, src: [`beh`, `rlp9`] }
   ],
   widget: `humidity`,
   quiz: [
    { q: { de: `Eine Kälteleitung ist kälter als der Taupunkt der Raumluft. Was passiert?`, en: `A refrigerant pipe is colder than the dew point of the room air. What happens?` },
      o: [{ de: `Nichts, Luft und Rohr sind getrennt.`, en: `Nothing, air and pipe are separate.` }, { de: `Wasser schlägt sich an der Oberfläche nieder.`, en: `Water condenses on the surface.` }, { de: `Die relative Luftfeuchte im Raum steigt auf 100 %.`, en: `The room's relative humidity rises to 100 %.` }],
      a: 1, why: { de: `Flächen unter dem Taupunkt der umgebenden Luft werden feucht – darum werden kalte Leitungen gedämmt.`, en: `Surfaces below the dew point of the surrounding air get wet – that is why cold pipes are insulated.` }, src: [`tau`, `arp`] },
    { q: { de: `Luft wird erwärmt, ohne dass Wasser hinzukommt. Was passiert mit der relativen Luftfeuchte?`, en: `Air is warmed without adding water. What happens to the relative humidity?` },
      o: [{ de: `Sie steigt.`, en: `It rises.` }, { de: `Sie bleibt gleich.`, en: `It stays the same.` }, { de: `Sie sinkt.`, en: `It drops.` }],
      a: 2, why: { de: `Warme Luft kann mehr Wasserdampf aufnehmen. Bei gleichem Wassergehalt ist sie also weiter von der Sättigung entfernt – die relative Feuchte sinkt.`, en: `Warm air can hold more water vapour. With the same water content it is further from saturation – so relative humidity drops.` }, src: [`luf`] }
   ] },

 { id: `u8`, title: { de: `RI-Fließbilder lesen`, en: `Reading P&I diagrams` },
   rlp: { de: `LF 1: RI-Symbole; Fehler mithilfe von RI-Fließbildern eingrenzen`, en: `LF 1: P&ID symbols; locating faults using P&I diagrams` },
   blocks: [
    { de: `Ein <b>RI-Fließbild</b> (Rohrleitungs- und Instrumentenfließbild) zeigt Aufbau und Funktion einer Anlage mit Symbolen. Für Kälteanlagen legt die Norm <b>DIN EN 1861</b> Symbole und Zeichenregeln fest.`, en: `A <b>P&I diagram</b> (piping and instrumentation diagram) shows the layout and function of a system using symbols. For refrigeration systems, the standard <b>DIN EN 1861</b> defines symbols and drawing rules.`, src: [`din`, `rlp9`] },
    { de: `Die Symbole in dieser App sind eine <b>vereinfachte eigene Darstellung</b> zum Lernen und nicht normgerecht. Für Prüfung und Betrieb gelten die Symbole aus der Norm bzw. aus deinen Unterrichtsunterlagen.`, en: `The symbols in this app are a <b>simplified own illustration</b> for learning and do not follow the standard. For exams and real work, use the symbols from the standard or your class materials.`, own: true },
    { de: `Lesetipp: Folge im Fließbild dem Kältemittel vom Verdichter aus und benenne jedes Bauteil, an dem du vorbeikommst.`, en: `Reading tip: follow the refrigerant from the compressor through the diagram and name every component you pass.`, own: true }
   ],
   widget: `ri`,
   quiz: [
    { q: { de: `Wozu dient DIN EN 1861?`, en: `What is DIN EN 1861 for?` },
      o: [{ de: `Sie legt Symbole und Zeichenregeln für Fließbilder von Kälteanlagen fest.`, en: `It defines symbols and drawing rules for refrigeration system diagrams.` }, { de: `Sie legt Füllmengen fest.`, en: `It defines refrigerant charges.` }, { de: `Sie regelt Prüfungstermine.`, en: `It sets exam dates.` }],
      a: 0, why: { de: `DIN EN 1861 regelt Systemfließbilder und RI-Fließbilder für Kälteanlagen und Wärmepumpen – also Symbole und Gestaltung.`, en: `DIN EN 1861 covers system flow diagrams and P&I diagrams for refrigeration systems and heat pumps – i.e. symbols and layout.` }, src: [`din`] },
    { q: { de: `Du verfolgst im Fließbild das Kältemittel ab dem Verflüssiger. Welches Hauptbauteil folgt?`, en: `You follow the refrigerant in the diagram from the condenser. Which main component comes next?` },
      o: [{ de: `Verdichter`, en: `Compressor` }, { de: `Expansionsorgan`, en: `Expansion device` }, { de: `Verdampfer`, en: `Evaporator` }],
      a: 1, why: { de: `Nach dem Verflüssiger ist das Kältemittel flüssig unter Hochdruck – es muss im Expansionsorgan entspannt werden.`, en: `After the condenser the refrigerant is liquid at high pressure – it must be expanded in the expansion device.` }, src: [`dfh`, `ubf`] }
   ] },

 { id: `u9`, title: { de: `Messen und Funktion prüfen`, en: `Measuring and checking function` },
   rlp: { de: `LF 1: Kenngrößen messen, berechnen und Funktionen prüfen`, en: `LF 1: measuring and calculating parameters and testing functions` },
   blocks: [
    { de: `Laut Ausbildungsrahmenplan lernst du, physikalische Größen zu messen – <b>insbesondere Druck, Temperatur, Luftfeuchtigkeit und Strömungsgeschwindigkeit</b> – und Messfehler und ihre Ursachen zu erkennen.`, en: `According to the training framework plan, you learn to measure physical quantities – <b>especially pressure, temperature, humidity and flow velocity</b> – and to recognise measurement errors and their causes.`, src: [`arp`] },
    { de: `<b>Schauglas:</b> Damit sieht man, ob das flüssige Kältemittel blasenfrei ist. Es sitzt in der Flüssigkeitsleitung nahe dem Drosselorgan, denn blasenfreies Kältemittel vor dem Drosselorgan ist für dessen Funktion notwendig.`, en: `<b>Sight glass:</b> shows whether the liquid refrigerant is free of bubbles. It sits in the liquid line close to the throttling device, because bubble-free refrigerant upstream of the throttling device is necessary for it to work properly.`, src: [`sch`] },
    { de: `<b>Luftfeuchte messen:</b> z. B. mit Haarhygrometer, Psychrometer, Taupunktspiegel-Hygrometer oder elektronischen Sensoren.`, en: `<b>Measuring humidity:</b> e.g. with a hair hygrometer, psychrometer, chilled-mirror dew-point hygrometer or electronic sensors.`, src: [`luf`] },
    { de: `<b>Sicherheit:</b> Diese App ist Lernstoff, keine Arbeitsanweisung. Arbeiten am Kältekreis und an elektrischen Teilen führst du nur nach Anweisung deines Ausbilders aus. Das Befüllen mit Kältemittel ist zertifizierten Betrieben vorbehalten.`, en: `<b>Safety:</b> this app is learning material, not a work instruction. Only work on the refrigerant circuit or electrical parts as instructed by your trainer. Charging refrigerant is reserved for certified companies.`, src: [`bos`] }
   ],
   widget: null,
   quiz: [
    { q: { de: `Welche Größen nennt der Ausbildungsrahmenplan ausdrücklich zum Messen?`, en: `Which quantities does the training framework plan explicitly list for measuring?` },
      o: [{ de: `Druck, Temperatur, Luftfeuchtigkeit, Strömungsgeschwindigkeit`, en: `Pressure, temperature, humidity, flow velocity` }, { de: `Nur Spannung und Strom`, en: `Only voltage and current` }, { de: `Nur Füllmenge`, en: `Only refrigerant charge` }],
      a: 0, why: { de: `Abschnitt B, lfd. Nr. 3 b) nennt „insbesondere Druck, Temperatur, Luftfeuchtigkeit und Strömungsgeschwindigkeit“.`, en: `Section B, no. 3 b) lists "in particular pressure, temperature, humidity and flow velocity".` }, src: [`arp`] },
    { q: { de: `Wozu dient ein Schauglas in der Flüssigkeitsleitung?`, en: `What is a sight glass in the liquid line for?` },
      o: [{ de: `Zum Ablesen der Temperatur`, en: `To read the temperature` }, { de: `Zum Prüfen, ob das Kältemittel blasenfrei ist`, en: `To check whether the refrigerant is free of bubbles` }, { de: `Zum Einfüllen von Öl`, en: `To add oil` }],
      a: 1, why: { de: `Im Schauglas sieht man, ob vor dem Drosselorgan blasenfreie Flüssigkeit ankommt.`, en: `The sight glass shows whether bubble-free liquid reaches the throttling device.` }, src: [`sch`] }
   ] },

 { id: `u10`, title: { de: `Einfache Störungen – Fallbeispiele`, en: `Simple faults – case studies` },
   rlp: { de: `LF 1: Funktionen prüfen und Fehler eingrenzen`, en: `LF 1: testing functions and locating faults` },
   blocks: [
    { de: `Die folgenden Fälle sind <b>eigene Lernbeispiele</b>. Ursachen und Symptome stammen aus der angegebenen Herstellerquelle für Klimageräte. Überlege zuerst selbst, dann tippe auf „Auflösung“.`, en: `The following cases are <b>own learning examples</b>. Causes and symptoms are taken from the cited manufacturer source on AC units. Think first, then tap "Solution".`, src: [`bos`], own: true }
   ],
   cases: [
    { t: { de: `Fall 1: Aus dem Innengerät kommt kaum Luft, die Kühlung ist schwach.`, en: `Case 1: hardly any air comes out of the indoor unit; cooling is weak.` },
      s: { de: `Mögliche Ursache laut Quelle: verschmutzter Luftfilter oder blockierte Luftein-/-auslässe. Maßnahme: Filter nach Anleitung reinigen oder ersetzen, Hindernisse entfernen.`, en: `Possible cause according to the source: dirty air filter or blocked air inlets/outlets. Action: clean or replace the filter as per the manual, remove obstructions.` } },
    { t: { de: `Fall 2: Die Leistung lässt nach, obwohl der Filter sauber ist.`, en: `Case 2: performance drops even though the filter is clean.` },
      s: { de: `Mögliche Ursache laut Quelle: verschmutzter Wärmeübertrager der Außeneinheit. Gründliche Reinigung macht die Fachkraft.`, en: `Possible cause according to the source: dirty heat exchanger in the outdoor unit. Thorough cleaning is done by a specialist.` } },
    { t: { de: `Fall 3: Die Kühlung lässt stetig nach, an Leitungen oder Innengerät bildet sich Eis.`, en: `Case 3: cooling keeps getting weaker; ice forms on pipes or the indoor unit.` },
      s: { de: `Mögliche Ursache laut Quelle: Kältemittelmangel durch ein Leck (oder blockierter Luftstrom). Wichtig: Erst das Leck finden und beheben, dann befüllen – und das nur durch einen zertifizierten Betrieb.`, en: `Possible cause according to the source: refrigerant shortage due to a leak (or blocked airflow). Important: find and fix the leak first, then recharge – and only by a certified company.` } }
   ],
   widget: `cases`,
   quiz: [
    { q: { de: `Kältemittelmangel durch ein Leck: Was kommt zuerst?`, en: `Refrigerant shortage due to a leak: what comes first?` },
      o: [{ de: `Sofort nachfüllen`, en: `Recharge immediately` }, { de: `Leck orten und beheben`, en: `Find and fix the leak` }, { de: `Filter tauschen`, en: `Replace the filter` }],
      a: 1, why: { de: `Laut Quelle muss das Leck erst geortet und behoben werden, bevor die Anlage befüllt werden darf.`, en: `According to the source, the leak must be found and fixed before the system may be recharged.` }, src: [`bos`] },
    { q: { de: `Schwacher Luftstrom aus dem Innengerät – was prüfst du als Erstes?`, en: `Weak airflow from the indoor unit – what do you check first?` },
      o: [{ de: `Luftfilter und freie Luftwege`, en: `Air filter and clear air paths` }, { de: `Die Kältemittelfüllung`, en: `The refrigerant charge` }, { de: `Den Verdichter tauschen`, en: `Replace the compressor` }],
      a: 0, why: { de: `Ein verschmutzter Filter oder blockierte Ein- und Auslässe sind laut Quelle typische, einfach zu prüfende Ursachen.`, en: `A dirty filter or blocked inlets and outlets are typical, easy-to-check causes according to the source.` }, src: [`bos`] }
   ] }
];

/* Schnell nachschlagen */
KC.TERMS = [
 { k: [`Verdichter`, `Kompressor`, `Compressor`], s: { de: `Saugt gasförmiges Kältemittel an und verdichtet es; Druck und Siedetemperatur steigen.`, en: `Draws in gaseous refrigerant and compresses it; pressure and boiling temperature rise.` }, d: { de: `Er ist das angetriebene Bauteil des Kreislaufs. Hinter ihm beginnt die Hochdruckseite.`, en: `It is the driven component of the circuit. The high-pressure side begins after it.` }, src: [`dfh`, `ubf`] },
 { k: [`Verflüssiger`, `Kondensator`, `Condenser`], s: { de: `Hier kondensiert das Kältemittel und gibt Wärme an die Umgebung ab.`, en: `Here the refrigerant condenses and releases heat to the surroundings.` }, d: { de: `Danach ist es flüssig und steht noch unter Hochdruck.`, en: `Afterwards it is liquid and still at high pressure.` }, src: [`dfh`, `ubf`] },
 { k: [`Expansionsorgan`, `Drosselorgan`, `Expansionsventil`, `Kapillarrohr`, `Expansion device`, `Expansion valve`, `Capillary tube`], s: { de: `Entspannt das flüssige Kältemittel; Druck und Siedetemperatur sinken.`, en: `Expands the liquid refrigerant; pressure and boiling temperature drop.` }, d: { de: `Bauformen z. B. Expansionsventil oder Kapillarrohr. Ein Teil des Kältemittels verdampft dabei schon. Hier beginnt die Niederdruckseite.`, en: `Types include expansion valves and capillary tubes. Part of the refrigerant already evaporates. The low-pressure side begins here.` }, src: [`dfh`, `bim`] },
 { k: [`Verdampfer`, `Evaporator`], s: { de: `Hier verdampft das Kältemittel bei niedriger Temperatur und nimmt Wärme aus dem Kühlraum auf.`, en: `Here the refrigerant evaporates at low temperature and absorbs heat from the cold room.` }, d: { de: `Danach strömt es als Gas mit niedrigem Druck zurück zum Verdichter.`, en: `It then flows back to the compressor as a low-pressure gas.` }, src: [`dfh`, `ubf`] },
 { k: [`Hochdruckseite`, `High-pressure side`], s: { de: `Teil des Kreislaufs vom Verdichteraustritt bis zum Expansionsorgan.`, en: `Part of the circuit from the compressor outlet to the expansion device.` }, d: { de: `Gegenstück: Niederdruckseite.`, en: `Counterpart: low-pressure side.` }, src: [`dfh`, `kkm`] },
 { k: [`Niederdruckseite`, `Low-pressure side`], s: { de: `Teil des Kreislaufs vom Expansionsorgan bis zum Verdichtereintritt.`, en: `Part of the circuit from the expansion device to the compressor inlet.` }, d: { de: `Hier liegt der Verdampfer.`, en: `The evaporator is located here.` }, src: [`dfh`, `kkm`] },
 { k: [`Kältemittel`, `Refrigerant`], s: { de: `Arbeitsmedium, das im Kältekreis Wärme aufnimmt und abgibt.`, en: `Working fluid that absorbs and releases heat in the refrigeration circuit.` }, d: { de: `Mit Energiezufuhr (meist durch Verdichtung) kann es Wärme vom Kalten zum Warmen transportieren. Bezeichnung mit R-Nummer.`, en: `With energy input (usually compression) it can move heat from cold to warm. Named with an R number.` }, src: [`kmi`] },
 { k: [`R-Nummer`, `R-717`, `R-744`, `R number`], s: { de: `Bezeichnung von Kältemitteln, „R“ für „Refrigerant“.`, en: `Designation of refrigerants, "R" for "refrigerant".` }, d: { de: `Beispiele: R-717 = Ammoniak, R-744 = CO₂. Anorganische Stoffe beginnen mit 7.`, en: `Examples: R-717 = ammonia, R-744 = CO₂. Inorganic substances start with 7.` }, src: [`kmi`] },
 { k: [`Sicherheitsgruppe`, `A1`, `A2L`, `A3`, `B1`, `Safety group`], s: { de: `Einteilung nach Giftigkeit (A/B) und Brennbarkeit (1, 2L, 2, 3).`, en: `Classification by toxicity (A/B) and flammability (1, 2L, 2, 3).` }, d: { de: `A = geringere, B = größere Giftigkeit. 1 = keine Flammenausbreitung, 2L = geringe, 2 = geringere, 3 = größere Brennbarkeit (EN 378 / ISO 817).`, en: `A = lower, B = higher toxicity. 1 = no flame propagation, 2L = low, 2 = lower, 3 = higher flammability (EN 378 / ISO 817).` }, src: [`kmi`, `da2`] },
 { k: [`GWP`, `Treibhauspotenzial`, `Global warming potential`], s: { de: `Maß für den Beitrag eines Stoffes zum Treibhauseffekt; CO₂ = 1.`, en: `Measure of a substance's contribution to the greenhouse effect; CO₂ = 1.` }, d: { de: `Natürliche Kältemittel wie Ammoniak, CO₂ und Kohlenwasserstoffe haben ein sehr geringes oder kein GWP.`, en: `Natural refrigerants such as ammonia, CO₂ and hydrocarbons have a very low or zero GWP.` }, src: [`kmi`] },
 { k: [`F-Gase-Verordnung`, `2024/573`, `F-gas regulation`], s: { de: `EU-Verordnung (EU) 2024/573 über fluorierte Treibhausgase.`, en: `EU Regulation (EU) 2024/573 on fluorinated greenhouse gases.` }, d: { de: `Sie hat am 11.03.2024 die Verordnung (EU) Nr. 517/2014 abgelöst. Rechtsstand zeitabhängig – Prüfdatum beachten.`, en: `It replaced Regulation (EU) No 517/2014 on 11 March 2024. Legal status changes over time – note the check date.` }, src: [`fgv`, `eur`], time: true },
 { k: [`Druck`, `Pascal`, `bar`, `Pressure`], s: { de: `Kraft pro Fläche: p = F / A. 1 bar = 100 000 Pa.`, en: `Force per area: p = F / A. 1 bar = 100,000 Pa.` }, d: { de: `SI-Einheit Pascal (1 Pa = 1 N/m²). Normaldruck der Atmosphäre: 101,325 kPa ≈ 1,013 bar.`, en: `SI unit pascal (1 Pa = 1 N/m²). Standard atmospheric pressure: 101.325 kPa ≈ 1.013 bar.` }, src: [`drk`] },
 { k: [`Absolutdruck`, `Absolute pressure`], s: { de: `Druck gemessen gegenüber dem Vakuum.`, en: `Pressure measured against a vacuum.` }, d: { de: `Absolutdruck = Überdruck + Luftdruck. Beispiel: 2 bar Überdruck bei 1 bar Luftdruck = 3 bar absolut.`, en: `Absolute pressure = gauge pressure + air pressure. Example: 2 bar gauge at 1 bar air pressure = 3 bar absolute.` }, src: [`drk`] },
 { k: [`Überdruck`, `Gauge pressure`], s: { de: `Druck gemessen gegenüber dem Luftdruck der Umgebung.`, en: `Pressure measured against the surrounding air pressure.` }, d: { de: `Er kann auch negativ sein (früher „Unterdruck“).`, en: `It can also be negative (formerly called "vacuum" or "negative pressure").` }, src: [`ued`, `drk`] },
 { k: [`Kelvin`, `Temperatur`, `Temperature`], s: { de: `0 °C = 273,15 K.`, en: `0 °C = 273.15 K.` }, d: { de: `Die Kelvin-Skala ist gegenüber Celsius um 273,15 verschoben.`, en: `The kelvin scale is shifted by 273.15 relative to Celsius.` }, src: [`kel`] },
 { k: [`Temperaturdifferenz`, `ΔT`, `Temperature difference`], s: { de: `Wird in Kelvin angegeben; Zahlenwert in K und °C gleich.`, en: `Stated in kelvin; same numerical value in K and °C.` }, d: { de: `Beispiel: von 20 °C auf 25 °C = 5 K.`, en: `Example: from 20 °C to 25 °C = 5 K.` }, src: [`kel`] },
 { k: [`Spezifische Wärmekapazität`, `Wärmemenge`, `Specific heat capacity`, `Heat`], s: { de: `Q = c · m · ΔT; Wasser: c ≈ 4,2 kJ/(kg·K).`, en: `Q = c · m · ΔT; water: c ≈ 4.2 kJ/(kg·K).` }, d: { de: `c ist ein Stoffwert und beschreibt, wie viel Wärme ein Stoff pro kg und Kelvin speichert.`, en: `c is a material property describing how much heat a substance stores per kg and kelvin.` }, src: [`cwk`] },
 { k: [`Sensible Wärme`, `Fühlbare Wärme`, `Sensible heat`], s: { de: `Wärme, die die Temperatur eines Stoffes verändert.`, en: `Heat that changes the temperature of a substance.` }, d: { de: `Gegenstück: latente Wärme.`, en: `Counterpart: latent heat.` }, src: [`lat`] },
 { k: [`Latente Wärme`, `Verdampfungswärme`, `Latent heat`], s: { de: `Wärme, die den Aggregatzustand ändert, ohne die Temperatur zu ändern.`, en: `Heat that changes the state of matter without changing the temperature.` }, d: { de: `Beispiel: Siedendes Wasser wird trotz Energiezufuhr nicht heißer, es verdampft. Beim Kondensieren wird die Energie wieder frei.`, en: `Example: boiling water gets no hotter despite energy input – it evaporates. Condensing releases the energy again.` }, src: [`lat`] },
 { k: [`Leistung`, `Watt`, `Power`], s: { de: `Energie pro Zeit: P = W / t; 1 W = 1 J/s.`, en: `Energy per time: P = W / t; 1 W = 1 J/s.` }, d: { de: `Elektrisch bei Gleichgrößen: P = U · I. Aufgenommene und abgegebene Leistung unterscheiden sich durch den Wirkungsgrad.`, en: `Electrical, for constant quantities: P = U · I. Input and output power differ by efficiency.` }, src: [`lei`] },
 { k: [`Aggregatzustand`, `Verdampfen`, `Kondensieren`, `State of matter`, `Evaporation`, `Condensation`], s: { de: `Fest, flüssig, gasförmig – mit Übergängen wie Verdampfen und Kondensieren.`, en: `Solid, liquid, gas – with transitions such as evaporating and condensing.` }, d: { de: `Die Siedetemperatur gehört immer zu einem bestimmten Druck.`, en: `A boiling temperature always belongs to a specific pressure.` }, src: [`agg`] },
 { k: [`Relative Luftfeuchte`, `Luftfeuchtigkeit`, `Relative humidity`, `φ`], s: { de: `Wasserdampfgehalt im Vergleich zum Maximum bei dieser Temperatur, in %.`, en: `Water vapour content compared with the maximum at that temperature, in %.` }, d: { de: `Bei 100 % ist die Luft gesättigt. Wird Luft erwärmt, sinkt die relative Feuchte.`, en: `At 100 % the air is saturated. When air is warmed, relative humidity drops.` }, src: [`luf`] },
 { k: [`Absolute Luftfeuchte`, `Absolute humidity`], s: { de: `Wasserdampfmasse pro Luftvolumen, meist in g/m³.`, en: `Mass of water vapour per volume of air, usually in g/m³.` }, d: { de: `Sättigung etwa 9,4 g/m³ bei 10 °C und 30,4 g/m³ bei 30 °C.`, en: `Saturation about 9.4 g/m³ at 10 °C and 30.4 g/m³ at 30 °C.` }, src: [`luf`] },
 { k: [`Taupunkt`, `Dew point`], s: { de: `Temperatur, bei der die Luft gesättigt ist (100 % relative Feuchte).`, en: `Temperature at which the air is saturated (100 % relative humidity).` }, d: { de: `Flächen unter dem Taupunkt der Luft werden feucht – wichtig für die Dämmung kalter Leitungen.`, en: `Surfaces below the air's dew point get wet – important for insulating cold pipes.` }, src: [`tau`, `arp`] },
 { k: [`Behaglichkeit`, `Thermal comfort`, `Comfort`], s: { de: `Wohlbefinden im Raumklima.`, en: `Feeling comfortable in the indoor climate.` }, d: { de: `Einflussgrößen: Lufttemperatur, Strahlungstemperatur, Luftfeuchte, Luftgeschwindigkeit, Aktivität, Kleidung. Norm: DIN EN ISO 7730.`, en: `Factors: air temperature, radiant temperature, humidity, air velocity, activity, clothing. Standard: DIN EN ISO 7730.` }, src: [`beh`] },
 { k: [`Hygrometer`, `Psychrometer`, `Humidity meter`], s: { de: `Messgeräte für die Luftfeuchte.`, en: `Instruments for measuring humidity.` }, d: { de: `Bauarten: Haarhygrometer, Psychrometer, Taupunktspiegel-Hygrometer, elektronische Sensoren.`, en: `Types: hair hygrometer, psychrometer, chilled-mirror hygrometer, electronic sensors.` }, src: [`luf`] },
 { k: [`RI-Fließbild`, `Fließbild`, `P&ID`, `P&I diagram`, `DIN EN 1861`], s: { de: `Zeichnung, die Aufbau und Funktion einer Anlage mit Symbolen zeigt.`, en: `Drawing that shows a system's layout and function with symbols.` }, d: { de: `Für Kälteanlagen und Wärmepumpen: DIN EN 1861 (Symbole und Gestaltung).`, en: `For refrigeration systems and heat pumps: DIN EN 1861 (symbols and layout).` }, src: [`din`] },
 { k: [`Schauglas`, `Sight glass`], s: { de: `Zeigt, ob das flüssige Kältemittel blasenfrei ist.`, en: `Shows whether the liquid refrigerant is free of bubbles.` }, d: { de: `Sitzt in der Flüssigkeitsleitung nahe dem Drosselorgan.`, en: `Located in the liquid line close to the throttling device.` }, src: [`sch`] }
];
