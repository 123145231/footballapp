
export interface Team {
  id: number;
  name: string;
  short_name: string;
  tla: string;
  crest: string | null;
}

export interface ScoreTime {
  home: number | null;
  away: number | null;
}

export interface Score {
  winner: string | null;
  duration: string;
  fullTime: ScoreTime;
  halfTime: ScoreTime;
  extraTime: ScoreTime;
  penalties: ScoreTime;
}

export interface Fixture {
  id: number;
  competition: Competition;
  utcDate: string;
  status: string; // TIMED, SCHEDULED, LIVE, IN_PLAY, FINISHED
  matchday: number;
  stage: string;
  group: string | null;
  homeTeam: Team;
  awayTeam: Team;
  score: Score;
  isPinned: boolean;
}

export interface Pagination {
    current_page: number;
    per_page: number;
    total: number;
}

export interface FixturesData {
  fixtures: Fixture[];
  pagination: Pagination;
}

export interface FixturesApiResponse {
  success: boolean;
  message: string | null;
  data: FixturesData;
}


export interface PlayerStatistics {
  fouls?: number;
  rating?: number;
  duelWon?: number;
  keyPass?: number;
  touches?: number;
  duelLost?: number;
  aerialWon?: number;
  totalPass?: number;
  aerialLost?: number;
  goalAssist?: number;
  accuratePass?: number;
  dispossessed?: number;
  expectedGoals?: number;
  minutesPlayed?: number;
  totalClearance?: number;
  bigChanceMissed?: number;
  expectedAssists?: number;
  possessionLostCtrl?: number;
  onTargetScoringAttempt?: number;
  saves?: number;
  punches?: number;
  goodHighClaim?: number;
  goalsPrevented?: number;
  totalLongBalls?: number;
  accurateLongBalls?: number;
  savedShotsFromInsideTheBox?: number;
  totalCross?: number;
  wonContest?: number;
  totalTackle?: number;
  totalContest?: number;
  accurateCross?: number;
  challengeLost?: number;
  wasFouled?: number;
  interceptionWon?: number;
  outfielderBlock?: number;
  bigChanceCreated?: number;
  shotOffTarget?: number;
  blockedScoringAttempt?: number;
  totalOffside?: number;
  totalKeeperSweeper?: number;
  accurateKeeperSweeper?: number;
  clearanceOffLine?: number;
  ratingVersions?: {
    original: number;
    alternative: number | null;
  };
}

export interface Player {
  id: number;
  name: string;
  position: string | null;
  shirt_number: number;
  is_substitute: number;
  statistics?: PlayerStatistics;
}

export interface LineupPlayer extends Player {
  grid: string;
}




export interface Competition {
  id: number;
  name: string;
  code: string;
  type: string;
  emblem: string;
  area: {
    id: number;
    name: string;
    code: string | null;
    flag: string;
  };
  currentSeason: {
    id: number;
    name: string;
    start: string;
    end: string;
    competitionName: string;
  };
}

export interface FixtureDetail {
  id: number;
  competition: Competition;
  utcDate: string;
  status: string;
  matchday: number;
  stage: string;
  group: string | null;
  homeTeam: Team;
  awayTeam: Team;
  score: Score;
  isPinned: boolean;
}

export interface LineupData {
  formation: string;
  startXI: { [key: string]: LineupPlayer };
  sub: { [key: string]: Player };
}

export interface StatisticItem {
  name: string;
  home: string;
  away: string;
  compareCode: number;
  statisticsType: string;
  valueType: string;
  homeValue: number;
  awayValue: number;
  homeTotal: number | null;
  awayTotal: number | null;
  renderType: number;
  key: string;
}

export interface StatisticGroup {
  groupName: string;
  statisticsItems: StatisticItem[];
}

export interface StatisticPeriod {
  period: string;
  groups: StatisticGroup[];
}

export interface FixtureDetailResponse {
  success: boolean;
  message: string | null;
  data: {
    fixture: FixtureDetail;
    statistics: StatisticPeriod[];
  };
}

export interface LineupResponse {
  success: boolean;
  message: string | null;
  data: {
    home_lineup: LineupData;
    away_lineup: LineupData;
  };
}
