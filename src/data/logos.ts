import {
  siAdidas,
  siDell,
  siIkea,
  siUber,
  siAndroid,
  siApple,
  siBmw,
  siDiscord,
  siFigma,
  siFirefox,
  siGithub,
  siGooglechrome,
  siInstagram,
  siMcdonalds,
  siNetflix,
  siNike,
  siPinterest,
  siPlaystation,
  siPuma,
  siReddit,
  siSnapchat,
  siSpotify,
  siStarbucks,
  siTwitch,
  siWhatsapp,
  siYoutube,
  type SimpleIcon,
} from "simple-icons";

export type LogoCategory = "Tech" | "Social" | "Entertainment" | "Food" | "Style" | "Auto";
export type Difficulty = "Easy" | "Medium" | "Tricky";
export type CutKind = "band" | "hole" | "corner" | "quarter" | "slash";

export interface LogoCut {
  kind: CutKind;
  x: number;
  y: number;
  size: number;
  angle?: number;
}

export interface LogoEntry {
  id: string;
  name: string;
  icon: SimpleIcon;
  color: string;
  ink: "light" | "dark";
  category: LogoCategory;
  difficulty: Difficulty;
  hint: string;
  fact: string;
  missing: string;
  cuts: LogoCut[];
}

const logo = (
  id: string,
  name: string,
  icon: SimpleIcon,
  color: string,
  category: LogoCategory,
  difficulty: Difficulty,
  hint: string,
  fact: string,
  missing: string,
  cuts: LogoCut[],
  ink: "light" | "dark" = "light",
): LogoEntry => ({ id, name, icon, color, category, difficulty, hint, fact, missing, cuts, ink });

