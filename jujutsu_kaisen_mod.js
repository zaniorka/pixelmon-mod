/*
 Jujutsu Kaisen Mod (Minecraft PE 0.14.3 ModPE)
 - Single-file ambitious mod with technical limitations in mind.
 - Designed for old ModPE API: avoids heavy entity AI and advanced models.
*/

// === Compatibility helpers ===
var JJK = {
  VERSION: "0.1.0",
  CE_MAX: 200,
  ce: 50,
  ceRegen: 1,
  ceTick: 0,
  domainActive: false,
  domainTicks: 0,
  domainCenter: null,
  domainRadius: 8,
  cooldowns: {},
  uiTick: 0,
  owner: null,
  rank: "Grade 4",
  exp: 0,
  expNext: 50,
  activeSkill: "none",
  barrierNodes: [],
  trainingHits: 0,
  curseLevel: 1,
  techniqueUnlocked: {},
  activeMode: "none",
  quest: {
    active: false,
    name: "",
    goal: 0,
    progress: 0,
    reward: 0
  }
};

// === Item IDs (avoid conflicts as best as possible) ===
var ITEM_CE_CORE = 510;   // Cursed Energy Core
var ITEM_SOUL_KATANA = 511; // Soul Katana
var ITEM_SUKUNA_FINGER = 512; // Sukuna Finger
var ITEM_TALISMAN = 513;  // Talisman Charm
var ITEM_BLACK_FLASH = 514; // Black Flash Relic
var ITEM_DOMAIN_SCROLL = 515; // Domain Scroll
var ITEM_GOJO_EYE = 516; // Six Eyes Relic
var ITEM_ITADORI_TOKEN = 517; // Itadori Token (summon)
var ITEM_GOJO_TOKEN = 518; // Gojo Token (summon)
var ITEM_SUKUNA_TOKEN = 519; // Sukuna Token (summon)
var ITEM_TECHNIQUE_MANUAL = 520; // Technique Manual
var ITEM_CURSED_TOOL = 521; // Cursed Tool (generic)
var ITEM_BINDING_ROPE = 522; // Binding Rope
var ITEM_BARRIER_STAKE = 523; // Barrier Stake
var ITEM_RCT_KIT = 524; // Reverse Cursed Technique Kit
var ITEM_CURSED_SEAL = 525; // Cursed Seal
var ITEM_CURSED_MASK = 526; // Cursed Mask
var ITEM_SORCERER_BADGE = 527; // Sorcerer Badge
var ITEM_CURSE_ORB = 528; // Curse Orb
var ITEM_TRAINING_DUMMY = 529; // Training Dummy
var ITEM_CLEAVE_SCROLL = 530; // Cleave Scroll
var ITEM_DISMANTLE_SCROLL = 531; // Dismantle Scroll
var ITEM_PURPLE_SCROLL = 532; // Hollow Purple Scroll
var ITEM_RED_SCROLL = 533; // Reversal Red Scroll
var ITEM_BLUE_SCROLL = 534; // Lapse Blue Scroll
var ITEM_SHIKIGAMI_TALISMAN = 535; // Shikigami Talisman
var ITEM_BARRIER_CHARM = 536; // Barrier Charm
var ITEM_DOMAIN_CORE = 537; // Domain Core
var ITEM_CURSE_TOTEM = 538; // Curse Totem
var ITEM_BLOOD_ORB = 539; // Blood Orb
var ITEM_TECHNIQUE_TOKEN = 540; // Technique Token (random skill)

// === Entity IDs (fallback to vanilla mobs) ===
var MOB_CURSE = 32; // Zombie as curse stand-in
var MOB_ITADORI = 11; // Villager as Itadori stand-in
var MOB_GOJO = 12; // Wandering trader not available; use villager alt
var MOB_SUKUNA = 34; // Skeleton as Sukuna stand-in

function safeTexture(name) {
  var map = {
    iron_sword: "stick",
    swordIron: "stick",
    swordiron: "stick",
    nether_star: "stick",
    ender_eye: "paper",
    ender_pearl: "paper",
    enderPearl: "paper",
    rotten_flesh: "rottenFlesh",
    rottenFlesh: "rottenFlesh",
    magma_cream: "slimeball",
    ghast_tear: "ghastTear",
    lapis_lazuli: "dyePowder",
    armor_stand: "stick",
    slime_ball: "slimeball",
    skull: "bone",
    book: "book_normal",
    book_normal: "book_normal",
    blaze_rod: "blaze_rod"
  };
  var safe = {
    stick: true,
    paper: true,
    book_normal: true,
    iron_ingot: true,
    string: true,
    feather: true,
    redstone: true,
    emerald: true,
    diamond: true,
    gold_nugget: true,
    rottenFlesh: true,
    slimeball: true,
    ghastTear: true,
    dyePowder: true,
    bone: true,
    magma_cream: true,
    leather_helmet: true,
    blaze_rod: true
  };
  if (name === undefined || name === null) {
    return "paper";
  }
  var key = String(name);
  if (key.indexOf(":") !== -1) {
    key = key.split(":")[0];
  }
  var lower = key.toLowerCase();
  var mapped = map[key] || map[lower] || key || "paper";
  if (safe[mapped]) {
    return mapped;
  }
  return "stick";
}

function defineItemCompat(id, name, texture, meta, desc) {
  if (typeof Item !== "undefined" && Item.defineItem) {
    try {
      Item.defineItem(id, name, { name: safeTexture(texture), meta: meta || 0 }, desc || "");
    } catch (e) {
      Item.defineItem(id, name, { name: "stick", meta: 0 }, desc || "");
    }
  } else if (typeof ModPE !== "undefined" && ModPE.setItem) {
    try {
      ModPE.setItem(id, safeTexture(texture), meta || 0, name, desc || 0);
    } catch (e) {
      ModPE.setItem(id, "stick", 0, name, desc || 0);
    }
  }
}

function addShapedRecipeCompat(resultId, resultAmount, shape, ingredients) {
  if (typeof Recipes !== "undefined" && Recipes.addShaped) {
    Recipes.addShaped(resultId, resultAmount, shape, ingredients);
  }
}

function setItemIconCompat(id, texture, meta) {
  if (typeof Item !== "undefined" && Item.setIcon) {
    try {
      Item.setIcon(id, safeTexture(texture), meta || 0);
    } catch (e) {
      Item.setIcon(id, "stick", 0);
    }
  }
}

