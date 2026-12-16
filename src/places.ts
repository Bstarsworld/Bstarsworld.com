// Every place on the globe. Add a place = add one entry here; the dot, the list, the counts and the arcs all follow.
// Every piece of work is either 'music' (Bstar performing: music videos, live sets, rap reels) or 'moment' (everything else:
// travel, shoots, BTS, events, podcasts, milestones). A place's dot colour follows its work: all music, all moments, or both.
// lat/lng: right-click the spot in Google Maps and copy the two numbers it shows.
// Songs themselves live in music.ts (the discography player), not here.

export type Kind = 'music' | 'moments' | 'both';
export type WorkKind = 'music' | 'moment';
export type Work = { title: string; m: WorkKind; url?: string; type?: string; yt?: string };   // yt = YouTube id, shows the thumbnail
export type Place = {
  id: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  kind: Kind;         // worked out from the work below
  year?: string;
  blurb?: string;
  work: Work[];
  home?: boolean;     // the origin: the arcs start here
};

// YouTube video and Instagram post (reels open under /p/ too).
const yt = (id: string, title: string, type: string, m: WorkKind): Work => ({ title, type, m, url: `https://www.youtube.com/watch?v=${id}`, yt: id });
const ig = (code: string, title: string, type: string, m: WorkKind): Work => ({ title, type, m, url: `https://www.instagram.com/p/${code}/` });

