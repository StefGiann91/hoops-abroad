// Club catalog: our own editorial data. Colours are approximations of club colours,
// used for our drawn badges. They are not official crests or logos.
// EuroLeague titles count the European Champions Cup / EuroLeague, through the 2025 season.

export type Tag = "Contender" | "Atmosphere" | "Rivalry" | "History" | "Development" | "Offense" | "New money";

export type Club = {
  slug: string;
  lat: number;
  lon: number;
  elCode: string; // the club's code in EuroLeague data feeds, when known
  name: string;
  short: string; // three-letter code for badges and scoreboards
  city: string;
  country: string;
  league: string; // domestic league
  colors: [string, string]; // [main, trim]
  tags: Tag[];
  blurb: string;
  story: string[];
  titles: number[]; // EuroLeague / European Cup titles
  rivals: string[]; // slugs
  nba: string[]; // players with NBA careers who played for the club
  aliases: string[]; // lower-case names a data feed might use
};

export const CLUBS: Club[] = [
  {
    slug: "real-madrid", lat: 40.4168, lon: -3.7038, elCode: "MAD", name: "Real Madrid", short: "RMB", city: "Madrid", country: "Spain", league: "Liga ACB",
    colors: ["#ffffff", "#5b2a86"], tags: ["Contender", "History", "Rivalry", "Development"],
    blurb: "The most decorated club in European basketball, and Luka Dončić's first professional home.",
    story: [
      "Real Madrid has won more European titles than any other club, from the early years of the European Cup in the 1960s to the modern Final Four era.",
      "Its youth system turned a teenage Luka Dončić into the EuroLeague's MVP before the NBA draft. Expect a deep roster, a demanding crowd and a title run nearly every season.",
    ],
    titles: [1964, 1965, 1967, 1968, 1974, 1978, 1980, 1995, 2015, 2018, 2023],
    rivals: ["barcelona"], nba: ["Luka Dončić", "Arvydas Sabonis", "Facundo Campazzo", "Rudy Fernández"],
    aliases: ["real madrid", "real madrid baloncesto"],
  },
  {
    slug: "barcelona", lat: 41.3874, lon: 2.1686, elCode: "BAR", name: "FC Barcelona", short: "BAR", city: "Barcelona", country: "Spain", league: "Liga ACB",
    colors: ["#a50044", "#004d98"], tags: ["History", "Rivalry", "Development"],
    blurb: "Real Madrid's great rival on the court as well as the pitch, and Pau Gasol's first club.",
    story: [
      "Barça basketball lives in the shadow of the football club and plays as if it resents it. Its academy has produced NBA players for decades.",
      "Games against Real Madrid, El Clásico, are the biggest regular-season games in Spain.",
    ],
    titles: [2003, 2010],
    rivals: ["real-madrid"], nba: ["Pau Gasol", "Juan Carlos Navarro", "Ricky Rubio", "Nikola Mirotić"],
    aliases: ["barcelona", "fc barcelona", "barca", "barça"],
  },
  {
    slug: "baskonia", lat: 42.8467, lon: -2.6716, elCode: "BAS", name: "Baskonia", short: "BKN", city: "Vitoria-Gasteiz", country: "Spain", league: "Liga ACB",
    colors: ["#1b3c8c", "#c8102e"], tags: ["Development", "Atmosphere"],
    blurb: "A small Basque city with a big basketball habit, known for finding talent before anyone else.",
    story: [
      "Baskonia has reached several Final Fours without winning one, and has sold a long line of players on to the NBA.",
      "Its arena in Vitoria is one of the biggest in Spain for a city of its size.",
    ],
    titles: [], rivals: [], nba: ["Luis Scola", "Tiago Splitter", "Andrés Nocioni"],
    aliases: ["baskonia", "saski baskonia", "cazoo baskonia", "kosner baskonia", "baskonia vitoria-gasteiz"],
  },
  {
    slug: "valencia", lat: 39.4699, lon: -0.3763, elCode: "PAM", name: "Valencia Basket", short: "VAL", city: "Valencia", country: "Spain", league: "Liga ACB",
    colors: ["#f47b20", "#111111"], tags: ["Offense"],
    blurb: "Spain's third force, with a new arena and a fan base that keeps growing.",
    story: ["Valencia has won Spanish and EuroCup titles and returned to the EuroLeague as a regular. A good team to follow if you like an underdog with money behind it."],
    titles: [], rivals: [], nba: [],
    aliases: ["valencia", "valencia basket"],
  },
  {
    slug: "olympiacos", lat: 37.942, lon: 23.6465, elCode: "OLY", name: "Olympiacos", short: "OLY", city: "Piraeus", country: "Greece", league: "Greek Basket League",
    colors: ["#d0102b", "#ffffff"], tags: ["Contender", "Atmosphere", "Rivalry"],
    blurb: "One half of Greece's biggest rivalry, playing in one of the loudest arenas in Europe.",
    story: [
      "Olympiacos won back-to-back titles in 2012 and 2013 and has been a Final Four regular since.",
      "Its games against Panathinaikos, the 'derby of the eternal enemies', split a country.",
    ],
    titles: [1997, 2012, 2013],
    rivals: ["panathinaikos"], nba: ["Sasha Vezenkov", "Kostas Papanikolaou"],
    aliases: ["olympiacos", "olympiakos", "olympiacos piraeus", "olympiacos b.c."],
  },
  {
    slug: "panathinaikos", lat: 37.9838, lon: 23.7275, elCode: "PAN", name: "Panathinaikos", short: "PAO", city: "Athens", country: "Greece", league: "Greek Basket League",
    colors: ["#00843d", "#ffffff"], tags: ["Contender", "Atmosphere", "Rivalry", "History"],
    blurb: "Greek basketball royalty and a regular title challenger. The Athens derby is worth a weeknight.",
    story: [
      "Panathinaikos dominated the 2000s, winning five titles in twelve seasons, and won again in 2024.",
      "Its fans travel everywhere, and the green wall at home games is one of Europe's great sights.",
    ],
    titles: [1996, 2000, 2002, 2007, 2009, 2011, 2024],
    rivals: ["olympiacos"], nba: ["Kendrick Nunn"],
    aliases: ["panathinaikos", "panathinaikos athens", "panathinaikos aktor athens"],
  },
  {
    slug: "fenerbahce", lat: 40.99, lon: 29.03, elCode: "ULK", name: "Fenerbahçe", short: "FEN", city: "Istanbul", country: "Türkiye", league: "Basketbol Süper Ligi",
    colors: ["#f6e500", "#0b2265"], tags: ["Contender", "Atmosphere", "Rivalry"],
    blurb: "Champions in 2017 and 2025. Big budget, big crowds, big expectations.",
    story: [
      "Fenerbahçe became the first Turkish club to win the EuroLeague in 2017, at a Final Four in Istanbul, and won again in 2025.",
      "The Istanbul derby against Anadolu Efes is one of the most important games in Turkish basketball.",
    ],
    titles: [2017, 2025],
    rivals: ["anadolu-efes"], nba: ["Bogdan Bogdanović", "Jan Veselý", "Nicolò Melli"],
    aliases: ["fenerbahce", "fenerbahçe", "fenerbahce beko", "fenerbahçe beko istanbul"],
  },
  {
    slug: "anadolu-efes", lat: 41.06, lon: 28.99, elCode: "IST", name: "Anadolu Efes", short: "EFS", city: "Istanbul", country: "Türkiye", league: "Basketbol Süper Ligi",
    colors: ["#0b3c8a", "#ffffff"], tags: ["Contender", "Offense", "Rivalry"],
    blurb: "Back-to-back champions in 2021 and 2022, with some of the best guard play in Europe.",
    story: ["Efes built its title teams around a backcourt that scored at will. Watch it for pick-and-roll basketball at its sharpest."],
    titles: [2021, 2022],
    rivals: ["fenerbahce"], nba: ["Shane Larkin", "Vasilije Micić"],
    aliases: ["anadolu efes", "efes", "anadolu efes istanbul"],
  },
  {
    slug: "partizan", lat: 44.7866, lon: 20.4489, elCode: "PAR", name: "Partizan", short: "PAR", city: "Belgrade", country: "Serbia", league: "ABA League",
    colors: ["#111111", "#ffffff"], tags: ["Atmosphere", "Rivalry", "Development", "History"],
    blurb: "Famous for its Grobari fans and for developing young players. Won the 1992 title.",
    story: [
      "Partizan won the 1992 EuroLeague with a young team forced to play its home games in Spain during the Yugoslav wars.",
      "Its arena is loud, black and white, and full. The Belgrade derby against Crvena Zvezda is a must-see game.",
    ],
    titles: [1992],
    rivals: ["crvena-zvezda"], nba: ["Bogdan Bogdanović"],
    aliases: ["partizan", "partizan belgrade", "partizan mozzart bet belgrade", "kk partizan"],
  },
  {
    slug: "crvena-zvezda", lat: 44.81, lon: 20.46, elCode: "RED", name: "Crvena Zvezda", short: "CZV", city: "Belgrade", country: "Serbia", league: "ABA League",
    colors: ["#e2001a", "#ffffff"], tags: ["Atmosphere", "Rivalry"],
    blurb: "Red Star. Partizan's rival, with one of the most intense home crowds in Europe.",
    story: ["Crvena Zvezda dominates the regional ABA League more often than not. In the EuroLeague its crowd is its best player."],
    titles: [], rivals: ["partizan"], nba: ["Boban Marjanović"],
    aliases: ["crvena zvezda", "red star", "crvena zvezda meridianbet belgrade", "kk crvena zvezda"],
  },
  {
    slug: "zalgiris", lat: 54.8985, lon: 23.9036, elCode: "ZAL", name: "Žalgiris", short: "ZAL", city: "Kaunas", country: "Lithuania", league: "LKL",
    colors: ["#006a44", "#ffffff"], tags: ["Atmosphere", "History"],
    blurb: "Basketball is close to a religion in Lithuania, and Žalgiris home games are packed. Won the 1999 title.",
    story: [
      "Žalgiris was Arvydas Sabonis's club in the 1980s, when its games against CSKA Moscow carried national meaning.",
      "It won the EuroLeague in 1999 and still draws some of the biggest crowds on the continent.",
    ],
    titles: [1999], rivals: [], nba: ["Arvydas Sabonis"],
    aliases: ["zalgiris", "žalgiris", "zalgiris kaunas", "žalgiris kaunas"],
  },
  {
    slug: "maccabi-tel-aviv", lat: 32.0853, lon: 34.7818, elCode: "TEL", name: "Maccabi Tel Aviv", short: "MTA", city: "Tel Aviv", country: "Israel", league: "Israeli Premier League",
    colors: ["#ffd200", "#0033a0"], tags: ["History", "Rivalry"],
    blurb: "One of the most successful clubs in EuroLeague history, with six titles.",
    story: ["Maccabi's 1977 title made it a national symbol in Israel. It won again in 2004, 2005 and 2014."],
    titles: [1977, 1981, 2001, 2004, 2005, 2014],
    rivals: ["hapoel-tel-aviv"], nba: ["Omri Casspi", "Deni Avdija"],
    aliases: ["maccabi tel aviv", "maccabi playtika tel aviv", "maccabi rapyd tel aviv"],
  },
  {
    slug: "hapoel-tel-aviv", lat: 32.06, lon: 34.79, elCode: "HTA", name: "Hapoel Tel Aviv", short: "HTA", city: "Tel Aviv", country: "Israel", league: "Israeli Premier League",
    colors: ["#d71920", "#ffffff"], tags: ["New money", "Rivalry"],
    blurb: "Maccabi's crosstown rival, newly back among Europe's elite.",
    story: ["Hapoel arrived in the EuroLeague after winning the EuroCup in 2025, backed by heavy investment."],
    titles: [], rivals: ["maccabi-tel-aviv"], nba: [],
    aliases: ["hapoel tel aviv", "hapoel ibi tel aviv"],
  },
  {
    slug: "besiktas", lat: 41.0422, lon: 29.0083, elCode: "BES", name: "Beşiktaş", short: "BJK", city: "Istanbul", country: "Türkiye", league: "Basketbol Süper Ligi",
    colors: ["#111111", "#ffffff"], tags: ["Atmosphere", "History", "New money"],
    blurb: "One of Istanbul's great sporting names, back among Europe's elite in 2026-27.",
    story: [
      "Beşiktaş is best known abroad for football, but its basketball team has a long history and won the Turkish league and cup double in 2012.",
      "It signed Allen Iverson in 2010 and Deron Williams during the 2011 NBA lockout. Now it makes a third Istanbul club in the EuroLeague, alongside Fenerbahçe and Anadolu Efes.",
    ],
    titles: [], rivals: ["fenerbahce", "anadolu-efes"], nba: ["Allen Iverson", "Deron Williams"],
    aliases: ["besiktas", "beşiktaş", "besiktas fuzul istanbul", "besiktas istanbul"],
  },
  {
    slug: "paris", lat: 48.8566, lon: 2.3522, elCode: "PRS", name: "Paris Basketball", short: "PRS", city: "Paris", country: "France", league: "LNB Élite",
    colors: ["#111111", "#e6007e"], tags: ["Offense", "New money"],
    blurb: "A young club with an American-style, up-tempo game.",
    story: ["Founded in 2018, Paris won the EuroCup in 2024 and plays one of the fastest styles in Europe."],
    titles: [], rivals: ["asvel"], nba: [],
    aliases: ["paris", "paris basketball"],
  },
  {
    slug: "asvel", lat: 45.7719, lon: 4.8902, elCode: "ASV", name: "LDLC ASVEL", short: "ASV", city: "Lyon-Villeurbanne", country: "France", league: "LNB Élite",
    colors: ["#00843d", "#ffffff"], tags: ["Development", "History"],
    blurb: "France's most successful domestic club, owned by Tony Parker.",
    story: ["ASVEL has won more French titles than anyone and has a strong record of developing young French players."],
    titles: [], rivals: ["paris"], nba: ["Théo Maledon"],
    aliases: ["asvel", "ldlc asvel", "ldlc asvel villeurbanne", "asvel villeurbanne"],
  },
  {
    slug: "virtus-bologna", lat: 44.4949, lon: 11.3426, elCode: "VIR", name: "Virtus Bologna", short: "VIR", city: "Bologna", country: "Italy", league: "Serie A (LBA)",
    colors: ["#111111", "#ffffff"], tags: ["History", "Rivalry"],
    blurb: "Manu Ginóbili won a EuroLeague title here before he joined the Spurs.",
    story: ["Bologna calls itself 'Basket City'. Virtus won the EuroLeague in 1998 and 2001, the second with Ginóbili as Final Four MVP."],
    titles: [1998, 2001], rivals: ["olimpia-milano"], nba: ["Manu Ginóbili"],
    aliases: ["virtus bologna", "virtus segafredo bologna", "virtus olidata bologna"],
  },
  {
    slug: "olimpia-milano", lat: 45.4642, lon: 9.19, elCode: "MIL", name: "Olimpia Milano", short: "MIL", city: "Milan", country: "Italy", league: "Serie A (LBA)",
    colors: ["#c8102e", "#ffffff"], tags: ["History"],
    blurb: "Italy's most decorated club, three times champion of Europe.",
    story: ["Milano won Europe in 1966 and back-to-back in 1987 and 1988. It remains Italy's biggest budget."],
    titles: [1966, 1987, 1988], rivals: ["virtus-bologna"], nba: ["Danilo Gallinari"],
    aliases: ["olimpia milano", "ea7 emporio armani milan", "armani milano", "ax armani exchange milan"],
  },
  {
    slug: "bayern", lat: 48.1351, lon: 11.582, elCode: "MUN", name: "Bayern Munich", short: "BAY", city: "Munich", country: "Germany", league: "Basketball Bundesliga",
    colors: ["#dc052d", "#0066b2"], tags: ["New money"],
    blurb: "Germany's football giant has built a serious basketball program too.",
    story: ["Bayern has turned its basketball team into Germany's top club, with a new arena to match."],
    titles: [], rivals: [], nba: [],
    aliases: ["bayern", "bayern munich", "fc bayern munich", "fc bayern münchen"],
  },
  {
    slug: "dubai", lat: 25.2048, lon: 55.2708, elCode: "DUB", name: "Dubai Basketball", short: "DUB", city: "Dubai", country: "UAE", league: "ABA League",
    colors: ["#1d1d1b", "#c9a227"], tags: ["New money"],
    blurb: "The EuroLeague's newest frontier, outside Europe.",
    story: ["Founded in 2023, Dubai plays in the Balkan ABA League and joined the EuroLeague in 2025."],
    titles: [], rivals: [], nba: [],
    aliases: ["dubai", "dubai basketball"],
  },
];

