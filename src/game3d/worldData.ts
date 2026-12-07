export interface Biome3D {
  slug: string;
  level: number;
  name: string;
  subtitle: string;
  welcomeBanner: string;
  centerX: number;
  centerZ: number;
  radius: number;
  groundColor: number;
  skyColor: number;
  fogColor: number;
  treeStyle: 'green' | 'sakura' | 'palm' | 'cyber' | 'coral';
  buildingStyle: 'village' | 'desert' | 'sakura' | 'noc' | 'underwater';
}

export interface Npc3D {
  id: string;
  name: string;
  role: string;
  missionId: string;
  biomeSlug: string;
  x: number;
  z: number;
  shirtColor: number;
  pantsColor: number;
  hairColor: number;
  hasHat?: boolean;
}

export interface NetworkProp3D {
  id: string;
  label: string;
  kind: 'router' | 'server' | 'signboard' | 'fiberbox';
  biomeSlug: string;
  x: number;
  z: number;
  tip: string;
}

export const BIOMES_3D: Biome3D[] = [
  {
    slug: 'networking-village',
    level: 1,
    name: 'Networking Village',
    subtitle: 'Lab Komputer & Dasar LAN',
    welcomeBanner: 'Selamat datang di Networking Village! Temui Pak Budi di depan Lab TJKT.',
    centerX: 0,
    centerZ: 0,
    radius: 34,
    groundColor: 0x76c442,
    skyColor: 0x87ceeb,
    fogColor: 0xb7e4f9,
    treeStyle: 'green',
    buildingStyle: 'village',
  },
  {
    slug: 'ip-address-city',
    level: 2,
    name: 'IP Address City',
    subtitle: 'Zona Subnetting & IPv4',
    welcomeBanner: 'Selamat datang di IP Address City! Temui Citra untuk memperbaiki subnet /26.',
    centerX: 74,
    centerZ: 0,
    radius: 34,
    groundColor: 0xf4cf76,
    skyColor: 0xffe49e,
    fogColor: 0xfae7b5,
    treeStyle: 'palm',
    buildingStyle: 'desert',
  },
  {
    slug: 'server-district',
    level: 3,
    name: 'Server District',
    subtitle: 'Taman Sakura DHCP & DNS',
    welcomeBanner: 'Selamat datang di Server District! Temui Arif untuk investigasi CLI DNS.',
    centerX: 148,
    centerZ: 0,
    radius: 34,
    groundColor: 0x89d966,
    skyColor: 0xcbe8ff,
    fogColor: 0xdff2ff,
    treeStyle: 'sakura',
    buildingStyle: 'sakura',
  },
  {
    slug: 'noc',
    level: 4,
    name: 'NOC & Routing Hub',
    subtitle: 'Router, Switch & VLAN',
    welcomeBanner: 'Selamat datang di Menara NOC! Temui Komandan Reza untuk merakit topologi.',
    centerX: 74,
    centerZ: 74,
    radius: 34,
    groundColor: 0x4b5c8a,
    skyColor: 0x2a3b68,
    fogColor: 0x3b4e82,
    treeStyle: 'cyber',
    buildingStyle: 'noc',
  },
  {
    slug: 'cyber-security-center',
    level: 5,
    name: 'Cyber Ocean & ISP',
    subtitle: 'Kabel Bawah Laut & Firewall',
    welcomeBanner: 'Selamat datang di Cyber Ocean & ISP! Temui Maya di Kubah Firewall.',
    centerX: 148,
    centerZ: 74,
    radius: 34,
    groundColor: 0x99f0eb,
    skyColor: 0x42b7c7,
    fogColor: 0x84e3eb,
    treeStyle: 'coral',
    buildingStyle: 'underwater',
  },
];

export const NPCS_3D: Npc3D[] = [
  {
    id: 'npc-budi',
    name: 'Pak Budi',
    role: 'Kepala Lab TJKT',
    missionId: 'M1-VILLAGE-DEVICES',
    biomeSlug: 'networking-village',
    x: -4,
    z: -6,
    shirtColor: 0x7c4a2d,
    pantsColor: 0x1e293b,
    hairColor: 0x1e1b18,
    hasHat: true,
  },
  {
    id: 'npc-citra',
    name: 'Citra',
    role: 'Admin IP Kota',
    missionId: 'M2-IP-CITY',
    biomeSlug: 'ip-address-city',
    x: 70,
    z: -6,
    shirtColor: 0xd97706,
    pantsColor: 0x1e293b,
    hairColor: 0x292524,
  },
  {
    id: 'npc-arif',
    name: 'Arif',
    role: 'SysAdmin Server',
    missionId: 'M3-SERVER-DISTRICT',
    biomeSlug: 'server-district',
    x: 144,
    z: -6,
    shirtColor: 0x1d4ed8,
    pantsColor: 0x1e293b,
    hairColor: 0x111827,
  },
  {
    id: 'npc-reza',
    name: 'Komandan Reza',
    role: 'Lead NOC Engineer',
    missionId: 'M4-NOC-ROUTING',
    biomeSlug: 'noc',
    x: 70,
    z: 68,
    shirtColor: 0x6d28d9,
    pantsColor: 0x0f172a,
    hairColor: 0x1e293b,
    hasHat: true,
  },
  {
    id: 'npc-maya',
    name: 'Maya',
    role: 'Cyber Security Analyst',
    missionId: 'M5-CYBER-CITY',
    biomeSlug: 'cyber-security-center',
    x: 144,
    z: 68,
    shirtColor: 0xe11d48,
    pantsColor: 0x0f172a,
    hairColor: 0x18181b,
  },
];

export const NETWORK_PROPS_3D: NetworkProp3D[] = [
  {
    id: 'prop-sign-1',
    label: 'Papan Lab TJKT',
    kind: 'signboard',
    biomeSlug: 'networking-village',
    x: 7,
    z: -5,
    tip: 'Lab TJKT membutuhkan Switch Layer 2 untuk menghubungkan 20 PC dan Fiber Optic untuk jarak > 100 meter.',
  },
  {
    id: 'prop-router-1',
    label: 'Core Router Lab',
    kind: 'router',
    biomeSlug: 'networking-village',
    x: -10,
    z: 3,
    tip: 'Router bekerja di Layer 3 (Network) untuk meneruskan paket antar-subnet menggunakan alamat IP.',
  },
  {
    id: 'prop-sign-2',
    label: 'Monumen CIDR /26',
    kind: 'signboard',
    biomeSlug: 'ip-address-city',
    x: 81,
    z: -5,
    tip: 'Prefix /26 = Subnet Mask 255.255.255.192, memiliki 62 host valid per blok subnet.',
  },
  {
    id: 'prop-srv-3',
    label: 'Rack DNS 10.20.1.53',
    kind: 'server',
    biomeSlug: 'server-district',
    x: 155,
    z: -6,
    tip: 'Status DNS Service: STOPPED. Gunakan perintah CLI ping & nslookup untuk membuktikannya.',
  },
  {
    id: 'prop-fiber-5',
    label: 'Kabel Fiber Bawah Laut',
    kind: 'fiberbox',
    biomeSlug: 'cyber-security-center',
    x: 155,
    z: 68,
    tip: 'Gerbang ISP bawah laut menghubungkan Kota Digital ke internet global. Lindungi dengan SSH & Firewall ACL.',
  },
];
