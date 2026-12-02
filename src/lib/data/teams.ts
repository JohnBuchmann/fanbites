import type { Team } from '@/lib/types';

export const TEAMS: Team[] = [
  { id: 'nba_hawks', name: 'Hawks', city: 'Atlanta', abbreviation: 'ATL', league: 'nba', espnId: '1', colors: { primary: '#E03A3E', secondary: '#C1D32F' }, marketNote: 'Greater Atlanta area' },
  { id: 'nba_celtics', name: 'Celtics', city: 'Boston', abbreviation: 'BOS', league: 'nba', espnId: '2', colors: { primary: '#007A33', secondary: '#BA9653' }, marketNote: 'Greater Boston area' },
  { id: 'nba_nets', name: 'Nets', city: 'Brooklyn', abbreviation: 'BKN', league: 'nba', espnId: '17', colors: { primary: '#444444', secondary: '#999999' }, marketNote: 'New York metro area' },
  { id: 'nba_hornets', name: 'Hornets', city: 'Charlotte', abbreviation: 'CHA', league: 'nba', espnId: '30', colors: { primary: '#1D1160', secondary: '#00788C' }, marketNote: 'Charlotte metro area' },
  { id: 'nba_bulls', name: 'Bulls', city: 'Chicago', abbreviation: 'CHI', league: 'nba', espnId: '4', colors: { primary: '#CE1141', secondary: '#000000' }, marketNote: 'Chicagoland area' },
  { id: 'nba_cavaliers', name: 'Cavaliers', city: 'Cleveland', abbreviation: 'CLE', league: 'nba', espnId: '5', colors: { primary: '#860038', secondary: '#FDBB30' }, marketNote: 'Northeast Ohio' },
  { id: 'nba_mavericks', name: 'Mavericks', city: 'Dallas', abbreviation: 'DAL', league: 'nba', espnId: '6', colors: { primary: '#00538C', secondary: '#002B5E' }, marketNote: 'Dallas–Fort Worth area' },
  { id: 'nba_nuggets', name: 'Nuggets', city: 'Denver', abbreviation: 'DEN', league: 'nba', espnId: '7', colors: { primary: '#0E2240', secondary: '#FEC524' }, marketNote: 'Denver metro area' },
  { id: 'nba_pistons', name: 'Pistons', city: 'Detroit', abbreviation: 'DET', league: 'nba', espnId: '8', colors: { primary: '#C8102E', secondary: '#1D42BA' }, marketNote: 'Metro Detroit area' },
  { id: 'nba_warriors', name: 'Warriors', city: 'Golden State', abbreviation: 'GSW', league: 'nba', espnId: '9', colors: { primary: '#1D428A', secondary: '#FFC72C' }, marketNote: 'San Francisco Bay Area' },
  { id: 'nba_rockets', name: 'Rockets', city: 'Houston', abbreviation: 'HOU', league: 'nba', espnId: '10', colors: { primary: '#CE1141', secondary: '#000000' }, marketNote: 'Greater Houston area' },
  { id: 'nba_pacers', name: 'Pacers', city: 'Indiana', abbreviation: 'IND', league: 'nba', espnId: '11', colors: { primary: '#002D62', secondary: '#FDBB30' }, marketNote: 'Indianapolis metro area' },
  { id: 'nba_clippers', name: 'Clippers', city: 'Los Angeles', abbreviation: 'LAC', league: 'nba', espnId: '12', colors: { primary: '#C8102E', secondary: '#1D428A' }, marketNote: 'Greater Los Angeles area' },
  { id: 'nba_lakers', name: 'Lakers', city: 'Los Angeles', abbreviation: 'LAL', league: 'nba', espnId: '13', colors: { primary: '#552583', secondary: '#FDB927' }, marketNote: 'Greater Los Angeles area' },
  { id: 'nba_grizzlies', name: 'Grizzlies', city: 'Memphis', abbreviation: 'MEM', league: 'nba', espnId: '29', colors: { primary: '#5D76A9', secondary: '#12173F' }, marketNote: 'Memphis metro area' },
  { id: 'nba_heat', name: 'Heat', city: 'Miami', abbreviation: 'MIA', league: 'nba', espnId: '14', colors: { primary: '#98002E', secondary: '#F9A01B' }, marketNote: 'South Florida' },
  { id: 'nba_bucks', name: 'Bucks', city: 'Milwaukee', abbreviation: 'MIL', league: 'nba', espnId: '15', colors: { primary: '#00471B', secondary: '#EEE1C6' }, marketNote: 'Milwaukee metro area' },
  { id: 'nba_timberwolves', name: 'Timberwolves', city: 'Minnesota', abbreviation: 'MIN', league: 'nba', espnId: '16', colors: { primary: '#0C2340', secondary: '#236192' }, marketNote: 'Twin Cities area' },
  { id: 'nba_pelicans', name: 'Pelicans', city: 'New Orleans', abbreviation: 'NOP', league: 'nba', espnId: '3', colors: { primary: '#0C2340', secondary: '#C8102E' }, marketNote: 'Greater New Orleans area' },
  { id: 'nba_knicks', name: 'Knicks', city: 'New York', abbreviation: 'NYK', league: 'nba', espnId: '18', colors: { primary: '#006BB6', secondary: '#F58426' }, marketNote: 'New York metro area' },
  { id: 'nba_thunder', name: 'Thunder', city: 'Oklahoma City', abbreviation: 'OKC', league: 'nba', espnId: '25', colors: { primary: '#007AC1', secondary: '#EF3B24' }, marketNote: 'Oklahoma City metro area' },
  { id: 'nba_magic', name: 'Magic', city: 'Orlando', abbreviation: 'ORL', league: 'nba', espnId: '19', colors: { primary: '#0077C0', secondary: '#C4CED4' }, marketNote: 'Central Florida' },
  { id: 'nba_76ers', name: '76ers', city: 'Philadelphia', abbreviation: 'PHI', league: 'nba', espnId: '20', colors: { primary: '#006BB6', secondary: '#ED174C' }, marketNote: 'Greater Philadelphia area' },
  { id: 'nba_suns', name: 'Suns', city: 'Phoenix', abbreviation: 'PHX', league: 'nba', espnId: '21', colors: { primary: '#1D1160', secondary: '#E56020' }, marketNote: 'Phoenix metro area' },
  { id: 'nba_trailblazers', name: 'Trail Blazers', city: 'Portland', abbreviation: 'POR', league: 'nba', espnId: '22', colors: { primary: '#E03A3E', secondary: '#000000' }, marketNote: 'Portland metro area' },
  { id: 'nba_kings', name: 'Kings', city: 'Sacramento', abbreviation: 'SAC', league: 'nba', espnId: '23', colors: { primary: '#5A2D81', secondary: '#63727A' }, marketNote: 'Sacramento metro area' },
  { id: 'nba_spurs', name: 'Spurs', city: 'San Antonio', abbreviation: 'SAS', league: 'nba', espnId: '24', colors: { primary: '#444444', secondary: '#999999' }, marketNote: 'San Antonio metro area' },
  { id: 'nba_raptors', name: 'Raptors', city: 'Toronto', abbreviation: 'TOR', league: 'nba', espnId: '28', colors: { primary: '#CE1141', secondary: '#000000' }, marketNote: 'Greater Toronto area' },
  { id: 'nba_jazz', name: 'Jazz', city: 'Utah', abbreviation: 'UTA', league: 'nba', espnId: '26', colors: { primary: '#002B5C', secondary: '#F9A01B' }, marketNote: 'Salt Lake City metro area' },
  { id: 'nba_wizards', name: 'Wizards', city: 'Washington', abbreviation: 'WAS', league: 'nba', espnId: '27', colors: { primary: '#002B5C', secondary: '#E31837' }, marketNote: 'Washington DC metro area' },
];

export function getTeam(id: string): Team | undefined {
  return TEAMS.find((t) => t.id === id);
}
