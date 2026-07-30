const API_KEY = 'd29c9498-a390-4df6-9488-d1cdb5eb0cbd';
const BASE_URL = 'https://api.cricapi.com/v1';

export interface MatchInfo {
  id: string;
  name: string;
  matchType: string;
  status: string;
  venue: string;
  date: string;
  dateTimeGMT: string;
  teams: string[];
  teamInfo: { name: string; shortname: string; img: string }[];
  score: { r: number; w: number; o: number; inning: string }[];
  tossWinner: string;
  tossChoice: string;
  matchWinner: string;
  series_id: string;
  bbbEnabled: boolean;
  hasSquad: boolean;
}

export interface MatchResponse {
  apikey: string;
  data: MatchInfo[];
  status: string;
  info: { hitsToday: number; hitsLimit: number; credits: number; server: number; offsetRows: number; totalRows: number; queryTime: number; s: number };
}

export interface SingleMatchResponse {
  apikey: string;
  data: MatchInfo;
  status: string;
}

const mockMatchData: MatchInfo[] = [
  {
    id: "mock-1",
    name: "India vs Zimbabwe, 2nd T20I",
    matchType: "T20",
    status: "IND won by 90 runs",
    venue: "Harare Sports Club",
    date: new Date().toISOString().split('T')[0],
    dateTimeGMT: new Date().toISOString(),
    teams: ["India", "Zimbabwe"],
    teamInfo: [
      { name: "India", shortname: "IND", img: "https://flagcdn.com/w40/in.png" },
      { name: "Zimbabwe", shortname: "ZIM", img: "https://flagcdn.com/w40/zw.png" }
    ],
    score: [
      { r: 219, w: 5, o: 20, inning: "India Inning 1" },
      { r: 129, w: 10, o: 17.5, inning: "Zimbabwe Inning 1" }
    ],
    tossWinner: "India",
    tossChoice: "Batting",
    matchWinner: "India",
    series_id: "T20 2 of 3 (IND leads 2-0)",
    bbbEnabled: false,
    hasSquad: true
  },
  {
    id: "mock-2",
    name: "Netherlands vs Namibia",
    matchType: "ODI",
    status: "NAM need 75 runs in 44 balls to win",
    venue: "VRA Cricket Ground",
    date: new Date().toISOString().split('T')[0],
    dateTimeGMT: new Date().toISOString(),
    teams: ["Netherlands", "Namibia"],
    teamInfo: [
      { name: "Netherlands", shortname: "NED", img: "https://flagcdn.com/w40/nl.png" },
      { name: "Namibia", shortname: "NAM", img: "https://flagcdn.com/w40/na.png" }
    ],
    score: [
      { r: 251, w: 6, o: 50, inning: "Netherlands Inning 1" },
      { r: 177, w: 5, o: 42.4, inning: "Namibia Inning 1" }
    ],
    tossWinner: "Netherlands",
    tossChoice: "Batting",
    matchWinner: "",
    series_id: "ODI 118 of 144",
    bbbEnabled: true,
    hasSquad: true
  },
  {
    id: "mock-3",
    name: "West Indies vs Pakistan",
    matchType: "Test",
    status: "Rain delay - Time TBD",
    venue: "Kensington Oval",
    date: new Date().toISOString().split('T')[0],
    dateTimeGMT: new Date().toISOString(),
    teams: ["West Indies", "Pakistan"],
    teamInfo: [
      { name: "West Indies", shortname: "WI", img: "https://flagcdn.com/w40/jm.png" },
      { name: "Pakistan", shortname: "PAK", img: "https://flagcdn.com/w40/pk.png" }
    ],
    score: [
      { r: 23, w: 1, o: 6.4, inning: "West Indies Inning 1" }
    ],
    tossWinner: "Pakistan",
    tossChoice: "Bowling",
    matchWinner: "",
    series_id: "Test 1 of 2",
    bbbEnabled: false,
    hasSquad: false
  },
  {
    id: "mock-4",
    name: "Surrey vs Somerset",
    matchType: "T20",
    status: "Surrey need 45 runs in 30 balls",
    venue: "The Oval",
    date: new Date().toISOString().split('T')[0],
    dateTimeGMT: new Date().toISOString(),
    teams: ["Surrey", "Somerset"],
    teamInfo: [
      { name: "Surrey", shortname: "SUR", img: "https://via.placeholder.com/40/202124/FFFFFF?text=SUR" },
      { name: "Somerset", shortname: "SOM", img: "https://via.placeholder.com/40/202124/FFFFFF?text=SOM" }
    ],
    score: [
      { r: 185, w: 7, o: 20, inning: "Somerset Inning 1" },
      { r: 141, w: 3, o: 15, inning: "Surrey Inning 1" }
    ],
    tossWinner: "Somerset",
    tossChoice: "Batting",
    matchWinner: "",
    series_id: "T20 Blast",
    bbbEnabled: true,
    hasSquad: true
  },
  {
    id: "mock-5",
    name: "Australia vs England",
    matchType: "ODI",
    status: "Starts at 2:30 PM",
    venue: "MCG, Melbourne",
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    dateTimeGMT: new Date(Date.now() + 86400000).toISOString(),
    teams: ["Australia", "England"],
    teamInfo: [
      { name: "Australia", shortname: "AUS", img: "https://flagcdn.com/w40/au.png" },
      { name: "England", shortname: "ENG", img: "https://flagcdn.com/w40/gb-eng.png" }
    ],
    score: [],
    tossWinner: "",
    tossChoice: "",
    matchWinner: "",
    series_id: "ODI Series",
    bbbEnabled: false,
    hasSquad: true
  },
  {
    id: "mock-6",
    name: "Sweden U-19 vs Italy U-19",
    matchType: "ODI",
    status: "ITAY won by 7 wickets",
    venue: "Malmo Cricket Ground",
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Yesterday
    dateTimeGMT: new Date(Date.now() - 86400000).toISOString(),
    teams: ["Sweden U-19", "Italy U-19"],
    teamInfo: [
      { name: "Sweden U-19", shortname: "SWE", img: "https://flagcdn.com/w40/se.png" },
      { name: "Italy U-19", shortname: "ITA", img: "https://flagcdn.com/w40/it.png" }
    ],
    score: [
      { r: 122, w: 10, o: 40, inning: "Sweden U-19 Inning 1" },
      { r: 123, w: 3, o: 18.3, inning: "Italy U-19 Inning 1" }
    ],
    tossWinner: "Italy U-19",
    tossChoice: "Bowling",
    matchWinner: "Italy U-19",
    series_id: "U-19 World Cup Qualifier",
    bbbEnabled: false,
    hasSquad: false
  },
  {
    id: "mock-7",
    name: "Pakistan vs New Zealand",
    matchType: "T20",
    status: "NZ need 32 runs in 18 balls",
    venue: "Lahore Cricket Stadium",
    date: new Date().toISOString().split('T')[0],
    dateTimeGMT: new Date().toISOString(),
    teams: ["Pakistan", "New Zealand"],
    teamInfo: [
      { name: "Pakistan", shortname: "PAK", img: "https://flagcdn.com/w40/pk.png" },
      { name: "New Zealand", shortname: "NZ", img: "https://flagcdn.com/w40/nz.png" }
    ],
    score: [
      { r: 168, w: 6, o: 20, inning: "Pakistan Inning 1" },
      { r: 137, w: 5, o: 16.2, inning: "New Zealand Inning 1" }
    ],
    tossWinner: "Pakistan",
    tossChoice: "Batting",
    matchWinner: "",
    series_id: "T20I Series",
    bbbEnabled: true,
    hasSquad: true
  },
  {
    id: "mock-8",
    name: "South Africa vs Sri Lanka",
    matchType: "ODI",
    status: "South Africa won by 78 runs",
    venue: "Centurion Park",
    date: new Date(Date.now() - 172800000).toISOString().split('T')[0],
    dateTimeGMT: new Date(Date.now() - 172800000).toISOString(),
    teams: ["South Africa", "Sri Lanka"],
    teamInfo: [
      { name: "South Africa", shortname: "RSA", img: "https://flagcdn.com/w40/za.png" },
      { name: "Sri Lanka", shortname: "SL", img: "https://flagcdn.com/w40/lk.png" }
    ],
    score: [
      { r: 312, w: 7, o: 50, inning: "South Africa Inning 1" },
      { r: 234, w: 10, o: 45.3, inning: "Sri Lanka Inning 1" }
    ],
    tossWinner: "South Africa",
    tossChoice: "Batting",
    matchWinner: "South Africa",
    series_id: "ODI Tri-Series",
    bbbEnabled: false,
    hasSquad: true
  },
  {
    id: "mock-9",
    name: "India vs England",
    matchType: "Test",
    status: "Match starts tomorrow",
    venue: "Headingley",
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    dateTimeGMT: new Date(Date.now() + 86400000).toISOString(),
    teams: ["India", "England"],
    teamInfo: [
      { name: "India", shortname: "IND", img: "https://flagcdn.com/w40/in.png" },
      { name: "England", shortname: "ENG", img: "https://flagcdn.com/w40/gb-eng.png" }
    ],
    score: [],
    tossWinner: "",
    tossChoice: "",
    matchWinner: "",
    series_id: "Test Series",
    bbbEnabled: false,
    hasSquad: true
  },
  {
    id: "mock-10",
    name: "India vs South Africa",
    matchType: "T20",
    status: "Match starts next week",
    venue: "Wanderers Stadium",
    date: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    dateTimeGMT: new Date(Date.now() + 7 * 86400000).toISOString(),
    teams: ["India", "South Africa"],
    teamInfo: [
      { name: "India", shortname: "IND", img: "https://flagcdn.com/w40/in.png" },
      { name: "South Africa", shortname: "RSA", img: "https://flagcdn.com/w40/za.png" }
    ],
    score: [],
    tossWinner: "",
    tossChoice: "",
    matchWinner: "",
    series_id: "T20 Series",
    bbbEnabled: false,
    hasSquad: false
  },
  {
    id: "mock-11",
    name: "India vs New Zealand",
    matchType: "ODI",
    status: "Match starts next month",
    venue: "Wankhede Stadium",
    date: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    dateTimeGMT: new Date(Date.now() + 30 * 86400000).toISOString(),
    teams: ["India", "New Zealand"],
    teamInfo: [
      { name: "India", shortname: "IND", img: "https://flagcdn.com/w40/in.png" },
      { name: "New Zealand", shortname: "NZ", img: "https://flagcdn.com/w40/nz.png" }
    ],
    score: [],
    tossWinner: "",
    tossChoice: "",
    matchWinner: "",
    series_id: "ODI Series",
    bbbEnabled: false,
    hasSquad: false
  }
];