// === Definitions ===
function newLevel() {
  if (typeof loadData === "function") {
    loadData();
  }
  defineItemCompat(ITEM_CE_CORE, "Cursed Energy Core", "ender_pearl", 0, "Store cursed energy");
  defineItemCompat(ITEM_SOUL_KATANA, "Soul Katana", "iron_sword", 0, "Soul-cutting blade");
  defineItemCompat(ITEM_SUKUNA_FINGER, "Sukuna Finger", "rotten_flesh", 0, "Forbidden relic");
  defineItemCompat(ITEM_TALISMAN, "Talisman Charm", "paper", 0, "Basic cursed talisman");
  defineItemCompat(ITEM_BLACK_FLASH, "Black Flash Relic", "nether_star", 0, "Focus cursed strikes");
  defineItemCompat(ITEM_DOMAIN_SCROLL, "Domain Scroll", "book", 0, "Enhance domain control");
  defineItemCompat(ITEM_GOJO_EYE, "Six Eyes Relic", "ender_eye", 0, "Precision CE control");
  defineItemCompat(ITEM_ITADORI_TOKEN, "Itadori Token", "emerald", 0, "Summon Itadori NPC");
  defineItemCompat(ITEM_GOJO_TOKEN, "Gojo Token", "diamond", 0, "Summon Gojo NPC");
  defineItemCompat(ITEM_SUKUNA_TOKEN, "Sukuna Token", "redstone", 0, "Summon Sukuna NPC");
  defineItemCompat(ITEM_TECHNIQUE_MANUAL, "Technique Manual", "book", 0, "Open skill menu");
  defineItemCompat(ITEM_CURSED_TOOL, "Cursed Tool", "iron_ingot", 0, "Basic cursed weapon core");
  defineItemCompat(ITEM_BINDING_ROPE, "Binding Rope", "string", 0, "Restrict cursed spirits");
  defineItemCompat(ITEM_BARRIER_STAKE, "Barrier Stake", "stick", 0, "Place a barrier node");
  defineItemCompat(ITEM_RCT_KIT, "RCT Kit", "ghast_tear", 0, "Heal with cursed energy");
  defineItemCompat(ITEM_CURSED_SEAL, "Cursed Seal", "slime_ball", 0, "Seal a technique");
  defineItemCompat(ITEM_CURSED_MASK, "Cursed Mask", "leather_helmet", 0, "Resist curses");
  defineItemCompat(ITEM_SORCERER_BADGE, "Sorcerer Badge", "gold_nugget", 0, "Track your rank");
  defineItemCompat(ITEM_CURSE_ORB, "Curse Orb", "magma_cream", 0, "Summon a curse swarm");
  defineItemCompat(ITEM_TRAINING_DUMMY, "Training Dummy", "armor_stand", 0, "Spawn a dummy");
  defineItemCompat(ITEM_CLEAVE_SCROLL, "Cleave Scroll", "paper", 0, "Sukuna technique");
  defineItemCompat(ITEM_DISMANTLE_SCROLL, "Dismantle Scroll", "paper", 0, "Sukuna technique");
  defineItemCompat(ITEM_PURPLE_SCROLL, "Hollow Purple Scroll", "ender_eye", 0, "Limitless technique");
  defineItemCompat(ITEM_RED_SCROLL, "Red Scroll", "redstone", 0, "Limitless technique");
  defineItemCompat(ITEM_BLUE_SCROLL, "Blue Scroll", "lapis_lazuli", 0, "Limitless technique");
  defineItemCompat(ITEM_SHIKIGAMI_TALISMAN, "Shikigami Talisman", "bone", 0, "Summon shikigami");
  defineItemCompat(ITEM_BARRIER_CHARM, "Barrier Charm", "feather", 0, "Temporary shield");
  defineItemCompat(ITEM_DOMAIN_CORE, "Domain Core", "nether_star", 0, "Advanced domain");
  defineItemCompat(ITEM_CURSE_TOTEM, "Curse Totem", "skull", 0, "Amplify curses");
  defineItemCompat(ITEM_BLOOD_ORB, "Blood Orb", "redstone", 0, "Blood manipulation");
  defineItemCompat(ITEM_TECHNIQUE_TOKEN, "Technique Token", "emerald", 0, "Random technique");

  setItemIconCompat(ITEM_CE_CORE, "ender_pearl", 0);
  setItemIconCompat(ITEM_SOUL_KATANA, "iron_sword", 0);
  setItemIconCompat(ITEM_SUKUNA_FINGER, "rotten_flesh", 0);
  setItemIconCompat(ITEM_TALISMAN, "paper", 0);
  setItemIconCompat(ITEM_BLACK_FLASH, "nether_star", 0);
  setItemIconCompat(ITEM_DOMAIN_SCROLL, "book", 0);
  setItemIconCompat(ITEM_GOJO_EYE, "ender_eye", 0);
  setItemIconCompat(ITEM_ITADORI_TOKEN, "emerald", 0);
  setItemIconCompat(ITEM_GOJO_TOKEN, "diamond", 0);
  setItemIconCompat(ITEM_SUKUNA_TOKEN, "redstone", 0);
  setItemIconCompat(ITEM_TECHNIQUE_MANUAL, "book", 0);
  setItemIconCompat(ITEM_CURSED_TOOL, "iron_ingot", 0);
  setItemIconCompat(ITEM_BINDING_ROPE, "string", 0);
  setItemIconCompat(ITEM_BARRIER_STAKE, "stick", 0);
  setItemIconCompat(ITEM_RCT_KIT, "ghast_tear", 0);
  setItemIconCompat(ITEM_CURSED_SEAL, "slime_ball", 0);
  setItemIconCompat(ITEM_CURSED_MASK, "leather_helmet", 0);
  setItemIconCompat(ITEM_SORCERER_BADGE, "gold_nugget", 0);
  setItemIconCompat(ITEM_CURSE_ORB, "magma_cream", 0);
  setItemIconCompat(ITEM_TRAINING_DUMMY, "armor_stand", 0);
  setItemIconCompat(ITEM_CLEAVE_SCROLL, "paper", 0);
  setItemIconCompat(ITEM_DISMANTLE_SCROLL, "paper", 0);
  setItemIconCompat(ITEM_PURPLE_SCROLL, "ender_eye", 0);
  setItemIconCompat(ITEM_RED_SCROLL, "redstone", 0);
  setItemIconCompat(ITEM_BLUE_SCROLL, "lapis_lazuli", 0);
  setItemIconCompat(ITEM_SHIKIGAMI_TALISMAN, "bone", 0);
  setItemIconCompat(ITEM_BARRIER_CHARM, "feather", 0);
  setItemIconCompat(ITEM_DOMAIN_CORE, "nether_star", 0);
  setItemIconCompat(ITEM_CURSE_TOTEM, "skull", 0);
  setItemIconCompat(ITEM_BLOOD_ORB, "redstone", 0);
  setItemIconCompat(ITEM_TECHNIQUE_TOKEN, "emerald", 0);

  addShapedRecipeCompat(ITEM_CE_CORE, 1,
    ["ggg", "gzg", "ggg"],
    ["g", 348, 0, "z", 370, 0] // glowstone + ghast tear
  );

  addShapedRecipeCompat(ITEM_SOUL_KATANA, 1,
    [" c ", " c ", " s "],
    ["c", ITEM_CE_CORE, 0, "s", 280, 0] // CE Core + stick
  );

  addShapedRecipeCompat(ITEM_TALISMAN, 2,
    ["ppp", "pcp", "ppp"],
    ["p", 339, 0, "c", 348, 0] // paper + glowstone
  );

  addShapedRecipeCompat(ITEM_BLACK_FLASH, 1,
    ["ooo", "oco", "ooo"],
    ["o", 49, 0, "c", ITEM_CE_CORE, 0] // obsidian + CE core
  );

  addShapedRecipeCompat(ITEM_DOMAIN_SCROLL, 1,
    ["bcb", "bpb", "bcb"],
    ["b", 340, 0, "c", ITEM_CE_CORE, 0, "p", 339, 0] // book + CE core + paper
  );

  addShapedRecipeCompat(ITEM_GOJO_EYE, 1,
    [" e ", "ece", " e "],
    ["e", 368, 0, "c", ITEM_CE_CORE, 0] // ender pearl + CE core
  );

  addShapedRecipeCompat(ITEM_TECHNIQUE_MANUAL, 1,
    ["ppp", "pcp", "ppp"],
    ["p", 339, 0, "c", 340, 0]
  );

  addShapedRecipeCompat(ITEM_CURSED_TOOL, 1,
    ["ii ", "ic ", " ii"],
    ["i", 265, 0, "c", ITEM_CE_CORE, 0]
  );

  addShapedRecipeCompat(ITEM_BINDING_ROPE, 2,
    ["sss", "scs", "sss"],
    ["s", 287, 0, "c", ITEM_CE_CORE, 0]
  );

  addShapedRecipeCompat(ITEM_BARRIER_STAKE, 4,
    [" s ", "scs", " s "],
    ["s", 280, 0, "c", ITEM_CE_CORE, 0]
  );

  addShapedRecipeCompat(ITEM_RCT_KIT, 1,
    ["gtg", "tct", "gtg"],
    ["g", 370, 0, "t", 289, 0, "c", ITEM_CE_CORE, 0]
  );

  addShapedRecipeCompat(ITEM_SHIKIGAMI_TALISMAN, 1,
    ["bbb", "bcb", "bbb"],
    ["b", 352, 0, "c", ITEM_CE_CORE, 0]
  );

  clientMessage("§d[JJK] §fMod loaded. Use /jjk help");
  JJK.owner = Player.getEntity();
}

