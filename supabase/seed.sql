-- NETWORK DETECTIVE — Demo Seed Data (SMK TJKT)
-- Includes 1 School, 1 Super Admin, 1 Guru, 3 Siswa, 1 Class, 14 Competencies,
-- 5 Levels / Missions, Assessments, Achievements, and initial Competency Scores.

INSERT INTO schools (id, name, npsn, city, province)
VALUES ('10000000-0000-0000-0000-000000000001', 'SMK Negeri 1 Kota Digital', '20260101', 'Bandung', 'Jawa Barat')
ON CONFLICT (id) DO NOTHING;

INSERT INTO profiles (id, school_id, email, full_name, role, avatar_id) VALUES
('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'admin@digitalcity.sch.id', 'Pak Surya (Super Admin)', 'super_admin', 'architect'),
('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'guru.tjkt@digitalcity.sch.id', 'Bu Ratna Wijaya, S.Kom', 'guru', 'netops'),
('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'raka.siswa@digitalcity.sch.id', 'Raka Pratama', 'siswa', 'scout'),
('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000001', 'nadia.siswa@digitalcity.sch.id', 'Nadia Kusuma', 'siswa', 'cyberguard'),
('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000001', 'dimas.siswa@digitalcity.sch.id', 'Dimas Saputra', 'siswa', 'architect')
ON CONFLICT (email) DO NOTHING;

INSERT INTO classes (id, school_id, teacher_id, name, grade_level, academic_year, invite_code)
VALUES ('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000002', 'XI TJKT 1', 'XI', '2026/2027', 'TJKT11A')
ON CONFLICT (invite_code) DO NOTHING;

INSERT INTO class_members (class_id, student_id) VALUES
('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000003'),
('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000004'),
('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000005')
ON CONFLICT (class_id, student_id) DO NOTHING;

-- 14 Competencies required by SRS Section 10.A
INSERT INTO competencies (id, code, name, description, category, sort_order) VALUES
('40000000-0000-0000-0000-000000000001', 'COMP_FUNDAMENTAL', 'Fundamental Jaringan', 'Pengertian jaringan komputer, LAN/MAN/WAN/PAN, internet & intranet.', 'Dasar Jaringan', 1),
('40000000-0000-0000-0000-000000000002', 'COMP_DEVICES', 'Perangkat Jaringan', 'Identifikasi fungsi Router, Switch, Hub, Access Point, Modem, Server, NIC.', 'Perangkat Keras', 2),
('40000000-0000-0000-0000-000000000003', 'COMP_TOPOLOGY', 'Topologi Jaringan', 'Perancangan topologi Star, Bus, Ring, Mesh, dan Tree.', 'Desain Jaringan', 3),
('40000000-0000-0000-0000-000000000004', 'COMP_OSI_TCPIP', 'OSI dan TCP/IP', 'Pemetaan 7 layer OSI dan 4 layer TCP/IP dalam komunikasi data.', 'Protokol', 4),
('40000000-0000-0000-0000-000000000005', 'COMP_MEDIA', 'Media Transmisi', 'Kabel UTP Straight/Cross, Fiber Optic, dan media nirkabel.', 'Media Fisik', 5),
('40000000-0000-0000-0000-000000000006', 'COMP_IP_ADDR', 'IP Addressing', 'IPv4, kelas IP, Public vs Private IP, dan Default Gateway.', 'Pengalamatan', 6),
('40000000-0000-0000-0000-000000000007', 'COMP_SUBNETTING', 'Subnetting', 'Subnet Mask, Network ID, Broadcast, Host ID, dan notasi CIDR.', 'Pengalamatan', 7),
('40000000-0000-0000-0000-000000000008', 'COMP_SWITCHING', 'Switching', 'Forwarding frame MAC table, switch manageable, dan loop prevention.', 'Infrastruktur', 8),
('40000000-0000-0000-0000-000000000009', 'COMP_ROUTING', 'Routing', 'Static routing, dynamic routing dasar, dan pembacaan routing table.', 'Infrastruktur', 9),
('40000000-0000-0000-0000-000000000010', 'COMP_VLAN', 'VLAN', 'Segmentasi broadcast domain menggunakan IEEE 802.1Q Access & Trunk.', 'Infrastruktur', 10),
('40000000-0000-0000-0000-000000000011', 'COMP_DHCP', 'DHCP', 'Proses DORA, DHCP Pool, Lease Time, dan perbaikan IP APIPA.', 'Layanan Jaringan', 11),
('40000000-0000-0000-0000-000000000012', 'COMP_DNS', 'DNS', 'Resolusi nama domain ke IP, record A/CNAME/MX, dan troubleshooting DNS.', 'Layanan Jaringan', 12),
('40000000-0000-0000-0000-000000000013', 'COMP_SECURITY', 'Network Security', 'Aturan Firewall, Access Control List (ACL), dan pengerasan perangkat.', 'Keamanan', 13),
('40000000-0000-0000-0000-000000000014', 'COMP_TROUBLESHOOT', 'Network Troubleshooting', 'Diagnostik sistematis dengan ping, ipconfig, traceroute, nslookup, netstat.', 'Operasional', 14)
ON CONFLICT (code) DO NOTHING;

INSERT INTO achievements (code, title, description, icon, criteria_type, criteria_value, xp_bonus, coins_bonus) VALUES
('FIRST_CASE', 'Detektif Pemula', 'Menyelesaikan misi investigasi jaringan pertama.', 'badge-search', 'missions_completed', 1, 100, 50),
('SUBNET_HERO', 'Penakluk Subnet', 'Menyelesaikan simulasi IP & Subnetting tanpa kesalahan.', 'badge-cpu', 'ip_perfect', 1, 150, 75),
('CLI_HACKER', 'Master Terminal', 'Berhasil mendiagnosis gangguan menggunakan perintah CLI.', 'badge-terminal', 'cli_solved', 1, 150, 75),
('CITY_SAVER', 'Penyelamat Kota Digital', 'Membuka dan menuntaskan seluruh 5 level Kota Digital.', 'badge-shield', 'missions_completed', 5, 500, 250)
ON CONFLICT (code) DO NOTHING;

INSERT INTO player_progress (student_id, xp, coins, level, streak_days, current_area, unlocked_areas, completed_missions) VALUES
('20000000-0000-0000-0000-000000000003', 420, 180, 3, 4, 'networking-village', ARRAY['networking-village','computer-laboratory','ip-address-city'], ARRAY['M1-VILLAGE-DEVICES']),
('20000000-0000-0000-0000-000000000004', 780, 340, 5, 6, 'server-district', ARRAY['networking-village','computer-laboratory','ip-address-city','server-district'], ARRAY['M1-VILLAGE-DEVICES','M2-IP-CITY']),
('20000000-0000-0000-0000-000000000005', 160, 90, 2, 2, 'networking-village', ARRAY['networking-village','computer-laboratory'], ARRAY[]::TEXT[])
ON CONFLICT (student_id) DO NOTHING;
