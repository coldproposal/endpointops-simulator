// Sample data + a lightweight PowerShell simulator powering the mock admin
// consoles. This is presentation/training data only — it never touches the
// scenario or player-state models.

export type Tone = "ok" | "warn" | "error" | "info" | "muted";

// ---------------- Intune ----------------

export interface IntuneDevice {
  name: string;
  user: string;
  os: string;
  ownership: "Corporate" | "Personal";
  compliance: "Compliant" | "Not compliant" | "In grace period";
  lastCheckIn: string;
}

export const INTUNE_DEVICES: IntuneDevice[] = [
  { name: "LT-MKTG-0417", user: "ava.long@contoso.com", os: "Windows 11 23H2", ownership: "Corporate", compliance: "Not compliant", lastCheckIn: "3 min ago" },
  { name: "LT-FIN-2290", user: "raj.patel@contoso.com", os: "Windows 11 23H2", ownership: "Corporate", compliance: "Compliant", lastCheckIn: "12 min ago" },
  { name: "LT-ENG-1185", user: "kim.lee@contoso.com", os: "Windows 11 24H2", ownership: "Corporate", compliance: "Compliant", lastCheckIn: "1 min ago" },
  { name: "MAC-DSGN-031", user: "tom.ford@contoso.com", os: "macOS 14.5", ownership: "Corporate", compliance: "In grace period", lastCheckIn: "44 min ago" },
  { name: "BYOD-iPhone-88", user: "sara.ng@contoso.com", os: "iOS 17.5", ownership: "Personal", compliance: "Compliant", lastCheckIn: "6 min ago" },
  { name: "LT-SALES-7741", user: "deb.cole@contoso.com", os: "Windows 10 22H2", ownership: "Corporate", compliance: "Not compliant", lastCheckIn: "2 hr ago" },
  { name: "KIOSK-WEST-12", user: "—", os: "Windows 11 23H2", ownership: "Corporate", compliance: "Compliant", lastCheckIn: "9 min ago" },
  { name: "LT-HR-5520", user: "joy.kim@contoso.com", os: "Windows 11 23H2", ownership: "Corporate", compliance: "Compliant", lastCheckIn: "21 min ago" },
];

export const INTUNE_COMPLIANCE = [
  { label: "Compliant", value: "1,204", tone: "ok" as Tone },
  { label: "Not compliant", value: "87", tone: "error" as Tone },
  { label: "In grace period", value: "33", tone: "warn" as Tone },
  { label: "Not evaluated", value: "19", tone: "muted" as Tone },
];

export interface IntunePolicy {
  name: string;
  type: string;
  assigned: string;
  status: Tone;
  statusLabel: string;
}

export const INTUNE_POLICIES: IntunePolicy[] = [
  { name: "Win — BitLocker + Secure Boot", type: "Compliance policy", assigned: "All Windows", status: "ok", statusLabel: "1,237 / 1,290" },
  { name: "Win — Min OS 10.0.19045", type: "Compliance policy", assigned: "All Windows", status: "warn", statusLabel: "1,190 / 1,290" },
  { name: "Chrome Enterprise (Win32)", type: "App — Required", assigned: "Marketing-Devices", status: "error", statusLabel: "4 / 41 installed" },
  { name: "Mobile App Protection (iOS)", type: "App protection", assigned: "BYOD-Mobile-Users", status: "ok", statusLabel: "312 users" },
  { name: "Autopilot — Self-deploying", type: "Enrollment profile", assigned: "Autopilot-Kiosks", status: "ok", statusLabel: "Assigned" },
  { name: "Disk encryption baseline", type: "Security baseline", assigned: "All Windows", status: "ok", statusLabel: "Applied" },
];

// ---------------- Entra ID ----------------

export interface EntraUser {
  displayName: string;
  upn: string;
  status: "Enabled" | "Disabled";
  mfa: "Enforced" | "Enabled" | "Disabled";
  dept: string;
  licenses: string;
}