// === Utility ===
function now() {
  return new Date().getTime();
}

function isCooldownReady(key, ms) {
  var t = JJK.cooldowns[key] || 0;
  if (now() - t >= ms) {
    JJK.cooldowns[key] = now();
    return true;
  }
  return false;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function hasItem(id) {
  return Player.getCarriedItem() === id;
}

function addCE(amount) {
  JJK.ce = clamp(JJK.ce + amount, 0, JJK.CE_MAX);
}

function consumeCE(amount) {
  if (JJK.ce >= amount) {
    JJK.ce -= amount;
    return true;
  }
  return false;
}

function showHud() {
  var mode = JJK.activeMode !== "none" ? " §bMode: " + JJK.activeMode : "";
  ModPE.showTipMessage("§5Cursed Energy: §f" + JJK.ce + " / " + JJK.CE_MAX + (JJK.domainActive ? "  §cDomain!" : "") + mode);
}

// === Core gameplay ===
function modTick() {
  JJK.ceTick++;
  if (JJK.ceTick >= 20) {
    JJK.ceTick = 0;
    addCE(JJK.ceRegen);
  }

  // Domain decay
  if (JJK.domainActive) {
    JJK.domainTicks++;
    if (JJK.domainTicks % 20 === 0) {
      consumeCE(2);
    }
    if (JJK.domainTicks > 20 * 15 || JJK.ce <= 0) {
      endDomain();
    } else {
      domainPulse();
    }
  }

  // HUD refresh
  JJK.uiTick++;
  if (JJK.uiTick >= 10) {
    JJK.uiTick = 0;
    showHud();
  }

  if (typeof tickSystems === "function") {
    tickSystems();
  }
}

function attackHook(attacker, victim) {
  if (attacker !== Player.getEntity()) return;

  if (Player.getCarriedItem() === ITEM_SOUL_KATANA) {
    // Soul Katana: bonus damage + minor CE gain
    if (isCooldownReady("katana", 250)) {
      Entity.setHealth(victim, Entity.getHealth(victim) - 3);
      addCE(1);
    }
  }

  if (Player.getCarriedItem() === ITEM_BLACK_FLASH) {
    // Black Flash: high damage burst, high CE cost
    if (consumeCooldown("blackFlash", 1200) && consumeCE(10)) {
      Entity.setHealth(victim, Entity.getHealth(victim) - 6);
      addCE(2);
      Level.addParticle(ParticleType.crit, Entity.getX(victim), Entity.getY(victim) + 1, Entity.getZ(victim), 0, 0.2, 0);
    }
  }

  if (JJK.domainActive && isWithinDomain(victim)) {
    // Domain: guaranteed hit (extra damage)
    if (isCooldownReady("domainHit", 300)) {
      Entity.setHealth(victim, Entity.getHealth(victim) - 2);
    }
  }

  if (typeof onPlayerHit === "function") {
    onPlayerHit(victim);
  }
}

function useItem(x, y, z, itemId, blockId, side) {
  if (itemId === ITEM_CE_CORE) {
    // Convert hunger to CE (limited)
    if (Player.getHunger() > 1 && consumeCooldown("ceCore", 2000)) {
      Player.setHunger(Player.getHunger() - 1);
      addCE(15);
      clientMessage("§5[JJK] §fCursed Energy amplified.");
    }
  }

  if (itemId === ITEM_SUKUNA_FINGER) {
    if (consumeCooldown("finger", 8000)) {
      addCE(50);
      Player.setHealth(Player.getHealth() - 2);
      clientMessage("§c[JJK] §fSukuna's finger burns your soul.");
    }
  }

  if (itemId === ITEM_TALISMAN) {
    if (consumeCooldown("talisman", 3000)) {
      if (consumeCE(8)) {
        castTalismanBlast(x, y, z);
      } else {
        clientMessage("§5[JJK] §fNot enough cursed energy.");
      }
    }
  }

  if (itemId === ITEM_TECHNIQUE_MANUAL) {
    if (consumeCooldown("manual", 1500)) {
      showTechniqueMenu();
    }
  }

  if (itemId === ITEM_RCT_KIT) {
    if (consumeCooldown("rct", 6000)) {
      if (consumeCE(12)) {
        Player.setHealth(Math.min(Player.getHealth() + 6, 20));
        clientMessage("§a[JJK] §fReverse Cursed Technique restored health.");
      } else {
        clientMessage("§5[JJK] §fNot enough cursed energy.");
      }
    }
  }

  if (itemId === ITEM_BINDING_ROPE) {
    if (consumeCooldown("bind", 4000)) {
      castBindingRope(x, y, z);
    }
  }

  if (itemId === ITEM_BARRIER_STAKE) {
    if (consumeCooldown("stake", 1500)) {
      placeBarrierNode(x, y, z);
    }
  }

  if (itemId === ITEM_CURSE_ORB) {
    if (consumeCooldown("curseOrb", 5000)) {
      spawnCurseSwarm(x, y, z);
    }
  }

  if (itemId === ITEM_TRAINING_DUMMY) {
    if (consumeCooldown("dummy", 2000)) {
      spawnTrainingDummy(x, y, z);
    }
  }

  if (itemId === ITEM_CLEAVE_SCROLL) {
    if (consumeCooldown("cleave", 2500) && consumeCE(10)) {
      castCleave(x, y, z);
    }
  }

  if (itemId === ITEM_DISMANTLE_SCROLL) {
    if (consumeCooldown("dismantle", 2200) && consumeCE(8)) {
      castDismantle(x, y, z);
    }
  }

  if (itemId === ITEM_RED_SCROLL) {
    if (consumeCooldown("red", 3500) && consumeCE(12)) {
      castRedRepel(x, y, z);
    }
  }

  if (itemId === ITEM_BLUE_SCROLL) {
    if (consumeCooldown("blue", 3500) && consumeCE(12)) {
      castBlueAttract(x, y, z);
    }
  }

  if (itemId === ITEM_PURPLE_SCROLL) {
    if (consumeCooldown("purple", 8000) && consumeCE(30)) {
      castHollowPurple(x, y, z);
    }
  }

  if (itemId === ITEM_SHIKIGAMI_TALISMAN) {
    if (consumeCooldown("shikigami", 5000)) {
      spawnShikigami(x, y, z);
    }
  }

  if (itemId === ITEM_BARRIER_CHARM) {
    if (consumeCooldown("barrierCharm", 7000) && consumeCE(10)) {
      grantBarrierShield();
    }
  }

  if (itemId === ITEM_DOMAIN_CORE) {
    if (consumeCooldown("domainCore", 12000) && consumeCE(25)) {
      castAdvancedDomain();
    }
  }

  if (itemId === ITEM_CURSE_TOTEM) {
    if (consumeCooldown("curseTotem", 8000)) {
      amplifyCurses();
    }
  }

  if (itemId === ITEM_BLOOD_ORB) {
    if (consumeCooldown("bloodOrb", 4000) && consumeCE(10)) {
      castBloodPierce(x, y, z);
    }
  }

  if (itemId === ITEM_TECHNIQUE_TOKEN) {
    if (consumeCooldown("techToken", 1500)) {
      unlockRandomTechnique();
    }
  }

  if (itemId === ITEM_DOMAIN_SCROLL) {
    if (consumeCooldown("domainScroll", 5000)) {
      if (consumeCE(12)) {
        JJK.domainRadius = 12;
        clientMessage("§d[JJK] §fDomain amplified.");
      } else {
        clientMessage("§5[JJK] §fNot enough cursed energy.");
      }
    }
  }

  if (itemId === ITEM_GOJO_EYE) {
    if (consumeCooldown("sixEyes", 7000)) {
      if (consumeCE(15)) {
        castBlueAttract(x, y, z);
      } else {
        clientMessage("§5[JJK] §fNot enough cursed energy.");
      }
    }
  }

  if (itemId === ITEM_ITADORI_TOKEN) {
    if (consumeCooldown("spawnItadori", 2000)) {
      applyMode("itadori");
    }
  }

  if (itemId === ITEM_GOJO_TOKEN) {
    if (consumeCooldown("spawnGojo", 2000)) {
      applyMode("gojo");
    }
  }

  if (itemId === ITEM_SUKUNA_TOKEN) {
    if (consumeCooldown("spawnSukuna", 4000)) {
      applyMode("sukuna");
    }
  }

  // Fuuga: blaze rod (id 369) used on block/mob to launch fire blast
  if (itemId === 369) {
    if (consumeCooldown("fuuga", 3000)) {
      if (consumeCE(14)) {
        castFuuga(x, y, z);
      } else {
        clientMessage("§5[JJK] §fNot enough cursed energy.");
      }
    }
  }
}

function procCmd(cmd) {
  var args = cmd.split(" ");
  if (args[0] !== "jjk") return;

  if (args[1] === "help" || args.length === 1) {
    clientMessage("§d[JJK] §fCommands:");
    clientMessage("§f/jjk stats - show CE");
    clientMessage("§f/jjk domain - toggle domain");
    clientMessage("§f/jjk give - basic items");
    clientMessage("§f/jjk curse - spawn a cursed spirit");
    clientMessage("§f/jjk skills - list unlocked skills");
    clientMessage("§f/jjk use <skill> - use skill");
    clientMessage("§f/jjk rank - show rank");
    clientMessage("§f/jjk quest - get a quest");
    clientMessage("§f/jjk queststatus - quest progress");
    clientMessage("§f/jjk lore - show lore tip");
    clientMessage("§fUse Blaze Rod for Fuuga (requires CE).");
    return;
  }

  if (args[1] === "stats") {
    clientMessage("§5[JJK] §fCE: " + JJK.ce + " / " + JJK.CE_MAX);
    return;
  }

  if (args[1] === "domain") {
    toggleDomain();
    return;
  }

  if (args[1] === "give") {
    Player.addItemInventory(ITEM_CE_CORE, 1, 0);
    Player.addItemInventory(ITEM_SOUL_KATANA, 1, 0);
    Player.addItemInventory(ITEM_TALISMAN, 4, 0);
    Player.addItemInventory(ITEM_BLACK_FLASH, 1, 0);
    Player.addItemInventory(ITEM_DOMAIN_SCROLL, 1, 0);
    Player.addItemInventory(ITEM_GOJO_EYE, 1, 0);
    Player.addItemInventory(ITEM_ITADORI_TOKEN, 1, 0);
    Player.addItemInventory(ITEM_GOJO_TOKEN, 1, 0);
    Player.addItemInventory(ITEM_SUKUNA_TOKEN, 1, 0);
    clientMessage("§d[JJK] §fItems granted.");
    return;
  }

  if (args[1] === "curse") {
    if (consumeCooldown("spawnCurse", 1500)) {
      spawnCurse(Player.getX(), Player.getY(), Player.getZ());
    }
    return;
  }

  if (args[1] === "skills") {
    listSkills();
    return;
  }

  if (args[1] === "use") {
    useSkillCommand(args);
    return;
  }

  if (args[1] === "rank") {
    showRank();
    return;
  }

  if (args[1] === "quest") {
    startQuest();
    return;
  }

  if (args[1] === "queststatus") {
    showQuestStatus();
    return;
  }

  if (args[1] === "lore") {
    showLore();
    return;
  }
}

function consumeCooldown(key, ms) {
  return isCooldownReady(key, ms);
}

// === Techniques ===
function castTalismanBlast(x, y, z) {
  // Simple knockback pulse with particles (visual limited)
  var entities = Entity.getAll();
  for (var i = 0; i < entities.length; i++) {
    var e = entities[i];
    if (e === Player.getEntity()) continue;
    var dx = Entity.getX(e) - x;
    var dy = Entity.getY(e) - y;
    var dz = Entity.getZ(e) - z;
    var dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (dist <= 4) {
      Entity.setVelX(e, dx / dist * 0.6);
      Entity.setVelY(e, 0.4);
      Entity.setVelZ(e, dz / dist * 0.6);
      Entity.setHealth(e, Entity.getHealth(e) - 2);
    }
  }
  for (var p = 0; p < 8; p++) {
    Level.addParticle(ParticleType.crit, x + Math.random(), y + 1, z + Math.random(), 0, 0.1, 0);
  }
}

function castFuuga(x, y, z) {
  // Fire blast in a short line
  var entities = Entity.getAll();
  for (var i = 0; i < entities.length; i++) {
    var e = entities[i];
    if (e === Player.getEntity()) continue;
    var dx = Entity.getX(e) - x;
    var dy = Entity.getY(e) - y;
    var dz = Entity.getZ(e) - z;
    var dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (dist <= 6) {
      Entity.setHealth(e, Entity.getHealth(e) - 5);
      Entity.setFireTicks(e, 60);
    }
  }
  for (var p = 0; p < 16; p++) {
    Level.addParticle(ParticleType.flame, x + Math.random(), y + 1, z + Math.random(), 0, 0.1, 0);
  }
  clientMessage("§c[JJK] §fFuuga ignites the area.");
}

function castBlueAttract(x, y, z) {
  // Simplified Blue: pull nearby mobs
  var entities = Entity.getAll();
  for (var i = 0; i < entities.length; i++) {
    var e = entities[i];
    if (e === Player.getEntity()) continue;
    var dx = x - Entity.getX(e);
    var dy = y - Entity.getY(e);
    var dz = z - Entity.getZ(e);
    var dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (dist <= 8) {
      Entity.setVelX(e, dx / dist * 0.8);
      Entity.setVelY(e, 0.3);
      Entity.setVelZ(e, dz / dist * 0.8);
      Entity.setHealth(e, Entity.getHealth(e) - 1);
    }
  }
  for (var p = 0; p < 12; p++) {
    Level.addParticle(ParticleType.portal, x + Math.random(), y + 1, z + Math.random(), 0, 0.1, 0);
  }
}

function spawnNPC(x, y, z, mobId, name) {
  var e = Level.spawnMob(x + 0.5, y + 1, z + 0.5, mobId, "mob/" + mobId + ".png");
  if (Entity.setNameTag) {
    Entity.setNameTag(e, name);
  }
  return e;
}

function spawnCurse(x, y, z) {
  var e = Level.spawnMob(x + 0.5, y + 1, z + 0.5, MOB_CURSE);
  if (Entity.setNameTag) {
    Entity.setNameTag(e, "Cursed Spirit");
  }
}

function applyMode(mode) {
  clearModeItems();
  JJK.activeMode = mode;
  giveModeItems(mode);
  clientMessage("§b[JJK] §fMode activated: " + mode);
}

function clearModeItems() {
  var items = [
    ITEM_BLUE_SCROLL,
    ITEM_RED_SCROLL,
    ITEM_PURPLE_SCROLL,
    ITEM_GOJO_EYE,
    ITEM_CLEAVE_SCROLL,
    ITEM_DISMANTLE_SCROLL,
    ITEM_SUKUNA_FINGER,
    ITEM_BLACK_FLASH,
    369
  ];
  for (var i = 0; i < items.length; i++) {
    removeAllFromInventory(items[i]);
  }
}

function giveModeItems(mode) {
  if (mode === "gojo") {
    Player.addItemInventory(ITEM_BLUE_SCROLL, 1, 0);
    Player.addItemInventory(ITEM_RED_SCROLL, 1, 0);
    Player.addItemInventory(ITEM_PURPLE_SCROLL, 1, 0);
    Player.addItemInventory(ITEM_GOJO_EYE, 1, 0);
  } else if (mode === "sukuna") {
    Player.addItemInventory(ITEM_CLEAVE_SCROLL, 1, 0);
    Player.addItemInventory(ITEM_DISMANTLE_SCROLL, 1, 0);
    Player.addItemInventory(ITEM_SUKUNA_FINGER, 1, 0);
    Player.addItemInventory(369, 1, 0);
  } else if (mode === "itadori") {
    Player.addItemInventory(ITEM_BLACK_FLASH, 1, 0);
    Player.addItemInventory(ITEM_TALISMAN, 2, 0);
  }
}

function removeAllFromInventory(itemId) {
  if (Player && Player.getInventorySlot) {
    for (var i = 0; i < 36; i++) {
      if (Player.getInventorySlot(i) === itemId) {
        var count = Player.getInventorySlotCount(i);
        var data = Player.getInventorySlotData(i);
        Player.removeItemInventory(itemId, count, data);
      }
    }
  } else if (Player && Player.removeItemInventory) {
    Player.removeItemInventory(itemId, 64, 0);
  }
}

function toggleDomain() {
  if (JJK.domainActive) {
    endDomain();
    return;
  }

  if (!consumeCE(25)) {
    clientMessage("§5[JJK] §fNot enough cursed energy.");
    return;
  }

  var px = Player.getX();
  var py = Player.getY();
  var pz = Player.getZ();
  JJK.domainCenter = { x: px, y: py, z: pz };
  JJK.domainActive = true;
  JJK.domainTicks = 0;
  clientMessage("§d[JJK] §fDomain Expansion: Simple Barrier.");
}

function endDomain() {
  if (!JJK.domainActive) return;
  JJK.domainActive = false;
  JJK.domainTicks = 0;
  JJK.domainCenter = null;
  clientMessage("§d[JJK] §fDomain faded.");
}

function isWithinDomain(entity) {
  if (!JJK.domainCenter) return false;
  var dx = Entity.getX(entity) - JJK.domainCenter.x;
  var dy = Entity.getY(entity) - JJK.domainCenter.y;
  var dz = Entity.getZ(entity) - JJK.domainCenter.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz) <= JJK.domainRadius;
}

