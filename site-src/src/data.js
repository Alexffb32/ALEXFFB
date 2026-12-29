// The data the site builds from: styles, weekly schedule, class cards, festivals and plans (the fixed copy, like
// About and sign up, lives in the sections' HTML).
// Switching schools means switching this file, the section copy (src/sections/) and the photos in public/img/cards/.

export const SCHOOL = {
  name: 'Bounce',
  phone: { text: '(555) 010-0142', link: 'sms:+15550100142' },
  email: 'hi@bounce.example',
  hours: 'Mon–Fri 7 AM–10 PM · Sat 8 AM–2 PM',
};

export const STYLES = [
  { id: 'hip-hop', name: 'Hip hop' },
  { id: 'jazz-funk', name: 'Jazz funk' },
  { id: 'breaking', name: 'Breaking' },
  { id: 'k-pop', name: 'K-pop' },
  { id: 'heels', name: 'Heels' },
  { id: 'dancehall', name: 'Dancehall' },
  { id: 'house', name: 'House dance' },
  { id: 'locking', name: 'Locking' },
  { id: 'contemporary', name: 'Contemporary' },
  { id: 'ballet', name: 'Ballet' },
  { id: 'baby-class', name: 'Baby class' },
  { id: 'afro', name: 'Afro dance' },
  { id: 'salsa', name: 'Salsa' },
  { id: 'ballroom', name: 'Ballroom' },
  { id: 'bachata', name: 'Bachata' },
  { id: 'zouk', name: 'Zouk' },
];

export const DAYS = [
  { id: 'mon', name: 'Monday', short: 'Mon' },
  { id: 'tue', name: 'Tuesday', short: 'Tue' },
  { id: 'wed', name: 'Wednesday', short: 'Wed' },
  { id: 'thu', name: 'Thursday', short: 'Thu' },
  { id: 'fri', name: 'Friday', short: 'Fri' },
  { id: 'sat', name: 'Saturday', short: 'Sat' },
];

// [day, time, style, level, teacher, room]
const G = [
  ['mon', '08:00', 'ballet', 'Adult · beginner', 'Maya', 1],
  ['mon', '09:30', 'baby-class', 'Ages 3 to 5', 'Ivy', 2],
  ['mon', '17:00', 'hip-hop', 'Kids · ages 7 to 11', 'Dre', 1],
  ['mon', '18:30', 'jazz-funk', 'Beginner', 'Lena', 2],
  ['mon', '19:30', 'breaking', 'All levels', 'Cole', 3],
  ['mon', '20:00', 'ballroom', 'Beginner', 'Theo', 1],
  ['mon', '21:00', 'heels', 'Intermediate', 'Bree', 2],
  ['tue', '07:30', 'contemporary', 'Beginner', 'Jade', 1],
  ['tue', '17:00', 'ballet', 'Kids · ages 6 to 10', 'Maya', 2],
  ['tue', '18:00', 'k-pop', 'Teens · ages 12 to 16', 'Nina', 3],
  ['tue', '19:00', 'dancehall', 'Beginner', 'Remy', 1],
  ['tue', '19:30', 'salsa', 'All levels', 'Tony', 2],
  ['tue', '20:30', 'hip-hop', 'Intermediate', 'Dre', 3],
  ['tue', '21:00', 'zouk', 'Beginner', 'Enzo', 1],
  ['wed', '08:00', 'afro', 'All levels', 'Ivy', 1],
  ['wed', '09:30', 'baby-class', 'Ages 3 to 5', 'Ivy', 2],
  ['wed', '17:30', 'breaking', 'Kids · ages 7 to 11', 'Cole', 3],
  ['wed', '18:30', 'jazz-funk', 'Intermediate', 'Lena', 2],
  ['wed', '19:30', 'house', 'Beginner', 'Remy', 1],
  ['wed', '20:00', 'bachata', 'Beginner', 'Theo', 3],
  ['wed', '21:00', 'heels', 'Beginner', 'Bree', 2],
  ['thu', '07:30', 'contemporary', 'Intermediate', 'Jade', 1],
  ['thu', '17:00', 'ballet', 'Kids · ages 6 to 10', 'Maya', 2],
  ['thu', '18:00', 'k-pop', 'Adult', 'Nina', 3],
  ['thu', '19:00', 'locking', 'Beginner', 'Enzo', 1],
  ['thu', '19:30', 'ballroom', 'Intermediate', 'Theo', 2],
  ['thu', '20:30', 'hip-hop', 'Advanced', 'Dre', 3],
  ['thu', '21:00', 'dancehall', 'Intermediate', 'Remy', 1],
  ['fri', '08:00', 'ballet', 'Adult · intermediate', 'Maya', 1],
  ['fri', '17:30', 'hip-hop', 'Teens · ages 12 to 16', 'Dre', 3],
  ['fri', '18:30', 'jazz-funk', 'Advanced', 'Lena', 2],
  ['fri', '19:00', 'salsa', 'Beginner', 'Tony', 1],
  ['fri', '20:00', 'zouk', 'Intermediate', 'Enzo', 3],
  ['fri', '21:00', 'bachata', 'All levels', 'Theo', 2],
  ['sat', '09:00', 'baby-class', 'Ages 3 to 5', 'Ivy', 2],
  ['sat', '10:00', 'breaking', 'All levels', 'Cole', 3],
  ['sat', '10:30', 'k-pop', 'Teens · ages 12 to 16', 'Nina', 1],
  ['sat', '11:30', 'afro', 'All levels', 'Ivy', 2],
  ['sat', '12:30', 'house', 'All levels', 'Remy', 3],
];
export const SCHEDULE = G.map(([day, time, style, level, teacher, room]) => ({ day, time, style, level, teacher, room }));

