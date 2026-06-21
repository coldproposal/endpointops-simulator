// A small Cisco IOS simulator powering the mock switch console. The device
// state is intentionally "broken" in several documented ways so it lines up
// with the Networking / Cisco training scenarios:
//   • Gi0/5  — err-disabled by a port-security violation
//   • Gi0/12 — blocked by BPDU guard (edge loop)
//   • Gi0/24 — trunk with a native-VLAN mismatch to SwitchB
//   • Gi0/8  — AP denied power (PoE budget exceeded)
//   • DHCP pool "DATA" — fully exhausted (254/254)
// Presentation/training only; nothing here touches game state.

export const SWITCH_HOSTNAME = "FLR3-SW01";

interface IOSEntry {
  match: RegExp;
  run: (input: string) => string[];
}

const SHOW_VLAN_BRIEF = [
  "VLAN Name                             Status    Ports",
  "---- -------------------------------- --------- -------------------------------",
  "1    default                          active    Gi0/3, Gi0/4, Gi0/6, Gi0/7",
  "10   DATA                             active    Gi0/9, Gi0/10, Gi0/11",
  "20   VOICE                            active    Gi0/9, Gi0/10",
  "30   GUEST                            active    Gi0/5",
  "99   NATIVE-TRUNK                     active    ",
  "100  MGMT                             active    Gi0/2",
  "1002 fddi-default                     act/unsup ",
];

const SHOW_INT_STATUS = [
  "Port      Name               Status       Vlan       Duplex  Speed Type",
  "Gi0/1     Uplink-Core        connected    trunk      a-full a-1000 10/100/1000BaseTX",
  "Gi0/2     Mgmt-SVI           connected    100        a-full a-1000 10/100/1000BaseTX",
  "Gi0/5     User-Desk-214      err-disabled 30         auto    auto  10/100/1000BaseTX",
  "Gi0/8     AP-Floor3-NW       notconnect   1          auto    auto  10/100/1000BaseTX",
  "Gi0/9     Printer-FIN        connected    10         a-full  a-100 10/100/1000BaseTX",
  "Gi0/11    FileSrv-User       notconnect   30         auto    auto  10/100/1000BaseTX",
  "Gi0/12    Wall-Port-3C       err-disabled 1          auto    auto  10/100/1000BaseTX",
  "Gi0/24    Trunk-SwitchB      connected    trunk      a-full a-1000 10/100/1000BaseTX",
];