function domainPulse() {
  var entities = Entity.getAll();
  for (var i = 0; i < entities.length; i++) {
    var e = entities[i];
    if (e === Player.getEntity()) continue;
    if (isWithinDomain(e)) {
      // Slow + minor damage over time (limited API)
      Entity.setHealth(e, Entity.getHealth(e) - 1);
      Entity.addEffect(e, MobEffect.movementSlowdown, 20, 1, false, false);
    }
  }
}

function deathHook(murderer, victim) {
  // CE gain on kill
  if (murderer === Player.getEntity()) {
    addCE(10);
    if (typeof onPlayerKill === "function") {
      onPlayerKill(victim);
    }
  }
}

function leaveGame() {
  JJK.domainActive = false;
  JJK.domainCenter = null;
  if (typeof saveData === "function") {
    saveData();
  }
}

// === Extended Systems ===
// The following section expands the mod with ranks, quests, skills, and large variety
// of techniques while remaining compatible with the older ModPE API.

var JJK_RANKS = [
  { name: "Grade 4", exp: 0 },
  { name: "Grade 3", exp: 50 },
  { name: "Grade 2", exp: 120 },
  { name: "Grade 1", exp: 250 },
  { name: "Semi-Special", exp: 500 },
  { name: "Special Grade", exp: 900 }
];