export const ENTRA_USERS: EntraUser[] = [
  { displayName: "Ava Long", upn: "ava.long@contoso.com", status: "Enabled", mfa: "Enforced", dept: "Marketing", licenses: "E3" },
  { displayName: "Raj Patel", upn: "raj.patel@contoso.com", status: "Enabled", mfa: "Enforced", dept: "Finance", licenses: "E5" },
  { displayName: "Kim Lee", upn: "kim.lee@contoso.com", status: "Enabled", mfa: "Enabled", dept: "Engineering", licenses: "E5" },
  { displayName: "Deb Cole", upn: "deb.cole@contoso.com", status: "Enabled", mfa: "Disabled", dept: "Sales", licenses: "E3" },
  { displayName: "Marco Diaz (Guest)", upn: "marco_diaz#EXT#@contoso.com", status: "Enabled", mfa: "Enabled", dept: "—", licenses: "None" },
  { displayName: "Joy Kim", upn: "joy.kim@contoso.com", status: "Enabled", mfa: "Enforced", dept: "HR", licenses: "E3" },
  { displayName: "Lee Park (Terminated)", upn: "lee.park@contoso.com", status: "Disabled", mfa: "Disabled", dept: "Sales", licenses: "None" },
  { displayName: "Nina Roy", upn: "nina.roy@contoso.com", status: "Enabled", mfa: "Enabled", dept: "Engineering", licenses: "E5" },
];

export interface EntraGroup {
  name: string;
  type: "Security" | "Microsoft 365";
  membership: "Dynamic" | "Assigned";
  members: number;
}

export const ENTRA_GROUPS: EntraGroup[] = [
  { name: "All-Engineering", type: "Security", membership: "Dynamic", members: 184 },
  { name: "Marketing-Devices", type: "Security", membership: "Dynamic", members: 41 },
  { name: "BYOD-Mobile-Users", type: "Security", membership: "Assigned", members: 312 },
  { name: "Autopilot-Kiosks", type: "Security", membership: "Dynamic", members: 12 },
  { name: "E5-Licensed", type: "Security", membership: "Dynamic", members: 540 },
  { name: "Contractors-Guests", type: "Security", membership: "Assigned", members: 28 },
];

export interface CAPolicy {
  name: string;
  state: "On" | "Report-only" | "Off";
  users: string;
  target: string;
  control: string;
}

export const CA_POLICIES: CAPolicy[] = [
  { name: "Block legacy authentication", state: "On", users: "All (excl. break-glass)", target: "All cloud apps", control: "Block" },
  { name: "Require MFA for admins", state: "On", users: "Directory roles", target: "All cloud apps", control: "Require MFA" },
  { name: "Require compliant device", state: "On", users: "All users", target: "Office 365", control: "Require compliant" },
  { name: "Guest access — scoped apps", state: "Report-only", users: "Guests", target: "2 apps", control: "Require MFA" },
  { name: "Block downloads on unmanaged", state: "Off", users: "All users", target: "SharePoint", control: "Session" },
];

export interface SignInLog {
  user: string;
  app: string;
  status: "Success" | "Failure" | "Interrupted";
  detail: string;
  ip: string;
  time: string;
}

export const SIGNIN_LOGS: SignInLog[] = [
  { user: "deb.cole@contoso.com", app: "Office 365 Exchange Online", status: "Failure", detail: "50126 Invalid credentials (legacy SMTP)", ip: "203.0.113.44", time: "08:14:22" },
  { user: "ava.long@contoso.com", app: "Microsoft Teams", status: "Interrupted", detail: "53003 Blocked by Conditional Access", ip: "198.51.100.7", time: "08:13:55" },
  { user: "raj.patel@contoso.com", app: "Azure Portal", status: "Success", detail: "0 — MFA satisfied", ip: "198.51.100.9", time: "08:12:40" },
  { user: "marco_diaz#EXT#", app: "SharePoint Online", status: "Success", detail: "0 — guest, compliant", ip: "203.0.113.88", time: "08:10:03" },
  { user: "lee.park@contoso.com", app: "Outlook", status: "Failure", detail: "50057 User account is disabled", ip: "203.0.113.12", time: "08:08:19" },
  { user: "kim.lee@contoso.com", app: "Visual Studio", status: "Success", detail: "0 — compliant device", ip: "198.51.100.21", time: "08:05:47" },
];

// ---------------- O365 Admin ----------------

export interface LicenseSku {
  sku: string;
  assigned: number;
  total: number;
}

