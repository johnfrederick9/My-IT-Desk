// Sample data copied from the approved mockup (Documents\artifacts\myitdesk-mockup.html).
// Phase 2 moves docs and commands into Supabase; until then the site shows this sample data.

export type CategoryId = "network" | "windows" | "storage" | "hardware" | "email";
export type DocType = "guide" | "trouble" | "sop" | "note";
export type Shell = "cmd" | "ps" | "sh";

export type Category = { id: CategoryId; name: string; short: string; color: string };
export type TypeInfo = { name: string; color: string; icon: string; template: string };
export type Doc = { id: string; type: DocType; cat: CategoryId | ""; title: string; tags: string[]; updated: string; body: string; pinned?: boolean };
export type Command = { id: string; title: string; cat: CategoryId | ""; risk: "read" | "change"; shell: Shell; code: string; pinned?: boolean };
export type Tool = { id: string; cat: CategoryId; name: string; desc: string };

export const CATEGORIES: Category[] = [
  {
    "id": "network",
    "name": "Network & Infrastructure",
    "short": "Network",
    "color": "#2f8fe0"
  },
  {
    "id": "windows",
    "name": "Windows",
    "short": "Windows",
    "color": "#4f7cf0"
  },
  {
    "id": "storage",
    "name": "Storage",
    "short": "Storage",
    "color": "#22a06b"
  },
  {
    "id": "hardware",
    "name": "Hardware & Software",
    "short": "Hardware",
    "color": "#e8833a"
  },
  {
    "id": "email",
    "name": "Email",
    "short": "Email",
    "color": "#9b6ef3"
  }
];

export const DOC_TYPES: Record<DocType, TypeInfo> = {
  "guide": {
    "name": "Guide",
    "color": "#2f8fe0",
    "icon": "book",
    "template": "## Overview\nWhat this guide is for.\n\n## Steps\n1. \n2. \n3. \n\n## Notes\n- "
  },
  "trouble": {
    "name": "Troubleshooting",
    "color": "#e8833a",
    "icon": "wrench",
    "template": "## Problem\nWhat the user sees.\n\n## Likely causes\n- \n\n## Fix\n- [ ] \n- [ ] \n- [ ] \n\n## Result\nWhat fixed it."
  },
  "sop": {
    "name": "SOP / Checklist",
    "color": "#22a06b",
    "icon": "check",
    "template": "## Purpose\nWhen to use this.\n\n## Checklist\n- [ ] \n- [ ] \n- [ ] "
  },
  "note": {
    "name": "Quick Note",
    "color": "#9b6ef3",
    "icon": "note",
    "template": ""
  }
};

export const SHELLS: Record<Shell, { name: string; prompt: string }> = {
  cmd: { name: "Command Prompt", prompt: "C:\\> " },
  ps: { name: "PowerShell", prompt: "PS> " },
  sh: { name: "Linux", prompt: "$ " },
};

export const TOOLS: Tool[] = [
  {
    "id": "myip",
    "cat": "network",
    "name": "My IP",
    "desc": "Your public IP and internet provider."
  },
  {
    "id": "subnet",
    "cat": "network",
    "name": "Subnet Calculator",
    "desc": "Network range, gateway and number of hosts."
  },
  {
    "id": "dns",
    "cat": "network",
    "name": "DNS Lookup",
    "desc": "A, MX, TXT and NS records for any domain."
  },
  {
    "id": "ports",
    "cat": "network",
    "name": "Port Reference",
    "desc": "RDP, HTTPS, SMTP and other common ports."
  },
  {
    "id": "speed",
    "cat": "network",
    "name": "Speed Test Guide",
    "desc": "Test links and what good numbers look like."
  }
];