var JJK_LORE = [
  "Cursed Energy flows from negative emotions.",
  "Domains guarantee a hit within the barrier.",
  "Sukuna's techniques are refined and brutal.",
  "Limitless bends space at the cost of control.",
  "Shikigami fight alongside their summoner.",
  "Binding vows trade freedom for power.",
  "Reverse Cursed Technique heals the body.",
  "Barriers can trap or shield sorcerers.",
  "Cursed Tools empower non-sorcerers.",
  "Special Grades are feared by all."
];

var JJK_SKILLS = [
  { name: "cleave", cost: 10, cd: 2500, fn: castCleave },
  { name: "dismantle", cost: 8, cd: 2200, fn: castDismantle },
  { name: "fuuga", cost: 14, cd: 3000, fn: castFuuga },
  { name: "red", cost: 12, cd: 3500, fn: castRedRepel },
  { name: "blue", cost: 12, cd: 3500, fn: castBlueAttract },
  { name: "purple", cost: 30, cd: 8000, fn: castHollowPurple },
  { name: "blackflash", cost: 10, cd: 1200, fn: castBlackFlash },
  { name: "barrier", cost: 10, cd: 7000, fn: grantBarrierShield },
  { name: "domain", cost: 25, cd: 12000, fn: castAdvancedDomain },
  { name: "bloodpierce", cost: 10, cd: 4000, fn: castBloodPierce },
  { name: "bloodbind", cost: 8, cd: 3500, fn: castBloodBind },
  { name: "bindingrope", cost: 6, cd: 4000, fn: castBindingRope },
  { name: "shikigami", cost: 6, cd: 5000, fn: spawnShikigami },
  { name: "cursewave", cost: 12, cd: 6000, fn: castCurseWave },
  { name: "veil", cost: 8, cd: 7000, fn: castVeil },
  { name: "domainpulse", cost: 6, cd: 4000, fn: castDomainPulse },
  { name: "flashstep", cost: 4, cd: 2000, fn: castFlashStep },
  { name: "soulcut", cost: 10, cd: 2800, fn: castSoulCut },
  { name: "reversal", cost: 12, cd: 6000, fn: castReversalHeal },
  { name: "limitless", cost: 8, cd: 5000, fn: castLimitlessShield },
  { name: "coreburst", cost: 16, cd: 7000, fn: castCoreBurst },
  { name: "cursedsight", cost: 5, cd: 4000, fn: castCursedSight },
  { name: "cursechain", cost: 10, cd: 4500, fn: castCurseChain },
  { name: "intimidate", cost: 4, cd: 3000, fn: castIntimidate },
  { name: "kinetic", cost: 6, cd: 2500, fn: castKineticPush },
  { name: "shockwave", cost: 8, cd: 3500, fn: castShockwave },
  { name: "spiderweb", cost: 6, cd: 4000, fn: castSpiderWeb },
  { name: "veiltrap", cost: 12, cd: 9000, fn: castVeilTrap },
  { name: "puppet", cost: 6, cd: 4000, fn: castPuppet },
  { name: "chakra", cost: 6, cd: 5000, fn: castChakraFlow },
  { name: "spear", cost: 8, cd: 4000, fn: castEnergySpear },
  { name: "meteor", cost: 18, cd: 9000, fn: castMeteor },
  { name: "storm", cost: 14, cd: 7000, fn: castStorm },
  { name: "flash", cost: 6, cd: 3000, fn: castFlashBurst },
  { name: "seal", cost: 10, cd: 5000, fn: castSeal },
  { name: "mark", cost: 5, cd: 4000, fn: castMarkTarget },
  { name: "purge", cost: 10, cd: 6000, fn: castPurge },
  { name: "rampage", cost: 12, cd: 8000, fn: castRampage },
  { name: "guardian", cost: 8, cd: 6000, fn: castGuardian },
  { name: "mist", cost: 6, cd: 3500, fn: castMist },
  { name: "stasis", cost: 8, cd: 5000, fn: castStasis },
  { name: "echo", cost: 4, cd: 2500, fn: castEcho },
  { name: "frost", cost: 6, cd: 4000, fn: castFrost },
  { name: "ember", cost: 6, cd: 4000, fn: castEmber },
  { name: "bloodrage", cost: 10, cd: 7000, fn: castBloodRage },
  { name: "sealbreak", cost: 12, cd: 9000, fn: castSealBreak },
  { name: "sukuna", cost: 18, cd: 12000, fn: castSukunaWrath },
  { name: "gojo", cost: 18, cd: 12000, fn: castGojoAwaken },
  { name: "itadori", cost: 8, cd: 6000, fn: castItadoriRush },
  { name: "megumi", cost: 10, cd: 8000, fn: castMegumiSwarm },
  { name: "nobara", cost: 8, cd: 7000, fn: castNobaraPins },
  { name: "todo", cost: 8, cd: 7000, fn: castTodoSwap },
  { name: "nanami", cost: 6, cd: 6000, fn: castNanamiRatio },
  { name: "maki", cost: 6, cd: 6000, fn: castMakiStrike },
  { name: "yuta", cost: 12, cd: 9000, fn: castYutaCopy },
  { name: "geto", cost: 10, cd: 9000, fn: castGetoCurse },
  { name: "mahito", cost: 10, cd: 9000, fn: castMahitoTouch },
  { name: "jogo", cost: 10, cd: 9000, fn: castJogoFlame },
  { name: "hanami", cost: 10, cd: 9000, fn: castHanamiRoots },
  { name: "dagon", cost: 10, cd: 9000, fn: castDagonTide },
  { name: "choso", cost: 10, cd: 9000, fn: castChosoShot },
  { name: "miwa", cost: 4, cd: 4000, fn: castMiwaSlash },
  { name: "inumaki", cost: 8, cd: 7000, fn: castInumakiWord },
  { name: "panda", cost: 6, cd: 6000, fn: castPandaGuard }
];

