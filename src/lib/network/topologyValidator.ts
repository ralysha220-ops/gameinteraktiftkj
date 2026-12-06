export type DeviceNodeType = 'pc' | 'switch' | 'hub' | 'router' | 'server' | 'isp' | 'ap';
export type CableType = 'utp' | 'fiber';

export interface TopologyNode {
  id: string;
  type: DeviceNodeType;
  label: string;
  x: number;
  y: number;
  ip?: string;
  vlan?: number;
}

export interface TopologyLink {
  id: string;
  sourceId: string;
  targetId: string;
  cable: CableType;
  portMode?: 'access' | 'trunk';
}

export interface TopologyValidationResult {
  isValid: boolean;
  scorePercent: number;
  errors: string[];
  checksPassed: string[];
}

export function validateTopologyGraph(
  nodes: TopologyNode[],
  links: TopologyLink[],
  options: { requireServer?: boolean; requireIsp?: boolean; requireTrunk?: boolean } = {}
): TopologyValidationResult {
  const errors: string[] = [];
  const checksPassed: string[] = [];

  const byType = (type: DeviceNodeType) => nodes.filter((n) => n.type === type);
  const pcs = byType('pc');
  const switches = byType('switch');
  const routers = byType('router');
  const servers = byType('server');
  const isps = byType('isp');

  if (pcs.length === 0) errors.push('Minimal harus ada 1 perangkat PC Client.');
  else checksPassed.push('PC Client tersedia.');

  if (switches.length === 0) errors.push('Diperlukan Switch untuk menghubungkan perangkat LAN secara efisien.');
  else checksPassed.push('Switch Layer 2 tersedia.');

  if (routers.length === 0) errors.push('Diperlukan Router untuk menghubungkan antar-subnet atau internet.');
  else checksPassed.push('Router Layer 3 tersedia.');

  if (options.requireServer && servers.length === 0) {
    errors.push('Topologi harus menyertakan Server layanan.');
  } else if (options.requireServer) {
    checksPassed.push('Server layanan terpasang.');
  }

  if (options.requireIsp && isps.length === 0) {
    errors.push('Topologi harus menyertakan gateway ISP / Internet.');
  } else if (options.requireIsp) {
    checksPassed.push('Gateway ISP terhubung.');
  }

  // Build adjacency list
  const adj = new Map<string, TopologyLink[]>();
  nodes.forEach((n) => adj.set(n.id, []));
  for (const link of links) {
    adj.get(link.sourceId)?.push(link);
    adj.get(link.targetId)?.push(link);
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  // Verify PC -> Switch connection (must not connect PC directly to ISP)
  for (const pc of pcs) {
    const pcLinks = adj.get(pc.id) ?? [];
    if (pcLinks.length === 0) {
      errors.push(`${pc.label} belum terhubung ke kabel jaringan.`);
      continue;
    }
    const connectedTypes = pcLinks.map((l) => {
      const otherId = l.sourceId === pc.id ? l.targetId : l.sourceId;
      return nodeMap.get(otherId)?.type;
    });
    if (connectedTypes.includes('isp')) {
      errors.push(`${pc.label} tidak boleh terhubung langsung ke ISP tanpa Router.`);
    }
  }

  // Verify Switch <-> Router connection
  let switchToRouterLink: TopologyLink | undefined;
  for (const sw of switches) {
    const swLinks = adj.get(sw.id) ?? [];
    for (const l of swLinks) {
      const otherId = l.sourceId === sw.id ? l.targetId : l.sourceId;
      if (nodeMap.get(otherId)?.type === 'router') {
        switchToRouterLink = l;
      }
    }
  }

  if (switches.length > 0 && routers.length > 0) {
    if (!switchToRouterLink) {
      errors.push('Switch belum terhubung ke Router.');
    } else {
      checksPassed.push('Tautan Switch <-> Router aktif.');
      if (options.requireTrunk && switchToRouterLink.portMode !== 'trunk') {
        errors.push('Tautan Switch <-> Router harus menggunakan mode Trunk (IEEE 802.1Q) untuk antar-VLAN.');
      } else if (options.requireTrunk) {
        checksPassed.push('Mode Trunk 802.1Q terkonfigurasi.');
      }
    }
  }

  // Check reachability from first PC to Server or ISP via BFS
  if (pcs.length > 0 && (servers.length > 0 || isps.length > 0)) {
    const visited = new Set<string>();
    const queue = [pcs[0].id];
    visited.add(pcs[0].id);
    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const l of adj.get(curr) ?? []) {
        const nextId = l.sourceId === curr ? l.targetId : l.sourceId;
        if (!visited.has(nextId)) {
          visited.add(nextId);
          queue.push(nextId);
        }
      }
    }

    if (options.requireServer && servers.length > 0 && !visited.has(servers[0].id)) {
      errors.push('Paket dari PC belum dapat mencapai Server (periksa kabel putus).');
    } else if (options.requireServer && servers.length > 0) {
      checksPassed.push('Konektivitas end-to-end PC -> Server tercapai.');
    }

    if (options.requireIsp && isps.length > 0 && !visited.has(isps[0].id)) {
      errors.push('Paket dari PC belum dapat mencapai ISP / Internet.');
    } else if (options.requireIsp && isps.length > 0) {
      checksPassed.push('Konektivitas end-to-end PC -> Internet tercapai.');
    }
  }

  const isValid = errors.length === 0;
  const totalIndicators = Math.max(1, errors.length + checksPassed.length);
  const scorePercent = isValid ? 100 : Math.round((checksPassed.length / totalIndicators) * 85);

  return { isValid, scorePercent, errors, checksPassed };
}