const IOS_ENTRIES: IOSEntry[] = [
  {
    match: /^(\?|help)$/i,
    run: () => [
      "Common commands in this simulated switch:",
      "  show vlan brief            show interfaces status",
      "  show spanning-tree         show mac address-table",
      "  show ip dhcp pool          show ip dhcp binding",
      "  show port-security         show port-security interface Gi0/5",
      "  show power inline          show logging",
      "  show cdp neighbors         show running-config",
      "  show interface Gi0/5       (config) switchport access vlan 10",
      "  enable | configure terminal | interface Gi0/5 | end | cls",
    ],
  },
  { match: /^show vlan( brief)?$/i, run: () => SHOW_VLAN_BRIEF },
  { match: /^show int(erfaces?)? status$/i, run: () => SHOW_INT_STATUS },
  {
    match: /^show int(erface)? gi(gabitethernet)?\s*0\/5/i,
    run: () => [
      "GigabitEthernet0/5 is down, line protocol is down (err-disabled)",
      "  Hardware is Gigabit Ethernet, address is 00a2.fb31.0205",
      "  Description: User-Desk-214",
      "  MTU 1500 bytes, BW 1000000 Kbit/sec, DLY 10 usec",
      "  reliability 255/255, txload 1/255, rxload 1/255",
      "  Last input never, output 00:04:11, output hang never",
      "  err-disabled cause: psecure-violation",
    ],
  },
  {
    match: /^show spanning-tree$/i,
    run: () => [
      "VLAN0010",
      "  Spanning tree enabled protocol rstp",
      "  Root ID    Priority    24586",
      "             Address     7079.b3aa.1000",
      "             This bridge is the root",
      "  Bridge ID  Priority    24586  (priority 24576 sys-id-ext 10)",
      "             Topology change flag set, detected flag set",
      "  Number of topology changes 1487 last change occurred 00:00:02 ago",
      "",
      "Interface        Role Sts Cost      Prio.Nbr Type",
      "---------------- ---- --- --------- -------- --------------------------------",
      "Gi0/1            Root FWD 4         128.1    P2p",
      "Gi0/12           Desg BKN 4         128.12   P2p *BPDUGuard-inconsistent",
    ],
  },
  {
    match: /^show mac address-table$/i,
    run: () => [
      "          Mac Address Table",
      "-------------------------------------------",
      "Vlan    Mac Address       Type        Ports",
      "----    -----------       --------    -----",
      "  10    0050.56a1.1001    DYNAMIC     Gi0/9",
      "  10    0050.56a1.1f0c    DYNAMIC     Gi0/1",
      "  30    00a2.fb31.7788    DYNAMIC     Gi0/5",
      "  30    00a2.fb31.7799    DYNAMIC     Gi0/5   <-- 2nd MAC (violation)",
      " 100    7079.b3aa.10c4    DYNAMIC     Gi0/2",
      "Total Mac Addresses for this criterion: 5",
    ],
  },
  {
    match: /^show ip dhcp pool/i,
    run: () => [
      "Pool DATA :",
      " Utilization mark (high/low)    : 100 / 0",
      " Subnet size (first/next)       : 0 / 0",
      " Total addresses                : 254",
      " Leased addresses               : 254",
      " Excluded addresses             : 3",
      " Pending event                  : none",
      " *** Pool exhausted — no addresses available ***",
      " 1 subnet is currently in the pool : 10.10.10.0/24",
    ],
  },
  {
    match: /^show ip dhcp binding/i,
    run: () => [
      "Bindings from all pools not associated with VRF:",
      "IP address       Client-ID/Hardware addr   Lease expiration        Type",
      "10.10.10.11      0100.5056.a110.01         Sep 02 2026 08:14 AM    Automatic",
      "10.10.10.12      0100.5056.a110.02         Sep 02 2026 08:15 AM    Automatic",
      "10.10.10.254     0100.5056.a1ff.fe         Sep 09 2026 11:59 PM    Automatic",
      "… (254 active bindings — pool full)",
    ],
  },
  {
    match: /^show port-security interface gi(gabitethernet)?\s*0\/5/i,
    run: () => [
      "Port Security              : Enabled",
      "Port Status                : Secure-shutdown",
      "Violation Mode             : Shutdown",
      "Aging Time                 : 0 mins",
      "Aging Type                 : Absolute",
      "Maximum MAC Addresses      : 1",
      "Total MAC Addresses        : 2",
      "Configured MAC Addresses   : 0",
      "Sticky MAC Addresses       : 0",
      "Last Source Address:Vlan   : 00a2.fb31.7799:30",
      "Security Violation Count   : 1",
    ],
  },
  {
    match: /^show port-security$/i,
    run: () => [
      "Secure Port  MaxSecureAddr  CurrentAddr  SecurityViolation  Security Action",
      "                (Count)       (Count)        (Count)",
      "---------------------------------------------------------------------------",
      "      Gi0/5            1            2              1            Shutdown",
      "      Gi0/9            2            1              0            Restrict",
      "---------------------------------------------------------------------------",
    ],
  },
  {
    match: /^show power inline/i,
    run: () => [
      "Available:370.0(w)  Used:366.4(w)  Remaining:3.6(w)",
      "",
      "Interface Admin  Oper       Power   Device              Class Max",
      "                            (Watts)",
      "--------- ------ ---------- ------- ------------------- ----- ---",
      "Gi0/6     auto   on         30.0    AIR-AP3802          4     30.0",
      "Gi0/7     auto   on         30.0    AIR-AP3802          4     30.0",
      "Gi0/9     auto   on          6.4    IP Phone 8845       2     30.0",
      "Gi0/8     auto   power-deny   0.0    n/a                 n/a   30.0",
      "%ILPOWER-5-IEEE_DISCONNECT: Gi0/8 device disconnected: insufficient power",
    ],
  },
  {
    match: /^show log(ging)?$/i,
    run: () => [
      "Syslog logging: enabled (buffer 8192 bytes)",
      "%PM-4-ERR_DISABLE: psecure-violation error detected on Gi0/5, putting Gi0/5 in err-disable state",
      "%PORT_SECURITY-2-PSECURE_VIOLATION: Security violation on port Gi0/5, caused by MAC 00a2.fb31.7799",
      "%SPANTREE-2-BLOCK_BPDUGUARD: Received BPDU on Gi0/12 with BPDU Guard enabled. Disabling port.",
      "%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch on Gi0/24 (99), with SwitchB Gi0/24 (1).",
      "%ILPOWER-3-CONTROLLER_PORT_ERR: Gi0/8: Controller error, power denied — budget exceeded.",
      "%DHCPD-4-POOL_EXHAUSTED: DHCP pool DATA exhausted; clients falling back to APIPA (169.254.x.x).",
    ],
  },
  {
    match: /^show cdp neighbors/i,
    run: () => [
      "Device ID    Local Intrfce   Holdtme  Capability  Platform   Port ID",
      "Core-RTR-01  Gi0/1           167      R S I       C9500      Gi1/0/1",
      "SwitchB      Gi0/24          142      S I         C9300      Gi0/24",
      "AP-Floor3-NW Gi0/6           save     T           AIR-AP3802 Gig0",
    ],
  },
  {
    match: /^show run(ning-config)?$/i,
    run: () => [
      "Building configuration...",
      "!",
      "hostname FLR3-SW01",
      "!",
      "interface GigabitEthernet0/5",
      " description User-Desk-214",
      " switchport access vlan 30",
      " switchport port-security maximum 1",
      " switchport port-security violation shutdown",
      "!",
      "interface GigabitEthernet0/24",
      " switchport trunk native vlan 99",
      " switchport mode trunk",
      "!",
      "interface Vlan20",
      " no ip address",
      " shutdown          <-- data VLAN SVI is down",
      "!",
      "ip dhcp pool DATA",
      " network 10.10.10.0 255.255.255.0",
      " lease 7",
      "end",
    ],
  },
  // Mode-change commands produce no output (prompt changes handled by the UI).
  { match: /^(enable|en|disable|configure terminal|conf t|config t|interface\b.*|exit|end|no shut(down)?|shut(down)?)$/i, run: () => [] },
  // Config-line acknowledgements
  { match: /^switchport access vlan \d+/i, run: () => ["% Access VLAN updated on the interface."] },
  { match: /^switchport trunk (native|allowed) vlan/i, run: () => ["% Trunk VLAN configuration updated."] },
  { match: /^spanning-tree (portfast|bpduguard)/i, run: () => ["%Warning: portfast should only be enabled on ports connected to a single host."] },
  { match: /^errdisable recovery cause/i, run: () => ["% Err-disable auto-recovery enabled for that cause (default interval 300s)."] },
  { match: /^ip routing$/i, run: () => ["% IP routing enabled (inter-VLAN routing active)."] },
  { match: /^ip dhcp pool/i, run: () => ["% Entering DHCP pool configuration."] },
  { match: /^(cls|clear|clr)$/i, run: () => ["__CLEAR__"] },
];