export const O365_LICENSES: LicenseSku[] = [
  { sku: "Microsoft 365 E3", assigned: 612, total: 650 },
  { sku: "Microsoft 365 E5", assigned: 540, total: 540 },
  { sku: "Exchange Online Plan 2", assigned: 88, total: 120 },
  { sku: "Power BI Pro", assigned: 210, total: 300 },
  { sku: "Teams Phone", assigned: 96, total: 150 },
];

export interface O365UserLic {
  user: string;
  display: string;
  licenses: string;
  issues: string;
}

export const O365_USERS: O365UserLic[] = [
  { user: "ava.long@contoso.com", display: "Ava Long", licenses: "M365 E3", issues: "—" },
  { user: "newhire01@contoso.com", display: "New Hire 01", licenses: "M365 E3", issues: "Conflicting service plan (Power BI free)" },
  { user: "newhire02@contoso.com", display: "New Hire 02", licenses: "M365 E3", issues: "—" },
  { user: "deb.cole@contoso.com", display: "Deb Cole", licenses: "M365 E3", issues: "Exchange Online plan disabled" },
  { user: "kim.lee@contoso.com", display: "Kim Lee", licenses: "M365 E5", issues: "—" },
];

export interface Mailbox {
  name: string;
  type: "User" | "Shared" | "Room";
  sizeGB: number;
  quotaGB: number;
}

export const MAILBOXES: Mailbox[] = [
  { name: "orders@contoso.com", type: "Shared", sizeGB: 49.7, quotaGB: 50 },
  { name: "ava.long@contoso.com", type: "User", sizeGB: 22.1, quotaGB: 100 },
  { name: "support@contoso.com", type: "Shared", sizeGB: 18.3, quotaGB: 50 },
  { name: "confroom-west@contoso.com", type: "Room", sizeGB: 0.4, quotaGB: 50 },
  { name: "raj.patel@contoso.com", type: "User", sizeGB: 61.0, quotaGB: 100 },
];

// ---------------- Tanium ----------------

export interface TaniumEndpoint {
  name: string;
  status: "Online" | "Offline";
  os: string;
  lastSeen: string;
  patchPct: number;
}

export const TANIUM_ENDPOINTS: TaniumEndpoint[] = [
  { name: "LT-MKTG-0417", status: "Online", os: "Windows 11", lastSeen: "now", patchPct: 78 },
  { name: "LT-FIN-2290", status: "Online", os: "Windows 11", lastSeen: "now", patchPct: 100 },
  { name: "SRV-APP-04", status: "Online", os: "Windows Server 2022", lastSeen: "now", patchPct: 91 },
  { name: "LT-SALES-7741", status: "Offline", os: "Windows 10", lastSeen: "2 hr ago", patchPct: 64 },
  { name: "LT-ENG-1185", status: "Online", os: "Windows 11", lastSeen: "now", patchPct: 100 },
  { name: "SRV-DB-01", status: "Online", os: "Windows Server 2022", lastSeen: "now", patchPct: 88 },
];

export interface TaniumQuestionRow {
  answer: string;
  count: number;
  tone: Tone;
}

// Result of the prebuilt question: "Get Patch - Applicable Critical Count from all machines"
export const TANIUM_QUESTION = {
  question: "Get Computer Name and Patch - Applicable Critical Count from all machines with Is Windows = true",
  rows: [
    { answer: "0 critical missing", count: 1042, tone: "ok" as Tone },
    { answer: "1–3 critical missing", count: 168, tone: "warn" as Tone },
    { answer: "4–9 critical missing", count: 74, tone: "warn" as Tone },
    { answer: "10+ critical missing", count: 29, tone: "error" as Tone },
    { answer: "No results (offline)", count: 51, tone: "muted" as Tone },
  ] as TaniumQuestionRow[],
};

export const TANIUM_PATCH = [
  { label: "Patched (critical)", value: "1,042", tone: "ok" as Tone },
  { label: "Missing 1–9", value: "242", tone: "warn" as Tone },
  { label: "Missing 10+", value: "29", tone: "error" as Tone },
  { label: "Offline", value: "51", tone: "muted" as Tone },
];

// ---------------- PowerShell simulator ----------------

export interface PSResult {
  lines: string[];
}