// Three substantial removals per mark: these are intentionally destructive puzzles,
// not logos with a cosmetic scratch. Each arrangement is authored around the glyph.
export const LOGOS: LogoEntry[] = [
  logo("apple", "Apple", siApple, "#171717", "Tech", "Easy", "Think phones, laptops and a very famous fruit.", "The original 1977 Apple mark was rainbow-striped; the familiar silhouette has stayed remarkably consistent.", "A wide diagonal slice, the upper-left curve and lower-right edge", [
    { kind: "slash", x: 11, y: 12, size: 4.8, angle: -35 },
    { kind: "hole", x: 6.5, y: 8.5, size: 5.8 },
    { kind: "corner", x: 16, y: 15, size: 8 },
  ]),
  logo("nike", "Nike", siNike, "#ff5a36", "Style", "Easy", "Just do it. This mark is often seen on trainers.", "Carolyn Davidson designed the swoosh in 1971 while she was a graphic design student.", "Two broad interruptions and the end of the swoosh", [
    { kind: "band", x: 12, y: 13, size: 5.2, angle: -14 },
    { kind: "slash", x: 6, y: 12, size: 4.2, angle: 57 },
    { kind: "hole", x: 19, y: 13, size: 6 },
  ]),
  logo("spotify", "Spotify", siSpotify, "#1ed760", "Entertainment", "Easy", "Your playlists probably live here.", "Spotify was founded in Stockholm in 2006; its three curved lines suggest sound waves.", "Most of two sound-wave bands and the upper-right rim", [
    { kind: "band", x: 12, y: 8, size: 4.2, angle: 12 },
    { kind: "band", x: 12, y: 16, size: 4.1, angle: -8 },
    { kind: "corner", x: 16, y: 0, size: 8 },
  ], "dark"),
  logo("youtube", "YouTube", siYoutube, "#ff0033", "Entertainment", "Easy", "A red play button and endless videos.", "The first YouTube video, ‘Me at the zoo’, was uploaded by co-founder Jawed Karim in April 2005.", "The play symbol, upper-right corner and lower band", [
    { kind: "hole", x: 9.5, y: 12, size: 6.4 },
    { kind: "corner", x: 16, y: 0, size: 8 },
    { kind: "band", x: 12, y: 18, size: 4, angle: 0 },
  ]),
  logo("instagram", "Instagram", siInstagram, "#e1306c", "Social", "Easy", "Square photos, stories and reels.", "Instagram launched in 2010 and reached one million registered users in roughly two months.", "The lens, flash corner and a thick diagonal section", [
    { kind: "hole", x: 12, y: 12, size: 7.2 },
    { kind: "corner", x: 15, y: 0, size: 8 },
    { kind: "slash", x: 6, y: 12, size: 4, angle: -35 },
  ]),
  logo("whatsapp", "WhatsApp", siWhatsapp, "#25d366", "Social", "Easy", "Green chats, calls and voice notes.", "WhatsApp began in 2009 as a status-sharing app before messaging became its main feature.", "The phone, a diagonal of the bubble and its tail", [
    { kind: "hole", x: 11, y: 11, size: 6.6 },
    { kind: "slash", x: 15, y: 12, size: 4.5, angle: 38 },
    { kind: "corner", x: 0, y: 16, size: 8 },
  ], "dark"),
  logo("netflix", "Netflix", siNetflix, "#e50914", "Entertainment", "Easy", "The red N before your next binge-watch.", "Netflix started as a DVD-by-post service in 1997, a decade before it introduced streaming.", "Two wide cuts through the ribbon and its lower section", [
    { kind: "slash", x: 8, y: 12, size: 4.5, angle: 32 },
    { kind: "slash", x: 17, y: 12, size: 3.8, angle: -28 },
    { kind: "band", x: 12, y: 17, size: 4.2, angle: 0 },
  ]),
  logo("uber", "Uber", siUber, "#171717", "Tech", "Easy", "Tap, ride and watch your car approach on the map.", "Uber began as UberCab in San Francisco in 2009 and shortened its name the following year.", "The middle of the wordmark and two vertical letter sections", [
    { kind: "band", x: 12, y: 12, size: 4.8, angle: -8 },
    { kind: "slash", x: 6, y: 12, size: 4.2, angle: 0 },
    { kind: "slash", x: 18, y: 12, size: 4.2, angle: 0 },
  ]),
  logo("reddit", "Reddit", siReddit, "#ff4500", "Social", "Easy", "Subreddits, upvotes and a little alien called Snoo.", "Reddit’s alien mascot is named Snoo, a play on ‘what’s new?’.", "The antenna, most of the face and the lower edge", [
    { kind: "corner", x: 15, y: 0, size: 9 },
    { kind: "hole", x: 12, y: 13, size: 6.6 },
    { kind: "band", x: 12, y: 19, size: 4, angle: 0 },
  ]),
  logo("snapchat", "Snapchat", siSnapchat, "#f7e017", "Social", "Medium", "Disappearing snaps and a friendly ghost.", "The Snapchat ghost is called Ghostface Chillah, a nod to rapper Ghostface Killah.", "A broad diagonal, the ghost’s centre and lower-left edge", [
    { kind: "slash", x: 12, y: 12, size: 5, angle: -48 },
    { kind: "hole", x: 8, y: 9, size: 6.2 },
    { kind: "corner", x: 0, y: 16, size: 8 },
  ], "dark"),
  logo("pinterest", "Pinterest", siPinterest, "#bd081c", "Social", "Medium", "Mood boards, recipes and saved ideas.", "Pinterest’s name combines ‘pin’ and ‘interest’; the letter P also resembles a map pin.", "The centre of the P, a diagonal and the upper-left rim", [
    { kind: "hole", x: 13, y: 11, size: 6.4 },
    { kind: "slash", x: 8, y: 12, size: 4.4, angle: 32 },
    { kind: "corner", x: 0, y: 0, size: 7 },
  ]),
  logo("dell", "Dell", siDell, "#007db8", "Tech", "Easy", "Laptops, monitors and a tilted E inside a circle.", "Michael Dell started the company from his University of Texas dorm room in 1984.", "The tilted E, centre and lower part of the ring", [
    { kind: "slash", x: 12, y: 12, size: 4.6, angle: 42 },
    { kind: "hole", x: 7, y: 9, size: 5.8 },
    { kind: "band", x: 12, y: 18, size: 4, angle: 0 },
  ]),
  logo("discord", "Discord", siDiscord, "#5865f2", "Social", "Easy", "Servers, voice channels and gaming communities.", "Discord launched in 2015; its controller-like mascot is named Clyde.", "Clyde’s eyes, one cheek and the upper-right edge", [
    { kind: "band", x: 12, y: 9, size: 4.4, angle: -8 },
    { kind: "hole", x: 7, y: 15, size: 5.8 },
    { kind: "corner", x: 16, y: 0, size: 8 },
  ]),
  logo("twitch", "Twitch", siTwitch, "#9146ff", "Entertainment", "Medium", "Live streams, raids and purple chat bubbles.", "Twitch grew out of Justin.tv and became a standalone livestreaming platform in 2011.", "A quarter of the bubble, its centre stripe and lower tail", [
    { kind: "quarter", x: 14, y: 12, size: 10 },
    { kind: "slash", x: 8, y: 12, size: 4.2, angle: 20 },
    { kind: "band", x: 12, y: 18, size: 4, angle: -12 },
  ]),
  logo("figma", "Figma", siFigma, "#a259ff", "Tech", "Medium", "Collaborative design files with five colourful shapes.", "Figma’s mark stacks five geometric forms into a lowercase f-like silhouette.", "Two central shapes, the cap and lower-left form", [
    { kind: "hole", x: 13, y: 12, size: 6.8 },
    { kind: "band", x: 12, y: 5, size: 3.8, angle: 0 },
    { kind: "corner", x: 0, y: 16, size: 8 },
  ]),
  logo("github", "GitHub", siGithub, "#24292f", "Tech", "Easy", "Pull requests, repositories and an octocat.", "GitHub’s mascot is Octocat; this very game began as a GitHub Community GITAM project.", "A wide curved cut, the octocat’s centre and upper-right rim", [
    { kind: "slash", x: 12, y: 12, size: 4.6, angle: 42 },
    { kind: "hole", x: 9, y: 11, size: 6.2 },
    { kind: "corner", x: 16, y: 0, size: 8 },
  ]),
  logo("android", "Android", siAndroid, "#3ddc84", "Tech", "Easy", "A green robot found on millions of phones.", "Early Android version names followed desserts alphabetically, from Cupcake to Pie.", "The body, most of the head and the right side", [
    { kind: "band", x: 12, y: 14, size: 5.2, angle: 0 },
    { kind: "hole", x: 9, y: 6, size: 5.4 },
    { kind: "slash", x: 18, y: 12, size: 4, angle: 15 },
  ], "dark"),
  logo("chrome", "Google Chrome", siGooglechrome, "#fbbc05", "Tech", "Medium", "A circular browser icon in red, yellow, green and blue.", "Chrome’s public beta arrived in 2008; its icon has become flatter and simpler over time.", "The central circle, an outer quarter and a diagonal arc", [
    { kind: "hole", x: 12, y: 12, size: 8 },
    { kind: "quarter", x: 0, y: 0, size: 10 },
    { kind: "slash", x: 17, y: 12, size: 4, angle: 38 },
  ], "dark"),
  logo("firefox", "Firefox", siFirefox, "#ff7139", "Tech", "Tricky", "A fox curled around a globe in another browser.", "Firefox was originally named Phoenix, then Firebird, before adopting Firefox in 2004.", "The upper-left fox, central globe and a broad diagonal", [
    { kind: "quarter", x: 0, y: 0, size: 11 },
    { kind: "hole", x: 12, y: 12, size: 6.6 },
    { kind: "slash", x: 16, y: 12, size: 4.5, angle: -35 },
  ]),
  logo("playstation", "PlayStation", siPlaystation, "#0070d1", "Entertainment", "Medium", "A console brand with an upright P and flat S.", "The original PlayStation launched in Japan in December 1994 after a cancelled Nintendo partnership.", "The meeting point of P and S, the upright stem and lower curve", [
    { kind: "band", x: 12, y: 13, size: 5, angle: -22 },
    { kind: "slash", x: 8, y: 12, size: 4.2, angle: 5 },
    { kind: "hole", x: 17, y: 17, size: 5.8 },
  ]),
  logo("ikea", "IKEA", siIkea, "#0058a3", "Style", "Medium", "Flat-pack furniture, blue stores and Swedish meatballs.", "IKEA combines founder Ingvar Kamprad’s initials with Elmtaryd and Agunnaryd, his childhood farm and village.", "A wide band and two letter sections inside the oval", [
    { kind: "band", x: 12, y: 12, size: 5, angle: 0 },
    { kind: "slash", x: 6, y: 12, size: 4.2, angle: 0 },
    { kind: "slash", x: 18, y: 12, size: 4.2, angle: 0 },
  ]),
  logo("bmw", "BMW", siBmw, "#0066b1", "Auto", "Medium", "A round badge from a German car maker.", "BMW began as an aircraft-engine manufacturer; the blue and white reference Bavaria.", "One full quarter, the roundel’s centre and lower band", [
    { kind: "quarter", x: 12, y: 0, size: 12 },
    { kind: "hole", x: 10, y: 13, size: 6.4 },
    { kind: "band", x: 12, y: 19, size: 4, angle: 0 },
  ]),
  logo("puma", "Puma", siPuma, "#d71920", "Style", "Tricky", "A leaping big cat on sportswear.", "Puma and Adidas were both founded in Herzogenaurach, Germany, by brothers Rudolf and Adolf Dassler.", "The cat’s middle, hindquarters and head", [
    { kind: "slash", x: 13, y: 12, size: 5, angle: 25 },
    { kind: "hole", x: 8, y: 12, size: 6.4 },
    { kind: "corner", x: 16, y: 0, size: 8 },
  ]),
  logo("adidas", "Adidas", siAdidas, "#171717", "Style", "Tricky", "Three slanted bars and a famous sportswear rival.", "Adidas takes its name from founder Adolf ‘Adi’ Dassler.", "Two broad bar sections and the upper-right tip", [
    { kind: "band", x: 12, y: 8, size: 5, angle: -52 },
    { kind: "band", x: 12, y: 16, size: 4.4, angle: -52 },
    { kind: "corner", x: 16, y: 0, size: 8 },
  ]),
  logo("mcdonalds", "McDonald’s", siMcdonalds, "#ffc72c", "Food", "Easy", "Golden arches, fries and a quick meal.", "The golden arches form an M; they evolved from architectural arches used at early restaurants.", "The centre between the arches, one leg and the upper-right arch", [
    { kind: "band", x: 12, y: 12, size: 4.8, angle: 90 },
    { kind: "hole", x: 6, y: 16, size: 6 },
    { kind: "corner", x: 16, y: 0, size: 8 },
  ], "dark"),
  logo("starbucks", "Starbucks", siStarbucks, "#00704a", "Food", "Tricky", "Coffee cups with a twin-tailed siren.", "The Starbucks name was inspired by a character in Moby-Dick; its siren has changed several times.", "The siren’s centre, a diagonal and lower-left badge", [
    { kind: "hole", x: 12, y: 12, size: 7.2 },
    { kind: "slash", x: 16, y: 12, size: 4.4, angle: 35 },
    { kind: "corner", x: 0, y: 15, size: 9 },
  ]),
];

export const LOGO_MAP = new Map(LOGOS.map((entry) => [entry.id, entry]));
export const CATEGORIES: Array<"All" | LogoCategory> = ["All", "Tech", "Social", "Entertainment", "Food", "Style", "Auto"];