export const styleName = (id) => STYLES.find((m) => m.id === id)?.name ?? id;

export const hour12 = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

export const CATEGORIES = [
  { id: 'all', name: 'All' },
  { id: 'classes', name: 'Classes' },
  { id: 'shows', name: 'Shows' },
  { id: 'battles', name: 'Battles' },
  { id: 'events', name: 'Events' },
  { id: 'backstage', name: 'Backstage' },
];

// The cards that spin around the hero's man. A photo (public/img/cards/<img>.webp) or a poster drawn in code
// (poster: the name of one of the posters in src/gl/posters.js). lite: true = also shows on phones.
export const CARDS = [
  {
    id: 'hip-hop', category: 'classes', img: 'hiphop-class', lite: true,
    title: 'Hip hop', subtitle: 'Intermediate · with Dre',
    text: 'Groove, bounce and rock before the choreography. The intermediate group already knows the foundations and now works on musicality, freestyle and stage presence.',
    style: 'hip-hop',
  },
  {
    id: 'baby-class', category: 'classes', img: 'baby-class', lite: true,
    title: 'Baby class', subtitle: 'Ages 3 to 5 · with Ivy',
    text: 'Ballet through play: coordination, rhythm and a first barre, with live music once a month. Parents watch the last class of every month.',
    style: 'baby-class',
  },
  {
    id: 'jazz-funk', category: 'classes', img: 'jazz-funk', lite: true,
    title: 'Jazz funk', subtitle: 'Three levels · with Lena',
    text: 'Choreography with attitude, jazz lines and a hip hop edge. A new song every month, filmed on the last Saturday for anyone who wants to post it.',
    style: 'jazz-funk',
  },
  {
    id: 'cypher', category: 'battles', img: 'breaking-cypher', lite: true,
    title: 'Saturday cypher', subtitle: 'Breaking · open to all levels',
    text: 'After breaking class, studio 3 turns into a cypher. Nobody has to jump in, but almost everybody does.',
    style: 'breaking',
  },
  {
    id: 'showcase', category: 'shows', img: 'showcase-stage', lite: true,
    title: 'Bounce Showcase', subtitle: 'End of semester · every class',
    text: 'Two nights on stage with every class in the school. Each student gets their own choreography, costume and a dress rehearsal under theater lights.',
  },
  {
    id: 'k-pop', category: 'classes', img: 'kpop-rehearsal',
    title: 'K-pop', subtitle: 'Teens and adults · with Nina',
    text: 'Group choreography, formations and sync. The class votes on the song of the month and rehearses in front of a wall-to-wall mirror.',
    style: 'k-pop',
  },
  {
    id: 'contemporary', category: 'classes', img: 'contemporary', lite: true,
    title: 'Contemporary', subtitle: 'Mornings · with Jade',
    text: 'Floor work, breath and improv. An early class for anyone who wants to start the day moving before work.',
    style: 'contemporary',
  },
  {
    id: 'ballroom', category: 'classes', img: 'ballroom',
    title: 'Ballroom', subtitle: 'Partners or solo · with Theo',
    text: 'Waltz, swing and cha-cha. No need to bring a partner: the class rotates and everybody dances with everybody.',
    style: 'ballroom',
  },
  {
    id: 'sneakers', category: 'backstage', img: 'sneakers-floor',
    title: 'Before rehearsal', subtitle: 'Backstage · studio 3',
    text: 'Street sneakers stay at the door. In the studio, only the pair that has never stepped outside.',
  },
  {
    id: 'dressing-room', category: 'backstage', img: 'dressing-room', lite: true,
    title: 'Dressing room', subtitle: 'Backstage · Bounce Showcase',
    text: 'Makeup, costumes and good nerves. Half an hour before the curtain opens, the whole school fits in one hallway.',
  },
  {
    id: 'correction', category: 'backstage', img: 'teacher',
    title: 'Up-close corrections', subtitle: 'Backstage · heels class',
    text: 'Classes of 18 students at most, so everyone gets real corrections instead of just copying whoever is in front.',
    style: 'heels',
  },
  {
    id: 'battle', category: 'battles', img: 'battle', lite: true,
    title: '1v1 Battle', subtitle: 'Breaking · in-house round',
    text: 'Twice a year the school runs its own battle, with a DJ, guest judges and brackets for kids and adults.',
    style: 'breaking',
  },
  {
    id: 'afro', category: 'classes', img: 'afro', lite: true,
    title: 'Afro dance', subtitle: 'With live drums · with Ivy',
    text: 'Class with live drums from start to finish. The body learns the rhythm before it learns the step.',
    style: 'afro',
  },
  {
    id: 'openClass', category: 'events', poster: 'openClass', lite: true,
    title: 'Open class', subtitle: 'Saturdays · 12:30 PM · free',
    text: 'An hour of house dance open to anyone who has never taken a class here. Bring a friend, clean sneakers and water.',
    style: 'house',
  },
  {
    id: 'showcase-poster', category: 'shows', poster: 'showcase',
    title: 'Showcase 2026', subtitle: 'December 12 and 13',
    text: 'Tickets from students and at the front desk. Every student in the school gets two guest passes.',
  },
  {
    id: 'intensive', category: 'events', poster: 'intensive',
    title: 'Summer intensive', subtitle: 'July · mornings and afternoons',
    text: 'Two weeks of class every day, with guest teachers and a performance on the last day.',
  },
  {
    id: 'battle-poster', category: 'battles', poster: 'battle',
    title: 'Registration open', subtitle: '1v1 Battle · kids and adults',
    text: 'Sign up at the front desk or by text. The brackets come out a week before, drawn at the Saturday cypher.',
    style: 'breaking',
  },
];

// "We've danced at": festivals and stages (made up) the company has been to
export const FESTIVALS = [
  { name: 'Sprung Floor', kind: 'wide' },
  { name: 'Mirror Battle', kind: 'narrow' },
  { name: 'Full House', kind: 'box' },
  { name: 'Eight Count', kind: 'narrow' },
  { name: 'Offbeat Cup', kind: 'wide' },
  { name: 'On the One', kind: 'box' },
];

// The plans (demo prices: the client swaps in their own)
export const PLANS = [
  {
    id: 'one',
    name: '1× a week',
    price: '95',
    note: 'To start at your own pace.',
    items: ['One class of your choice', 'Switch classes anytime', 'End-of-semester showcase'],
  },
  {
    id: 'two',
    name: '2× a week',
    price: '165',
    note: 'The plan most students pick.',
    featured: 'Most popular',
    items: ['Up to two classes', 'Saturday open class', 'End-of-semester showcase'],
  },
  {
    id: 'unlimited',
    name: 'Unlimited',
    price: '239',
    note: 'For people who never stop.',
    items: ['Every class for your age group', 'Summer intensive at 30% off', 'Showcase and in-house battles'],
  },
];