interface PSEntry {
  match: RegExp;
  run: (input: string) => string[];
}

const PS_ENTRIES: PSEntry[] = [
  {
    match: /^(get-help|help)$/i,
    run: () => [
      "Simulated PowerShell — try these:",
      "  Connect-MgGraph -Scopes 'Device.Read.All'",
      "  Get-MgUser -UserId ava.long@contoso.com",
      "  Get-IntuneManagedDevice | Select DeviceName,ComplianceState",
      "  Sync-IntuneDevice -DeviceName LT-MKTG-0417",
      "  Get-Mailbox orders@contoso.com",
      "  Set-Mailbox orders@contoso.com -ProhibitSendQuota 100GB",
      "  Revoke-MgUserSignInSession -UserId lee.park@contoso.com",
      "  Test-NetConnection ztd.dds.microsoft.com -Port 443",
      "  Get-WindowsAutoPilotInfo -OutputFile .\\hwid.csv -GroupTag Kiosk-West",
      "  cls   (clear)   |   Get-Command   (list)",
    ],
  },
  {
    match: /^get-command$/i,
    run: () => [
      "CommandType  Name                          Source",
      "-----------  ----                          ------",
      "Cmdlet       Connect-MgGraph               Microsoft.Graph",
      "Cmdlet       Get-MgUser                    Microsoft.Graph",
      "Cmdlet       Get-MgGroup                   Microsoft.Graph",
      "Cmdlet       Revoke-MgUserSignInSession    Microsoft.Graph",
      "Cmdlet       Get-IntuneManagedDevice       IntuneSamples",
      "Cmdlet       Sync-IntuneDevice             IntuneSamples",
      "Cmdlet       Get-Mailbox                   ExchangeOnline",
      "Cmdlet       Set-Mailbox                   ExchangeOnline",
      "Cmdlet       Test-NetConnection            NetTCPIP",
    ],
  },
  {
    match: /^connect-mggraph/i,
    run: () => ["Welcome to Microsoft Graph!", "Connected as admin@contoso.com (tenant 9f3c…a21)", "Scopes: Device.Read.All, User.ReadWrite.All, Group.Read.All"],
  },
  {
    match: /^connect-exchangeonline/i,
    run: () => ["Connecting to Exchange Online…", "Connected. Tenant: contoso.onmicrosoft.com"],
  },
  {
    match: /^get-mguser\b/i,
    run: (i) => {
      const m = i.match(/-userid\s+(\S+)/i);
      const who = m ? m[1] : "ava.long@contoso.com";
      const u = ENTRA_USERS.find((x) => x.upn.toLowerCase().startsWith(who.toLowerCase().split("@")[0]));
      if (!u) return [`Get-MgUser: Resource '${who}' does not exist.`];
      return [
        "Id                                   DisplayName     UserPrincipalName            AccountEnabled",
        "--                                   -----------     -----------------            --------------",
        `8a1f${who.length}c-…-d4e2                ${u.displayName.padEnd(14)} ${u.upn.padEnd(28)} ${u.status === "Enabled"}`,
      ];
    },
  },
  {
    match: /^get-mggroup\b/i,
    run: () => [
      "DisplayName            GroupTypes        MembershipRule",
      "-----------            ----------        --------------",
      ...ENTRA_GROUPS.map((g) => `${g.name.padEnd(22)} ${g.membership.padEnd(17)} ${g.membership === "Dynamic" ? "(device/user attr rule)" : "—"}`),
    ],
  },
  {
    match: /^revoke-mgusersigninsession/i,
    run: (i) => {
      const m = i.match(/-userid\s+(\S+)/i);
      return [`Revoking all refresh tokens for ${m ? m[1] : "user"}…`, "Value : True", "Sessions revoked. The user must re-authenticate everywhere."];
    },
  },
  {
    match: /^get-intunemanageddevice/i,
    run: () => [
      "DeviceName       ComplianceState  OS              LastSync",
      "----------       ---------------  --              --------",
      ...INTUNE_DEVICES.map((d) => `${d.name.padEnd(16)} ${d.compliance.padEnd(16)} ${d.os.padEnd(15)} ${d.lastCheckIn}`),
    ],
  },
  {
    match: /^(sync-intunedevice|invoke-.*devicesync)/i,
    run: (i) => {
      const m = i.match(/-devicename\s+(\S+)/i);
      return [`Sending sync/notify to ${m ? m[1] : "device"}…`, "Action queued. Device will check in on next MDM poll (typically < 8 min)."];
    },
  },
  {
    match: /^get-mailbox\b/i,
    run: (i) => {
      const m = i.match(/get-mailbox\s+(\S+)/i);
      const who = m ? m[1] : "orders@contoso.com";
      const mb = MAILBOXES.find((x) => x.name.toLowerCase().startsWith(who.toLowerCase().split("@")[0])) ?? MAILBOXES[0];
      return [
        "Name                  RecipientType  ProhibitSendQuota  TotalItemSize",
        "----                  -------------  -----------------  -------------",
        `${mb.name.padEnd(21)} ${(mb.type + " mailbox").padEnd(14)} ${(mb.quotaGB + " GB").padEnd(18)} ${mb.sizeGB} GB`,
      ];
    },
  },
  {
    match: /^set-mailbox\b/i,
    run: (i) => {
      const q = i.match(/-prohibitsendquota\s+(\S+)/i);
      return [`Set-Mailbox: updated quota${q ? " to " + q[1] : ""}.`, "Note: a Shared mailbox over 50 GB requires an Exchange Online Plan 2 license."];
    },
  },
  {
    match: /^(get-msoluser|get-msol)/i,
    run: () => ["Get-MsolUser is deprecated. Use Get-MgUser (Microsoft Graph PowerShell) instead.", "See: https://learn.microsoft.com/powershell/microsoftgraph/migration-steps"],
  },
  {
    match: /^test-netconnection/i,
    run: (i) => {
      const host = (i.split(/\s+/)[1] || "ztd.dds.microsoft.com").replace(/-\w+.*/, "");
      const blocked = /dds\.microsoft|manage\.microsoft|login\.microsoftonline/i.test(host);
      return [
        `ComputerName     : ${host}`,
        "RemoteAddress    : 13.107.42.16",
        "RemotePort       : 443",
        `TcpTestSucceeded : ${blocked ? "False   (proxy 403 / SSL intercepted)" : "True"}`,
      ];
    },
  },
  {
    match: /^nslookup/i,
    run: (i) => {
      const host = i.split(/\s+/)[1] || "login.microsoftonline.com";
      return ["Server:  dns.contoso.local", "Address:  10.0.0.10", "", `Name:    ${host}`, "Addresses:  13.107.42.16, 40.126.0.0"];
    },
  },
  {
    match: /^ipconfig/i,
    run: () => [
      "Windows IP Configuration",
      "",
      "Ethernet adapter Ethernet:",
      "   IPv4 Address. . . . . . . . . . . : 10.24.7.55",
      "   Subnet Mask . . . . . . . . . . . : 255.255.255.0",
      "   Default Gateway . . . . . . . . . : 10.24.7.1",
    ],
  },
  {
    match: /^get-windowsautopilotinfo/i,
    run: (i) => {
      const tag = i.match(/-grouptag\s+(\S+)/i);
      return [
        "Gathered details for device with serial number: 5CG3210ABC",
        '"Device Serial Number","Windows Product ID","Hardware Hash"' + (tag ? ',"Group Tag"' : ""),
        `"5CG3210ABC","00330-80000-00000-AA482","T0F1dG9waWxvdEhhc2hCYXNlNjQ…≈4000 chars…=="` + (tag ? `,"${tag[1]}"` : ""),
        "Tip: upload this CSV to Intune unedited — never open it in Excel.",
      ];
    },
  },
  {
    match: /^(cls|clear|clear-host)$/i,
    run: () => ["__CLEAR__"],
  },
];

