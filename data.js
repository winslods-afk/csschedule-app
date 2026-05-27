// Shared CS team schedule data (mocked from spreadsheet)
// Date context: Wed, May 27, 2026

window.CS_DATA = (() => {
  const TODAY = { date: "Wed, May 27", iso: "2026-05-27" };
  const TOMORROW = { date: "Thu, May 28", iso: "2026-05-28" };
  const SAT = { date: "Sat, May 30", iso: "2026-05-30" };
  const SUN = { date: "Sun, May 31", iso: "2026-05-31" };

  // Team rosters. region applies to L1 (EMEA/APAC/LATAM); L2 + Invoicing are global.
  // status: "working" | "off"
  // reason (only if off): "Time Off" | "WR" | "Sick" | "Holiday"
  // tz: rough timezone label
  const people = [
    // ── CS L1 — EMEA ──────────────────────────────────────────
    { name: "Patrick",   team: "L1", region: "EMEA",  tz: "GMT",     status: "working", shift: "off" },
    { name: "Roman",     team: "L1", region: "EMEA",  tz: "CET",     status: "working", shift: "on"  },
    { name: "Vladimir",  team: "L1", region: "EMEA",  tz: "CET",     status: "working", shift: "on"  },
    { name: "Omer",      team: "L1", region: "EMEA",  tz: "EET",     status: "working", shift: "on"  },
    { name: "Milena",    team: "L1", region: "EMEA",  tz: "CET",     status: "working", shift: "off" },
    { name: "Petar",     team: "L1", region: "EMEA",  tz: "CET",     status: "working", shift: "on"  },
    { name: "Adonis",    team: "L1", region: "EMEA",  tz: "EET",     status: "off",     reason: "WR", shift: "off" },
    { name: "Marko",     team: "L1", region: "EMEA",  tz: "CET",     status: "working", shift: "on"  },
    { name: "Maria",     team: "L1", region: "EMEA",  tz: "WET",     status: "working", shift: "on"  },

    // ── CS L1 — APAC ──────────────────────────────────────────
    { name: "Aabid",     team: "L1", region: "APAC",  tz: "IST",     status: "off",     reason: "WR", shift: "off" },
    { name: "Lalitha",   team: "L1", region: "APAC",  tz: "IST",     status: "working", shift: "on"  },
    { name: "Juhi",      team: "L1", region: "APAC",  tz: "IST",     status: "working", shift: "on"  },
    { name: "Jess",      team: "L1", region: "APAC",  tz: "AEST",    status: "working", shift: "on"  },
    { name: "Muhammad",  team: "L1", region: "APAC",  tz: "PKT",     status: "off",     reason: "WR", shift: "off" },

    // ── CS L1 — LATAM ─────────────────────────────────────────
    { name: "Amanda",    team: "L1", region: "LATAM", tz: "BRT",     status: "working", shift: "off" },
    { name: "J.C.",      team: "L1", region: "LATAM", tz: "COT",     status: "working", shift: "off" },
    { name: "Michael",   team: "L1", region: "LATAM", tz: "ART",     status: "working", shift: "off" },
    { name: "Vinicius",  team: "L1", region: "LATAM", tz: "BRT",     status: "working", shift: "on"  },
    { name: "Camila",    team: "L1", region: "LATAM", tz: "CLT",     status: "working", shift: "on"  },
    { name: "Diego",     team: "L1", region: "LATAM", tz: "MXT",     status: "working", shift: "on"  },

    // ── CS L2 ─────────────────────────────────────────────────
    { name: "Bryan",       team: "L2", region: "EMEA",  tz: "GMT", status: "working", shift: "off" },
    { name: "Tomas",       team: "L2", region: "EMEA",  tz: "CET", status: "working", shift: "on"  },
    { name: "Ibrahim",     team: "L2", region: "EMEA",  tz: "EET", status: "off",     reason: "WR", shift: "off" },
    { name: "Kirill",      team: "L2", region: "EMEA",  tz: "MSK", status: "working", shift: "on"  },
    { name: "Vikas",       team: "L2", region: "APAC",  tz: "IST", status: "working", shift: "on"  },
    { name: "Rafael Maza", team: "L2", region: "LATAM", tz: "MXT", status: "working", shift: "off" },
    { name: "Markus",      team: "L2", region: "EMEA",  tz: "CET", status: "working", shift: "on"  },
    { name: "Miguel",      team: "L2", region: "LATAM", tz: "ART", status: "working", shift: "off" },

    // ── Invoicing Support ─────────────────────────────────────
    { name: "Hridayangi",  team: "Invoicing", region: "APAC",  tz: "IST", status: "working", shift: "on"  },
    { name: "Alessanco",   team: "Invoicing", region: "EMEA",  tz: "CET", status: "working", shift: "off" },
    { name: "Dee",         team: "Invoicing", region: "EMEA",  tz: "GMT", status: "working", shift: "off" },
    { name: "Luka",        team: "Invoicing", region: "EMEA",  tz: "CET", status: "off",     reason: "WR", shift: "off" },
    { name: "Mateusz",     team: "Invoicing", region: "EMEA",  tz: "CET", status: "working", shift: "on"  },
  ];

  // Daily standup leads
  const leads = {
    today: [
      { scope: "EMEA + APAC", name: "Vikas",       date: TODAY.date },
      { scope: "LATAM",       name: "Rafael Maza", date: TODAY.date },
    ],
    tomorrow: [
      { scope: "EMEA + APAC", name: "Adonis",   date: TOMORROW.date },
      { scope: "LATAM",       name: "Vinicius", date: TOMORROW.date },
    ],
  };

  // Mock multi-day time-off (May 2026). In Workable mode the proxy returns these instead.
  // Shape mirrors Workable's mapped output.
  const timeOff = [
    { name: "Maria",     reason: "Time Off", from: "2026-05-11", to: "2026-05-15" },
    { name: "Marko",     reason: "Time Off", from: "2026-05-18", to: "2026-05-22" },
    { name: "Vinicius",  reason: "Time Off", from: "2026-05-04", to: "2026-05-08" },
    { name: "Ibrahim",   reason: "WR",       from: "2026-05-22", to: "2026-05-29" },
    { name: "Adonis",    reason: "WR",       from: "2026-05-25", to: "2026-05-29" },
    { name: "Aabid",     reason: "WR",       from: "2026-05-26", to: "2026-05-31" },
    { name: "Muhammad",  reason: "WR",       from: "2026-05-27", to: "2026-05-28" },
    { name: "Luka",      reason: "Holiday",  from: "2026-05-27", to: "2026-05-27" },
    { name: "Camila",    reason: "Time Off", from: "2026-05-29", to: "2026-06-02" },
    { name: "Bryan",     reason: "Sick",     from: "2026-05-13", to: "2026-05-14" },
  ];

  // Seed history of past daily-call leaders — used by the generator's "not in last 3 days" rule.
  // Key format: "YYYY-MM-DD__SCOPE"
  const leadsHistory = {
    "2026-05-22__EMEA + APAC": "Patrick",
    "2026-05-22__LATAM":       "Amanda",
    "2026-05-25__EMEA + APAC": "Roman",
    "2026-05-25__LATAM":       "Michael",
    "2026-05-26__EMEA + APAC": "Omer",
    "2026-05-26__LATAM":       "J.C.",
    "2026-05-27__EMEA + APAC": "Vikas",
    "2026-05-27__LATAM":       "Rafael Maza",
    "2026-05-28__EMEA + APAC": "Adonis",
    "2026-05-28__LATAM":       "Vinicius",
  };

  // Weekend support shifts
  const weekend = [
    { region: "APAC",  sat: "Aabid", sun: "Juhi"    },
    { region: "EMEA",  sat: "Omer",  sun: "Milena"  },
    { region: "LATAM", sat: "J.C.",  sun: "Michael" },
    { region: "L2",    sat: "Tomas", sun: "Tomas"   },
  ];

  const meta = {
    title: "CS Daily Calendar",
    today: TODAY,
    tomorrow: TOMORROW,
    sat: SAT,
    sun: SUN,
    slack: ["#cs-assistance", "#cs-intercom"],
  };

  return { people, leads, weekend, meta, timeOff, leadsHistory };
})();