export const COMMANDS: Command[] = [
  {
    "id": "c0",
    "title": "Check free space on C:",
    "cat": "storage",
    "risk": "read",
    "shell": "ps",
    "code": "Get-PSDrive C | Select-Object @{N='FreeGB';E={[math]::Round($_.Free/1GB,2)}}"
  },
  {
    "id": "c1",
    "title": "Clear Windows Update cache",
    "cat": "storage",
    "risk": "change",
    "shell": "ps",
    "code": "Stop-Service wuauserv -Force\nRemove-Item \"C:\\Windows\\SoftwareDistribution\\Download\\*\" -Recurse -Force -ErrorAction SilentlyContinue\nStart-Service wuauserv"
  },
  {
    "id": "c2",
    "title": "Empty Recycle Bin",
    "cat": "storage",
    "risk": "change",
    "shell": "ps",
    "code": "Clear-RecycleBin -DriveLetter C -Force"
  },
  {
    "id": "c3",
    "title": "Find files bigger than 500 MB",
    "cat": "storage",
    "risk": "read",
    "shell": "ps",
    "code": "Get-ChildItem C:\\ -Recurse -File -Force -ErrorAction SilentlyContinue |\n  Where-Object { $_.Length -gt 500MB } | Sort-Object Length -Descending |\n  Select-Object -First 20 @{N='GB';E={[math]::Round($_.Length/1GB,2)}}, FullName"
  },
  {
    "id": "c4",
    "title": "Scan disk for errors",
    "cat": "windows",
    "risk": "read",
    "shell": "cmd",
    "code": "chkdsk C: /scan"
  },
  {
    "id": "c5",
    "title": "Repair Windows files",
    "cat": "windows",
    "risk": "change",
    "shell": "cmd",
    "code": "DISM /Online /Cleanup-Image /RestoreHealth\nsfc /scannow"
  },
  {
    "id": "c6",
    "title": "Show last restart time",
    "cat": "windows",
    "risk": "read",
    "shell": "ps",
    "code": "Get-CimInstance Win32_OperatingSystem | Select-Object LastBootUpTime"
  },
  {
    "id": "c7",
    "title": "Show IP settings",
    "cat": "network",
    "risk": "read",
    "shell": "cmd",
    "code": "ipconfig /all"
  },
  {
    "id": "c8",
    "title": "Get a new IP address",
    "cat": "network",
    "risk": "change",
    "shell": "cmd",
    "code": "ipconfig /release\nipconfig /renew"
  },
  {
    "id": "c9",
    "title": "Clear DNS cache",
    "cat": "network",
    "risk": "change",
    "shell": "cmd",
    "code": "ipconfig /flushdns"
  },
  {
    "id": "c10",
    "title": "Test a port (HTTPS to Outlook)",
    "cat": "network",
    "risk": "read",
    "shell": "ps",
    "code": "Test-NetConnection outlook.office365.com -Port 443"
  },
  {
    "id": "c11",
    "title": "Trace the route to Google DNS",
    "cat": "network",
    "risk": "read",
    "shell": "cmd",
    "code": "tracert 8.8.8.8"
  },
  {
    "id": "c12",
    "title": "Ping 20 times (check drops)",
    "cat": "network",
    "risk": "read",
    "shell": "cmd",
    "code": "ping 8.8.8.8 -n 20"
  },
  {
    "id": "c13",
    "title": "Show IP addresses (Linux)",
    "cat": "network",
    "risk": "read",
    "shell": "sh",
    "code": "ip -br a"
  },
  {
    "id": "c14",
    "title": "Show disk usage (Linux)",
    "cat": "storage",
    "risk": "read",
    "shell": "sh",
    "code": "df -h"
  },
  {
    "id": "c15",
    "title": "Restart networking (Linux)",
    "cat": "network",
    "risk": "change",
    "shell": "sh",
    "code": "sudo systemctl restart networking"
  },
  {
    "id": "c16",
    "title": "Show network adapters",
    "cat": "network",
    "risk": "read",
    "shell": "ps",
    "code": "Get-NetAdapter | Select-Object Name, Status, LinkSpeed, MacAddress"
  },
  {
    "id": "c17",
    "title": "Show Wi-Fi signal and details",
    "cat": "network",
    "risk": "read",
    "shell": "cmd",
    "code": "netsh wlan show interfaces"
  },
  {
    "id": "c18",
    "title": "Look up a domain (DNS)",
    "cat": "network",
    "risk": "read",
    "shell": "cmd",
    "code": "nslookup example.com"
  },
  {
    "id": "c19",
    "title": "Show open connections",
    "cat": "network",
    "risk": "read",
    "shell": "cmd",
    "code": "netstat -ano"
  },
  {
    "id": "c20",
    "title": "Show devices on the network (ARP)",
    "cat": "network",
    "risk": "read",
    "shell": "cmd",
    "code": "arp -a"
  },
  {
    "id": "c21",
    "title": "Show the route table",
    "cat": "network",
    "risk": "read",
    "shell": "cmd",
    "code": "route print"
  },
  {
    "id": "c22",
    "title": "Reset the network stack",
    "cat": "network",
    "risk": "change",
    "shell": "cmd",
    "code": "netsh winsock reset\nnetsh int ip reset\n# restart the PC after this"
  },
  {
    "id": "c23",
    "title": "Ping 5 times (Linux)",
    "cat": "network",
    "risk": "read",
    "shell": "sh",
    "code": "ping -c 5 8.8.8.8"
  },
  {
    "id": "c24",
    "title": "Show default gateway (Linux)",
    "cat": "network",
    "risk": "read",
    "shell": "sh",
    "code": "ip route"
  },
  {
    "id": "c25",
    "title": "Look up a domain (Linux)",
    "cat": "network",
    "risk": "read",
    "shell": "sh",
    "code": "dig example.com +short"
  },
  {
    "id": "c26",
    "title": "Trace the route (Linux)",
    "cat": "network",
    "risk": "read",
    "shell": "sh",
    "code": "traceroute 8.8.8.8"
  },
  {
    "id": "c27",
    "title": "Show listening ports (Linux)",
    "cat": "network",
    "risk": "read",
    "shell": "sh",
    "code": "sudo ss -tulpn"
  },
  {
    "id": "c28",
    "title": "List files with details (Linux)",
    "cat": "storage",
    "risk": "read",
    "shell": "sh",
    "code": "ls -lah"
  },
  {
    "id": "c29",
    "title": "Show current folder (Linux)",
    "cat": "storage",
    "risk": "read",
    "shell": "sh",
    "code": "pwd"
  },
  {
    "id": "c30",
    "title": "Find the biggest folders (Linux)",
    "cat": "storage",
    "risk": "read",
    "shell": "sh",
    "code": "sudo du -h --max-depth=1 / 2>/dev/null | sort -hr | head -15"
  },
  {
    "id": "c31",
    "title": "Show memory use (Linux)",
    "cat": "hardware",
    "risk": "read",
    "shell": "sh",
    "code": "free -h"
  },
  {
    "id": "c32",
    "title": "Show uptime and load (Linux)",
    "cat": "hardware",
    "risk": "read",
    "shell": "sh",
    "code": "uptime"
  },
  {
    "id": "c33",
    "title": "Top processes by memory (Linux)",
    "cat": "hardware",
    "risk": "read",
    "shell": "sh",
    "code": "ps aux --sort=-%mem | head -15"
  },
  {
    "id": "c34",
    "title": "Show last 50 log lines (Linux)",
    "cat": "hardware",
    "risk": "read",
    "shell": "sh",
    "code": "journalctl -n 50 --no-pager"
  },
  {
    "id": "c35",
    "title": "Check a service status (Linux)",
    "cat": "hardware",
    "risk": "read",
    "shell": "sh",
    "code": "systemctl status SERVICE-NAME"
  },
  {
    "id": "c36",
    "title": "Restart a service (Linux)",
    "cat": "hardware",
    "risk": "change",
    "shell": "sh",
    "code": "sudo systemctl restart SERVICE-NAME"
  },
  {
    "id": "c37",
    "title": "Update all packages (Debian / Ubuntu)",
    "cat": "hardware",
    "risk": "change",
    "shell": "sh",
    "code": "sudo apt update && sudo apt upgrade -y"
  },
  {
    "id": "c38",
    "title": "List files in this folder",
    "cat": "storage",
    "risk": "read",
    "shell": "ps",
    "code": "Get-ChildItem -Force"
  },
  {
    "id": "c39",
    "title": "Go to a folder",
    "cat": "windows",
    "risk": "read",
    "shell": "ps",
    "code": "cd C:\\Users"
  },
  {
    "id": "c40",
    "title": "Show PC name, user and Windows version",
    "cat": "windows",
    "risk": "read",
    "shell": "ps",
    "code": "hostname\nwhoami\nGet-ComputerInfo | Select-Object WindowsProductName, OsDisplayVersion"
  },
  {
    "id": "c41",
    "title": "Top 15 programs by CPU",
    "cat": "windows",
    "risk": "read",
    "shell": "ps",
    "code": "Get-Process | Sort-Object CPU -Descending | Select-Object -First 15 Name, Id, CPU"
  },
  {
    "id": "c42",
    "title": "Close a frozen program",
    "cat": "windows",
    "risk": "change",
    "shell": "ps",
    "code": "Stop-Process -Name \"notepad\" -Force"
  },
  {
    "id": "c43",
    "title": "Restart the PC",
    "cat": "windows",
    "risk": "change",
    "shell": "ps",
    "code": "Restart-Computer"
  },
  {
    "id": "c44",
    "title": "Shut down in 1 hour (and cancel)",
    "cat": "windows",
    "risk": "change",
    "shell": "cmd",
    "code": "shutdown /s /t 3600\n# cancel it:\nshutdown /a"
  }
];

