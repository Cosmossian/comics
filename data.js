/* All of the comic data lives here. Update this file and the site updates itself.
   Prices are US dollars before shipping, read from each shop on the date below. */
const CHECKED = '2026-12-27';

/* Short names for the links used below */
const SHOPS = {
  M: ['Midtown Comics', 'https://www.midtowncomics.com/p/'],
  T: ['Third Eye Comics', 'https://shop.thirdeyecomics.com/products/'],
  I: ['InStockTrades', 'https://www.instocktrades.com/products/'],
  S: ['InStockTrades', 'https://www.instocktrades.com/comingsoon/'],
  C: ['MyComicShop', 'https://www.mycomicshop.com/search?TID='],
  V: ['Vegas Comics', 'https://vegascomics.com/products/'],
  P: ['Planet Comics', 'https://www.planetcomicsdirect.com/collections/comic-books/products/'],
  W: ['Westfield Comics', 'https://westfieldcomics.com/comic-books/'],
  G: ['League of Comic Geeks', 'https://leagueofcomicgeeks.com/comic/']
};

/* The most anticipated new comics.
   rating = a projection out of 5 made before release, why = the reason for it
   orderBy = the last day shops can order it from the publisher (the "FOC Date" tag on Third Eye's product pages).
             Midtown takes its Pre-order button away after this day, even though the page and price stay up.
   offers = [link, price] for each shop that has the regular cover. Add 'closed' as a third value when the shop lists it
            but has no button to buy it. Use 'open' when Midtown is selling it again after orderBy, such as once it is in stores. A price on a page does not mean it can be ordered:
            - Midtown: open the search results for the title. The comic must show PRE-ORDER or ADD TO CART, not only Wishlist.
            - Third Eye: "available" must be true in /search/suggest.json for that exact cover. */