// Official crests, as published in the EuroLeague's own club data (2026-27 season).
// The automatic sync refreshes them; these make sure every club shows its real logo from the start.
export const CRESTS: Record<string, string> = {
  "IST": "https://media-cdn.cortextech.io/1dU3kpCqReRp93/1BSdBWIjCgOCxM/a844756c-a58d-4666-93b8-48f7337bc79d.png",
  "MIL": "https://media-cdn.cortextech.io/1dU3kpCqReRp93/1BSdBWIjChWbHH/5c2f0ab6-f86a-4df0-b2f3-f9ab92f7267b.png",
  "BES": "https://media-cdn.cortextech.io/1dU3kpCqReRp93/1BSdBWIjHHNTU0/07707827-9461-400d-8acc-355150011194.png",
  "RED": "https://media-cdn.incrowdsports.com/d2eef4a8-62df-4fdd-9076-276004268515.png",
  "DUB": "https://media-cdn.incrowdsports.com/1efae090-16e2-4963-ae47-4b94f249c244.png",
  "BAR": "https://media-cdn.incrowdsports.com/35dfa503-e417-481f-963a-bdf6f013763e.png",
  "MUN": "https://media-cdn.incrowdsports.com/817b0e58-d595-4b09-ab0b-1e7cc26249ff.png",
  "ULK": "https://media-cdn.cortextech.io/1dU3kpCqReRp93/1BSdBWIjCiezrk/aa39750a-6203-49ee-a87d-edd0c6f0397d.png",
  "HTA": "https://media-cdn.incrowdsports.com/cbb1c3ad-03d5-426a-b5ef-2832a4eee484.png",
  "BAS": "https://media-cdn.cortextech.io/cbc49cb0-99ce-4462-bdb7-56983ee03cf4.png",
  "ASV": "https://media-cdn.incrowdsports.com/e33c6d1a-95ca-4dbc-b8cb-0201812104cc.png",
  "TEL": "https://media-cdn.cortextech.io/1b533342-78f5-4932-b714-a7d80b5826b5.png",
  "OLY": "https://media-cdn.incrowdsports.com/789423ac-3cdf-4b89-b11c-b458aa5f59a6.png",
  "PAN": "https://media-cdn.incrowdsports.com/e3dff28a-9ec6-4faf-9d96-ecbc68f75780.png",
  "PRS": "https://media-cdn.incrowdsports.com/a033e5b3-0de7-48a3-98d9-d9a4b9df1f39.png",
  "PAR": "https://media-cdn.incrowdsports.com/2681304e-77dd-4331-88b1-683078c0fb49.png",
  "MAD": "https://media-cdn.incrowdsports.com/371b0d9b-9250-4c09-bda7-0686cf024657.png",
  "PAM": "https://media-cdn.cortextech.io/1dU3kpCqReRp93/1BSdBWIjChWbHL/bc3e00b2-fea4-40be-a7ec-1e633129bde3.png",
  "VIR": "https://media-cdn.cortextech.io/1dU3kpCqReRp93/1BSdBWIjCiezvk/a92d4c3b-9f9c-4163-8a10-bcf8fc15893e.png",
  "ZAL": "https://media-cdn.incrowdsports.com/0aa09358-3847-4c4e-b228-3582ee4e536d.png"
};

