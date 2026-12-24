// Bstar's full discography, one long playlist that plays straight through on the site (free YouTube audio, no paywall).
// Built by cross-checking YouTube Music (both artist pages: "Bstar" and "BSTAR"), Spotify, Apple Music and SoundCloud
// in Dec 2026. One entry per song: re-uploads and EP repeats are dropped (Meet Me There, No Reservation and Run It Up
// sit on both a single and the Meet Me There EP; Free and The Long Way were uploaded twice; Non-Fiction Rap Vol. 1 is
// six earlier singles).
// Not playable here: Tweety (Reloaded) is only on Spotify and Apple Music, with no free YouTube copy.
// OTHER BSTARS: several artists use this name, and YouTube files some of their songs under Bstar's artist page.
// Before adding a song, check its YouTube credits: his say Intrepid Media Giant or Bernard Mathis, or name a collaborator
// he knows, and it shows on his own Apple Music page (artist 1500504967). Taken off for failing that: Shake Sum and
// Mental Battle (label "I Had To Do It", writer Shariden Batts) and On the Sofa (Mr Well Done, Namibia).
// yt = the song's YouTube Music track id. Newest first; features after Bstar's own songs.

export type Track = { title: string; yt: string; year?: number; with?: string; feature?: boolean };

export const TRACKS: Track[] = [
  { title: 'The Body', yt: 'aA2XPouiHH0', year: 2026 },
  { title: 'Meet Me There', yt: 'GIhKsoM2PXA', year: 2025, with: 'Internal Rhyme' },
  { title: 'LA Story', yt: 'fPhSS0cfAA8', year: 2025, with: 'Internal Rhyme' },
  { title: 'Run It Up', yt: 'XGs6XnLWcvY', year: 2025, with: 'Internal Rhyme' },
  { title: 'Heaven Knows', yt: '9kGW8jNYyDE', year: 2025, with: 'Internal Rhyme' },
  { title: 'Not a Love Song', yt: 'epkj1YO6EuU', year: 2025 },
  { title: 'Drama Queen', yt: 'f0udHmEzZlc', year: 2024, with: 'Nych Clark' },
  { title: 'Practice & Improve (Freestyle)', yt: 'ZAnjEAAhEN4', year: 2024 },
  { title: 'Pray', yt: 'fd6p4pkwBoc', year: 2023, with: 'Sophia Wells & Vitus King' },
  { title: 'Motion', yt: 'plyqUsqxiTA', year: 2023, with: 'imKENNETHY' },
  { title: 'All Gas No Breaks', yt: 'vDQ0vwWXdpo', year: 2023, with: 'Lib' },
  { title: 'Dribble', yt: '5jfHWaEgmg8', year: 2023 },
  { title: 'Energy', yt: 'L-gI_ej3DQI', year: 2023 },
  { title: 'Childish', yt: 'Oy8WeAjxgD0', year: 2023, with: 'Reef LvL' },
  { title: 'No Reservation', yt: 'rlHAxrfMiGc', year: 2022, with: 'Internal Rhyme' },
  { title: 'Diamonds', yt: 'BDX9YhqY9Bk', year: 2022 },
  { title: 'NO MATTER WHAT', yt: 'JHjNMWyPIQQ', year: 2022 },
  { title: 'The Long Way', yt: '00xT1x43LS0', year: 2022 },
  { title: 'Free', yt: 'k2Mbyybi810', year: 2022 },
  { title: 'Back Outside Again', yt: 'mtGWGVuB6x4', year: 2022 },
  { title: 'My Struggle', yt: 'ymQG67okEfY', year: 2022 },
  { title: 'Dreams', yt: 'fCdUEjsT1vk', year: 2022 },
  { title: 'Love Me', yt: 'FrvVwAd4cRE', year: 2021 },
  { title: 'Come Up', yt: 'MlCy8m_O6mA', year: 2021 },
  { title: 'Up (352)', yt: '0EDWIiC_me4', year: 2021 },
  { title: 'Throw It', yt: 's8RMeRgi7Dw', year: 2021 },
  { title: 'All Day', yt: 'uK8MQYuqh0E', year: 2021, with: 'Shayla The Artist' },
  { title: "Saucin'", yt: 'ROILI75KIUk', year: 2021 },
  { title: 'Civil War', yt: 'ufHrlCEzILc', year: 2020, with: 'VolX & Jessica Raeanne' },
  { title: 'Climbing up the Ladder', yt: 'CmcD2u1vq9w', year: 2020 },
  { title: 'Tweety', yt: 'bGQAupm7-to', year: 2020, with: 'Boosie Badazz' },
  // Features (Bstar on other artists' songs, as credited on his Spotify profile)
  { title: 'Body', yt: 'RlEmQbAdbVQ', with: 'Sunset Mafia', feature: true },
  { title: 'Ice Cream Cold', yt: 'fnoe-3iAml0', with: 'Sunset Mafia', feature: true },
  { title: 'Fiji Water (Radio Edit)', yt: '0SW_IZfyIpU', with: 'Sunset Mafia', feature: true },
  { title: 'Both Sides', yt: 'd5cLAf2znIE', with: 'Larry Beville & NuSnse', feature: true },
  { title: 'Casanova', yt: 'NFzIAyg2xqE', with: 'Jemi9ice', feature: true },
  { title: 'Okay', yt: '5I-uL9MrUsM', with: 'Jemi9ice', feature: true },
];

export const STREAM_LINKS = [
  { name: 'YouTube Music', url: 'https://music.youtube.com/@BstarsWorld' },
  { name: 'Spotify', url: 'https://open.spotify.com/artist/2zhmsu0oNMCAThnlGhbrrD' },
  { name: 'Apple Music', url: 'https://music.apple.com/us/artist/bstar/1500504967' },
  { name: 'SoundCloud', url: 'https://soundcloud.com/bstarsworld' },
];