export const fetchLiveMatches = async (): Promise<MatchInfo[]> => {
  try {
    const response = await fetch(`${BASE_URL}/currentMatches?apikey=${API_KEY}&offset=0`);
    if (!response.ok) {
      return mockMatchData;
    }
    const data: MatchResponse = await response.json();
    if (data.status !== "success" || !data.data || data.data.length === 0) {
        return mockMatchData;
    }
    return data.data;
  } catch (error) {
    console.error("Error fetching live matches:", error);
    return mockMatchData;
  }
};

export const fetchAllMatches = async (): Promise<MatchInfo[]> => {
  try {
    const response = await fetch(`${BASE_URL}/matches?apikey=${API_KEY}&offset=0`);
    if (!response.ok) {
      return mockMatchData;
    }
    const data: MatchResponse = await response.json();
    if (data.status !== "success" || !data.data || data.data.length === 0) {
        return mockMatchData;
    }
    return data.data;
  } catch (error) {
    console.error("Error fetching all matches:", error);
    return mockMatchData;
  }
};

export const fetchMatchDetails = async (id: string): Promise<MatchInfo | null> => {
  try {
    if (id.startsWith("mock-")) {
        return mockMatchData.find(m => m.id === id) || null;
    }
    const response = await fetch(`${BASE_URL}/match_info?apikey=${API_KEY}&id=${id}`);
    if (!response.ok) throw new Error('Network response was not ok');
    const data: SingleMatchResponse = await response.json();
    return data.data || mockMatchData.find(m => m.id === id) || null;
  } catch (error) {
    console.error(`Error fetching match details for id ${id}:`, error);
    return mockMatchData.find(m => m.id === id) || null;
  }
};

export const fetchMatchScorecard = async (id: string): Promise<any> => {
    try {
      if (id === "mock-1") {
          return [
              {
                  inning: "India Inning 1",
                  score: 219, wickets: 5, overs: 20,
                  batting: [
                      { name: "Brian Bennett", dismissal: "c Ishan b Thakur", r: 32, b: 19, "4s": 3, "6s": 3, sr: 168.4 },
                      { name: "Ben Curran", dismissal: "c Dube b Yadav", r: 1, b: 5, "4s": 0, "6s": 0, sr: 20.0 }
                  ]
              },
              {
                  inning: "Zimbabwe Inning 1",
                  score: 129, wickets: 10, overs: 17.5,
                  batting: [
                      { name: "Dion Myers", dismissal: "b Bishnoi", r: 12, b: 9, "4s": 2, "6s": 0, sr: 133.3 },
                      { name: "Ryan Burl", dismissal: "c Rinku b Tilak", r: 20, b: 18, "4s": 2, "6s": 0, sr: 111.1 }
                  ]
              }
          ];
      }

      const response = await fetch(`${BASE_URL}/match_scorecard?apikey=${API_KEY}&id=${id}`);
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error(`Error fetching match scorecard for id ${id}:`, error);
      return null;
    }
  };