export const TAGS: Tag[] = ["Contender", "Atmosphere", "Rivalry", "History", "Development", "Offense", "New money"];

export function clubBySlug(slug: string) {
  return CLUBS.find((c) => c.slug === slug);
}

export function matchClub(name: string | undefined | null): Club | undefined {
  if (!name) return undefined;
  const n = name.toLowerCase().trim();
  return (
    CLUBS.find((c) => c.aliases.includes(n)) ??
    CLUBS.find((c) => c.aliases.some((a) => n.includes(a) || a.includes(n)))
  );
}

// EuroLeague / European Cup champions since 2000 (2001 had two competitions).
export const CHAMPIONS: { year: number; club: string; note?: string }[] = [
  { year: 2000, club: "Panathinaikos" },
  { year: 2001, club: "Virtus Bologna", note: "EuroLeague. Maccabi Tel Aviv won the rival SuproLeague the same season." },
  { year: 2002, club: "Panathinaikos" },
  { year: 2003, club: "FC Barcelona" },
  { year: 2004, club: "Maccabi Tel Aviv" },
  { year: 2005, club: "Maccabi Tel Aviv" },
  { year: 2006, club: "CSKA Moscow" },
  { year: 2007, club: "Panathinaikos" },
  { year: 2008, club: "CSKA Moscow" },
  { year: 2009, club: "Panathinaikos" },
  { year: 2010, club: "FC Barcelona" },
  { year: 2011, club: "Panathinaikos" },
  { year: 2012, club: "Olympiacos" },
  { year: 2013, club: "Olympiacos" },
  { year: 2014, club: "Maccabi Tel Aviv" },
  { year: 2015, club: "Real Madrid" },
  { year: 2016, club: "CSKA Moscow" },
  { year: 2017, club: "Fenerbahçe" },
  { year: 2018, club: "Real Madrid" },
  { year: 2019, club: "CSKA Moscow" },
  { year: 2020, club: "No champion", note: "Season cancelled because of the COVID-19 pandemic." },
  { year: 2021, club: "Anadolu Efes" },
  { year: 2022, club: "Anadolu Efes" },
  { year: 2023, club: "Real Madrid" },
  { year: 2024, club: "Panathinaikos" },
  { year: 2025, club: "Fenerbahçe" },
];