export function runCisco(input: string): string[] {
  const cmd = input.trim();
  if (!cmd) return [];
  for (const e of IOS_ENTRIES) if (e.match.test(cmd)) return e.run(cmd);
  return [`% Invalid input detected, or unsupported command. Type '?' for a list.`];
}

/** Compute the next prompt mode from a command (for the UI). */
export function nextMode(
  mode: "user" | "priv" | "config" | "config-if",
  cmd: string,
): "user" | "priv" | "config" | "config-if" {
  const c = cmd.trim().toLowerCase();
  if (/^(enable|en)$/.test(c)) return "priv";
  if (/^disable$/.test(c)) return "user";
  if (/^(configure terminal|conf t|config t)$/.test(c)) return "config";
  if (/^interface\b/.test(c)) return mode === "user" ? "user" : "config-if";
  if (/^end$/.test(c)) return mode === "user" ? "user" : "priv";
  if (/^exit$/.test(c)) {
    if (mode === "config-if") return "config";
    if (mode === "config") return "priv";
    return mode;
  }
  return mode;
}

export function promptFor(
  mode: "user" | "priv" | "config" | "config-if",
): string {
  switch (mode) {
    case "user":
      return `${SWITCH_HOSTNAME}>`;
    case "config":
      return `${SWITCH_HOSTNAME}(config)#`;
    case "config-if":
      return `${SWITCH_HOSTNAME}(config-if)#`;
    default:
      return `${SWITCH_HOSTNAME}#`;
  }
}
