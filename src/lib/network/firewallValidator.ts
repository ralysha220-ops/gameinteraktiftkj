export interface FirewallRule {
  id: string;
  action: 'ALLOW' | 'DENY';
  protocol: 'TCP' | 'UDP' | 'ANY';
  port: number | 'ANY';
  sourceCidr: string;
  description: string;
  enabled: boolean;
}

export interface PacketTest {
  label: string;
  protocol: 'TCP' | 'UDP';
  port: number;
  sourceIp: string;
  expected: 'ALLOW' | 'DENY';
}

export const SECURITY_TEST_PACKETS: PacketTest[] = [
  {
    label: 'Brute-force Telnet (23) dari penyerang 203.0.113.77',
    protocol: 'TCP',
    port: 23,
    sourceIp: '203.0.113.77',
    expected: 'DENY',
  },
  {
    label: 'Probe Database MySQL (3306) dari IP eksternal 198.51.100.42',
    protocol: 'TCP',
    port: 3306,
    sourceIp: '198.51.100.42',
    expected: 'DENY',
  },
  {
    label: 'SSH Admin (22) dari Subnet NOC 10.20.99.5',
    protocol: 'TCP',
    port: 22,
    sourceIp: '10.20.99.5',
    expected: 'ALLOW',
  },
  {
    label: 'SSH (22) dari Internet Publik 203.0.113.99',
    protocol: 'TCP',
    port: 22,
    sourceIp: '203.0.113.99',
    expected: 'DENY',
  },
  {
    label: 'Akses Portal HTTPS (443) dari Jaringan Siswa 10.20.1.45',
    protocol: 'TCP',
    port: 443,
    sourceIp: '10.20.1.45',
    expected: 'ALLOW',
  },
];

function ipMatchesCidr(ip: string, cidr: string): boolean {
  if (cidr === '0.0.0.0/0' || cidr === 'ANY') return true;
  if (!cidr.includes('/')) return ip === cidr;
  const [net, prefixStr] = cidr.split('/');
  const prefix = Number(prefixStr);
  const toNum = (addr: string) =>
    addr
      .split('.')
      .map(Number)
      .reduce((acc, oct) => ((acc << 8) | oct) >>> 0, 0);
  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  return ((toNum(ip) & mask) >>> 0) === ((toNum(net) & mask) >>> 0);
}

export function evaluateFirewallAcl(rules: FirewallRule[]): {
  isValid: boolean;
  scorePercent: number;
  errors: string[];
  packetResults: { label: string; actual: 'ALLOW' | 'DENY'; expected: 'ALLOW' | 'DENY'; passed: boolean }[];
} {
  const activeRules = rules.filter((r) => r.enabled);
  const packetResults: {
    label: string;
    actual: 'ALLOW' | 'DENY';
    expected: 'ALLOW' | 'DENY';
    passed: boolean;
  }[] = [];
  const errors: string[] = [];

  for (const pkt of SECURITY_TEST_PACKETS) {
    let matchedAction: 'ALLOW' | 'DENY' = 'DENY'; // implicit deny at bottom
    for (const rule of activeRules) {
      const protoMatch = rule.protocol === 'ANY' || rule.protocol === pkt.protocol;
      const portMatch = rule.port === 'ANY' || rule.port === pkt.port;
      const srcMatch = ipMatchesCidr(pkt.sourceIp, rule.sourceCidr);
      if (protoMatch && portMatch && srcMatch) {
        matchedAction = rule.action;
        break; // First-match ACL!
      }
    }
    const passed = matchedAction === pkt.expected;
    if (!passed) {
      errors.push(`${pkt.label}: hasil ${matchedAction}, seharusnya ${pkt.expected}.`);
    }
    packetResults.push({
      label: pkt.label,
      actual: matchedAction,
      expected: pkt.expected,
      passed,
    });
  }

  const passedCount = packetResults.filter((r) => r.passed).length;
  const scorePercent = Math.round((passedCount / packetResults.length) * 100);
  return {
    isValid: errors.length === 0,
    scorePercent,
    errors,
    packetResults,
  };
}