const NEW = [
  { id: 'absolute-justice-1', pub: 'DC', title: 'Absolute Justice', no: '#1 of 5', date: '2027-04-07', by: 'Jason Aaron, Juan Ferreyra',
    cover: 5.99, orderBy: '2027-01-11',
    offers: [['M:2626331-absolute-justice-1-cover-a-regular-juan-ferreyra-cover-dc-all-in/', 3.89],
      ['T:dec26cat-absolute-justice1of-5-cvr-a-juan-ferreyra1226dc0001', 5.99]], rating: 4.8,
    text: 'The first Absolute Universe event. Darkseid sends his angels after the heroes of this darker Earth, and Batman, Superman, Wonder Woman, Flash, Green Lantern and Martian Manhunter have to stand together for the first time.',
    why: 'Aaron already writes Absolute Superman, and DC says it has no tie-ins to buy.' },
  { id: 'shadow-of-the-bat-1', pub: 'DC', title: 'Batman: Shadow of the Bat', no: '#1', date: '2027-02-24', by: 'Deniz Camp, Javier Rodríguez',
    cover: 3.99, orderBy: '2027-02-01',
    offers: [['M:2626377-batman-shadow-of-the-bat-vol-2-1-cover-a-regular-javier-rodriguez-5th-color-ink-cover-dc-next-level/', 2.59],
      ['T:dec26cat-batman-shadow-of-the-bat1-cvr-a-javier-rodriguez-5th-color-ink1226dc0047', 3.99]], rating: 4.7,
    text: 'An explosion leaves people inside a quarantine zone transformed or driven mad. Batman goes in, and into the darkest parts of the human mind.',
    why: 'It reunites the Absolute Martian Manhunter team.' },
  { id: 'dying-of-the-light-1', pub: 'DC', title: 'Green Lantern: The Dying of the Light', no: '#1 of 5', date: '2027-03-03', by: 'Jason Aaron, Tirso',
    cover: 4.99, orderBy: '2027-02-08',
    offers: [['M:2635674-green-lantern-the-dying-of-the-light-1-cover-a-regular-tirso-cover/', 3.24],
      ['T:jan27cat-green-lantern-the-dying-of-the-light-1-of-5-cvr-a-tirso-mr', 4.99]], rating: 4.4,
    text: 'Twenty years from now, Hal Jordan breaks out of prison to prove his innocence with the whole universe hunting him. A mature-readers Black Label book.',
    why: 'A self-contained final-ride story from a writer who does those well.' },
  { id: 'swamp-thing-hallowed-ground-1', pub: 'DC', title: 'The Swamp Thing: Hallowed Ground', no: '#1 of 6', date: '2027-02-24', by: 'Steve Foxe, Riccardo Federici',
    cover: 3.99, orderBy: '2027-02-01',
    offers: [['M:2626384-swamp-thing-hallowed-ground-1-cover-a-regular-riccardo-federici-cover-dc-next-level/', 2.59],
      ['T:dec26cat-swamp-thing-hallowed-ground1of-6-cvr-a-riccardo-federici1226dc0054', 3.99]], rating: 4.2,
    text: 'Swamp Thing has made a new home in Detroit. Then something ancient and evil gets loose from its tomb and comes for it.',
    why: 'Federici’s painted art suits horror, and six issues keeps it tight.' },
  { id: 'static-1', pub: 'DC', title: 'Static', no: '#1', date: '2027-02-24', by: 'Cody Ziglar, Diego Olortegui',
    cover: 3.99, orderBy: '2027-02-01',
    offers: [['M:2626369-static-vol-2-1-cover-a-regular-diego-olortegui-cover-dc-next-level/', 2.59],
      ['T:dec26cat-static1-cvr-a-diego-olortegui1226dc0039', 3.99]], rating: 4.2,
    text: 'Superheroes are outlawed in Dakota City. Virgil Hawkins puts the costume back on anyway.',
    why: 'A strong hook and an easy starting point for new readers.' },
  { id: 'batman-justice-year-1', pub: 'DC', title: 'Batman: Justice Year', no: '#1 of 6', date: '2027-03-31', by: 'Joshua Williamson, Bruno Redondo',
    cover: 4.99, orderBy: '2027-03-08',
    offers: [['M:2635563-batman-justice-year-1-cover-a-regular-bruno-redondo-cover/', 3.24],
      ['T:jan27cat-batman-justice-year-1-of-6-cvr-a-bruno-redondo', 4.99]], rating: 4.2,
    text: 'Batman joins the Justice League at the same time a serial killer starts working through Gotham, and he has to be in both places.',
    why: 'Redondo’s Nightwing pages were some of DC’s best in years.' },
  { id: 'absolute-black-canary-1', key: 'green-arrow:Black Canary', pub: 'DC', title: 'Absolute Black Canary', no: '#1 one-shot', date: '2027-01-20', by: 'Pornsak Pichetshote, Belén Ortega',
    cover: 4.99, orderBy: '2026-12-14',
    offers: [['M:2617129-absolute-black-canary-1-one-shot-cover-a-regular-belen-ortega-cover-dc-all-in/', 3.99, 'closed'],
      ['T:nov26cat-absolute-black-canary-1-one-shot-cvr-a-belen-ortega-release-date-01202027', 4.99]], rating: 4.1,
    text: 'Dinah Lance gets the spotlight in a story set between Absolute Green Arrow #6 and #7.',
    why: 'Same writer as the main Absolute Green Arrow series.' },
  { id: 'jl-godzilla-kong-3-1', pub: 'DC', title: 'Justice League vs. Godzilla vs. Kong III', no: '#1 of 6', date: '2027-02-10', by: 'Brian Buccellato, Christian Duce',
    cover: 4.99, orderBy: '2027-01-18',
    offers: [['T:dec26cat-justice-league-vs-godzilla-vs-kong-iii1of-6-cvr-a-christian-duce1226dc0195', 4.99]], rating: 3.9,
    text: 'The Crime Syndicate, the League’s evil doubles, invade Earth and bring their own monstrous Titans with them.',
    why: 'Big dumb fun with the same team as the first two.' },

  { id: 'magneto-end-of-days-1', pub: 'Marvel', title: 'Magneto: End of Days', no: '#1 of 8', date: '2027-02-03', by: 'Brian Michael Bendis, Andrea Sorrentino',
    cover: 4.99, orderBy: '2026-12-07',
    offers: [['M:2617771-magneto-end-of-days-1-cover-a-regular-andrea-sorrentino-cover/', 3.99, 'closed'],
      ['T:nov26cat-magneto-end-of-days-1-cover-a', 4.99]], rating: 4.5,
    text: 'A near-future look back at the life of Magneto, with X-Men guests and an untold piece of House of M.',
    why: 'Bendis and Sorrentino on a prestige character piece.' },
  { id: 'daredevil-700', pub: 'Marvel', title: 'Daredevil', no: '#700', date: '2027-03-17', by: 'Stephanie Phillips, Lee Garbett, Frank Miller, Peach Momoko',
    cover: 7.99, orderBy: '2027-02-01',
    offers: [['T:jan27cat-daredevil-700-cover-a', 7.99]], rating: 4.5,
    text: 'A 56-page milestone. Elektra takes on a new role, a split changes Matt Murdock, and Frank Miller comes back to the character he made famous.',
    why: 'Oversized, stacked with talent, and Miller is in it.' },
  { id: 'hope-assembles-1', pub: 'Marvel', title: 'Star Wars | Marvel: Hope Assembles', no: '#1 of 6', date: '2027-01-13', by: 'Kevin Smith, David Marquez',
    cover: 5.99, orderBy: '2026-11-23',
    offers: [['M:2609965-star-wars-marvel-hope-assembles-1-cover-a-regular-david-marquez-connecting-cover/', 4.79, 'closed'],
      ['T:oct26cat-star-warsmarvel-hope-assembles-1-cover-a-release-date-01132027', 5.99]], rating: 4.3,
    text: 'The events of the 1977 Star Wars film play out with Marvel’s heroes in the middle of them. Yes, that includes Darth Vader against the Avengers.',
    why: 'Marquez will make it look huge. Crossovers can wobble, so not higher.' },
  { id: 'hulk-war-1', pub: 'Marvel', title: 'Hulk War: Infernal Rage', no: '#1 of 5', date: '2027-02-03', by: 'Phillip Kennedy Johnson, Nic Klein',
    cover: 4.99, orderBy: '2026-12-07',
    offers: [['M:2617758-hulk-war-infernal-rage-1-cover-a-regular-nic-klein-cover/', 3.99, 'closed'],
      ['T:nov26cat-hulk-war-infernal-rage-1', 4.99]], rating: 4.3,
    text: 'The Infernal Hulk is loose on the Marvel Universe, and a Gray Hulk joins the fight to put him down.',
    why: 'It pays off this team’s long horror-flavored Hulk run.' },
  { id: 'edge-of-spider-verse-1', pub: 'Marvel', title: 'Edge of Spider-Verse', no: '#1 of 5', date: '2027-03-10', by: 'Ryan North, J.M. DeMatteis, Alan Robinson, Steve Skroce',
    cover: 4.99, orderBy: '2027-02-08',
    offers: [['T:jan27cat-edge-of-spider-verse-1-cover-a', 4.99]], rating: 4.1,
    text: 'The anthology that introduced Spider-Gwen returns with brand-new Spider-people and a Ben Reilly Scarlet Spider story.',
    why: 'North and DeMatteis are safe hands. Anthologies are always a mixed bag.' },
  { id: 'spider-man-noir-1', pub: 'Marvel', title: 'Spider-Man Noir', no: '#1 of 5', date: '2027-02-10', by: 'Alex Segura, Farid Karami',
    cover: 4.99, orderBy: '2027-01-11',
    offers: [['M:2626903-spiderman-noir-vol-4-1-cover-a-regular-stephen-mooney-cover/', 3.24],
      ['T:dec26cat-spider-man-noir-1-cover-aprh-75960621759500111', 4.99]], rating: 4.0,
    text: 'A new femme fatale, a murder and a choice between power and justice, plus the first look at a Noir Venom.',
    why: 'Segura writes crime novels, which is exactly what this needs.' },
  { id: 'indiana-jones-1', pub: 'Marvel', title: 'Indiana Jones and the Cult of the Impaler', no: '#1 of 5', date: '2027-03-03', by: 'Benjamin Percy, Federico Vicentini',
    cover: 4.99, orderBy: '2027-02-01',
    offers: [['T:jan27cat-indiana-jones-and-the-cult-of-the-impaler-1-cover-a', 4.99]], rating: 4.0,
    text: 'Indy’s first Marvel series in over 40 years. A mythical spear leads him to Vlad Dracula.',
    why: 'Percy does horror for a living, and the premise sells itself.' },
  { id: 'spider-punk-1', pub: 'Marvel', title: 'Spider-Punk', no: '#1', date: '2027-01-20', by: 'Cody Ziglar, Justin Mason',
    cover: 4.99, orderBy: '2026-12-14',
    offers: [['T:nov26cat-spider-punk-1-cover-a', 4.99]], rating: 3.9,
    text: 'Hobie Brown tears through Los Angeles looking for his missing Spider-Band and runs into a new villain, Mz. Negative.',
    why: 'The team behind the earlier Spider-Punk minis is back.' }
];

/* Comics that were in NEW and have since come out. Move them here instead of deleting them, so nobody's list loses its title.
   Only these are needed: id (and key if it had one), title, no, date, cover, offers */
const PAST = [];
