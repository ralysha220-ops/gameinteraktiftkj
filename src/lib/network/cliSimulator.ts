export interface CliExecutionResult {
  command: string;
  output: string[];
  success: boolean;
  detectedCommandType: string;
}

const VIRTUAL_HOSTS: Record<
  string,
  { ip: string; mask: string; cidr: number; gateway: string; dns: string; mac: string }
> = {
  'pc-01': {
    ip: '10.20.1.45',
    mask: '255.255.255.0',
    cidr: 24,
    gateway: '10.20.1.1',
    dns: '10.20.1.53',
    mac: '00:1A:2B:3C:4D:5E',
  },
  'pc-02': {
    ip: '169.254.88.14',
    mask: '255.255.0.0',
    cidr: 16,
    gateway: '0.0.0.0',
    dns: '0.0.0.0',
    mac: '00:1A:2B:3C:4D:9F',
  },
};

const KNOWN_TARGETS: Record<
  string,
  { ip: string; hops: string[]; latencyMs: number; reachable: boolean; note?: string }
> = {
  '127.0.0.1': { ip: '127.0.0.1', hops: ['127.0.0.1'], latencyMs: 1, reachable: true },
  '10.20.1.1': { ip: '10.20.1.1', hops: ['10.20.1.1'], latencyMs: 2, reachable: true },
  '10.20.1.10': {
    ip: '10.20.1.10',
    hops: ['10.20.1.1 (gw-server-district)', '10.20.1.10 (srv-akademik)'],
    latencyMs: 4,
    reachable: true,
  },
  '10.20.1.53': {
    ip: '10.20.1.53',
    hops: ['10.20.1.1', '10.20.1.53'],
    latencyMs: 9,
    reachable: true, // host OS is up, but UDP/53 DNS daemon is stopped!
  },
  '10.20.2.20': {
    ip: '10.20.2.20',
    hops: ['10.20.1.1', '10.20.1.254', '10.20.1.1', '10.20.1.254 (TTL Expired in Transit)'],
    latencyMs: 0,
    reachable: false,
    note: 'TTL expired in transit (routing loop between 10.20.1.1 and 10.20.1.254).',
  },
  '8.8.8.8': {
    ip: '8.8.8.8',
    hops: ['10.20.1.1 (gw-kota)', '103.10.1.1 (isp-core)', '8.8.8.8'],
    latencyMs: 18,
    reachable: true,
  },
  'portal.digitalcity.sch.id': {
    ip: '10.20.1.10',
    hops: ['10.20.1.1', '10.20.1.10'],
    latencyMs: 4,
    reachable: false,
  },
};

