export interface CityZone {
  slug: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color: number;
  accent: string;
  levelRequired: number;
}

export interface CityBuilding {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  roofColor: number;
  wallColor: number;
  missionId?: string;
}

export interface CityNpc {
  id: string;
  name: string;
  role: string;
  x: number;
  y: number;
  color: number;
  missionId: string;
  areaSlug: string;
}

export const WORLD_WIDTH = 1600;
export const WORLD_HEIGHT = 960;

export const CITY_ZONES: CityZone[] = [
  {
    slug: 'networking-village',
    name: '1. Networking Village',
    x: 40,
    y: 40,
    w: 360,
    h: 400,
    color: 0x0e2a3a,
    accent: '#22d3ee',
    levelRequired: 1,
  },
  {
    slug: 'computer-laboratory',
    name: '2. Computer Laboratory',
    x: 420,
    y: 40,
    w: 220,
    h: 400,
    color: 0x10313d,
    accent: '#38bdf8',
    levelRequired: 1,
  },
  {
    slug: 'ip-address-city',
    name: '3. IP Address City',
    x: 660,
    y: 40,
    w: 360,
    h: 400,
    color: 0x0f2f29,
    accent: '#10b981',
    levelRequired: 2,
  },
  {
    slug: 'server-district',
    name: '4. Server District',
    x: 1040,
    y: 40,
    w: 520,
    h: 400,
    color: 0x2f2511,
    accent: '#f59e0b',
    levelRequired: 3,
  },
  {
    slug: 'router-switching-center',
    name: '5. Router & Switching Center',
    x: 40,
    y: 500,
    w: 360,
    h: 420,
    color: 0x221b3d,
    accent: '#a78bfa',
    levelRequired: 4,
  },
  {
    slug: 'noc',
    name: '6. Network Operations Center',
    x: 420,
    y: 500,
    w: 420,
    h: 420,
    color: 0x1c1b42,
    accent: '#818cf8',
    levelRequired: 4,
  },
  {
    slug: 'cyber-security-center',
    name: '7. Cyber Security Center',
    x: 860,
    y: 500,
    w: 400,
    h: 420,
    color: 0x361325,
    accent: '#fb7185',
    levelRequired: 5,
  },
  {
    slug: 'isp-center',
    name: '8. ISP Core Center',
    x: 1280,
    y: 500,
    w: 280,
    h: 420,
    color: 0x12263a,
    accent: '#60a5fa',
    levelRequired: 5,
  },
];

export const CITY_BUILDINGS: CityBuilding[] = [
  { id: 'b-lab', name: 'Lab TJKT', x: 160, y: 120, w: 140, h: 85, roofColor: 0x06b6d4, wallColor: 0x1e293b, missionId: 'M1-VILLAGE-DEVICES' },
  { id: 'b-switch-room', name: 'Ruang Switch', x: 470, y: 120, w: 120, h: 80, roofColor: 0x0ea5e9, wallColor: 0x1e293b },
  { id: 'b-city-hall', name: 'Balai Subnet IP', x: 760, y: 120, w: 160, h: 90, roofColor: 0x10b981, wallColor: 0x1e293b, missionId: 'M2-IP-CITY' },
  { id: 'b-datacenter', name: 'Data Center DNS/DHCP', x: 1180, y: 120, w: 200, h: 95, roofColor: 0xf59e0b, wallColor: 0x1e293b, missionId: 'M3-SERVER-DISTRICT' },
  { id: 'b-router-hub', name: 'Core Router Hub', x: 140, y: 580, w: 150, h: 90, roofColor: 0x8b5cf6, wallColor: 0x1e293b },
  { id: 'b-noc', name: 'Menara NOC', x: 520, y: 580, w: 190, h: 95, roofColor: 0x6366f1, wallColor: 0x1e293b, missionId: 'M4-NOC-ROUTING' },
  { id: 'b-sec', name: 'Benteng Firewall', x: 960, y: 580, w: 180, h: 95, roofColor: 0xf43f5e, wallColor: 0x1e293b, missionId: 'M5-CYBER-CITY' },
  { id: 'b-isp', name: 'Gerbang Fiber ISP', x: 1340, y: 580, w: 150, h: 90, roofColor: 0x3b82f6, wallColor: 0x1e293b },
];

export const CITY_NPCS: CityNpc[] = [
  { id: 'npc-budi', name: 'Pak Budi', role: 'Kepala Lab TJKT', x: 250, y: 270, color: 0x22d3ee, missionId: 'M1-VILLAGE-DEVICES', areaSlug: 'networking-village' },
  { id: 'npc-citra', name: 'Citra', role: 'Admin IP Kota', x: 830, y: 280, color: 0x10b981, missionId: 'M2-IP-CITY', areaSlug: 'ip-address-city' },
  { id: 'npc-arif', name: 'Arif', role: 'SysAdmin Server', x: 1260, y: 280, color: 0xf59e0b, missionId: 'M3-SERVER-DISTRICT', areaSlug: 'server-district' },
  { id: 'npc-reza', name: 'Komandan Reza', role: 'Lead NOC Engineer', x: 610, y: 740, color: 0x818cf8, missionId: 'M4-NOC-ROUTING', areaSlug: 'noc' },
  { id: 'npc-maya', name: 'Maya', role: 'Cyber Security Analyst', x: 1050, y: 740, color: 0xfb7185, missionId: 'M5-CYBER-CITY', areaSlug: 'cyber-security-center' },
];