export const DOCS: Doc[] = [
  {
    "id": "newpc",
    "type": "guide",
    "cat": "windows",
    "title": "Set up a new PC",
    "tags": [
      "onboarding"
    ],
    "updated": "2026-12-21T11:48:00.000Z",
    "body": "## Overview\nSteps for getting a new Windows PC ready for a user.\n\n## Steps\n1. Sign in with a local admin account\n2. Run Windows Update until nothing is left\n3. Install the browser, Office and a PDF reader\n4. Turn on BitLocker and save the recovery key in the password manager\n5. Add the shared drives and printers\n6. Restart and test sign-in as the user\n\n## Notes\n- Check `winver` to confirm the Windows version\n- Run **Repair Windows files** from the Command Library if updates fail"
  },
  {
    "id": "idea",
    "type": "note",
    "cat": "",
    "title": "Ideas for MyITDesk",
    "tags": [],
    "updated": "2026-12-21T11:20:00.000Z",
    "body": "- Add a VLAN cheat sheet\n- Add more Linux commands\n- Template for printer problems"
  },
  {
    "id": "slownet",
    "type": "trouble",
    "cat": "network",
    "title": "Slow internet",
    "tags": [],
    "updated": "2026-12-21T11:00:00.000Z",
    "body": "## Problem\nInternet feels slow. Find out if it is the line or the PC.\n\n## Fix\n- [ ] Run a speed test on a wired PC\n- [ ] Run it again on the backup internet line\n- [ ] `ping 8.8.8.8 -n 20` and look for drops\n- [ ] Check how many devices are using it\n- [ ] Restart the router\n\n## Result\nWrite down what fixed it."
  },
  {
    "id": "cfull",
    "type": "trouble",
    "cat": "storage",
    "title": "C: drive full",
    "tags": [],
    "updated": "2026-12-21T10:30:00.000Z",
    "body": "## Problem\nC: turns red and the PC is slow.\n\n## Fix\n- [ ] Check free space\n- [ ] Clear temp and browser cache\n- [ ] Clear Windows Update cache\n- [ ] Pause Windows Update\n- [ ] Empty Recycle Bin\n- [ ] Find big files\n- [ ] Plan more space for C:\n\n## Result\nWrite down what fixed it."
  },
  {
    "id": "ssd",
    "type": "trouble",
    "cat": "storage",
    "title": "SSD not detected",
    "tags": [],
    "updated": "2026-12-21T09:50:00.000Z",
    "body": "## Problem\nThe SSD does not show up in Windows.\n\n## Fix\n- [ ] Try another SATA data cable\n- [ ] Try another SATA port and power cable\n- [ ] Check if BIOS sees it\n- [ ] Test it in another PC\n- [ ] If it shows up, copy files right away\n- [ ] Check the warranty (RMA)\n\n## Result\nWrite down what fixed it."
  },
  {
    "id": "nodisplay",
    "type": "trouble",
    "cat": "hardware",
    "title": "No display",
    "tags": [],
    "updated": "2026-12-21T09:00:00.000Z",
    "body": "## Problem\nPC turns on but the screen stays black.\n\n## Fix\n- [ ] Check monitor power and cable\n- [ ] Try another cable or port (HDMI / DisplayPort)\n- [ ] Unplug the PC, reseat RAM and clean the gold contacts\n- [ ] Try one RAM stick at a time, in different slots\n- [ ] Check CMOS battery (CR2032) and reset BIOS\n- [ ] Test with another PSU\n\n## Result\nWrite down what fixed it."
  },
  {
    "id": "autopower",
    "type": "trouble",
    "cat": "hardware",
    "title": "PC turns on by itself",
    "tags": [],
    "updated": "2026-12-21T08:00:00.000Z",
    "body": "## Problem\nThe PC powers on without anyone pressing the button.\n\n## Fix\n- [ ] Check BIOS: Restore on AC Power Loss → Power Off\n- [ ] Replace CMOS battery (CR2032)\n- [ ] Check power button cable on the motherboard\n- [ ] Plug PC directly into the wall, not the extension\n\n## Result\nWrite down what fixed it."
  },
  {
    "id": "outlook",
    "type": "trouble",
    "cat": "email",
    "title": "Outlook stuck loading",
    "tags": [],
    "updated": "2026-12-21T07:00:00.000Z",
    "body": "## Problem\nStuck on the logo screen, or error 503.\n\n## Fix\n- [ ] Open Outlook web in Incognito\n- [ ] Try another account on the same PC\n- [ ] Clear cookies for Microsoft sites\n- [ ] Test port 443 (Command Library)\n- [ ] If error 503: wait and try again\n- [ ] Enter the verification code from the account owner\n\n## Result\nWrite down what fixed it."
  },
  {
    "id": "xmlmail",
    "type": "trouble",
    "cat": "email",
    "title": "Form arrives as XML",
    "tags": [],
    "updated": "2026-12-21T05:00:00.000Z",
    "body": "## Problem\nA filled form arrives as data, not as a PDF.\n\n## Fix\n- [ ] Ask the sender how they sent it (Submit button?)\n- [ ] Sender fills the form, then Print → Microsoft Print to PDF\n- [ ] Sender attaches that PDF to a normal email\n- [ ] Check the new email opens as a PDF\n\n## Result\nWrite down what fixed it."
  },
  {
    "id": "backup",
    "type": "sop",
    "cat": "storage",
    "title": "Monthly backup check",
    "tags": [],
    "updated": "2026-12-21T02:00:00.000Z",
    "body": "## Purpose\nDone on the 1st of every month, the same way every time, to prove the backups really work.\n\n## Checklist\n- [ ] Check the date of the last backup\n- [ ] Open one random file from the backup\n- [ ] Check free space on the backup drive\n- [ ] Check the backup log for errors\n- [ ] Write the result and date below"
  }
];

export const category = (id: string) => CATEGORIES.find((c) => c.id === id);
