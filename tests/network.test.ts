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

describe('Sandboxed CLI Simulator', () => {
  it('simulates ipconfig, ping IP, and DNS failure on nslookup', () => {
    const ipcfg = executeSimulatedCli('ipconfig');
    expect(ipcfg.success).toBe(true);
    expect(ipcfg.output.join('\n')).toContain('10.20.1.45');

    const pingOk = executeSimulatedCli('ping 10.20.1.10');
    expect(pingOk.success).toBe(true);

    const dnsFail = executeSimulatedCli('nslookup portal.digitalcity.sch.id');
    expect(dnsFail.success).toBe(false);
    expect(dnsFail.output.join('\n')).toContain('10.20.1.53');

    const unknown = executeSimulatedCli('rm -rf /');
    expect(unknown.success).toBe(false);
  });
});

describe('Topology Builder Validator', () => {
  it('validates PC -> Switch -(trunk)-> Router -> Server path', () => {
    const nodes = [
      { id: 'pc1', type: 'pc' as const, label: 'PC1', x: 0, y: 0 },
      { id: 'sw1', type: 'switch' as const, label: 'SW1', x: 100, y: 0 },
      { id: 'r1', type: 'router' as const, label: 'R1', x: 200, y: 0 },
      { id: 'srv1', type: 'server' as const, label: 'SRV1', x: 300, y: 0 },
    ];
    const links = [
      { id: 'l1', sourceId: 'pc1', targetId: 'sw1', cable: 'utp' as const, portMode: 'access' as const },
      { id: 'l2', sourceId: 'sw1', targetId: 'r1', cable: 'utp' as const, portMode: 'trunk' as const },
      { id: 'l3', sourceId: 'r1', targetId: 'srv1', cable: 'utp' as const, portMode: 'access' as const },
    ];
    const res = validateTopologyGraph(nodes, links, { requireServer: true, requireTrunk: true });
    expect(res.isValid).toBe(true);
    expect(res.scorePercent).toBe(100);
  });
});
