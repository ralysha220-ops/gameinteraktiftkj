import Link from 'next/link';
import {
  Activity,
  Award,
  Cpu,
  Gamepad2,
  Network,
  ShieldCheck,
  Terminal,
  Users,
} from 'lucide-react';

export default function LandingPage() {
  const levels = [
    {
      num: 1,
      name: 'Networking Village & Lab Komputer',
      topic: 'Perangkat Jaringan, Topologi Star, Media UTP vs Fiber Optic',
      color: 'from-cyan-500/20 to-blue-600/10 border-cyan-500/30',
    },
    {
      num: 2,
      name: 'IP Address City',
      topic: 'IPv4, Public vs Private IP, Subnet Mask, CIDR & Subnetting',
      color: 'from-emerald-500/20 to-teal-600/10 border-emerald-500/30',
    },
    {
      num: 3,
      name: 'Server District',
      topic: 'DHCP DORA, DNS Resolution, Web Server & Diagnostik CLI',
      color: 'from-amber-500/20 to-orange-600/10 border-amber-500/30',
    },
    {
      num: 4,
      name: 'Network Operations Center',
      topic: 'Switching, VLAN IEEE 802.1Q, Static Routing & Topology Builder',
      color: 'from-violet-500/20 to-indigo-600/10 border-violet-500/30',
    },
    {
      num: 5,
      name: 'Cyber Security Center & ISP',
      topic: 'Firewall ACL, Hardening SSH vs Telnet, Audit Netstat',
      color: 'from-rose-500/20 to-pink-600/10 border-rose-500/30',
    },
  ];

  const gameplayModes = [
    { icon: Cpu, title: 'Device Identification', desc: 'Kenali Router, Switch, Hub, AP, NIC & kabel' },
    { icon: Network, title: 'Network Assembly', desc: 'Rakit koneksi PC -> Switch -> Router -> ISP' },
    { icon: Activity, title: 'IP Configuration', desc: 'Validasi IP, Subnet Mask, Gateway & DNS' },
    { icon: Terminal, title: 'Command Line Mission', desc: 'Simulasi ping, ipconfig, traceroute, nslookup, netstat' },
    { icon: Gamepad2, title: 'Topology Builder', desc: 'Kanvas drag-and-drop perangkat & uji konektivitas' },
    { icon: ShieldCheck, title: 'Network Troubleshooting', desc: 'Investigasi konflik IP, DNS mati & celah firewall' },
  ];

  return (
    <div className="space-y-12 pb-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950/60 p-8 shadow-2xl md:p-12">
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-300">
            <Award className="h-4 w-4" />
            Platform Edukasi SMK TJKT · Game Petualangan & Learning Analytics
          </div>

          <h1 className="text-3xl font-black tracking-tight text-white md:text-5xl">
            Selamatkan{' '}
            <span className="bg-gradient-to-r from-cyan-300 to-amber-300 bg-clip-text text-transparent">
              Kota Digital
            </span>{' '}
            sebagai Network Detective
          </h1>

          <p className="text-base leading-relaxed text-slate-300 md:text-lg">
            Internet sekolah mati, subnet kacau, server DNS tidak merespons, dan firewall terbuka.
            Jelajahi 5 bioma 3D Low-Poly Kota Digital bergaya petualangan third-person, temui NPC
            pemberi misi, selesaikan simulasi konfigurasi nyata, dan pantau 14 kompetensi TJKT.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/game"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:bg-cyan-300"
            >
              <Gamepad2 className="h-4 w-4" />
              Masuk Kota Digital
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-5 py-3 text-sm font-bold text-white transition hover:border-cyan-400/50"
            >
              Login Siswa / Guru / Admin
            </Link>
            <Link
              href="/simulate"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-5 py-3 text-sm font-bold text-amber-300 transition hover:bg-amber-500/20"
            >
              <Terminal className="h-4 w-4" />
              Coba Simulator Jaringan
            </Link>
          </div>
        </div>
      </section>

      {/* 6 Gameplay Simulation Modes */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-white">6 Mode Simulasi Interaktif</h2>
            <p className="text-sm text-slate-400">
              Bukan sekadar pilihan ganda — siswa mempraktikkan troubleshooting jaringan nyata.
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gameplayModes.map((mode) => {
            const Icon = mode.icon;
            return (
              <div
                key={mode.title}
                className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 transition hover:border-cyan-500/40"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-white">{mode.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{mode.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5 Adventure Levels */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-white">5 Level Petualangan Kota Digital</h2>
        <div className="grid gap-4 md:grid-cols-5">
          {levels.map((lvl) => (
            <div
              key={lvl.num}
              className={`rounded-2xl border bg-gradient-to-b p-4 ${lvl.color}`}
            >
              <span className="text-[11px] font-black uppercase tracking-wider text-cyan-300">
                Level {lvl.num}
              </span>
              <h3 className="mt-1 text-sm font-bold text-white">{lvl.name}</h3>
              <p className="mt-2 text-xs text-slate-300">{lvl.topic}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Student vs Teacher Principle */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <div className="mb-2 flex items-center gap-2 text-cyan-300">
            <Gamepad2 className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Untuk Siswa</span>
          </div>
          <h3 className="text-lg font-bold text-white">
            Play, Explore, Investigate, Solve & Learn
          </h3>
          <p className="mt-2 text-sm text-slate-400">
            XP dan Koin memacu semangat petualangan, sementara halaman{' '}
            <strong className="text-slate-200">My Network Competency</strong> menampilkan bukti
            penguasaan 14 kompetensi TJKT beserta rekomendasi belajar personal.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <div className="mb-2 flex items-center gap-2 text-amber-300">
            <Users className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Untuk Guru TJKT</span>
          </div>
          <h3 className="text-lg font-bold text-white">
            Monitor, Analyze, Evaluate & Improve
          </h3>
          <p className="mt-2 text-sm text-slate-400">
            Pantau <strong className="text-slate-200">Class Competency Heatmap</strong>, temukan
            siswa yang butuh remedial, atur ambang kelulusan, kelola multiplayer room, dan ekspor
            laporan Excel/CSV maupun PDF.
          </p>
        </div>
      </section>
    </div>
  );
}