function tickSystems() {
  if (JJK.quest.active) {
    if (JJK.quest.progress >= JJK.quest.goal) {
      completeQuest();
    }
  }

  if (JJK.barrierNodes.length > 0) {
    maintainBarriers();
  }
}

function addExp(amount) {
  JJK.exp += amount;
  if (JJK.exp >= JJK.expNext) {
    JJK.exp -= JJK.expNext;
    upgradeRank();
  }
}

function upgradeRank() {
  for (var i = JJK_RANKS.length - 1; i >= 0; i--) {
    if (JJK.exp >= JJK_RANKS[i].exp) {
      JJK.rank = JJK_RANKS[i].name;
      JJK.expNext = JJK_RANKS[Math.min(i + 1, JJK_RANKS.length - 1)].exp - JJK.exp;
      break;
    }
  }
  clientMessage("§b[JJK] §fRank updated: " + JJK.rank);
}

function showRank() {
  clientMessage("§b[JJK] §fRank: " + JJK.rank + " | EXP: " + JJK.exp + "/" + (JJK.exp + JJK.expNext));
}

function startQuest() {
  if (JJK.quest.active) {
    clientMessage("§e[JJK] §fQuest already active: " + JJK.quest.name);
    return;
  }
  var roll = Math.floor(Math.random() * 4);
  if (roll === 0) {
    JJK.quest = { active: true, name: "Exorcise 5 curses", goal: 5, progress: 0, reward: 20 };
  } else if (roll === 1) {
    JJK.quest = { active: true, name: "Train on dummy 8 times", goal: 8, progress: 0, reward: 15 };
  } else if (roll === 2) {
    JJK.quest = { active: true, name: "Use 3 techniques", goal: 3, progress: 0, reward: 12 };
  } else {
    JJK.quest = { active: true, name: "Summon 2 shikigami", goal: 2, progress: 0, reward: 15 };
  }
  clientMessage("§e[JJK] §fQuest started: " + JJK.quest.name);
}

function showQuestStatus() {
  if (!JJK.quest.active) {
    clientMessage("§e[JJK] §fNo active quest.");
    return;
  }
  clientMessage("§e[JJK] §fQuest: " + JJK.quest.name + " (" + JJK.quest.progress + "/" + JJK.quest.goal + ")");
}

function showLore() {
  var tip = JJK_LORE[Math.floor(Math.random() * JJK_LORE.length)];
  clientMessage("§7[JJK] §f" + tip);
}

function completeQuest() {
  clientMessage("§e[JJK] §fQuest complete! Reward: " + JJK.quest.reward + " CE");
  addCE(JJK.quest.reward);
  addExp(10);
  JJK.quest.active = false;
}

function listSkills() {
  var names = [];
  for (var i = 0; i < JJK_SKILLS.length; i++) {
    if (isSkillUnlocked(JJK_SKILLS[i].name)) {
      names.push(JJK_SKILLS[i].name);
    }
  }
  clientMessage("§d[JJK] §fUnlocked skills: " + (names.length ? names.join(", ") : "none"));
}

function showTechniqueMenu() {
  clientMessage("§d[JJK] §fUse /jjk skills to list unlocked skills.");
  clientMessage("§d[JJK] §fUse /jjk use <skill> to activate.");
  clientMessage("§d[JJK] §fUse Technique Token to unlock more.");
}

function useSkillCommand(args) {
  if (args.length < 3) {
    clientMessage("§d[JJK] §fUsage: /jjk use <skill>");
    return;
  }
  var skill = args[2].toLowerCase();
  for (var i = 0; i < JJK_SKILLS.length; i++) {
    if (JJK_SKILLS[i].name === skill) {
      castSkill(JJK_SKILLS[i]);
      return;
    }
  }
  clientMessage("§d[JJK] §fUnknown skill: " + skill);
}

function castSkill(skill) {
  if (!isSkillUnlocked(skill.name)) {
    clientMessage("§d[JJK] §fSkill locked. Use Technique Token.");
    return;
  }
  if (!consumeCooldown("skill_" + skill.name, skill.cd)) {
    return;
  }
  if (!consumeCE(skill.cost)) {
    clientMessage("§5[JJK] §fNot enough cursed energy.");
    return;
  }
  var px = Player.getX();
  var py = Player.getY();
  var pz = Player.getZ();
  if (skill.fn) {
    skill.fn(px, py, pz);
  }
  trackSkillUse();
}

function trackSkillUse() {
  if (JJK.quest.active && JJK.quest.name.indexOf("Use") === 0) {
    JJK.quest.progress++;
  }
}

function isSkillUnlocked(name) {
  if (JJK.techniqueUnlocked[name]) return true;
  // starter skills
  return name === "cleave" || name === "dismantle" || name === "fuuga" || name === "blue" || name === "red";
}

function unlockRandomTechnique() {
  var locked = [];
  for (var i = 0; i < JJK_SKILLS.length; i++) {
    if (!isSkillUnlocked(JJK_SKILLS[i].name)) {
      locked.push(JJK_SKILLS[i].name);
    }
  }
  if (locked.length === 0) {
    clientMessage("§d[JJK] §fAll techniques already unlocked.");
    return;
  }
  var pick = locked[Math.floor(Math.random() * locked.length)];
  JJK.techniqueUnlocked[pick] = true;
  clientMessage("§d[JJK] §fUnlocked technique: " + pick);
}

function onPlayerHit(victim) {
  if (isTrainingDummy(victim)) {
    JJK.trainingHits++;
    if (JJK.quest.active && JJK.quest.name.indexOf("Train") === 0) {
      JJK.quest.progress++;
    }
  }
}

function onPlayerKill(victim) {
  addExp(5);
  if (JJK.quest.active && JJK.quest.name.indexOf("Exorcise") === 0) {
    JJK.quest.progress++;
  }
}

function castBlackFlash(x, y, z) {
  var entities = Entity.getAll();
  for (var i = 0; i < entities.length; i++) {
    var e = entities[i];
    if (e === Player.getEntity()) continue;
    var dist = distanceTo(e, x, y, z);
    if (dist <= 3) {
      Entity.setHealth(e, Entity.getHealth(e) - 7);
      Level.addParticle(ParticleType.crit, Entity.getX(e), Entity.getY(e) + 1, Entity.getZ(e), 0, 0.2, 0);
    }
  }
}

function castCleave(x, y, z) {
  sliceLine(x, y, z, 5, 4);
}