export function runPowerShell(input: string): string[] {
  const cmd = input.trim();
  if (!cmd) return [];
  for (const e of PS_ENTRIES) {
    if (e.match.test(cmd)) return e.run(cmd);
  }
  const verb = cmd.split(/\s+/)[0];
  return [
    `${verb} : The term '${verb}' is not recognized as the name of a cmdlet, function, script file, or operable program.`,
    "Check the spelling, or type 'help' to list supported commands.",
  ];
}

// ---------------- Command reference ----------------

export interface CommandRef {
  cmd: string;
  desc: string;
}
export interface CommandCategory {
  id: string;
  title: string;
  icon: string;
  commands: CommandRef[];
}

export const COMMAND_REFERENCE: CommandCategory[] = [
  {
    id: "intune",
    title: "Intune / Endpoint",
    icon: "🛠️",
    commands: [
      { cmd: "Connect-MgGraph -Scopes 'DeviceManagementManagedDevices.Read.All'", desc: "Connect Graph with Intune device scope." },
      { cmd: "Get-MgDeviceManagementManagedDevice -All", desc: "List all Intune-managed devices." },
      { cmd: "Get-IntuneManagedDevice | Where {$_.complianceState -ne 'compliant'}", desc: "Find non-compliant devices." },
      { cmd: "Sync-IntuneDevice -DeviceName 'LT-MKTG-0417'", desc: "Force a device check-in / policy sync." },
      { cmd: "Invoke-MgGraphRequest -Method POST -Uri '…/managedDevices/{id}/syncDevice'", desc: "Graph call to notify a device to sync." },
      { cmd: "Get-WindowsAutoPilotInfo -OutputFile .\\hwid.csv -GroupTag 'Kiosk-West'", desc: "Collect an Autopilot hardware hash to CSV." },
      { cmd: "Get-MgDeviceManagementWindowsAutopilotDeviceIdentity", desc: "List registered Autopilot devices + profile status." },
    ],
  },
  {
    id: "entra",
    title: "Azure AD / Entra ID",
    icon: "🔐",
    commands: [
      { cmd: "Connect-MgGraph -Scopes 'User.ReadWrite.All','Group.ReadWrite.All'", desc: "Connect Microsoft Graph PowerShell." },
      { cmd: "Get-MgUser -UserId 'ava.long@contoso.com'", desc: "Read a single user." },
      { cmd: "New-MgUser -DisplayName 'New Hire' -AccountEnabled -UserPrincipalName …", desc: "Create a cloud user." },
      { cmd: "Update-MgUser -UserId <id> -AccountEnabled:$false", desc: "Disable an account (offboarding)." },
      { cmd: "Revoke-MgUserSignInSession -UserId <id>", desc: "Revoke refresh tokens / sign out everywhere." },
      { cmd: "Get-MgGroup -Filter \"displayName eq 'Marketing-Devices'\"", desc: "Find a group." },
      { cmd: "New-MgGroupMember -GroupId <id> -DirectoryObjectId <userId>", desc: "Add a member to a group." },
      { cmd: "Get-MgAuditLogSignIn -Top 50", desc: "Pull recent sign-in logs." },
    ],
  },
  {
    id: "o365",
    title: "Microsoft 365 / Exchange",
    icon: "📧",
    commands: [
      { cmd: "Connect-ExchangeOnline -UserPrincipalName admin@contoso.com", desc: "Connect to Exchange Online." },
      { cmd: "Get-Mailbox -RecipientTypeDetails SharedMailbox", desc: "List shared mailboxes." },
      { cmd: "Set-Mailbox orders@contoso.com -ProhibitSendQuota 100GB -…", desc: "Raise quota (needs EXO Plan 2 license)." },
      { cmd: "Set-Mailbox lee.park@contoso.com -Type Shared", desc: "Convert a leaver's mailbox to shared." },
      { cmd: "Get-MgUserLicenseDetail -UserId <id>", desc: "Show a user's assigned licenses/service plans." },
      { cmd: "Set-MgUserLicense -UserId <id> -AddLicenses @{SkuId=<sku>} -RemoveLicenses @()", desc: "Assign a license." },
      { cmd: "Get-MgSubscribedSku | Select SkuPartNumber,ConsumedUnits,PrepaidUnits", desc: "Check license availability." },
    ],
  },
  {
    id: "tanium",
    title: "Tanium",
    icon: "🛰️",
    commands: [
      { cmd: "Get-Question -Question 'Get Computer Name from all machines'", desc: "Ask a Tanium question (live endpoint query)." },
      { cmd: "Get-Question -Question 'Get Patch - Applicable Critical Count from all machines'", desc: "Critical patches missing per endpoint." },
      { cmd: "Get-TaniumClientStatus", desc: "Check Tanium client health / last-seen." },
      { cmd: "Deploy-Action -Package 'Patch - Deploy' -Targets <group>", desc: "Deploy a patch action to a computer group." },
      { cmd: "Get-Sensor 'Installed Applications'", desc: "Query installed apps across endpoints." },
    ],
  },
  {
    id: "cisco",
    title: "Cisco IOS / Switching",
    icon: "🔀",
    commands: [
      { cmd: "show running-config", desc: "Display the active device configuration." },
      { cmd: "show vlan brief", desc: "List VLANs and their assigned access ports." },
      { cmd: "show interfaces status", desc: "Per-port status, VLAN, speed/duplex (spot err-disabled)." },
      { cmd: "show interface Gi0/1", desc: "Detailed interface counters / err-disabled cause." },
      { cmd: "show spanning-tree", desc: "STP roles/states, root bridge, topology changes." },
      { cmd: "show mac address-table", desc: "MAC-to-port learning table." },
      { cmd: "show ip dhcp binding", desc: "Active DHCP leases (check for exhaustion)." },
      { cmd: "show ip dhcp pool", desc: "DHCP pool utilization (leased vs total)." },
      { cmd: "show port-security interface Gi0/5", desc: "Port-security status, max/seen MACs, violations." },
      { cmd: "show power inline", desc: "PoE budget — available vs used watts per port." },
      { cmd: "show logging", desc: "Switch syslog buffer (STP, psecure, CDP, ILPOWER)." },
      { cmd: "debug spanning-tree events", desc: "Live STP topology-change / BPDU events." },
      { cmd: "switchport access vlan 10", desc: "(config-if) Set an access port's VLAN." },
      { cmd: "switchport trunk native vlan 1", desc: "(config-if) Match native VLAN on both trunk ends." },
      { cmd: "spanning-tree portfast / spanning-tree bpduguard enable", desc: "(config-if) Edge-port fast-forward + loop protection." },
      { cmd: "errdisable recovery cause psecure-violation", desc: "(config) Auto-recover ports err-disabled by port security." },
      { cmd: "ip dhcp pool DATA", desc: "(config) Enter DHCP pool config to resize / set lease." },
    ],
  },
  {
    id: "sccm",
    title: "SCCM / ConfigMgr",
    icon: "🗂️",
    commands: [
      { cmd: "Get-CMDevice -Name 'LT-MKTG-0417'", desc: "Find a device in ConfigMgr." },
      { cmd: "Invoke-CMClientAction -DeviceName <name> -ActionType MachinePolicyEvaluation", desc: "Trigger a machine policy cycle." },
      { cmd: "Get-CMDeviceCollection | Select Name,MemberCount", desc: "List device collections." },
      { cmd: "Get-CMApplication -Name 'Google Chrome'", desc: "Inspect an application deployment." },
      { cmd: "Get-CMSoftwareUpdate -Fast | Where {$_.IsDeployed -eq $false}", desc: "Find undeployed software updates." },
      { cmd: "Start-CMContentDistribution -ApplicationName <app> -DistributionPointName <dp>", desc: "Redistribute content to a DP." },
    ],
  },
  {
    id: "troubleshoot",
    title: "Troubleshooting / Network",
    icon: "🧰",
    commands: [
      { cmd: "Test-NetConnection ztd.dds.microsoft.com -Port 443", desc: "Test TCP reachability to an endpoint." },
      { cmd: "nslookup login.microsoftonline.com", desc: "Resolve a hostname via DNS." },
      { cmd: "ipconfig /all", desc: "Show full IP configuration." },
      { cmd: "ipconfig /flushdns", desc: "Clear the DNS resolver cache." },
      { cmd: "Get-NetIPConfiguration", desc: "PowerShell network adapter/IP details." },
      { cmd: "dsregcmd /status", desc: "Check Entra join / device registration state." },
      { cmd: "gpresult /h report.html", desc: "Export resultant set of policy." },
      { cmd: "Get-WinEvent -LogName 'Microsoft-Windows-DeviceManagement-Enterprise-Diagnostics-Provider/Admin'", desc: "Read MDM/Intune enrollment event log." },
    ],
  },
];
