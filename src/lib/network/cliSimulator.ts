export interface CliExecutionResult {
  command: string;
  output: string[];
  success: boolean;
  detectedCommandType: string;
}

const VIRTUAL_HOST = {
  hostname: 'pc-detective-01',
  ip: '10.20.1.45',
  mask: '255.255.255.0',
  cidr: 24,
  gateway: '10.20.1.1',
  dns: '10.20.1.53',
  mac: '00:1A:2B:3C:4D:5E',
};

const KNOWN_HOSTS: Record<string, { ip: string; hops: string[]; latencyMs: number; reachable: boolean }> = {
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
    latencyMs: 12,
    reachable: false, // DNS service down in Mission 3!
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
    reachable: false, // fails via hostname because DNS 10.20.1.53 is down!
  },
};

export function executeSimulatedCli(rawCommand: string): CliExecutionResult {
  const trimmed = rawCommand.trim();
  if (!trimmed) {
    return { command: rawCommand, output: [], success: true, detectedCommandType: 'empty' };
  }

  // Strictly parse from a safe allowlist — NEVER execute OS shell commands.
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
        'Perintah Terminal Network Detective yang tersedia:',
        '  ipconfig / ifconfig / ip addr  -> Lihat konfigurasi IP interface',
        '  ping <ip|domain>               -> Uji konektivitas ICMP',
        '  traceroute <ip|domain>         -> Lacak hop router (atau tracert)',
        '  nslookup <domain>              -> Uji resolusi nama DNS',
        '  netstat                        -> Lihat port & koneksi aktif',
        '  clear                          -> Bersihkan layar terminal',
      ],
    };
  }

  if (cmd === 'ipconfig') {
    return {
      command: trimmed,
      success: true,
      detectedCommandType: 'ipconfig',
      output: [
        'Windows IP Configuration (Simulated)',
        '',
        'Ethernet adapter Lab-TJKT:',
        `   Physical Address. . . . . . . . . : ${VIRTUAL_HOST.mac}`,
        `   IPv4 Address. . . . . . . . . . . : ${VIRTUAL_HOST.ip}`,
        `   Subnet Mask . . . . . . . . . . . : ${VIRTUAL_HOST.mask}`,
        `   Default Gateway . . . . . . . . . : ${VIRTUAL_HOST.gateway}`,
        `   DNS Servers . . . . . . . . . . . : ${VIRTUAL_HOST.dns}`,
      ],
    };
  }

  if (cmd === 'ifconfig' || (cmd === 'ip' && (arg1 === 'addr' || arg1 === 'a'))) {
    return {
      command: trimmed,
      success: true,
      detectedCommandType: cmd === 'ip' ? 'ip_addr' : 'ifconfig',
      output: [
        `eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500`,
        `      inet ${VIRTUAL_HOST.ip}/${VIRTUAL_HOST.cidr}  netmask ${VIRTUAL_HOST.mask}  broadcast 10.20.1.255`,
        `      ether ${VIRTUAL_HOST.mac.toLowerCase()}  txqueuelen 1000  (Ethernet)`,
        `      gateway ${VIRTUAL_HOST.gateway}  dns ${VIRTUAL_HOST.dns}`,
      ],
    };
  }

  if (cmd === 'ping') {
    if (!arg1) {
      return {
        command: trimmed,
        success: false,
        detectedCommandType: 'ping',
        output: ['Usage: ping <ip_address | hostname> (contoh: ping 10.20.1.10)'],
      };
    }
    const target = KNOWN_HOSTS[arg1.toLowerCase()];
    if (!target) {
      return {
        command: trimmed,
        success: false,
        detectedCommandType: 'ping',
        output: [`Ping request could not find host ${arg1}. Please check the name or DNS.`],
      };
    }
    if (!target.reachable) {
      if (arg1.toLowerCase() === 'portal.digitalcity.sch.id') {
        return {
          command: trimmed,
          success: false,
          detectedCommandType: 'ping',
          output: [
            `Ping request could not find host portal.digitalcity.sch.id.`,
            `[DIAGNOSTIC HINT] DNS server ${VIRTUAL_HOST.dns} tidak merespons query nama domain.`,
          ],
        };
      }
      return {
        command: trimmed,
        success: false,
        detectedCommandType: 'ping',
        output: [
          `Pinging ${target.ip} with 32 bytes of data:`,
          `Request timed out.`,
          `Request timed out.`,
          `Ping statistics for ${target.ip}: Packets: Sent = 2, Received = 0, Lost = 2 (100% loss)`,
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
    const target = KNOWN_HOSTS[arg1.toLowerCase()];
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
        output: [`Unable to resolve target system name ${arg1} (DNS timeout on ${VIRTUAL_HOST.dns}).`],
      };
    }
    return {
      command: trimmed,
      success: true,
      detectedCommandType: 'traceroute',
      output: [
        `Tracing route to ${arg1} [${target.ip}] over a maximum of 30 hops:`,
        ...target.hops.map((hop, idx) => `  ${idx + 1}    ${(idx + 1) * 2} ms    ${hop}`),
        'Trace complete.',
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
          `Server:  backup-dns.digitalcity.sch.id`,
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
        `Address: ${VIRTUAL_HOST.dns}`,
        `*** Request to UnKnown timed-out (Layanan DNS pada ${VIRTUAL_HOST.dns}:53 tidak aktif!)`,
      ],
    };
  }

  if (cmd === 'netstat') {
    return {
      command: trimmed,
      success: true,
      detectedCommandType: 'netstat',
      output: [
        'Active Connections (Simulated)',
        'Proto  Local Address          Foreign Address        State',
        `TCP    ${VIRTUAL_HOST.ip}:51422   10.20.1.10:443         ESTABLISHED`,
        `TCP    ${VIRTUAL_HOST.ip}:22      0.0.0.0:0              LISTENING`,
        `TCP    10.20.1.1:23           0.0.0.0:0              LISTENING  [ALERT: Telnet Unencrypted!]`,
        `UDP    10.20.1.53:53          0.0.0.0:*              STOPPED`,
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