function castDismantle(x, y, z) {
  sliceLine(x, y, z, 4, 3);
}

function castRedRepel(x, y, z) {
  knockbackPulse(x, y, z, 6, 1.0, 0.5, 3);
  Level.addParticle(ParticleType.lava, x + 0.2, y + 1, z + 0.2, 0, 0.1, 0);
}

function castHollowPurple(x, y, z) {
  knockbackPulse(x, y, z, 10, 1.5, 0.7, 8);
  Level.addParticle(ParticleType.portal, x + 0.5, y + 1, z + 0.5, 0, 0.2, 0);
}

function castBindingRope(x, y, z) {
  var entities = Entity.getAll();
  for (var i = 0; i < entities.length; i++) {
    var e = entities[i];
    if (e === Player.getEntity()) continue;
    var dist = distanceTo(e, x, y, z);
    if (dist <= 4) {
      Entity.addEffect(e, MobEffect.movementSlowdown, 60, 3, false, false);
    }
  }
  clientMessage("§6[JJK] §fBinding rope deployed.");
}

function spawnCurseSwarm(x, y, z) {
  for (var i = 0; i < 3 + JJK.curseLevel; i++) {
    spawnCurse(x + Math.random() * 2, y, z + Math.random() * 2);
  }
  addExp(2);
}

function spawnTrainingDummy(x, y, z) {
  var dummy = Level.spawnMob(x + 0.5, y + 1, z + 0.5, 11);
  if (Entity.setNameTag) {
    Entity.setNameTag(dummy, "Training Dummy");
  }
}

function isTrainingDummy(entity) {
  if (!Entity.getNameTag) return false;
  return Entity.getNameTag(entity) === "Training Dummy";
}

function placeBarrierNode(x, y, z) {
  JJK.barrierNodes.push({ x: x + 0.5, y: y + 1, z: z + 0.5, ticks: 200 });
  clientMessage("§b[JJK] §fBarrier node placed.");
}

function maintainBarriers() {
  for (var i = JJK.barrierNodes.length - 1; i >= 0; i--) {
    var node = JJK.barrierNodes[i];
    node.ticks--;
    if (node.ticks <= 0) {
      JJK.barrierNodes.splice(i, 1);
      continue;
    }
    Level.addParticle(ParticleType.portal, node.x, node.y, node.z, 0, 0.1, 0);
  }
}

function grantBarrierShield() {
  Player.addEffect(MobEffect.damageResistance, 80, 1, false, false);
  clientMessage("§b[JJK] §fBarrier shield active.");
}

function castAdvancedDomain() {
  toggleDomain();
  JJK.domainRadius = 14;
  clientMessage("§d[JJK] §fAdvanced Domain expanded.");
}

function amplifyCurses() {
  JJK.curseLevel = Math.min(5, JJK.curseLevel + 1);
  clientMessage("§5[JJK] §fCurse level increased to " + JJK.curseLevel);
}

function spawnShikigami(x, y, z) {
  var wolf = Level.spawnMob(x + 0.5, y + 1, z + 0.5, 14);
  if (Entity.setNameTag) {
    Entity.setNameTag(wolf, "Shikigami");
  }
  if (JJK.quest.active && JJK.quest.name.indexOf("Summon") === 0) {
    JJK.quest.progress++;
  }
}

function castBloodPierce(x, y, z) {
  sliceLine(x, y, z, 6, 5);
  Level.addParticle(ParticleType.redstone, x + 0.3, y + 1, z + 0.3, 0, 0.1, 0);
}

function castBloodBind(x, y, z) {
  var entities = Entity.getAll();
  for (var i = 0; i < entities.length; i++) {
    var e = entities[i];
    if (e === Player.getEntity()) continue;
    if (distanceTo(e, x, y, z) <= 5) {
      Entity.addEffect(e, MobEffect.movementSlowdown, 40, 2, false, false);
      Entity.setHealth(e, Entity.getHealth(e) - 1);
    }
  }
}

function castCurseWave(x, y, z) {
  knockbackPulse(x, y, z, 7, 0.8, 0.4, 3);
  Level.addParticle(ParticleType.smoke, x + 0.5, y + 1, z + 0.5, 0, 0.1, 0);
}

function castVeil(x, y, z) {
  Player.addEffect(MobEffect.invisibility, 80, 1, false, false);
  clientMessage("§7[JJK] §fVeil conceals you.");
}

function castDomainPulse(x, y, z) {
  if (!JJK.domainActive) {
    clientMessage("§d[JJK] §fDomain not active.");
    return;
  }
  domainPulse();
  clientMessage("§d[JJK] §fDomain pulse released.");
}

function castFlashStep(x, y, z) {
  var yaw = Entity.getYaw(Player.getEntity());
  var dx = Math.sin(yaw / 180 * Math.PI) * 3;
  var dz = -Math.cos(yaw / 180 * Math.PI) * 3;
  Entity.setPosition(Player.getEntity(), x + dx, y, z + dz);
  Level.addParticle(ParticleType.crit, x, y + 1, z, 0, 0.1, 0);
}

function castSoulCut(x, y, z) {
  sliceLine(x, y, z, 4, 6);
}

function castReversalHeal(x, y, z) {
  Player.setHealth(Math.min(Player.getHealth() + 8, 20));
  clientMessage("§a[JJK] §fReversal heal activated.");
}

function castLimitlessShield(x, y, z) {
  Player.addEffect(MobEffect.damageResistance, 60, 2, false, false);
}

function castCoreBurst(x, y, z) {
  knockbackPulse(x, y, z, 8, 1.2, 0.6, 5);
  addCE(4);
}

function castCursedSight(x, y, z) {
  Player.addEffect(MobEffect.nightVision, 120, 1, false, false);
  clientMessage("§5[JJK] §fCursed sight enabled.");
}

function castCurseChain(x, y, z) {
  var entities = Entity.getAll();
  for (var i = 0; i < entities.length; i++) {
    var e = entities[i];
    if (e === Player.getEntity()) continue;
    if (distanceTo(e, x, y, z) <= 6) {
      Entity.setHealth(e, Entity.getHealth(e) - 2);
    }
  }
}

function castIntimidate(x, y, z) {
  var entities = Entity.getAll();
  for (var i = 0; i < entities.length; i++) {
    var e = entities[i];
    if (e === Player.getEntity()) continue;
    if (distanceTo(e, x, y, z) <= 5) {
      Entity.addEffect(e, MobEffect.weakness, 60, 1, false, false);
    }
  }
}

function castKineticPush(x, y, z) {
  knockbackPulse(x, y, z, 5, 0.9, 0.4, 2);
}

function castShockwave(x, y, z) {
  knockbackPulse(x, y, z, 6, 1.1, 0.6, 3);
}

function castSpiderWeb(x, y, z) {
  var entities = Entity.getAll();
  for (var i = 0; i < entities.length; i++) {
    var e = entities[i];
    if (e === Player.getEntity()) continue;
    if (distanceTo(e, x, y, z) <= 4) {
      Entity.addEffect(e, MobEffect.movementSlowdown, 80, 4, false, false);
    }
  }
}

function castVeilTrap(x, y, z) {
  for (var i = 0; i < 6; i++) {
    Level.addParticle(ParticleType.portal, x + Math.random(), y + 0.5, z + Math.random(), 0, 0.1, 0);
  }
  castBindingRope(x, y, z);
}

function castPuppet(x, y, z) {
  var entities = Entity.getAll();
  for (var i = 0; i < entities.length; i++) {
    var e = entities[i];
    if (e === Player.getEntity()) continue;
    if (distanceTo(e, x, y, z) <= 5) {
      Entity.setVelX(e, 0);
      Entity.setVelZ(e, 0);
    }
  }
}

function castChakraFlow(x, y, z) {
  addCE(6);
  Player.addEffect(MobEffect.damageBoost, 60, 1, false, false);
}

