export interface SubnetInfo {
  ip: string;
  cidr: number;
  mask: string;
  networkId: string;
  broadcastAddress: string;
  firstHost: string;
  lastHost: string;
  usableHosts: number;
  ipClass: 'A' | 'B' | 'C' | 'D/E';
  isPrivate: boolean;
}

export function isValidIpv4(ip: string): boolean {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return false;
  return parts.every((part) => {
    if (!/^\d{1,3}$/.test(part)) return false;
    const n = Number(part);
    return n >= 0 && n <= 255;
  });
}

export function ipToInt(ip: string): number {
  const parts = ip.trim().split('.').map(Number);
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

export function intToIp(int: number): string {
  return [
    (int >>> 24) & 255,
    (int >>> 16) & 255,
    (int >>> 8) & 255,
    int & 255,
  ].join('.');
}

export function maskToCidr(mask: string): number | null {
  if (!isValidIpv4(mask)) return null;
  const int = ipToInt(mask);
  const bin = int.toString(2).padStart(32, '0');
  if (!/^1*0*$/.test(bin)) return null;
  return bin.indexOf('0') === -1 ? 32 : bin.indexOf('0');
}

export function cidrToMask(cidr: number): string {
  if (cidr < 0 || cidr > 32) throw new Error('Invalid CIDR prefix');
  const maskInt = cidr === 0 ? 0 : (~0 << (32 - cidr)) >>> 0;
  return intToIp(maskInt);
}

export function isPrivateIpv4(ip: string): boolean {
  if (!isValidIpv4(ip)) return false;
  const [a, b] = ip.split('.').map(Number);
  if (a === 10) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  return false;
}

export function calculateSubnet(ip: string, cidr: number): SubnetInfo | null {
  if (!isValidIpv4(ip) || cidr < 1 || cidr > 30) return null;
  const ipInt = ipToInt(ip);
  const maskStr = cidrToMask(cidr);
  const maskInt = ipToInt(maskStr);
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | (~maskInt >>> 0)) >>> 0;
  const firstHostInt = (networkInt + 1) >>> 0;
  const lastHostInt = (broadcastInt - 1) >>> 0;
  const usableHosts = Math.max(0, Math.pow(2, 32 - cidr) - 2);
  const firstOctet = (ipInt >>> 24) & 255;
  const ipClass = firstOctet < 128 ? 'A' : firstOctet < 192 ? 'B' : firstOctet < 224 ? 'C' : 'D/E';

  return {
    ip,
    cidr,
    mask: maskStr,
    networkId: intToIp(networkInt),
    broadcastAddress: intToIp(broadcastInt),
    firstHost: intToIp(firstHostInt),
    lastHost: intToIp(lastHostInt),
    usableHosts,
    ipClass,
    isPrivate: isPrivateIpv4(ip),
  };
}

export interface IpConfigInput {
  ipAddress: string;
  subnetMask: string;
  defaultGateway: string;
  dnsServer: string;
}

export interface IpValidationTarget {
  targetNetwork: string; // e.g. '192.168.10.64/26'
  expectedGateway: string;
  expectedDns: string;
  reservedIps?: string[]; // e.g. gateway itself to detect IP conflict
}

export interface IpValidationResult {
  isValid: boolean;
  scorePercent: number;
  errors: string[];
  feedback: string;
}

export function validateIpConfiguration(
  input: IpConfigInput,
  target: IpValidationTarget
): IpValidationResult {
  const errors: string[] = [];
  const [netIp, cidrRaw] = target.targetNetwork.split('/');
  const expectedCidr = Number(cidrRaw);
  const subnet = calculateSubnet(netIp, expectedCidr);

  if (!subnet) {
    return { isValid: false, scorePercent: 0, errors: ['Target subnet tidak valid'], feedback: 'Kesalahan konfigurasi sistem.' };
  }

  if (!isValidIpv4(input.ipAddress)) {
    errors.push('Format IP Address tidak valid (harus 4 oktet 0–255).');
  }
  const inputCidr = maskToCidr(input.subnetMask);
  if (inputCidr === null) {
    errors.push('Subnet Mask tidak valid atau tidak kontigu.');
  } else if (inputCidr !== expectedCidr) {
    errors.push(`Subnet Mask salah: ${input.subnetMask} (/${inputCidr}), seharusnya ${subnet.mask} (/${expectedCidr}).`);
  }

  if (isValidIpv4(input.ipAddress)) {
    const ipInt = ipToInt(input.ipAddress);
    const netInt = ipToInt(subnet.networkId);
    const bcastInt = ipToInt(subnet.broadcastAddress);
    const maskInt = ipToInt(subnet.mask);

    if (((ipInt & maskInt) >>> 0) !== netInt) {
      errors.push(`IP Address ${input.ipAddress} tidak berada dalam network ${subnet.networkId}/${expectedCidr}.`);
    } else if (ipInt === netInt) {
      errors.push(`IP ${input.ipAddress} adalah Network ID dan tidak boleh dipasang pada perangkat host.`);
    } else if (ipInt === bcastInt) {
      errors.push(`IP ${input.ipAddress} adalah Broadcast Address dan tidak boleh dipasang pada perangkat host.`);
    } else if (
      input.ipAddress.trim() === target.expectedGateway ||
      target.reservedIps?.includes(input.ipAddress.trim())
    ) {
      errors.push(`IP Address Conflict! ${input.ipAddress} sudah digunakan oleh Gateway/perangkat lain.`);
    }
  }

  if (!isValidIpv4(input.defaultGateway)) {
    errors.push('Format Default Gateway tidak valid.');
  } else if (input.defaultGateway.trim() !== target.expectedGateway) {
    errors.push(`Default Gateway salah. Seharusnya ${target.expectedGateway}.`);
  }

  if (!isValidIpv4(input.dnsServer)) {
    errors.push('Format DNS Server tidak valid.');
  } else if (input.dnsServer.trim() !== target.expectedDns) {
    errors.push(`DNS Server tidak sesuai target kota (${target.expectedDns}).`);
  }

  const totalChecks = 4;
  const passedChecks = Math.max(0, totalChecks - errors.length);
  const scorePercent = errors.length === 0 ? 100 : Math.round((passedChecks / totalChecks) * 85);

  return {
    isValid: errors.length === 0,
    scorePercent,
    errors,
    feedback:
      errors.length === 0
        ? `Konfigurasi IP valid! Host berada di subnet ${subnet.networkId}/${expectedCidr} dan terhubung ke gateway serta DNS.`
        : 'Konfigurasi masih bermasalah. Periksa detail kesalahan di bawah.',
  };
}
