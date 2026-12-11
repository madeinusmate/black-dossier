export interface ArchiveEntry {
  id: string;
  title: string;
  era: string;
  category: 'Historical Event' | 'Location' | 'Equipment & Tech' | 'Organization';
  classification: 'DOCUMENTED HISTORY' | 'FICTIONAL OPERATION CONTEXT';
  unlockedByDefault?: boolean;
  summary: string;
  body: string;
  fictionalClarification: string;
}

export const HISTORICAL_ARCHIVE: ArchiveEntry[] = [
  {
    id: 'arch_cold_war_overview',
    title: 'The Early Cold War Intelligence Confrontation (1947–1960)',
    era: '1947–1960',
    category: 'Historical Event',
    classification: 'DOCUMENTED HISTORY',
    unlockedByDefault: true,
    summary: 'How covert intelligence services replaced conventional battlefields across Europe, Asia, and the Arctic.',
    body: 'Following World War II, Western agencies including the CIA (founded 1947) and Britain’s MI6 confronted Soviet state security (MGB/KGB) and Warsaw Pact military intelligence (GRU) in a global shadow conflict. Operations centered on signals interception, agent exfiltration, courier networks, and technical reconnaissance rather than open military clashes.',
    fictionalClarification: 'Documented historical context. The Western special-operations directorate depicted in BLACK DOSSIER is a fictional composite inspired by post-war Allied covert branches.',
  },
  {
    id: 'arch_berlin_1952',
    title: 'Divided Berlin: The Espionage Capital (1952)',
    era: '1952',
    category: 'Location',
    classification: 'DOCUMENTED HISTORY',
    summary: 'Before the 1961 Wall, Berlin’s four-power sectors formed a porous frontier for covert operations.',
    body: 'In 1952, citizens and intelligence couriers could still cross between East and West Berlin via S-Bahn lines and street checkpoints, making the city the epicenter of Cold War intelligence gathering. Both blocs ran safehouses, interrogation centers, and clandestine telephone taps across the divided metropolis.',
    fictionalClarification: 'Historical setting is documented. Operation IRON VEIL, Agent Kestrel, and the Lichtenberg facility layout are fictional.',
  },
  {
    id: 'arch_stasi_early',
    title: 'Ministry for State Security (MfS / Stasi) — Early Formation',
    era: '1950–1955',
    category: 'Organization',
    classification: 'DOCUMENTED HISTORY',
    summary: 'East Germany’s internal and foreign intelligence apparatus founded in February 1950.',
    body: 'Established in East Berlin under Soviet MGB supervision, the Ministerium für Staatssicherheit rapidly expanded surveillance, detention facilities, and counter-espionage patrols throughout Lichtenberg and surrounding districts.',
    fictionalClarification: 'Documented organization. Named officers in Mission 1 (e.g., Hauptmann Richter) are fictional characters.',
  },
  {
    id: 'arch_welrod',
    title: 'Integrally Suppressed Covert Firearms (Welrod & De Lisle)',
    era: '1943–1959',
    category: 'Equipment & Tech',
    classification: 'DOCUMENTED HISTORY',
    summary: 'Bolt-action suppressed pistols and carbines prized for near-silent clandestine operations.',
    body: 'Developed by Britain’s Station IX for SOE operatives and retained into early Cold War covert stockpiles, the Welrod Mk II pistol and De Lisle carbine used baffled integral suppressors and manual bolt cycling to eliminate mechanical action noise.',
    fictionalClarification: 'Documented historical hardware adapted for gameplay balance.',
  },
  {
    id: 'arch_hong_kong_1956',
    title: 'Hong Kong as a Cold War Listening Post (1955–1957)',
    era: '1955–1957',
    category: 'Location',
    classification: 'DOCUMENTED HISTORY',
    summary: 'Commercial wharves, embargoes, and clandestine signals monitoring across Victoria Harbour.',
    body: 'During the 1950s, Hong Kong sat at the intersection of British colonial administration, maritime commerce, and East Asian geopolitical rivalries. Western and Eastern intelligence networks monitored shipping manifests, contraband embargo routes, and regional radio traffic from Kowloon and Hong Kong Island.',
    fictionalClarification: 'Historical context is documented. The "Jade Syndicate" network and Operation JADE HARBOUR are entirely fictional.',
  },
  {
    id: 'arch_signals_intel',
    title: 'VHF Field Transceivers & Direction Finding',
    era: '1950s',
    category: 'Equipment & Tech',
    classification: 'DOCUMENTED HISTORY',
    summary: 'How portable radio sets transformed covert coordination — and created interception vulnerabilities.',
    body: 'Cold War security forces relied on VHF and HF tactical radios to summon reinforcements across facilities. Conversely, signals specialists could intercept unencrypted patrol schedules, jam carrier frequencies, or inject spoofed traffic to divert patrols.',
    fictionalClarification: 'Documented technical principles simplified for real-time tactical gameplay.',
  },
  {
    id: 'arch_sbs_frogmen',
    title: 'Cold War Combat Divers & Limpet Sabotage',
    era: '1945–1960',
    category: 'Equipment & Tech',
    classification: 'DOCUMENTED HISTORY',
    summary: 'Closed-circuit oxygen rebreathers and magnetic limpet charges used in harbour infiltration.',
    body: 'Special Boat Service and naval frogmen utilized closed-circuit rebreathers that left no surface bubbles, enabling covert entry into guarded commercial harbours under darkness.',
    fictionalClarification: 'Documented military lineage; Marine operative Arthur Hollis is fictional.',
  },
  {
    id: 'arch_arctic_1959',
    title: 'The Polar Frontier: Early-Warning Radar & SIGINT',
    era: '1957–1960',
    category: 'Historical Event',
    classification: 'DOCUMENTED HISTORY',
    summary: 'Why the Arctic Circle became the frontline of strategic air and signals warning.',
    body: 'Because the shortest flight path between North America and the Soviet Union crossed the North Pole, both superpowers constructed remote polar radar chains and electronic intelligence listening posts along the Arctic coastline and Barents Sea.',
    fictionalClarification: 'Strategic history is documented. Severny Polar Station, Dr. Orlov, and Operation WHITE SIGNAL are fictional.',
  },
  {
    id: 'arch_polar_radar',
    title: 'Over-the-Horizon & Polar Telemetry Installations',
    era: 'Late 1950s',
    category: 'Equipment & Tech',
    classification: 'DOCUMENTED HISTORY',
    summary: 'High-power radar domes and magnetic-tape SIGINT arrays operating in sub-zero isolation.',
    body: 'Remote Arctic installations required dedicated diesel power plants, fuel reserves, heated command blocks, and radomes protecting rotating radar dishes from extreme polar winds.',
    fictionalClarification: 'Documented engineering realities; exact Severny layout is designed as a tactical puzzle.',
  },
  {
    id: 'arch_cold_war_spetsnaz',
    title: 'Soviet Garrison Security & Special Guard Units',
    era: '1950s',
    category: 'Organization',
    classification: 'DOCUMENTED HISTORY',
    summary: 'Layered perimeter security combining watchtowers, dog patrols, radio teams, and quick-reaction troops.',
    body: 'High-value Soviet strategic sites employed strict zone compartmentalization, dog-handler perimeter sweeps, and rapid-reaction guard platoons alerted via facility radio networks.',
    fictionalClarification: 'Documented security doctrine; Major Volkov and Severny unit designations are fictional.',
  },
];
