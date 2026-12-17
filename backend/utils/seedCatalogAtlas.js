const mongoose = require('mongoose');
const Movie = require('../models/Movie');
const Series = require('../models/Series');

/**
 * Non-destructive, idempotent catalog seed for MongoDB Atlas (`streamify`).
 * - Never falls back to localhost.
 * - Never deletes existing records or collections.
 * - Never overwrites populated fields on existing documents.
 * - Never drops unrelated indexes.
 */

const ATLAS_MOVIES = [
  {
    title: 'Salaar: Part 1 – Ceasefire',
    description:
      'In the heavily guarded dystopian city-state of Khansaar, a fiercely loyal warrior steps out of exile to protect his childhood friend amid a ruthless succession war.',
    genres: ['Action', 'Thriller', 'Drama'],
    releaseYear: 2023,
    releaseDate: new Date('2023-12-22'),
    durationMinutes: 175,
    rating: 8.2,
    maturityRating: 'A',
    language: 'Telugu',
    director: 'Prashanth Neel',
    cast: ['Prabhas', 'Prithviraj Sukumaran', 'Shruti Haasan', 'Jagapathi Babu'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/a/a6/Salaar_Part_1_%E2%80%93_Ceasefire.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/a/a6/Salaar_Part_1_%E2%80%93_Ceasefire.jpg',
    isFeatured: true,
    isTrending: true,
    isPopular: true,
  },
  {
    title: 'Baahubali: The Beginning',
    description:
      'Raised in a quiet waterfall village, a fearless young man discovers his royal lineage in the ancient kingdom of Mahishmati and confronts a tyrannical ruler.',
    genres: ['Action', 'Drama', 'Fantasy'],
    releaseYear: 2015,
    releaseDate: new Date('2015-07-10'),
    durationMinutes: 159,
    rating: 8.0,
    maturityRating: 'UA',
    language: 'Telugu',
    director: 'S. S. Rajamouli',
    cast: ['Prabhas', 'Rana Daggubati', 'Anushka Shetty', 'Tamannaah Bhatia'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/5/5f/Baahubali_The_Beginning_poster.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/5/5f/Baahubali_The_Beginning_poster.jpg',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
  },
  {
    title: 'Baahubali 2: The Conclusion',
    description:
      'As Mahendra Baahubali uncovers the tragic betrayal behind his father Amarendra’s downfall, he rallies a rebellion to reclaim the throne of Mahishmati.',
    genres: ['Action', 'Drama', 'Fantasy'],
    releaseYear: 2017,
    releaseDate: new Date('2017-04-28'),
    durationMinutes: 167,
    rating: 8.2,
    maturityRating: 'UA',
    language: 'Telugu',
    director: 'S. S. Rajamouli',
    cast: ['Prabhas', 'Rana Daggubati', 'Anushka Shetty', 'Sathyaraj'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/9/93/Baahubali_2_The_Conclusion_poster.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/9/93/Baahubali_2_The_Conclusion_poster.jpg',
    isFeatured: false,
    isTrending: true,
    isPopular: true,
  },
  {
    title: 'RRR',
    description:
      'In 1920s colonial India, two legendary revolutionaries forge an extraordinary friendship before clashing over duty, loyalty, and freedom against the British Raj.',
    genres: ['Action', 'Drama', 'Adventure'],
    releaseYear: 2022,
    releaseDate: new Date('2022-03-25'),
    durationMinutes: 187,
    rating: 8.0,
    maturityRating: 'UA',
    language: 'Telugu',
    director: 'S. S. Rajamouli',
    cast: ['N. T. Rama Rao Jr.', 'Ram Charan', 'Alia Bhatt', 'Ajay Devgn'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/d/d7/RRR_Poster.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/d/d7/RRR_Poster.jpg',
    isFeatured: true,
    isTrending: true,
    isPopular: true,
  },
  {
    title: 'Kalki 2898 AD',
    description:
      'Set in a resource-starved future centered around the last surviving city of Kasi, a cynical bounty hunter becomes entangled in an ancient prophecy.',
    genres: ['Sci-Fi', 'Action', 'Fantasy'],
    releaseYear: 2024,
    releaseDate: new Date('2024-06-27'),
    durationMinutes: 181,
    rating: 7.8,
    maturityRating: 'UA',
    language: 'Telugu',
    director: 'Nag Ashwin',
    cast: ['Prabhas', 'Amitabh Bachchan', 'Kamal Haasan', 'Deepika Padukone'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/4/4c/Kalki_2898_AD.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/4/4c/Kalki_2898_AD.jpg',
    isFeatured: true,
    isTrending: true,
    isPopular: true,
  },
  {
    title: 'Devara: Part 1',
    description:
      'Along a perilous coastal belt known as the Red Sea, a feared chieftain enforces a strict code until his sudden disappearance leaves his son to face looming rivals.',
    genres: ['Action', 'Drama', 'Thriller'],
    releaseYear: 2024,
    releaseDate: new Date('2024-09-27'),
    durationMinutes: 177,
    rating: 7.0,
    maturityRating: 'UA',
    language: 'Telugu',
    director: 'Koratala Siva',
    cast: ['N. T. Rama Rao Jr.', 'Janhvi Kapoor', 'Saif Ali Khan', 'Prakash Raj'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/f/f0/Devara_Part_1.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/f/f0/Devara_Part_1.jpg',
    isFeatured: false,
    isTrending: true,
    isPopular: false,
  },
  {
    title: 'Pushpa: The Rise',
    description:
      'A determined daily-wage laborer in the Seshachalam hills climbs the dangerous ranks of a red sandalwood smuggling syndicate through sheer grit and cunning.',
    genres: ['Action', 'Crime', 'Drama'],
    releaseYear: 2021,
    releaseDate: new Date('2021-12-17'),
    durationMinutes: 179,
    rating: 7.6,
    maturityRating: 'UA',
    language: 'Telugu',
    director: 'Sukumar',
    cast: ['Allu Arjun', 'Fahadh Faasil', 'Rashmika Mandanna'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/7/75/Pushpa_-_The_Rise_%282021_film%29.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/7/75/Pushpa_-_The_Rise_%282021_film%29.jpg',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
  },
  {
    title: 'Pushpa 2: The Rule',
    description:
      'Now commanding an international smuggling empire, Pushpa Raj faces relentless political pressure and a vengeful police officer determined to bring him down.',
    genres: ['Action', 'Crime', 'Drama'],
    releaseYear: 2024,
    releaseDate: new Date('2024-12-05'),
    durationMinutes: 200,
    rating: 7.5,
    maturityRating: 'UA',
    language: 'Telugu',
    director: 'Sukumar',
    cast: ['Allu Arjun', 'Rashmika Mandanna', 'Fahadh Faasil'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/1/11/Pushpa_2-_The_Rule.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/1/11/Pushpa_2-_The_Rule.jpg',
    isFeatured: false,
    isTrending: true,
    isPopular: true,
  },
  {
    title: 'Hanu-Man',
    description:
      'An ordinary young man in the remote village of Anjanadri unexpectedly gains mythic superhuman powers and must defend his home from a power-hungry antagonist.',
    genres: ['Action', 'Fantasy', 'Adventure'],
    releaseYear: 2024,
    releaseDate: new Date('2024-01-12'),
    durationMinutes: 158,
    rating: 7.9,
    maturityRating: 'UA',
    language: 'Telugu',
    director: 'Prasanth Varma',
    cast: ['Teja Sajja', 'Amritha Aiyer', 'Varalaxmi Sarathkumar', 'Vinay Rai'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/b/bb/Hanu_Man_film_Release_poster.jpeg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/b/bb/Hanu_Man_film_Release_poster.jpeg',
    isFeatured: false,
    isTrending: true,
    isPopular: true,
  },
  {
    title: 'Arjun Reddy',
    description:
      'A brilliant yet short-tempered young surgeon spirals into self-destruction after heartbreak forces him to confront his own anger and emotional isolation.',
    genres: ['Drama', 'Romance'],
    releaseYear: 2017,
    releaseDate: new Date('2017-08-25'),
    durationMinutes: 182,
    rating: 8.0,
    maturityRating: 'A',
    language: 'Telugu',
    director: 'Sandeep Reddy Vanga',
    cast: ['Vijay Deverakonda', 'Shalini Pandey', 'Rahul Ramakrishna'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/4/46/Arjun_Reddy.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/4/46/Arjun_Reddy.jpg',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
  },
  {
    title: 'Animal',
    description:
      'Consumed by obsessive devotion to his emotionally distant father, a fiercely protective son wages a brutal war against shadowy enemies threatening his family.',
    genres: ['Action', 'Crime', 'Drama'],
    releaseYear: 2023,
    releaseDate: new Date('2023-12-01'),
    durationMinutes: 201,
    rating: 6.8,
    maturityRating: 'A',
    language: 'Hindi',
    director: 'Sandeep Reddy Vanga',
    cast: ['Ranbir Kapoor', 'Anil Kapoor', 'Bobby Deol', 'Rashmika Mandanna'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/9/90/Animal_%282023_film%29_poster.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/9/90/Animal_%282023_film%29_poster.jpg',
    isFeatured: false,
    isTrending: true,
    isPopular: false,
  },
  {
    title: 'Jawan',
    description:
      'A masked vigilante teams up with an all-women squad to expose systemic corruption while a long-buried past connects him to a fearless investigator.',
    genres: ['Action', 'Thriller'],
    releaseYear: 2023,
    releaseDate: new Date('2023-09-07'),
    durationMinutes: 169,
    rating: 7.0,
    maturityRating: 'UA',
    language: 'Hindi',
    director: 'Atlee',
    cast: ['Shah Rukh Khan', 'Nayanthara', 'Vijay Sethupathi'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/3/39/Jawan_film_poster.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/3/39/Jawan_film_poster.jpg',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
  },
  {
    title: '3 Idiots',
    description:
      'Years after graduating from an intense engineering college, two friends set off across India to find their free-spirited classmate who taught them to chase passion.',
    genres: ['Comedy', 'Drama'],
    releaseYear: 2009,
    releaseDate: new Date('2009-12-25'),
    durationMinutes: 170,
    rating: 8.4,
    maturityRating: 'UA',
    language: 'Hindi',
    director: 'Rajkumar Hirani',
    cast: ['Aamir Khan', 'R. Madhavan', 'Sharman Joshi', 'Kareena Kapoor'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/d/df/3_idiots_poster.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/d/df/3_idiots_poster.jpg',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
  },
  {
    title: 'Inception',
    description:
      'A skilled thief who extracts secrets from subconscious dreams is offered a chance at redemption if he can plant an original idea inside a target’s mind.',
    genres: ['Sci-Fi', 'Action', 'Thriller'],
    releaseYear: 2010,
    releaseDate: new Date('2010-07-16'),
    durationMinutes: 148,
    rating: 8.8,
    maturityRating: 'PG-13',
    language: 'English',
    director: 'Christopher Nolan',
    cast: ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Elliot Page', 'Tom Hardy'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/2/2e/Inception_%282010%29_theatrical_poster.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/2/2e/Inception_%282010%29_theatrical_poster.jpg',
    isFeatured: true,
    isTrending: true,
    isPopular: true,
  },
  {
    title: 'Interstellar',
    description:
      'As Earth faces ecological collapse, a former pilot joins a deep-space mission through a newly discovered wormhole to find a habitable world for humanity.',
    genres: ['Sci-Fi', 'Adventure', 'Drama'],
    releaseYear: 2014,
    releaseDate: new Date('2014-11-07'),
    durationMinutes: 169,
    rating: 8.7,
    maturityRating: 'PG-13',
    language: 'English',
    director: 'Christopher Nolan',
    cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/b/bc/Interstellar_film_poster.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/b/bc/Interstellar_film_poster.jpg',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
  },
  {
    title: 'The Dark Knight',
    description:
      'With Gotham’s organized crime cornered by Batman and District Attorney Harvey Dent, an anarchic mastermind known as the Joker unleashes chaos across the city.',
    genres: ['Action', 'Crime', 'Drama'],
    releaseYear: 2008,
    releaseDate: new Date('2008-07-18'),
    durationMinutes: 152,
    rating: 9.0,
    maturityRating: 'PG-13',
    language: 'English',
    director: 'Christopher Nolan',
    cast: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart', 'Gary Oldman'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/1/1c/The_Dark_Knight_%282008_film%29.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/1/1c/The_Dark_Knight_%282008_film%29.jpg',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
  },
  {
    title: 'Avengers: Endgame',
    description:
      'Years after a cosmic snap erased half of all life, the surviving Avengers reunite for a high-stakes temporal heist to undo the devastation.',
    genres: ['Action', 'Adventure', 'Sci-Fi'],
    releaseYear: 2019,
    releaseDate: new Date('2019-04-26'),
    durationMinutes: 181,
    rating: 8.4,
    maturityRating: 'PG-13',
    language: 'English',
    director: 'Anthony Russo, Joe Russo',
    cast: ['Robert Downey Jr.', 'Chris Evans', 'Mark Ruffalo', 'Scarlett Johansson'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/0/0d/Avengers_Endgame_poster.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/0/0d/Avengers_Endgame_poster.jpg',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
  },
  {
    title: 'Spider-Man: No Way Home',
    description:
      'After Peter Parker’s secret identity is exposed to the world, a fractured spell opens the multiverse and draws formidable villains from alternate realities.',
    genres: ['Action', 'Adventure', 'Fantasy'],
    releaseYear: 2021,
    releaseDate: new Date('2021-12-17'),
    durationMinutes: 148,
    rating: 8.2,
    maturityRating: 'PG-13',
    language: 'English',
    director: 'Jon Watts',
    cast: ['Tom Holland', 'Zendaya', 'Benedict Cumberbatch'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/0/00/Spider-Man_No_Way_Home_poster.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/0/00/Spider-Man_No_Way_Home_poster.jpg',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
  },
  {
    title: 'Titanic',
    description:
      'A free-spirited artist and an aristocratic young woman fall in love aboard the maiden voyage of the RMS Titanic before tragedy strikes in the North Atlantic.',
    genres: ['Drama', 'Romance'],
    releaseYear: 1997,
    releaseDate: new Date('1997-12-19'),
    durationMinutes: 194,
    rating: 7.9,
    maturityRating: 'PG-13',
    language: 'English',
    director: 'James Cameron',
    cast: ['Leonardo DiCaprio', 'Kate Winslet', 'Billy Zane'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/1/18/Titanic_%281997_film%29_poster.png',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/1/18/Titanic_%281997_film%29_poster.png',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
  },
  {
    title: 'Jurassic Park',
    description:
      'Scientists invited to preview a remote island wildlife park populated with cloned dinosaurs must fight to survive when a sabotage shuts down containment systems.',
    genres: ['Adventure', 'Sci-Fi', 'Thriller'],
    releaseYear: 1993,
    releaseDate: new Date('1993-06-11'),
    durationMinutes: 127,
    rating: 8.2,
    maturityRating: 'PG-13',
    language: 'English',
    director: 'Steven Spielberg',
    cast: ['Sam Neill', 'Laura Dern', 'Jeff Goldblum'],
    posterUrl: 'https://upload.wikimedia.org/wikipedia/en/e/e7/Jurassic_Park_poster.jpg',
    backdropUrl: 'https://upload.wikimedia.org/wikipedia/en/e/e7/Jurassic_Park_poster.jpg',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
  },
];

const ATLAS_SERIES = [
  {
    title: 'Stranger Things',
    description:
      'When a young boy vanishes from a quiet 1980s Indiana town, his friends uncover secret government experiments and a dark parallel dimension.',
    genres: ['Sci-Fi', 'Horror', 'Mystery'],
    releaseYear: 2016,
    releaseDate: new Date('2016-07-15'),
    seasonsCount: 4,
    episodesCount: 34,
    rating: 8.7,
    maturityRating: 'TV-14',
    language: 'English',
    creator: 'The Duffer Brothers',
    cast: ['Millie Bobby Brown', 'Finn Wolfhard', 'Winona Ryder', 'David Harbour'],
    posterUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/61/154035.jpg',
    backdropUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/70/175852.jpg',
    isFeatured: true,
    isTrending: true,
    isPopular: true,
  },
  {
    title: 'Breaking Bad',
    description:
      'Diagnosed with terminal cancer, a mild-mannered high school chemistry teacher partners with a former student to secure his family’s future through an illicit empire.',
    genres: ['Crime', 'Drama', 'Thriller'],
    releaseYear: 2008,
    releaseDate: new Date('2008-01-20'),
    seasonsCount: 5,
    episodesCount: 62,
    rating: 9.5,
    maturityRating: 'TV-MA',
    language: 'English',
    creator: 'Vince Gilligan',
    cast: ['Bryan Cranston', 'Aaron Paul', 'Anna Gunn', 'Bob Odenkirk'],
    posterUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/0/2400.jpg',
    backdropUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/219/547904.jpg',
    isFeatured: true,
    isTrending: false,
    isPopular: true,
  },
  {
    title: 'Money Heist',
    description:
      'A meticulous mastermind recruits eight specialists with code names to execute an audacious multi-day occupation inside Spain’s Royal Mint.',
    genres: ['Crime', 'Thriller', 'Drama'],
    releaseYear: 2017,
    releaseDate: new Date('2017-05-02'),
    seasonsCount: 5,
    episodesCount: 41,
    rating: 8.2,
    maturityRating: 'TV-MA',
    language: 'Spanish',
    creator: 'Álex Pina',
    cast: ['Úrsula Corberó', 'Álvaro Morte', 'Itziar Ituño', 'Pedro Alonso'],
    posterUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/108/270293.jpg',
    backdropUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/209/523445.jpg',
    isFeatured: false,
    isTrending: true,
    isPopular: true,
  },
  {
    title: 'Wednesday',
    description:
      'Sent to Nevermore Academy, quick-witted Wednesday Addams sharpens her emerging psychic abilities while investigating a string of supernatural mysteries.',
    genres: ['Mystery', 'Fantasy', 'Comedy'],
    releaseYear: 2022,
    releaseDate: new Date('2022-11-23'),
    seasonsCount: 1,
    episodesCount: 8,
    rating: 8.1,
    maturityRating: 'TV-14',
    language: 'English',
    creator: 'Alfred Gough, Miles Millar',
    cast: ['Jenna Ortega', 'Emma Myers', 'Hunter Doohan', 'Catherine Zeta-Jones'],
    posterUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/423/1059626.jpg',
    backdropUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/423/1059627.jpg',
    isFeatured: false,
    isTrending: true,
    isPopular: true,
  },
  {
    title: 'The Witcher',
    description:
      'Solitary monster hunter Geralt of Rivia crosses paths with a powerful sorceress and a young princess whose destinies intertwine across a war-torn Continent.',
    genres: ['Fantasy', 'Action', 'Adventure'],
    releaseYear: 2019,
    releaseDate: new Date('2019-12-20'),
    seasonsCount: 3,
    episodesCount: 24,
    rating: 8.0,
    maturityRating: 'TV-MA',
    language: 'English',
    creator: 'Lauren Schmidt Hissrich',
    cast: ['Henry Cavill', 'Anya Chalotra', 'Freya Allan'],
    posterUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/123/308370.jpg',
    backdropUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/174/436259.jpg',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
  },
  {
    title: 'Dark',
    description:
      'A missing child in the German town of Winden unravels a tangled time-travel conspiracy spanning four interconnected families across multiple generations.',
    genres: ['Sci-Fi', 'Mystery', 'Thriller'],
    releaseYear: 2017,
    releaseDate: new Date('2017-12-01'),
    seasonsCount: 3,
    episodesCount: 26,
    rating: 8.7,
    maturityRating: 'TV-MA',
    language: 'German',
    creator: 'Baran bo Odar, Jantje Friese',
    cast: ['Louis Hofmann', 'Lisa Vicari', 'Andreas Pietschmann'],
    posterUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/134/335985.jpg',
    backdropUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/219/547866.jpg',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
  },
  {
    title: 'Squid Game',
    description:
      'Hundreds of cash-strapped contestants accept a mysterious invitation to compete in childhood games for a colossal prize, unaware the stakes are fatal.',
    genres: ['Thriller', 'Drama', 'Mystery'],
    releaseYear: 2021,
    releaseDate: new Date('2021-09-17'),
    seasonsCount: 2,
    episodesCount: 16,
    rating: 8.0,
    maturityRating: 'TV-MA',
    language: 'Korean',
    creator: 'Hwang Dong-hyuk',
    cast: ['Lee Jung-jae', 'Park Hae-soo', 'Wi Ha-joon', 'HoYeon Jung'],
    posterUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/348/872294.jpg',
    backdropUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/352/881314.jpg',
    isFeatured: false,
    isTrending: true,
    isPopular: true,
  },
  {
    title: 'The Family Man',
    description:
      'A sharp intelligence officer juggling high-stakes counterterrorism operations tries to hide his dangerous double life from his unsuspecting middle-class family.',
    genres: ['Action', 'Thriller', 'Drama'],
    releaseYear: 2019,
    releaseDate: new Date('2019-09-20'),
    seasonsCount: 2,
    episodesCount: 19,
    rating: 8.7,
    maturityRating: 'TV-MA',
    language: 'Hindi',
    creator: 'Raj Nidimoru, Krishna D.K.',
    cast: ['Manoj Bajpayee', 'Samantha Ruth Prabhu', 'Priyamani', 'Sharib Hashmi'],
    posterUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/210/525942.jpg',
    backdropUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/210/526066.jpg',
    isFeatured: false,
    isTrending: true,
    isPopular: true,
  },
  {
    title: 'Mirzapur',
    description:
      'An impulsive wedding altercation draws two brothers into a ruthless power struggle against a feared crime kingpin ruling Uttar Pradesh’s Purvanchal belt.',
    genres: ['Crime', 'Action', 'Drama'],
    releaseYear: 2018,
    releaseDate: new Date('2018-11-16'),
    seasonsCount: 3,
    episodesCount: 29,
    rating: 8.5,
    maturityRating: 'TV-MA',
    language: 'Hindi',
    creator: 'Karan Anshuman, Puneet Krishna',
    cast: ['Pankaj Tripathi', 'Ali Fazal', 'Divyenndu', 'Rasika Dugal'],
    posterUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/175/439162.jpg',
    backdropUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/176/441459.jpg',
    isFeatured: false,
    isTrending: true,
    isPopular: true,
  },
  {
    title: 'Panchayat',
    description:
      'Reluctantly taking a low-paying village council secretary job in rural Phulera, an engineering graduate adapts to quirky local politics and warm community bonds.',
    genres: ['Comedy', 'Drama'],
    releaseYear: 2020,
    releaseDate: new Date('2020-04-03'),
    seasonsCount: 3,
    episodesCount: 24,
    rating: 9.0,
    maturityRating: 'TV-14',
    language: 'Hindi',
    creator: 'Chandan Kumar',
    cast: ['Jitendra Kumar', 'Raghubir Yadav', 'Neena Gupta', 'Faisal Malik'],
    posterUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/249/623576.jpg',
    backdropUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/249/623576.jpg',
    isFeatured: false,
    isTrending: true,
    isPopular: true,
  },
  {
    title: 'Kota Factory',
    description:
      'In India’s competitive coaching hub of Kota, a sixteen-year-old student leans on close friends and an unconventional mentor to survive entrance exam pressure.',
    genres: ['Drama', 'Comedy'],
    releaseYear: 2019,
    releaseDate: new Date('2019-04-16'),
    seasonsCount: 3,
    episodesCount: 15,
    rating: 9.0,
    maturityRating: 'TV-14',
    language: 'Hindi',
    creator: 'Saurabh Khanna',
    cast: ['Mayur More', 'Jitendra Kumar', 'Ranjan Raj', 'Alam Khan'],
    posterUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/266/666348.jpg',
    backdropUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/266/666349.jpg',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
  },
  {
    title: 'Game of Thrones',
    description:
      'Across the continents of Westeros and Essos, noble houses clash in deadly political intrigue for the Iron Throne as an ancient winter threat awakens.',
    genres: ['Fantasy', 'Drama', 'Action'],
    releaseYear: 2011,
    releaseDate: new Date('2011-04-17'),
    seasonsCount: 8,
    episodesCount: 73,
    rating: 9.2,
    maturityRating: 'TV-MA',
    language: 'English',
    creator: 'David Benioff, D. B. Weiss',
    cast: ['Emilia Clarke', 'Kit Harington', 'Peter Dinklage', 'Lena Headey'],
    posterUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/0/581.jpg',
    backdropUrl: 'https://static.tvmaze.com/uploads/images/original_untouched/213/533549.jpg',
    isFeatured: false,
    isTrending: false,
    isPopular: true,
  },
];

const isAtlasHostname = (hostname) => {
  if (!hostname || typeof hostname !== 'string') return false;
  const cleaned = hostname.trim().toLowerCase().replace(/:\d+$/, '');
  return /^[a-z0-9.-]+\.mongodb\.net$/.test(cleaned);
};

const validateAtlasEnvironment = () => {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri || !mongoUri.trim()) {
    throw new Error(
      'MONGO_URI environment variable is required. Refusing to run without an explicit remote MongoDB Atlas URI.'
    );
  }

  const normalized = mongoUri.trim();
  if (!/^mongodb(\+srv)?:\/\//i.test(normalized)) {
    throw new Error('MONGO_URI must start with mongodb+srv:// or mongodb://.');
  }

  const afterProtocol = normalized.replace(/^mongodb(\+srv)?:\/\//i, '');
  const authorityPart = afterProtocol.split('/')[0].split('?')[0];
  const hostSection = authorityPart.includes('@') ? authorityPart.split('@').pop() : authorityPart;
  const hosts = hostSection.split(',').map((h) => h.trim()).filter(Boolean);

  if (
    hosts.length === 0 ||
    hosts.some((h) => /^(127\.0\.0\.1|localhost|0\.0\.0\.0|\[::1\])(:\d+)?$/i.test(h)) ||
    !hosts.every(isAtlasHostname)
  ) {
    throw new Error(
      'Invalid MONGO_URI host. seedCatalogAtlas.js accepts only remote MongoDB Atlas (*.mongodb.net) hostnames.'
    );
  }
};

const ensureSafeTextIndex = async (Model) => {
  const existingIndexes = await Model.collection.indexes().catch((err) => {
    if (err.codeName === 'NamespaceNotFound') return [];
    throw err;
  });

  for (const idx of existingIndexes) {
    const isTextIndex = idx.textIndexVersion != null || idx.key?._fts === 'text';
    if (isTextIndex && idx.language_override !== 'textSearchLanguage') {
      await Model.collection.dropIndex(idx.name);
      console.log(`Replaced outdated text index "${idx.name}" on ${Model.collection.name}`);
    }
  }

  // Creates only missing schema indexes without dropping unrelated indexes
  await Model.createIndexes();
};

const isMissingValue = (value) => {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  return false;
};

const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const upsertCatalogItems = async (Model, items, fillFields) => {
  const titleRegexes = items.map((item) => new RegExp(`^${escapeRegExp(item.title.trim())}$`, 'i'));
  const existingDocs = await Model.find({ title: { $in: titleRegexes } }).lean();

  const existingByKey = new Map();
  for (const doc of existingDocs) {
    if (!doc.title || doc.releaseYear == null) continue;
    existingByKey.set(`${doc.title.trim().toLowerCase()}::${doc.releaseYear}`, doc);
  }

  const operations = [];
  let expectedInserts = 0;
  let expectedMissingFieldUpdates = 0;

  for (const item of items) {
    const lookupKey = `${item.title.trim().toLowerCase()}::${item.releaseYear}`;
    const existing = existingByKey.get(lookupKey);

    if (!existing) {
      expectedInserts += 1;
      operations.push({
        updateOne: {
          filter: { title: item.title, releaseYear: item.releaseYear },
          update: { $setOnInsert: item },
          upsert: true,
        },
      });
      continue;
    }

    const missingSet = {};
    for (const field of fillFields) {
      if (isMissingValue(existing[field]) && !isMissingValue(item[field])) {
        missingSet[field] = item[field];
      }
    }

    if (Object.keys(missingSet).length > 0) {
      expectedMissingFieldUpdates += 1;
      operations.push({
        updateOne: {
          filter: { _id: existing._id },
          update: { $set: missingSet },
        },
      });
    }
  }

  if (operations.length > 0) {
    await Model.bulkWrite(operations, { ordered: false });
  }

  return {
    totalProcessed: items.length,
    inserted: expectedInserts,
    filledMissing: expectedMissingFieldUpdates,
    untouched: items.length - expectedInserts - expectedMissingFieldUpdates,
  };
};

const seedCatalogAtlas = async () => {
  try {
    validateAtlasEnvironment();

    const conn = await mongoose.connect(process.env.MONGO_URI.trim(), {
      autoIndex: false,
    });
    const host = conn.connection.host;
    const dbName = conn.connection.name;

    if (!isAtlasHostname(host)) {
      throw new Error(`Connected host "${host}" is not a valid MongoDB Atlas (*.mongodb.net) host. Aborting.`);
    }

    if (dbName !== 'streamify') {
      throw new Error(`Connected database is "${dbName}", expected "streamify". Aborting.`);
    }

    console.log(`Verified production target -> host: ${host}, database: ${dbName}`);

    await Promise.all([ensureSafeTextIndex(Movie), ensureSafeTextIndex(Series)]);

    const movieResult = await upsertCatalogItems(Movie, ATLAS_MOVIES, [
      'description',
      'genres',
      'releaseYear',
      'language',
      'cast',
      'director',
      'rating',
      'posterUrl',
      'backdropUrl',
    ]);

    const seriesResult = await upsertCatalogItems(Series, ATLAS_SERIES, [
      'description',
      'genres',
      'releaseYear',
      'language',
      'cast',
      'creator',
      'rating',
      'posterUrl',
      'backdropUrl',
    ]);

    const [movieCount, seriesCount] = await Promise.all([
      Movie.countDocuments(),
      Series.countDocuments(),
    ]);

    console.log('Movies upsert summary:', movieResult);
    console.log('Series upsert summary:', seriesResult);
    console.log(`Total documents in Atlas -> movies: ${movieCount}, series: ${seriesCount}`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Atlas catalog seed failed:', error.message);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close().catch(() => {});
    }
    process.exit(1);
  }
};

seedCatalogAtlas();