function castEnergySpear(x, y, z) {
  sliceLine(x, y, z, 6, 4);
}

function castMeteor(x, y, z) {
  knockbackPulse(x, y, z, 8, 1.4, 0.8, 6);
  Level.addParticle(ParticleType.flame, x + 0.5, y + 2, z + 0.5, 0, 0.2, 0);
}

function castStorm(x, y, z) {
  knockbackPulse(x, y, z, 7, 1.0, 0.5, 4);
  Level.addParticle(ParticleType.cloud, x + 0.5, y + 1, z + 0.5, 0, 0.2, 0);
}

function castFlashBurst(x, y, z) {
  knockbackPulse(x, y, z, 5, 0.7, 0.3, 2);
  Level.addParticle(ParticleType.crit, x + 0.5, y + 1, z + 0.5, 0, 0.2, 0);
}

function castSeal(x, y, z) {
  var entities = Entity.getAll();
  for (var i = 0; i < entities.length; i++) {
    var e = entities[i];
    if (e === Player.getEntity()) continue;
    if (distanceTo(e, x, y, z) <= 4) {
      Entity.addEffect(e, MobEffect.movementSlowdown, 80, 2, false, false);
      Entity.addEffect(e, MobEffect.weakness, 80, 1, false, false);
    }
  }
}

function castMarkTarget(x, y, z) {
  var target = getNearestEntity(x, y, z, 6);
  if (target) {
    if (Entity.setNameTag) {
      Entity.setNameTag(target, "Marked");
    }
  }
}

function castPurge(x, y, z) {
  knockbackPulse(x, y, z, 6, 1.0, 0.4, 4);
}

function castRampage(x, y, z) {
  Player.addEffect(MobEffect.damageBoost, 60, 2, false, false);
  Player.addEffect(MobEffect.movementSpeed, 60, 2, false, false);
}

function castGuardian(x, y, z) {
  Player.addEffect(MobEffect.damageResistance, 80, 2, false, false);
}

function castMist(x, y, z) {
  Level.addParticle(ParticleType.cloud, x + 0.5, y + 1, z + 0.5, 0, 0.1, 0);
  Player.addEffect(MobEffect.invisibility, 60, 1, false, false);
}

function castStasis(x, y, z) {
  var entities = Entity.getAll();
  for (var i = 0; i < entities.length; i++) {
    var e = entities[i];
    if (e === Player.getEntity()) continue;
    if (distanceTo(e, x, y, z) <= 5) {
      Entity.addEffect(e, MobEffect.movementSlowdown, 80, 4, false, false);
    }
  }
}

function castEcho(x, y, z) {
  addCE(2);
}

function castFrost(x, y, z) {
  var entities = Entity.getAll();
  for (var i = 0; i < entities.length; i++) {
    var e = entities[i];
    if (e === Player.getEntity()) continue;
    if (distanceTo(e, x, y, z) <= 5) {
      Entity.addEffect(e, MobEffect.movementSlowdown, 60, 2, false, false);
    }
  }
}

function castEmber(x, y, z) {
  var entities = Entity.getAll();
  for (var i = 0; i < entities.length; i++) {
    var e = entities[i];
    if (e === Player.getEntity()) continue;
    if (distanceTo(e, x, y, z) <= 5) {
      Entity.setFireTicks(e, 40);
    }
  }
}

function castBloodRage(x, y, z) {
  Player.addEffect(MobEffect.damageBoost, 80, 2, false, false);
  Player.setHealth(Math.min(Player.getHealth() + 4, 20));
}

function castSealBreak(x, y, z) {
  addCE(5);
}

function castSukunaWrath(x, y, z) {
  sliceLine(x, y, z, 7, 7);
  castFuuga(x, y, z);
}

function castGojoAwaken(x, y, z) {
  castRedRepel(x, y, z);
  castBlueAttract(x, y, z);
}

function castItadoriRush(x, y, z) {
  knockbackPulse(x, y, z, 4, 0.6, 0.3, 3);
}

function castMegumiSwarm(x, y, z) {
  spawnShikigami(x, y, z);
  spawnShikigami(x + 1, y, z);
}

function castNobaraPins(x, y, z) {
  castBindingRope(x, y, z);
  castBloodPierce(x, y, z);
}

function castTodoSwap(x, y, z) {
  var target = getNearestEntity(x, y, z, 6);
  if (target) {
    var px = Player.getX();
    var py = Player.getY();
    var pz = Player.getZ();
    var tx = Entity.getX(target);
    var ty = Entity.getY(target);
    var tz = Entity.getZ(target);
    Entity.setPosition(Player.getEntity(), tx, ty, tz);
    Entity.setPosition(target, px, py, pz);
  }
}

function castNanamiRatio(x, y, z) {
  sliceLine(x, y, z, 5, 5);
}

function castMakiStrike(x, y, z) {
  sliceLine(x, y, z, 4, 4);
}

function castYutaCopy(x, y, z) {
  addCE(6);
}

function castGetoCurse(x, y, z) {
  spawnCurseSwarm(x, y, z);
}

function castMahitoTouch(x, y, z) {
  castBloodBind(x, y, z);
}

function castJogoFlame(x, y, z) {
  castEmber(x, y, z);
  castFuuga(x, y, z);
}

function castHanamiRoots(x, y, z) {
  castSpiderWeb(x, y, z);
}

function castDagonTide(x, y, z) {
  castStorm(x, y, z);
}

function castChosoShot(x, y, z) {
  castBloodPierce(x, y, z);
}

function castMiwaSlash(x, y, z) {
  sliceLine(x, y, z, 4, 3);
}

function castInumakiWord(x, y, z) {
  castStasis(x, y, z);
}

function castPandaGuard(x, y, z) {
  castGuardian(x, y, z);
}

function sliceLine(x, y, z, range, damage) {
  var entities = Entity.getAll();
  for (var i = 0; i < entities.length; i++) {
    var e = entities[i];
    if (e === Player.getEntity()) continue;
    if (distanceTo(e, x, y, z) <= range) {
      Entity.setHealth(e, Entity.getHealth(e) - damage);
    }
  }
}

function knockbackPulse(x, y, z, range, force, yforce, damage) {
  var entities = Entity.getAll();
  for (var i = 0; i < entities.length; i++) {
    var e = entities[i];
    if (e === Player.getEntity()) continue;
    var dx = Entity.getX(e) - x;
    var dy = Entity.getY(e) - y;
    var dz = Entity.getZ(e) - z;
    var dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (dist <= range && dist > 0) {
      Entity.setVelX(e, dx / dist * force);
      Entity.setVelY(e, yforce);
      Entity.setVelZ(e, dz / dist * force);
      Entity.setHealth(e, Entity.getHealth(e) - damage);
    }
  }
}

function getNearestEntity(x, y, z, range) {
  var entities = Entity.getAll();
  var best = null;
  var bestDist = 9999;
  for (var i = 0; i < entities.length; i++) {
    var e = entities[i];
    if (e === Player.getEntity()) continue;
    var dist = distanceTo(e, x, y, z);
    if (dist < bestDist && dist <= range) {
      best = e;
      bestDist = dist;
    }
  }
  return best;
}

function distanceTo(e, x, y, z) {
  var dx = Entity.getX(e) - x;
  var dy = Entity.getY(e) - y;
  var dz = Entity.getZ(e) - z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

// === Persistence (simple) ===
function saveData() {
  if (typeof ModPE !== "undefined" && ModPE.saveData) {
    ModPE.saveData("jjk_rank", JJK.rank);
    ModPE.saveData("jjk_exp", JJK.exp);
  }
}

function loadData() {
  if (typeof ModPE !== "undefined" && ModPE.readData) {
    var rank = ModPE.readData("jjk_rank");
    var exp = ModPE.readData("jjk_exp");
    if (rank) JJK.rank = rank;
    if (exp) JJK.exp = parseInt(exp, 10);
  }
}