export function executeSimulatedCli(rawCommand: string, hostId = 'pc-01'): CliExecutionResult {
  const trimmed = rawCommand.trim();
  if (!trimmed) {
    return { command: rawCommand, output: [], success: true, detectedCommandType: 'empty' };
  }

  const host = VIRTUAL_HOSTS[hostId] ?? VIRTUAL_HOSTS['pc-01'];
  const tokens = trimmed.split(/\s+/);
  const cmd = tokens[0].toLowerCase();
  const arg1 = tokens[1] ?? '';
  const arg2 = tokens[2] ?? '';

  if (cmd === 'help') {
    return {
      command: trimmed,
      success: true,
      detectedCommandType: 'help',
      output: [
        'Perintah Terminal Network Detective:',
        '  ipconfig / ifconfig / ip addr     -> Cek IP interface (tambah --pc2 untuk cek PC-02)',
        '  ping <ip|domain>                  -> Uji konektivitas ICMP',
        '  traceroute <ip|domain> / tracert  -> Lacak hop router & deteksi routing loop',
        '  nslookup <domain> [dns_ip]        -> Uji resolusi nama DNS (default / server alternatif)',
        '  netstat                           -> Periksa status port listening & koneksi aktif',
        '  clear                             -> Bersihkan layar terminal',
      ],
    };
  }

  if (cmd === 'ipconfig') {
    const activeHost = arg1 === '--pc2' ? VIRTUAL_HOSTS['pc-02'] : host;
    const label = arg1 === '--pc2' ? 'PC-02 (Lab B)' : 'PC-01 (Detektif)';
    return {
      command: trimmed,
      success: true,
      detectedCommandType: 'ipconfig',
      output: [
        `Windows IP Configuration (${label})`,
        '',
        'Ethernet adapter Lab-TJKT:',
        `   Physical Address. . . . . . . . . : ${activeHost.mac}`,
        `   IPv4 Address. . . . . . . . . . . : ${activeHost.ip}`,
        `   Subnet Mask . . . . . . . . . . . : ${activeHost.mask}`,
        `   Default Gateway . . . . . . . . . : ${activeHost.gateway}`,
        `   DNS Servers . . . . . . . . . . . : ${activeHost.dns}`,
      ],
    };
  }

  if (cmd === 'ifconfig' || (cmd === 'ip' && (arg1 === 'addr' || arg1 === 'a'))) {
    const activeHost = arg2 === '--pc2' || arg1 === '--pc2' ? VIRTUAL_HOSTS['pc-02'] : host;
    return {
      command: trimmed,
      success: true,
      detectedCommandType: cmd === 'ip' ? 'ip_addr' : 'ifconfig',
      output: [
        `eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500`,
        `      inet ${activeHost.ip}/${activeHost.cidr}  netmask ${activeHost.mask}`,
        `      ether ${activeHost.mac.toLowerCase()}  txqueuelen 1000  (Ethernet)`,
        `      gateway ${activeHost.gateway}  dns ${activeHost.dns}`,
      ],
    };
  }

  if (cmd === 'ping') {
    if (!arg1) {
      return {
        command: trimmed,
        success: false,
        detectedCommandType: 'ping',
        output: ['Usage: ping <ip_address | hostname>'],
      };
    }
    const target = KNOWN_TARGETS[arg1.toLowerCase()];
    if (!target) {
      return {
        command: trimmed,
        success: false,
        detectedCommandType: 'ping',
        output: [`Ping request could not find host ${arg1}.`],
      };
    }
    if (!target.reachable) {
      return {
        command: trimmed,
        success: false,
        detectedCommandType: 'ping',
        output: [
          target.note
            ? `Reply from 10.20.1.254: ${target.note}`
            : `Ping request could not find host ${arg1}. Please check the name and try again.`,
        ],
      };
    }
    return {
      command: trimmed,
      success: true,
      detectedCommandType: 'ping',
      output: [
        `Pinging ${target.ip} with 32 bytes of data:`,
        `Reply from ${target.ip}: bytes=32 time=${target.latencyMs}ms TTL=64`,
        `Reply from ${target.ip}: bytes=32 time=${target.latencyMs + 1}ms TTL=64`,
        `Reply from ${target.ip}: bytes=32 time=${target.latencyMs}ms TTL=64`,
        `Ping statistics for ${target.ip}: Sent = 3, Received = 3, Lost = 0 (0% loss)`,
      ],
    };
  }

  if (cmd === 'traceroute' || cmd === 'tracert') {
    if (!arg1) {
      return {
        command: trimmed,
        success: false,
        detectedCommandType: 'traceroute',
        output: [`Usage: ${cmd} <ip_address | hostname>`],
      };
    }
    const target = KNOWN_TARGETS[arg1.toLowerCase()];
    if (!target) {
      return {
        command: trimmed,
        success: false,
        detectedCommandType: 'traceroute',
        output: [`Unable to resolve target system name ${arg1}.`],
      };
    }
    if (arg1.toLowerCase() === 'portal.digitalcity.sch.id') {
      return {
        command: trimmed,
        success: false,
        detectedCommandType: 'traceroute',
        output: [`Unable to resolve target system name ${arg1}.`],
      };
    }
    return {
      command: trimmed,
      success: target.reachable,
      detectedCommandType: 'traceroute',
      output: [
        `Tracing route to ${arg1} [${target.ip}] over a maximum of 30 hops:`,
        ...target.hops.map((hop, idx) => `  ${idx + 1}    ${(idx + 1) * 2} ms    ${hop}`),
        target.reachable ? 'Trace complete.' : 'Trace terminated: TTL exceeded.',
      ],
    };
  }

  if (cmd === 'nslookup') {
    const domain = arg1 || 'portal.digitalcity.sch.id';
    if (arg2 === '8.8.8.8' || arg2 === '10.20.1.10') {
      return {
        command: trimmed,
        success: true,
        detectedCommandType: 'nslookup',
        output: [
          `Server:  secondary-dns.digitalcity.sch.id`,
          `Address: ${arg2}`,
          `Name:    ${domain}`,
          `Address: 10.20.1.10`,
        ],
      };
    }
    return {
      command: trimmed,
      success: false,
      detectedCommandType: 'nslookup',
      output: [
        `DNS request timed out.`,
        `    timeout was 2 seconds.`,
        `Server:  UnKnown`,
        `Address: ${host.dns}`,
        `*** Request to ${host.dns} timed-out`,
      ],
    };
  }

  if (cmd === 'netstat') {
    return {
      command: trimmed,
      success: true,
      detectedCommandType: 'netstat',
      output: [
        'Active Connections & Listening Ports',
        'Proto  Local Address          Foreign Address        State',
        `TCP    10.20.1.10:443         0.0.0.0:0              LISTENING`,
        `TCP    10.20.1.10:22          0.0.0.0:0              LISTENING`,
        `TCP    10.20.1.1:23           0.0.0.0:0              LISTENING`,
        `UDP    10.20.1.53:53          0.0.0.0:*              CLOSED/STOPPED`,
        `UDP    10.20.1.1:67           0.0.0.0:*              POOL_EXHAUSTED`,
      ],
    };
  }

  return {
    command: trimmed,
    success: false,
    detectedCommandType: 'unknown',
    output: [`'${cmd}' tidak dikenali di terminal simulasi. Ketik 'help' untuk daftar perintah.`],
  };
}
