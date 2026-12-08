/* KälteCoach – Themen-Zuordnung: Jede Frage bekommt automatisch ein Themengebiet,
   das über der Frage angezeigt wird („LF 3 · Elektro-Grundlagen“).
   Zuordnung über Stichwörter in Frage, richtiger Antwort und Erklärung; das Thema mit den meisten Treffern gewinnt,
   bei Gleichstand das weiter oben stehende. Ohne Treffer: Kurzname des Lernfelds. */
(() => {
 const T = [
  [`Kältemittel & F-Gase`, /kältemittel(?!kreislauf|sammler|leitung|flasche)|\bR ?-?\d{2,4}[A-Z]?\b|R744|ammoniak|NH₃|propan|\bGWP\b|\bODP\b|F-Gas|CO₂-Äquivalent|treibhaus|ozon|sicherheitsgruppe|brennbar|\bA2L\b|zeotrop|glide|HFO|HFKW|kohlenwasserstoff/i],
  [`Dichtheit & Umweltrecht`, /dichtheit|\bleck|leckage|sachkunde|zertifikat|chemikalien-klimaschutz|aufzeichnung|rückgewinn|recycling|entsorg|altöl|abpump/i],
  [`Überhitzung & Unterkühlung`, /überhitz|unterkühl/i],
  [`Verdichter`, /verdichter|verdichtung|kompressor|kolben|scroll|hubraum|liefergrad|ölsumpf|kurbelwanne|flüssigkeitsschlag/i],
  [`Expansionsventile & Regler`, /expansionsventil|einspritz|drossel|kapillar|\bTEV\b|\bEEV\b|schwimmer|druckregler|startregler|\bKV[LPR]\b/i],
  [`Wärmeübertrager & Bauteile`, /wärme(?:aus|über)trager|lamellen|plattenwärme|rohrbündel|filtertrockner|schauglas|sammler|ölabscheider|magnetventil|rückschlag|abtau|vereis|fouling/i],
  [`Wärmepumpe`, /wärmepumpe|jahresarbeitszahl|\bJAZ\b|erdsonde|\bsole\b/i],
  [`Löten & Fügen`, /löt|\blot\b|flussmittel|formier|schweiß|kleben|fügen|schraubverbind/i],
  [`Werkstoffe & Fertigung`, /werkstoff|kupfer|stahl|alumin|messing|dichte\b|patina|korrosion|gewinde|kernloch|bohr|feile|säge|messschieber|toleranz|passung|umform/i],
  [`Rohrleitungen & Dämmung`, /rohr|bördel|pressfitting|biege|dämm|dampfbremse|reynolds|druckverlust|strömung|volumenstrom/i],
  [`Technisches Zeichnen`, /\bzeichnung|maßstab|ansicht|stückliste|skizze|RI-Fließbild|RI-Symbol|schaltzeichen|bemaßung/i],
  [`Elektrische Schutzmaßnahmen`, /schutzleiter|\bRCD\b|FI-|fehlerstrom|LS-Schalter|leitungsschutz|überlast|kurzschluss|sicherheitsregel|potential|erdung|schutzklasse|schutzart|\bIP\d|VDE|DGUV|isolationswiderstand|erstprüfung|berühr/i],
  [`Motoren & Antriebe`, /motor|anlauf|\bstern|dreieck|dahlander|drehfeld|drehstrom|frequenzumrichter|\bFU\b|wicklung|schlupf|typenschild|phasenschieber|betriebskondensator|isolierstoffklasse/i],
  [`Steuerungen & Schütze`, /schütz|relais|selbsthaltung|verriegel|\bSPS\b|logik|schaltplan|stromlaufplan|taster/i],
  [`Regelungstechnik & Sensoren`, /regler|regelung|regelgröße|führungsgröße|stellgröße|hysterese|P-Regler|\bPI\b|\bPID\b|zweipunkt|dreipunkt|fühler|sensor|\bNTC\b|\bPTC\b|pt ?100|thermostat|pressostat|druckschalter|druckwächter/i],
  [`Inbetriebnahme & Wartung`, /inbetriebnahme|evakuier|vakuumpumpe|befüll|füllmenge|stickstoff|wartung|instandhalt|instandsetz|inspektion|störung|fehlersuche|reparatur|abdrück|ersetz/i],
  [`Planung & Kühllast`, /kühllast|wärmelast|auslegung|planung|kühlraum|kühlstelle|EN 378|aufstellung|maschinenraum|wirtschaftlich|kosten/i],
  [`Arbeitssicherheit`, /\bPSA\b|schutzbrille|handschuh|erste hilfe|gefährdung|arbeitsschutz|betrsichv|CO₂-Konzentration|atemluft|erstick/i],
  [`Luft & Klimatechnik`, /luft|feucht|behaglich|taupunkt|klima|lüftung|kanal|filterklasse|\bVRF\b|split|ventilator|rückwärm|raumklima/i],
  [`Kältekreislauf`, /kreislauf|kältekreis|kaskade|verdampfer|verflüssiger|hochdruck|niederdruck|saugleitung|druckleitung|flüssigkeitsleitung|absorber|kälteleistung|leistungszahl|\bCOP\b|\bEER\b/i],
  [`Wärmelehre`, /wärme(?!pumpe|übertrager|austauscher)|enthalpie|latent|sensib|spezifische|\bkJ\b|konvektion|strahlung|log ?p-h|h-x|thermodynamik|aggregat|schmelz|U-Wert|wärmedurchgang/i],
  [`Druck & Temperatur`, /druck|\bbar\b|pascal|manometer|absolut|überdruck|kelvin|celsius|temperatur|thermometer|siede|vakuum/i],
  [`Elektro-Grundlagen`, /spannung|(?<![a-zäöü])strom(?!ung)|widerstand|\bohm|leistung(?!szahl)|reihenschaltung|parallelschaltung|kirchhoff|maschenregel|wechselstrom|gleichstrom|kondensator|spule|induktiv|kapazit|blindleistung|transformator|trafo|multimeter/i],
 ];
 const SHORT = { 1: `Anlagen analysieren`, 2: `Bauteile herstellen`, 3: `Elektro prüfen`, 4: `Elektroinstallation`, 5: `Warten`, 6: `Anlage planen`, 7: `Rohre & Kanäle`, 8: `Wechselstromantriebe`, 9: `Steuerungen`, 10: `Inbetriebnahme`, 11: `Wärmeübertrager & Drosseln`, 12: `Verdichter`, 13: `Drehstrom`, 14: `Elektronische Regelung`, 15: `Klimaanlagen`, 16: `Kälteanlagen bauen`, 17: `Instandhalten & Entsorgen` };
 const txt = x => x == null ? `` : typeof x === `string` ? x : Array.isArray(x) ? x.map(txt).join(` `) : (x.de || ``);
 KC.themeOf = q => {
  if (!q || q.th) return q && q.th;
  const ok = q.ok ? txt(q.ok) : q.o ? txt(q.o[q.a || 0]) : ``;
  const s = `${txt(q.q)} ${txt(q.q)} ${txt(q.q)} ${ok} ${txt(q.why)}`;
  let best = null, bs = 0;
  T.forEach(([name, re]) => { const m = s.match(new RegExp(re.source, `gi`)); const n = m ? m.length : 0; if (n > bs) { bs = n; best = name; } });
  return (q.th = best || SHORT[q.lf] || ``);
 };
 KC.LFSHORT = SHORT;
})();
