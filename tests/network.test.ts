import { describe, expect, it } from 'vitest';
import {
  calculateSubnet,
  cidrToMask,
  isPrivateIpv4,
  maskToCidr,
  validateIpConfiguration,
} from '@/lib/network/ipv4';
import { executeSimulatedCli } from '@/lib/network/cliSimulator';
import { validateTopologyGraph } from '@/lib/network/topologyValidator';
import { evaluateFirewallAcl, type FirewallRule } from '@/lib/network/firewallValidator';

describe('IPv4 & Subnetting Engine', () => {
  it('computes /26 subnet details accurately', () => {
    const info = calculateSubnet('192.168.10.75', 26);
    expect(info).not.toBeNull();
    expect(info?.mask).toBe('255.255.255.192');
    expect(info?.networkId).toBe('192.168.10.64');
    expect(info?.broadcastAddress).toBe('192.168.10.127');
    expect(info?.firstHost).toBe('192.168.10.65');
    expect(info?.lastHost).toBe('192.168.10.126');
    expect(info?.usableHosts).toBe(62);
    expect(info?.isPrivate).toBe(true);
  });

  it('converts CIDR and subnet masks cleanly', () => {
    expect(cidrToMask(24)).toBe('255.255.255.0');
    expect(maskToCidr('255.255.255.192')).toBe(26);
    expect(maskToCidr('255.0.255.0')).toBeNull();
    expect(isPrivateIpv4('172.20.1.5')).toBe(true);
    expect(isPrivateIpv4('8.8.8.8')).toBe(false);
  });

  it('rejects Network ID, Broadcast, and IP Conflicts in IP Configuration', () => {
    const target = {
      targetNetwork: '192.168.10.64/26',
      expectedGateway: '192.168.10.65',
      expectedDns: '192.168.10.10',
    };

    const netIdAttempt = validateIpConfiguration(
      {
        ipAddress: '192.168.10.64',
        subnetMask: '255.255.255.192',
        defaultGateway: '192.168.10.65',
        dnsServer: '192.168.10.10',
      },
      target
    );
    expect(netIdAttempt.isValid).toBe(false);
    expect(netIdAttempt.errors.some((e) => e.includes('Network ID'))).toBe(true);

    const validAttempt = validateIpConfiguration(
      {
        ipAddress: '192.168.10.70',
        subnetMask: '255.255.255.192',
        defaultGateway: '192.168.10.65',
        dnsServer: '192.168.10.10',
      },
      target
    );
    expect(validAttempt.isValid).toBe(true);
    expect(validAttempt.scorePercent).toBe(100);
  });
});

describe('Sandboxed Multi-Incident CLI Simulator', () => {
  it('simulates ipconfig, pc-02 APIPA, traceroute routing loop, and DNS failure', () => {
    const ipcfg = executeSimulatedCli('ipconfig');
    expect(ipcfg.success).toBe(true);
    expect(ipcfg.output.join('\n')).toContain('10.20.1.45');

    const pc2 = executeSimulatedCli('ipconfig --pc2');
    expect(pc2.output.join('\n')).toContain('169.254.88.14');

    const traceLoop = executeSimulatedCli('traceroute 10.20.2.20');
    expect(traceLoop.success).toBe(false);
    expect(traceLoop.output.join('\n')).toContain('TTL');

    const dnsFail = executeSimulatedCli('nslookup portal.digitalcity.sch.id');
    expect(dnsFail.success).toBe(false);

    const unknown = executeSimulatedCli('rm -rf /');
    expect(unknown.success).toBe(false);
  });
});

describe('Dual-VLAN Topology & Firewall ACL Evaluators', () => {
  it('validates Dual-VLAN PCs -> Switch -(trunk)-> Router -> Server & ISP + Static Route', () => {
    const nodes = [
      { id: 'pc10', type: 'pc' as const, label: 'PC Siswa', x: 0, y: 0, vlan: 10 },
      { id: 'pc20', type: 'pc' as const, label: 'PC Guru', x: 0, y: 80, vlan: 20 },
      { id: 'sw1', type: 'switch' as const, label: 'SW1', x: 100, y: 0 },
      { id: 'r1', type: 'router' as const, label: 'R1', x: 200, y: 0 },
      { id: 'srv1', type: 'server' as const, label: 'SRV1', x: 300, y: 0 },
      { id: 'isp1', type: 'isp' as const, label: 'ISP1', x: 300, y: 80 },
    ];
    const links = [
      { id: 'l1', sourceId: 'pc10', targetId: 'sw1', cable: 'utp' as const, portMode: 'access' as const },
      { id: 'l2', sourceId: 'pc20', targetId: 'sw1', cable: 'utp' as const, portMode: 'access' as const },
      { id: 'l3', sourceId: 'sw1', targetId: 'r1', cable: 'utp' as const, portMode: 'trunk' as const },
      { id: 'l4', sourceId: 'r1', targetId: 'srv1', cable: 'utp' as const, portMode: 'access' as const },
      { id: 'l5', sourceId: 'r1', targetId: 'isp1', cable: 'utp' as const, portMode: 'access' as const },
    ];
    const res = validateTopologyGraph(nodes, links, {
      requireServer: true,
      requireIsp: true,
      requireTrunk: true,
      requireDualVlan: true,
      staticRouteNextHop: '10.20.254.2',
    });
    expect(res.isValid).toBe(true);
    expect(res.scorePercent).toBe(100);
  });

  it('evaluates First-Match Firewall ACL ordering accurately', () => {
    const secureRules: FirewallRule[] = [
      { id: '1', action: 'DENY', protocol: 'ANY', port: 'ANY', sourceCidr: '203.0.113.77/32', description: 'Block attacker', enabled: true },
      { id: '2', action: 'ALLOW', protocol: 'TCP', port: 22, sourceCidr: '10.20.99.0/24', description: 'SSH NOC only', enabled: true },
      { id: '3', action: 'ALLOW', protocol: 'TCP', port: 443, sourceCidr: '10.20.0.0/16', description: 'HTTPS students', enabled: true },
    ];
    const evalOk = evaluateFirewallAcl(secureRules);
    expect(evalOk.isValid).toBe(true);
    expect(evalOk.scorePercent).toBe(100);

    const brokenRules: FirewallRule[] = [
      { id: 'bad', action: 'ALLOW', protocol: 'ANY', port: 'ANY', sourceCidr: '0.0.0.0/0', description: 'Allow all', enabled: true },
      ...secureRules,
    ];
    const evalFail = evaluateFirewallAcl(brokenRules);
    expect(evalFail.isValid).toBe(false);
  });
});
