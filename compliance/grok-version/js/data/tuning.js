/**
 * tuning.js — every first-pass playtest number in one place.
 * Rules read this file. Nothing here is hard-coded again in the rules.
 * Jeff has not confirmed the Board-game-designer pass; treat the values as config.
 *
 * Heat: bands are data. Heat 7 sits inside Watched but is warning-only
 * (no Watched mechanical effects at exactly 7). Scrutinised is 8–9.
 * Inquiry fires at 10. A day that starts below 8 cannot reach 10.
 */
export const TUNING = {
  publicOrder: {
    names: ['Secure', 'Stable', 'Tense', 'Disturbed', 'Critical', 'Collapse'],
    startBase: 5,
    unrestDivisor: 2,
    disturbance: { atOrBelow: 2, pcCost: 3, oncePerCrossing: true },
  },

  heat: {
    min: 0,
    max: 10,
    /** U1.4 daily gain cap. Still config. */
    dailyGainCap: 3,
    /**
     * Heat 7 is warning-only. It is inside the Watched range in `bands`,
     * but applied effects at this exact value are suppressed.
     */
    warningOnlyAt: 7,
    warningOnlyText: 'Heat 7. This is a warning only.',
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
      { id: 'quiet', min: 0, max: 3, name: 'Quiet', alertAtStart: 0, dailyPc: 0, passiveDecay: true },
      { id: 'watched', min: 4, max: 7, name: 'Watched', alertAtStart: 1, dailyPc: -1, passiveDecay: true },
      {
        id: 'scrutinised', min: 8, max: 9, name: 'Scrutinised',
        alertAtStart: 2, dailyPc: -2, passiveDecay: false, lieLowOnly: true,
        warning: 'The Committee is convening',
      },
      { id: 'inquiry', min: 10, max: 10, name: 'Inquiry', alertAtStart: 2, dailyPc: -2, passiveDecay: false, inquiry: true },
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
    legacyOrder: ['low', 'moderate', 'high'],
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
    /** Standalone missions (no campaign yet) start the wallet here. */
    standaloneStart: 20,
    loan: { pc: 2, heat: 2 },
    /**
     * suggested = max(0, min(budgetMax, wallet - wages, base + slotted card PC)).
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
    hired: { halloway: 4, kessler: 5, fennick: 5 },
    rankUp: 1,
    hiredCap: 6,
  },

  /** Named hires. m02 gameplay waits. Dorian Halloway is final. */
  roster: {
    halloway: {
      id: 'H',
      name: 'Dorian Halloway', role: 'talker', title: 'Fixer', sex: 'male',
      hired: 'halloway', wageKey: 'halloway',
      trait: 'smooth',
      traitName: 'Smooth',
      traitText: 'The first failed Talker card each mission does not raise Alert.',
      signature: 'carbon_copy',
      token: 'assets/tokens/op-halloway.png',
      art: 'assets/cards/card_art_sig_halloway.png',
    },
    kessler: {
      name: 'Inspector Bram Kessler', role: 'enforcer', title: 'Inspector',
      wageKey: 'kessler', signature: 'sig_kessler',
      cardText: 'Placeholder. Card text is pending.',
      art: 'assets/cards/card_art_sig_kessler.png',
      token: 'assets/tokens/op-kessler.png',
    },
    fennick: {
      name: 'Lio Fennick', role: 'scout', title: 'Courier',
      wageKey: 'fennick', signature: 'sig_fennick',
      cardText: 'Placeholder. Card text is pending.',
      art: 'assets/cards/card_art_sig_fennick.png',
      token: 'assets/tokens/op-fennick.png',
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
      sig_kessler: { id: 'sig_kessler', name: 'Kessler', use: 'exhaust', oncePerMission: true, signature: true, art: 'sig_kessler', role: 'enforcer', text: 'Placeholder. Card text is pending.', scope: 'world' },
      sig_fennick: { id: 'sig_fennick', name: 'Fennick', use: 'exhaust', oncePerMission: true, signature: true, art: 'sig_fennick', role: 'scout', text: 'Placeholder. Card text is pending.', scope: 'both' },
    },
  },

  /** Same-room test for Carbon Copy. Line of sight, no further than this many squares. */
  signatures: { roomDistance: 4 },
};
