/**
 * tuning.js — every first-pass playtest number in one place.
 * Rules read this file. Nothing here is hard-coded again in the rules.
 * Jeff has not confirmed the Board-game-designer pass; treat the values as config.
 *
 * Heat display: Quiet, Watched (4–7), Referred (rules name Scrutinised, 8–9), Inquiry (10).
 * Heat 7 is Watched, not a separate warning. A day that starts below 8 cannot reach 10.
 */
export const TUNING = {
  publicOrder: {
    names: ['Secure', 'Stable', 'Tense', 'Disturbed', 'Critical', 'Collapse'],
    startBase: 5,
    unrestDivisor: 2,
    /**
     * 3 PC only when Public Order lands on Disturbed during an assignment.
     * Starting there does not count. Falling past it, or further from it, does not count.
     */
    disturbance: { level: 2, pcCost: 3 },
  },

  heat: {
    min: 0,
    max: 10,
    /** U1.4 daily gain cap. Still config. */
    dailyGainCap: 3,
    /** If the day starts below `ifStartBelow`, Heat cannot pass `cannotExceed`. */
    guard: { ifStartBelow: 8, cannotExceed: 9 },
    decayPerQuietDay: 1,
    lieLow: { perOperative: 1, dailyCap: 2 },
    sources: {
      violence: 2,
      exposure: 2,
      paperTrail: 1,
      overreach: { requisition: 1, patrol: 1, poisonDiscovered: 3 },
    },
    bands: [
      { id: 'quiet', min: 0, max: 3, name: 'Quiet', display: 'Quiet', alertAtStart: 0, dailyPc: 0, levy: 0, passiveDecay: true },
      {
        id: 'watched', min: 4, max: 7, name: 'Watched', display: 'Watched', alertAtStart: 1,
        dailyPc: -1, levy: -1, levyLabel: 'Levy · Watched', passiveDecay: true,
      },
      {
        id: 'scrutinised', min: 8, max: 9, name: 'Scrutinised', display: 'Referred',
        alertAtStart: 2, dailyPc: -2, levy: -2, levyLabel: 'Levy · Referred',
        passiveDecay: false, lieLowOnly: true,
        warning: 'The Committee is convening',
      },
      {
        id: 'inquiry', min: 10, max: 10, name: 'Inquiry', display: 'Inquiry',
        alertAtStart: 2, dailyPc: -2, levy: -2, levyLabel: 'Levy · Referred',
        passiveDecay: false, inquiry: true, assignment: 'directed',
      },
    ],
  },

  alert: {
    min: 0,
    max: 5,
    fallWhenUnseen: 1,
    sources: { covertSeen: 1, failedAction: 1, harm: 1, forged: 1, medical: 1 },
    bands: [
      { id: 'calm', min: 0, max: 1, name: 'Calm', guardVision: 0, covertSteps: 0, organiserActions: 1 },
      { id: 'suspicious', min: 2, max: 3, name: 'Suspicious', guardVision: 1, covertSteps: 1, organiserActions: 2 },
      { id: 'alarmed', min: 4, max: 5, name: 'Alarmed', guardVision: 1, covertSteps: 2, organiserActions: 1, guardDetains: true, resolveAura: 1 },
    ],
    icons: {
      calm: 'assets/icons/icon-alert-calm.png',
      suspicious: 'assets/icons/icon-alert-suspicious.png',
      alarmed: 'assets/icons/icon-alert-alarmed.png',
    },
  },

  risk: {
    cap: 2,
    ladder: [
      { id: 'veryLow', label: 'Very Low', short: 'V.Low', chance: 0.95 },
      { id: 'low', label: 'Low', short: 'Low', chance: 0.85 },
      { id: 'moderate', label: 'Moderate', short: 'Mod', chance: 0.65 },
      { id: 'high', label: 'High', short: 'High', chance: 0.45 },
      { id: 'veryHigh', label: 'Very High', short: 'V.High', chance: 0.25 },
    ],
    /** Legacy three-rung order used by the Phase 1 effectiveRisk helper. */
    rungOrder: ['low', 'moderate', 'high'],
    steps: {
      resolve: { low: -1, medium: 0, high: 1 },
      leverage: -1,
      roleBonus: -1,
    },
  },

  wallet: {
    cap: 30,
    missionBudgetMax: 12,
    missionPcMax: 20,
    /** Every mode starts here. `standaloneStart` is the same number for older callers. */
    campaignStart: 20,
    standaloneStart: 20,
    /** A squad is legal only when wallet − wages leaves at least this much. */
    minBudget: 5,
    /** Deploy stepper floor. Same number as minBudget. */
    stepperMin: 5,
    /**
     * Interest is only this loan's +2 Heat. The Watched income charge is Levy, not Interest.
     * `heat` is the same number, kept so older callers still read it.
     * Offered once per deploy when wallet − wages is below minBudget.
     */
    loan: { pc: 2, heat: 2, interestHeat: 2 },
    /** Directorate fee on debrief. A win also pays the route. A partial pays only this. */
    fee: { win: 6, partial: 2, failure: 0 },
    /** Heat gained when a mission ends in failure. Counts toward the daily cap. */
    failureHeat: 1,
    /**
     * Offered only when no legal squad can deploy even with the loan.
     * Wages 0, budget not refunded, no fee, route PC halved (Heat unchanged).
     */
    directed: { wages: 0, budget: 5, heat: 2, fee: 0, halvePayout: true, refundUnspent: false },
    /**
     * suggested = max(minBudget, min(budgetMax, wallet - wages, base + slotted card PC)).
     * `base` is the 6 in that formula.
     */
    suggest: { base: 6, budgetMax: 12 },
    /**
     * Jeff, confirmed: PC lost to penalties during a mission is gone for good.
     * Tests may set this to false to check the refund path. Default is on.
     */
    pcPenaltiesGoneForGood: true,
  },

  wages: {
    standard: 2,
    hired: { halloway: 4, kessler: 5, fennick: 5, solt: 4, voss: 4 },
    rankUp: 1,
    hiredCap: 6,
  },

  /** Named hires. Codes HAL, KES, FEN. Irena Solt is the first Paper hire. */
  roster: {
    halloway: {
      id: 'HAL', code: 'HAL',
      name: 'Dorian Halloway', role: 'talker', title: 'Liaison Officer', sex: 'male',
      hired: 'halloway', wageKey: 'halloway',
      trait: 'smooth', traitName: 'Smooth',
      traitText: 'The first failed Talker card each mission does not raise Alert.',
      signature: 'carbon_copy',
      refusal: 'detention',
      refusalLine: 'Will not deploy where detention has been ordered.',
      refusalFlavour: 'A custody order is not a conversation.',
      token: 'assets/tokens/op-halloway.png',
      art: 'assets/cards/card_art_sig_halloway.png',
    },
    kessler: {
      id: 'KES', code: 'KES',
      name: 'Matthias Kessler', role: 'enforcer', title: 'Senior Visiting Officer', sex: 'male',
      hired: 'kessler', wageKey: 'kessler',
      trait: 'longStanding', traitName: 'Long Standing',
      traitText: 'Visible Presence reaches 2 squares.',
      signature: 'home_visit',
      token: 'assets/tokens/op-kessler.png',
      art: 'assets/cards/card_art_sig_kessler.png',
    },
    fennick: {
      id: 'FEN', code: 'FEN',
      name: 'Livia Fennick', role: 'scout', title: 'Records Photographer', sex: 'female',
      pronouns: 'she/her',
      hired: 'fennick', wageKey: 'fennick',
      trait: 'sensibleShoes', traitName: 'Sensible Shoes',
      traitText: '+1 world MP.',
      signature: 'back_channels',
      refusal: 'sanitation',
      refusalLine: 'Will not attend sanitation assignments.',
      refusalFlavour: 'I photograph what is there. I do not tidy it away.',
      token: 'assets/tokens/op-fennick.png',
      art: 'assets/cards/card_art_sig_fennick.png',
    },
    solt: {
      id: 'SOL', code: 'SOL',
      name: 'Irena Solt', role: 'paper', title: 'Clerk',
      hired: 'solt', wageKey: 'solt',
      trait: 'spareCopy', traitName: 'Spare Copy',
      traitText: 'Once per mission, a Paper card of hers that fails is not exhausted.',
      signature: 'as_minuted',
      token: 'assets/tokens/op-solt.png',
      art: 'assets/portraits/op-solt-portrait.png',
    },
    voss: {
      id: 'VOS', code: 'VOS', name: 'Mira Voss', role: 'paper', title: 'Forger',
      hired: 'voss', wageKey: 'voss',
      trait: 'steadyHand', traitName: 'Steady Hand',
      traitText: 'Her Paper cards ignore the Suspicious risk step from Alert.',
      signature: 'second_original',
      token: 'assets/tokens/op-voss.png',
      art: 'assets/portraits/op-voss-portrait.png',
    },
    skala: {
      id: 'SKA', code: 'SKA', name: 'Anton Skala', role: 'paper', title: 'Archivist',
      hired: 'skala', note: 'Held for the Archivist hire. Not in the current roster.',
      token: null, art: null,
    },
  },

  districts: ['Dockside', 'Tenement Row', 'Civic Centre'],
  directorate: { name: 'Directorate of Harmonious Outcomes', short: 'the Directorate', abbreviation: 'DHO' },
  loadout: {
    extraSlots: 2,
    defaults: {
      talker: ['t_present', 't_reassure'],
      paper: ['p_counter', 'p_dup'],
      enforcer: ['e_presence', 'e_cite'],
      scout: ['s_observe', 's_copy'],
    },
    exhaustRecharge: 3,
  },
  /**
   * Directed assignment is the rules term. It covers the Inquiry mission and scripted days.
   * The world-map button label is Attend Site. Deploy stays the verb in code.
   */
  directedAssignment: {
    term: 'Directed assignment',
    banner: 'Day {day} · Directed assignment',
    calendar: 'Directed assignment: {site}, {district}.',
    tooltip: 'Directed today: {site}, {district}.',
  },
  attendSite: { button: 'Attend Site', verb: 'Deploy' },
  refusals: { overridePc: 2, oncePerCampaign: true },
  /** Scheduled joins are free. An extra standard recruit costs this. The roster cannot pass the cap. */
  rosterRules: { recruitFee: 2, recruitWage: 2, cap: 7, squadSize: 2, establishedAfter: 3, seniorAfter: 5 },
  chapters: {
    endings: ['commended', 'reassigned', 'retired'],
    /** Districts at Cooperative or better. Heat bands are separate from the quota. */
    quotaDistricts: 2,
    heat: { commendedAtMost: 7, retiredAtLeast: 8, lostInquiriesRetired: 2 },
    lines: {
      commended: 'The quota is recorded as met. Your cooperation has been noted.',
      reassigned: 'Your cooperation is noted. You are required elsewhere.',
      retired: 'The Directorate thanks you for your service. You are wished a pleasant retirement.',
    },
  },
  protests: {
    unrestMajor: 5,
    cards: {
      dockStrike: { district: 'Dockside', minor: 'The next mission at Dockside begins at Alert +1.', major: 'Alert +1, and travel in Dockside costs one extra step today.' },
      heating: { district: 'Tenement Row', minor: 'Public Order −1 unless 1 PC is paid.', major: 'The same choice, and if unpaid, Tenement Row Unrest does not fall this day.' },
      petition: { district: 'Civic Centre', minor: 'Heat +1 unless a Paper card succeeds in the next Civic Centre mission.', major: 'Heat +1 now, and a further +1 unless a Paper card succeeds.' },
    },
  },

  income: {
    cooperative: 1,
    compliant: 2,
    neutral: 0,
  },

  routePayout: {
    persuasion: { pc: 4, heat: 0 },
    documentation: { pc: 3, heat: -1 },
    pressure: { pc: 5, heat: 2 },
  },

  leverage: {
    auto: true,
    compliance: 30,
    ignoreResolve: true,
    riskSteps: -1,
  },

  /**
   * Off-role (cross-role) costs. Per card, not one global surcharge.
   * An operative may slot at most `maxPerOperative` off-role cards.
   * Signature cards cannot be used off-role. `locked` cards stay on their role.
   * riskSteps of 0 and pc of 0 means the card is free off-role (still listed).
   */
  offRole: {
    maxPerOperative: 1,
    signatureAllowed: false,
    cards: {
      t_present: { riskSteps: 1 },
      t_stipend: { pc: 1 },
      reassure_queue: { riskSteps: 1 },
      call_favour: { pc: 1 },
      p_counter: { riskSteps: 1 },
      p_dup: { riskSteps: 1 },
      p_amend: { riskSteps: 2 },
      forge_permit: { pc: 1 },
      e_presence: { riskSteps: 1 },
      e_cite: { riskSteps: 1 },
      e_force: { riskSteps: 0, pc: 0 },
      e_custody: { pc: 1 },
      s_observe: { riskSteps: 1 },
      s_pick: { riskSteps: 0, pc: 0, needs: 'lockpick' },
      s_copy: { riskSteps: 1 },
      s_radio: { riskSteps: 0, pc: 0 },
      t_reassure: { riskSteps: 1 },
      p_hygiene: { riskSteps: 1 },
      e_poison: { locked: true },
      e_sanitation: { locked: true },
      poison: { locked: true },
      sanitation: { locked: true },
    },
  },

  verbs: {
    free: ['handOver', 'wait', 'brief', 'shortInteract', 'move'],
    directive: ['observe', 'search', 'talk', 'assist'],
  },

  talkCap: 50,
  gossip: { compliance: -5 },
  influence: { compliance: -8 },
  harm: { alert: 1, publicOrder: -1 },

  /** Printed card faces. The game draws the name and the rules; the frame is art. */
  cards: {
    frame: { w: 500, h: 700 },
    /** Transparent art window on every frame, inclusive pixel box. */
    window: { x: 30, y: 96, x2: 470, y2: 426 },
    artSize: { w: 440, h: 330 },
    tileCell: 128,
    frames: {
      reusable: 'assets/cards/card_frame_reusable.png',
      exhaust: 'assets/cards/card_frame_exhaust.png',
      exhaustRecharge3: 'assets/cards/card_frame_exhaust_recharge3.png',
      exhaustOnce: 'assets/cards/card_frame_exhaust_once_per_mission.png',
      single: 'assets/cards/card_frame_single.png',
    },
    art: {
      poison: 'assets/cards/card_art_poison.png',
      detain: 'assets/cards/card_art_detain.png',
      observe: 'assets/cards/card_art_observe.png',
      sig_halloway: 'assets/cards/card_art_sig_halloway.png',
      sig_kessler: 'assets/cards/card_art_sig_kessler.png',
      sig_fennick: 'assets/cards/card_art_sig_fennick.png',
      present: 'assets/cards/card_art_present_directive.png',
      reassure: 'assets/cards/card_art_reassure_the_queue.png',
      stipend: 'assets/cards/card_art_offer_stipend.png',
      favour: 'assets/cards/card_art_call_in_a_favour.png',
      back: 'assets/cards/card_back_action.png',
      siteBack: 'assets/cards/card_back_site_deck.png',
      tea: 'assets/cards/card_art_tea_ration_revised.png',
      clerkLunch: 'assets/cards/card_art_clerk_takes_lunch.png',
      defector: 'assets/cards/card_art_defector_in_the_ministry_canteen.png',
      dockStrike: 'assets/cards/card_art_dock_strike_rumour.png',
      generalStrike: 'assets/cards/card_art_general_strike_dockside.png',
      heating: 'assets/cards/card_art_heating_schedule_query.png',
      petition: 'assets/cards/card_art_petition_to_the_ministry.png',
      queue: 'assets/cards/card_art_queue_discipline_improves.png',
      radio: 'assets/cards/card_art_radio_report.png',
      inspection: 'assets/cards/card_art_surprise_inspection_civic_centre.png',
      favourOutstanding: 'assets/cards/card_art_a_favour_outstanding.png',
    },
    /** Detain recharges in 3 turns. Signature cards are Exhaust, once per mission. */
    specimens: {
      detain: { id: 'detain', name: 'Detain', use: 'exhaust', recharge: 3, art: 'detain', role: 'enforcer', scope: 'location' },
      poison: { id: 'poison', name: 'Poison', use: 'single', art: 'poison', role: 'enforcer', locked: true, scope: 'location' },
      observe: { id: 's_observe', name: 'Observe Closely', use: 'reusable', art: 'observe', role: 'scout', scope: 'location' },
      carbon_copy: {
        id: 'carbon_copy', name: 'Carbon Copy', signatureOf: 'halloway', role: 'talker', scope: 'location',
        use: 'exhaust', oncePerMission: true, signature: true, pc: 0, art: 'sig_halloway',
        frame: 'exhaustOnce', riskSteps: -1, failAlert: 1,
        play: 'after-own-talker-success',
        rules: 'Play immediately after one of your Talker cards succeeds. Apply the same effect to a second NPC in the same room who shares a Tag with the first. Roll on the risk ladder one step better than normal. This costs no PC. If the roll fails, +1 Alert.',
        flavour: 'One for the file, one for the friend.',
      },
      sig_kessler: { id: 'sig_kessler', name: 'Home Visit', use: 'exhaust', oncePerMission: true, signature: true, art: 'sig_kessler', role: 'enforcer', text: 'Name an NPC in this district. They start the next mission at −1 Resolve. On success, Heat +1. On failure, Heat +2.', scope: 'world' },
      sig_fennick: { id: 'sig_fennick', name: 'Back Channels', use: 'exhaust', oncePerMission: true, signature: true, art: 'sig_fennick', role: 'scout', text: 'Pass one locked door. On the world map this ignores a checkpoint for a day.', scope: 'both' },
    },
  },

  /** Same-room test for Carbon Copy. Line of sight, no further than this many squares. */
  signatures: { roomDistance: 4 },

  macros: {
    statementPc: 2,
    contactPc: 1,
    /** Kessler's Old Debts uses the Moderate rung. */
    oldDebtsRung: 'moderate',
  },

  events: {
    liveCap: 2,
    crisisTurns: 2,
    visionFloor: 2,
    crisisHeat: 8,
    crisisUnrest: 5,
    /** Day-end draw order. Keeps the first days from stacking Unrest before the scripted strike. */
    cityOrder: ['blank', 'tea', 'queue', 'heating', 'petition', 'rumour'],
    city: [
      { id: 'tea', name: 'Tea Ration Revised', good: true, text: 'Warmth is a state of mind. +1 PC.', pc: 1, art: 'tea' },
      { id: 'blank', name: 'Nothing happens', good: true, text: 'Tea is served.', art: 'siteBack' },
      { id: 'queue', name: 'Queue Discipline Improves', good: true, text: 'Residents now wait in silence.', unrestDown: 'civic', art: 'queue' },
      { id: 'rumour', name: 'Dock Strike Rumour', text: 'A stoppage is being prepared for.', unrest: 'dockside', art: 'dockStrike' },
      { id: 'heating', name: 'Heating Schedule Query', text: 'The schedule is off. Tenement Row Unrest rises unless 1 PC is paid.', pc: -1, art: 'heating' },
      { id: 'petition', name: 'Petition to the Ministry', text: 'The signatures are very neat. Heat +1.', heat: 1, art: 'petition' },
    ],
    crisis: [
      { id: 'inquiry', name: 'Committee of Inquiry', crisis: true, atHeat: 8, text: 'The Committee thanks you for your continued cooperation.', heat: 1, art: 'inspection' },
      { id: 'strike', name: 'Unscheduled Rest Period, Dockside', crisis: true, atUnrest: 5, text: 'The cranes are still.', heat: 1, art: 'generalStrike' },
    ],
  },
};