// Found on Bstar's public YouTube and Instagram (titles, captions, location tags), plus places Bstar named.
const RAW: Omit<Place, 'kind'>[] = [
  { id: 'leesburg', city: 'Leesburg', country: 'Florida, United States', lat: 28.8108, lng: -81.8779, home: true, year: 'Origin',
    blurb: 'Hometown. Where it all started: the origin piece Hometown Music, plus live shows at home.',
    work: [
      yt('f_ZJKLFzs2g', 'Hometown Music (Official Music Video)', 'Music video', 'music'),
      yt('BvjTkMA_zqg', 'Climbing Up the Ladder (Official Video)', 'Music video', 'music'),
      yt('2e6cIYQ9VZk', 'Big Dreams ft. Jahmeric (Live)', 'Live', 'music'),
      yt('waau1jjo7EE', 'We Just Wanna Be Young (Live)', 'Live', 'music'),
      yt('ehZGuAwVo5E', 'A Kiss From the Good Life', 'Song', 'music'),
      ig('CVV-lNnrXlf', 'New music written for the hometown (352)', 'Reel · 2021', 'music'),
      ig('CMuwyyuMOlF', 'Back where it all started, working with Florida creatives', 'Instagram · 2021', 'moment'),
    ] },
  { id: 'dtla', city: 'Los Angeles', country: 'California, United States', lat: 34.0407, lng: -118.2468,
    blurb: 'Home base since the one-way flight to LA. Live sessions in DTLA, music videos across the city, Pressers Radio, and shows and shoots all around Southern California: NAMM in Anaheim, Cine Gear at Warner Bros, Santa Monica and more.',
    work: [
      yt('FGnKsHwqqSw', 'Bstar Delivers Heat on Pressers Radio', 'Performance', 'music'),
      yt('kztjddN3YKk', 'Childish (Official Music Video) x Hi_Fii', 'Music video', 'music'),
      yt('uQWeUMdfrBo', 'Tweety (Violin Flip) x Volkan, FD Photo Studios DTLA', 'Performance', 'music'),
      yt('l2JCYwBpaJg', 'Back Outside Again (Live From DTLA)', 'Live', 'music'),
      yt('VSEIUpSNXz4', 'All Day ft. Shayla The Artist (Live From DTLA)', 'Live', 'music'),
      yt('-qO2SxNsj0s', 'Practice Session 1: Live from Pirate L.A. Studios', 'Live', 'music'),
      yt('FkER8ktkPlg', 'Childish (Live at NAMM)', 'Live · Anaheim', 'music'),
      yt('PZoua96wmno', 'Diamonds (Live at NAMM)', 'Live · Anaheim', 'music'),
      ig('Cq_OLprszGb', 'Live at the Anaheim Marriott with Bass Boss', 'Live · Anaheim · 2023', 'music'),
      ig('DQxSOMuk_Zt', 'Overcast days at the beach (new music)', 'Reel · Santa Monica · 2025', 'music'),
      yt('4UGV3rBzzqw', 'Throw It: in-studio BTS w/ Artboy Productions', 'BTS', 'moment'),
      yt('rTLPBPX4mek', 'Free LA Library Recording Studio', 'Short', 'moment'),
      yt('m79RqMOVknA', 'I Moved to LA Chasing a Dream', 'Short', 'moment'),
      ig('C3OHO7MvrIG', 'NAMM after-party', 'North Hollywood · 2024', 'moment'),
      ig('DBUn3RtSGuw', 'Taught an iPhone filmmaking workshop', 'Workshop · Anaheim · 2024', 'moment'),
      ig('C8GBxkxS5bw', 'Cine Gear Expo at Warner Bros. Studios', 'Event · Burbank · 2024', 'moment'),
      ig('CwD7D5fBJPj', 'Linking up with Boosie Badazz', 'Riverside County · 2023', 'moment'),
      ig('DKflg-4B8MI', 'More Pressure Incoming shoot', 'Shoot · Santa Monica · 2025', 'moment'),
    ] },
  { id: 'hollywood', city: 'Hollywood', country: 'California, United States', lat: 34.0983, lng: -118.3267, year: '2012–2014',
    blurb: 'Studied film at The Los Angeles Film School, where the directing side started.',
    work: [ig('CAYWje5DZu2', 'On top of the world at the Hollywood Sign', 'Instagram · 2020', 'moment')] },
  { id: 'santa-barbara', city: 'Santa Barbara', country: 'California, United States', lat: 34.4208, lng: -119.6982,
    blurb: 'Motion, with @imkennethy.',
    work: [{ title: 'Motion (Bstar x @imkennethy)', type: 'Music video', m: 'music', url: 'https://youtu.be/2xs3vO7fNvk', yt: '2xs3vO7fNvk' }] },
  { id: 'atlanta', city: 'Atlanta', country: 'Georgia, United States', lat: 33.749, lng: -84.388,
    blurb: 'Music videos shot in the A, including Tweety with Boosie Badazz.',
    work: [
      yt('yHOJj2PbqYI', 'Tweety ft. Boosie Badazz (Official Music Video)', 'Music video', 'music'),
      yt('Ij-rSZoAooc', "Saucin' (Official Music Video)", 'Music video', 'music'),
      ig('B9Ua474Hdkh', 'Tweety ft. Boosie Badazz, release teaser', 'Reel · 2020', 'music'),
      ig('CXJtulnpssc', "Behind the scenes of Saucin'", 'BTS · 2021', 'moment'),
      ig('CUf1woCv0Dw', 'B-Room vibes in Atlanta', 'Instagram · 2021', 'moment'),
    ] },
  { id: 'daytona', city: 'Daytona Beach', country: 'Florida, United States', lat: 29.2109, lng: -81.0247, year: '2010',
    blurb: 'Recording in the Bethune-Cookman recording studio.',
    work: [{ title: 'The Making of "I Need You In My Dreams"', type: 'Studio', m: 'music', url: 'https://youtu.be/rEdXckauNfY', yt: 'rEdXckauNfY' }] },
  { id: 'orlando', city: 'Orlando', country: 'Florida, United States', lat: 28.5384, lng: -81.3789, year: '2011',
    blurb: 'Rocking the Central Florida Fair with Intrepid Music, years before the move to LA.',
    work: [yt('P2n7N_LL9HI', 'Bstar & Intrepid Music Rock the Central Florida Fair', 'Live', 'music')] },
  { id: 'ocala', city: 'Ocala', country: 'Florida, United States', lat: 29.1872, lng: -82.1401, year: '2012',
    blurb: 'One of the first performances ever.',
    work: [ig('CCbhM5cDVvs', 'Throwback: one of my first performances (2012)', 'Live', 'music')] },
  { id: 'las-vegas', city: 'Las Vegas', country: 'Nevada, United States', lat: 36.1699, lng: -115.1398, year: '2022',
    blurb: 'Performed at Saucy Saturdays at The Usual Place, plus a one-day Vegas content run.',
    work: [
      ig('CkzfC23jKxB', 'Performing at Saucy Saturdays, The Usual Place', 'Live · Nov 2022', 'music'),
      ig('ClRnl-1S_ta', 'I always play big when I go to Vegas', 'Instagram · 2022', 'moment'),
      ig('CcqqDF9v9RR', '#OneDayInVegas', 'Instagram · 2022', 'moment'),
    ] },
  { id: 'new-york', city: 'New York City', country: 'New York, United States', lat: 40.7128, lng: -74.006, year: '2020–2023',
    blurb: 'Podcast guest spot, photoshoots around the city, and a 2023 photo dump.',
    work: [
      ig('CE_3SLCjLlk', "Guest on the Who's Manzi's Dis podcast", 'Podcast · 2020', 'moment'),
      ig('CEIA9fKDO-6', 'Photoshoots in New York', 'Shoot · 2020', 'moment'),
      ig('CD9RnRxjREv', 'A rainy day in New York', 'Instagram · 2020', 'moment'),
      ig('CzAMCTdpueA', 'NY photo dump', 'Instagram · 2023', 'moment'),
    ] },
  { id: 'new-jersey', city: 'New Jersey', country: 'New Jersey, United States', lat: 40.0583, lng: -74.4057, year: '2020',
    blurb: 'Celebrating We Are Jersey Magazine’s 6th anniversary.',
    work: [ig('CFNXd07j6Re', 'We Are Jersey Magazine, 6th anniversary', 'Instagram · 2020', 'moment')] },
  { id: 'miami', city: 'Miami', country: 'Florida, United States', lat: 25.7617, lng: -80.1918, year: '2023',
    blurb: 'No Reservation hit the Spotify charts at #91. Shoutout to the City of Miami.',
    work: [ig('CsRiJi1OH0O', 'No Reservation enters the Spotify charts at #91', 'Milestone · 2023', 'moment')] },
  { id: 'austin', city: 'Austin', country: 'Texas, United States', lat: 30.2672, lng: -97.7431, year: '2023',
    blurb: 'Street-team promo at SXSW.',
    work: [ig('Cp8Xv-gpVrF', 'This is how we promo at SXSW', 'SXSW · 2023', 'moment')] },
  { id: 'canton', city: 'Canton', country: 'Georgia, United States', lat: 34.2368, lng: -84.4908, year: '2024',
    work: [ig('C-Sr6essswB', '"I don’t wanna feel this way", the story behind the song', 'Instagram · 2024', 'moment')] },
  { id: 'maui', city: 'Maui', country: 'Hawaii, United States', lat: 20.7984, lng: -156.3319, year: '2020',
    blurb: 'Cliff diving with the locals, and a Maui vlog for the YouTube channel.',
    work: [
      ig('CITsPjFj4nx', 'Cliff diving in Maui', 'Instagram · Dec 2020', 'moment'),
      ig('CH06IO6jQLB', 'Maui vlog announcement', 'Instagram · 2020', 'moment'),
      ig('Cbf5t-1vOjD', 'Throwback to Maui', 'Instagram · 2022', 'moment'),
    ] },
  { id: 'rosarito', city: 'Rosarito', country: 'Baja California, Mexico', lat: 32.3427, lng: -117.0618, year: '2019',
    blurb: 'Chillin’ at the Rosarito Beach Hotel.',
    work: [ig('CAdiqkAjG0x', 'Throwback to Mexico', 'Instagram · 2020', 'moment')] },
  { id: 'jamaica', city: 'Montego Bay', country: 'Jamaica', lat: 18.4762, lng: -77.8939, year: '2021',
    blurb: 'Jamaica: Montego Bay and Rick’s Café in Negril.',
    work: [
      ig('CWi4L5Erne9', 'Montego Bay', 'Instagram · 2021', 'moment'),
      ig('CWqyfE1PkMY', "Rick's Café, Negril", 'Instagram · 2021', 'moment'),
    ] },
  { id: 'hong-kong', city: 'Hong Kong', country: 'Hong Kong', lat: 22.3193, lng: 114.1694, year: '2019',
    blurb: 'Shot the Hong Kong edition of Climbing Up the Ladder here in 2019.',
    work: [
      yt('So36AurugLA', 'Climbing Up the Ladder (2019 Hong Kong Edition)', 'Music video', 'music'),
      ig('CdwA_SvvnQW', 'Hong Kong throwback', 'Instagram · 2022', 'moment'),
    ] },
];

const kindOf = (work: Work[]): Kind => {
  const music = work.some((w) => w.m === 'music'), moments = work.some((w) => w.m === 'moment');
  return music && moments ? 'both' : music ? 'music' : 'moments';
};
// Music first inside each place, moments after.
export const PLACES: Place[] = RAW.map((p) => ({
  ...p,
  kind: kindOf(p.work),
  work: [...p.work.filter((w) => w.m === 'music'), ...p.work.filter((w) => w.m === 'moment')],
}));

export const KIND_LABEL: Record<Kind, string> = { music: 'Music', moments: 'Moments', both: 'Music + Moments' };
export const KIND_COLOR: Record<Kind, string> = { music: '#ff4fd8', moments: '#38e8ff', both: '#ffd166' };
export const WORK_COLOR: Record<WorkKind, string> = { music: KIND_COLOR.music, moment: KIND_COLOR.moments };
