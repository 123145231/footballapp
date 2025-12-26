export interface Area {
  id: number;
  name: string;
  code: string | null;
  flag: string | null;
}

export interface Season {
  id: number;
  name: string;
  start: string;
  end: string;
  competitionName: string;
}

export interface Competition {
  id: number;
  name: string;
  code: string;
  type: string;
  emblem: string;
  area: Area;
  currentSeason: Season | null;
}

export interface CompetitionsData {
  total: number;
  current_page: number;
  per_page: number;
  competitions: Competition[];
}

export interface CompetitionsApiResponse {
  success: boolean;
  message: string | null;
  data: CompetitionsData;
}
