import { world, system, ItemStack } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";

const MINIONS = [
  { name: "§51. Тень Архитектора (Клон Ф1)", hp: 220, type: "minecraft:wither_skeleton" },
  { name: "§52. Страж Забытых Руин", hp: 280, type: "minecraft:stray" },
  { name: "§53. Фантом Песчаных Бурь", hp: 340, type: "minecraft:husk" },
  { name: "§54. Ледяной Инквизитор", hp: 410, type: "minecraft:stray" },
  { name: "§55. Рыцарь Пепла и Распада", hp: 490, type: "minecraft:piglin_brute" },
  { name: "§56. Палач Безвременья", hp: 580, type: "minecraft:vindicator" },
  { name: "§57. Хранитель Седьмой Печати", hp: 680, type: "minecraft:evoker" },
  { name: "§58. Архонт Искажённого Света", hp: 790, type: "minecraft:blaze" },
  { name: "§59. Пожиратель Эпох", hp: 920, type: "minecraft:enderman" },
  { name: "§510. Вестник Абсолютного Сброса", hp: 1080, type: "minecraft:ravager" },
  { name: "§511. Верховный Генерал Хроноса", hp: 1250, type: "minecraft:warden" },
  { name: "§c§l12. ШТУРМОВИК (Повелитель Молний)", hp: 1600, type: "minecraft:wither_skeleton" }
];

const VILLAGER_QUESTS = [
  { title: "Кузнец: Шлем Бога", desc: "Принеси 6 Железных слитков", req: "minecraft:iron_ingot", count: 6, reward: "chronorift:god_helmet" },
  { title: "Старейшина: Нагрудник Бога", desc: "Принеси 5 Золотых слитков", req: "minecraft:gold_ingot", count: 5, reward: "chronorift:god_chestplate" },
  { title: "Алхимик: Поножи Бога", desc: "Принеси 4 Алмаза", req: "minecraft:diamond", count: 4, reward: "chronorift:god_leggings" },
  { title: "Следопыт: Сапоги Бога", desc: "Принеси 16 Булыжника", req: "minecraft:cobblestone", count: 16, reward: "chronorift:god_boots" },
  { title: "Оружейник: Коса Смерти", desc: "Принеси 1 Хроно-Кристалл", req: "chronorift:chrono_crystal", count: 1, reward: "chronorift:death_scythe" }
];

function getProp(player, key, def = 0) {
  const val = player.getDynamicProperty(key);
  return val === undefined ? def : val;
}

function setProp(player, key, val) {
  player.setDynamicProperty(key, val);
}

function countItem(player, typeId) {
  const inv = player.getComponent("minecraft:inventory").container;
  let total = 0;
  for (let i = 0; i < inv.size; i++) {
    const item = inv.getItem(i);
    if (item && item.typeId === typeId) total += item.amount;
  }
  return total;
}

function consumeItem(player, typeId, amount) {
  if (countItem(player, typeId) < amount) return false;
  const inv = player.getComponent("minecraft:inventory").container;
  let left = amount;
  for (let i = 0; i < inv.size; i++) {
    const item = inv.getItem(i);
    if (item && item.typeId === typeId) {
      if (item.amount <= left) {
        left -= item.amount;
        inv.setItem(i, undefined);
      } else {
        item.amount -= left;
        inv.setItem(i, item);
        left = 0;
      }
      if (left === 0) return true;
    }
  }
  return true;
}

function giveItem(player, typeId, amount = 1) {
  const inv = player.getComponent("minecraft:inventory").container;
  inv.addItem(new ItemStack(typeId, amount));
}

function equipEntity(ent, helmet, chest, legs, boots, weapon) {
  const eq = ent.getComponent("minecraft:equippable");
  if (!eq) return;
  if (helmet) eq.setEquipment("Head", new ItemStack(helmet, 1));
  if (chest) eq.setEquipment("Chest", new ItemStack(chest, 1));
  if (legs) eq.setEquipment("Legs", new ItemStack(legs, 1));
  if (boots) eq.setEquipment("Feet", new ItemStack(boots, 1));
  if (weapon) eq.setEquipment("Mainhand", new ItemStack(weapon, 1));
}

function buildHeavenTemple(dim, px, pz) {
  const bx = Math.floor(px);
  const bz = Math.floor(pz);
  const by = 298;
  for (let x = -7; x <= 7; x++) {
    for (let z = -7; z <= 7; z++) {
      if (x * x + z * z <= 52) {
        dim.setBlockType({ x: bx + x, y: by, z: bz + z }, "minecraft:quartz_block");
        dim.setBlockType({ x: bx + x, y: by + 1, z: bz + z }, "minecraft:gold_block");
      }
    }
  }
  for (const [cx, cz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
    for (let y = 2; y <= 7; y++) {
      dim.setBlockType({ x: bx + cx, y: by + y, z: bz + cz }, "minecraft:quartz_pillar");
    }
    dim.setBlockType({ x: bx + cx, y: by + 8, z: bz + cz }, "minecraft:sea_lantern");
  }
  dim.setBlockType({ x: bx, y: by + 2, z: bz }, "minecraft:beacon");
  return { x: bx + 0.5, y: by + 2.5, z: bz + 4.5 };
}
async function openChronoMenu(player) {
  const cycle = getProp(player, "cycle", 1);
  const decay = getProp(player, "decay", 0);
  const minionIdx = getProp(player, "minion_idx", 0);
  const enchArmor = getProp(player, "ench_armor", 0);
  const enchWeapon = getProp(player, "ench_weapon", 0);
  const blessed = getProp(player, "blessed", 0);
  const strLvl = getProp(player, "stat_str", 0);
  const agiLvl = getProp(player, "stat_agi", 0);

  const form = new ActionFormData()
    .title("§6§lХРОНО-КОМПАС: ХРОНИКИ РАЗЛОМА")
    .body(
      `§eЦикл: §f${cycle} §7| §eИзмерение: ${decay ? "§5Эпоха Распада" : "§aСветлая Эпоха"}\n` +
      `§eЗачарования: §bБроня З${enchArmor} §7/ §cОружие З${enchWeapon}\n` +
      `§eПрокачка: §cСила +${strLvl} §7| §bСкорость +${agiLvl}\n` +
      `§eБлагословение Рая: ${blessed ? "§6АКТИВНО" : "§8Нет"}`
    )
    .button(decay ? "§aВернуться в Светлую Эпоху" : "§5Сдвиг Реальности [Эпоха Распада]")
    .button(cycle === 1 ? "§cВызвать Архитектора Времени (Фаза 1)" : `§5Вызвать Приспешника (${Math.min(minionIdx + 1, 12)}/12)`)
    .button("§bПрокачать Силу / Скорость (за 3 уровня опыта)")
    .button("§dСтол Зачарований (до З4 и пробуждение З5)")
    .button("§eЖурнал Квестов и Сюжета");

  const res = await form.show(player);
  if (res.canceled) return;

  if (res.selection === 0) {
    const next = decay ? 0 : 1;
    setProp(player, "decay", next);
    player.playSound("portal.travel");
    if (next === 1) {
      player.sendMessage("§5[Сдвиг Реальности] Вы вошли в Эпоху Распада! Ищите Хроно-Кристаллы.");
      if (cycle === 1 && Math.random() < 0.65) {
        giveItem(player, "chronorift:chrono_crystal", 1);
        player.sendMessage("§b§l[Находка] Вы извлекли Хроно-Кристалл из разлома времени!");
      }
    } else {
      player.sendMessage("§a[Сдвиг Реальности] Вы вернулись в Светлую Эпоху.");
    }
  } else if (res.selection === 1) {
    if (world.getDifficulty() === "Peaceful") {
      player.sendMessage("§c§l[ОШИБКА] На сложности «Мирная» боссы не могут появиться! Включи Лёгкую или Нормальную сложность в настройках.");
      return;
    }

    const dim = player.dimension;
    const view = player.getViewDirection();
    const loc = {
      x: player.location.x + view.x * 4,
      y: player.location.y + 1,
      z: player.location.z + view.z * 4
    };

    if (cycle === 1) {
      if (countItem(player, "chronorift:chrono_crystal") < 3) {
        player.sendMessage("§cДля вызова Архитектора (Фаза 1) нужно 3 Хроно-Кристалла!");
        return;
      }
      consumeItem(player, "chronorift:chrono_crystal", 3);
      const boss = dim.spawnEntity("minecraft:wither_skeleton", loc);
      boss.nameTag = "§c§lАРХИТЕКТОР ВРЕМЕНИ (ФАЗА 1)";
      boss.addTag("chrono_architect_1");
      boss.addEffect("health_boost", 999999, { amplifier: 40 });
      boss.addEffect("instant_health", 20, { amplifier: 50 });
      boss.addEffect("strength", 999999, { amplifier: 3 });
      boss.addEffect("fire_resistance", 999999, { amplifier: 0 });
      equipEntity(boss, "minecraft:golden_helmet", "minecraft:netherite_chestplate", "minecraft:netherite_leggings", "minecraft:netherite_boots", "minecraft:netherite_sword");
      dim.spawnEntity("minecraft:lightning_bolt", loc);
      player.sendMessage("§c§l[БОСС] Архитектор Времени (Фаза 1) явился прямо перед вами!");
    } else {
      if (minionIdx < 11) {
        const m = MINIONS[minionIdx];
        const ent = dim.spawnEntity(m.type, loc);
        ent.nameTag = m.name;
        ent.addTag("chrono_minion");
        ent.addEffect("health_boost", 999999, { amplifier: 20 + minionIdx * 6 });
        ent.addEffect("instant_health", 20, { amplifier: 50 });
        ent.addEffect("strength", 999999, { amplifier: 1 + Math.floor(minionIdx / 2) });
        ent.addEffect("fire_resistance", 999999, { amplifier: 0 });
        if (minionIdx === 0) {
          equipEntity(ent, "minecraft:iron_helmet", "minecraft:iron_chestplate", "minecraft:iron_leggings", "minecraft:iron_boots", "minecraft:iron_sword");
        }
        player.sendMessage(`§5[Испытание] Призван приспешник: ${m.name}`);
      } else {
        const boss = dim.spawnEntity("minecraft:wither_skeleton", loc);
        boss.nameTag = MINIONS[11].name;
        boss.addTag("chrono_stormtrooper");
        boss.addEffect("health_boost", 999999, { amplifier: 90 });
        boss.addEffect("instant_health", 20, { amplifier: 50 });
        boss.addEffect("speed", 999999, { amplifier: 2 });
        boss.addEffect("fire_resistance", 999999, { amplifier: 0 });
        equipEntity(boss, "minecraft:diamond_helmet", "minecraft:diamond_chestplate", "minecraft:diamond_leggings", "minecraft:diamond_boots", "chronorift:death_scythe");
        dim.spawnEntity("minecraft:lightning_bolt", loc);
        player.sendMessage("§c§l[12-Й ПРИСПЕШНИК] ШТУРМОВИК ОБРУШИЛ БУРЮ НА ЭТОТ МИР!");
      }
    }
  } else if (res.selection === 2) {
    if (player.level < 3) {
      player.sendMessage("§cНедостаточно опыта! Нужно минимум 3 уровня.");
      return;
    }
    player.addLevels(-3);
    setProp(player, "stat_str", strLvl + 1);
    setProp(player, "stat_agi", agiLvl + 1);
    player.playSound("random.levelup");
    player.sendMessage(`§a[Прокачка] Сила (+${strLvl + 1}) и Скорость (+${agiLvl + 1}) повышены!`);
  } else if (res.selection === 3) {
    if (enchArmor < 4 || enchWeapon < 4) {
      if (countItem(player, "minecraft:diamond") < 2) {
        player.sendMessage("§cДля обычного зачарования (до З4) нужно 2 Алмаза!");
        return;
      }
      consumeItem(player, "minecraft:diamond", 2);
      setProp(player, "ench_armor", Math.min(4, enchArmor + 1));
      setProp(player, "ench_weapon", Math.min(4, enchWeapon + 1));
      player.playSound("block.enchantment_table.use");
      player.sendMessage(`§b[Зачарование] Уровень улучшен до З${Math.min(4, enchArmor + 1)}!`);
    } else if (enchArmor === 4 || enchWeapon === 4) {
      if (!consumeItem(player, "chronorift:rune_z5", 1)) {
        player.sendMessage("§dЗачарование З5 невозможно получить обычным путём! Нужна Руна З5 с Приспешников.");
        return;
      }
      setProp(player, "ench_armor", 5);
      setProp(player, "ench_weapon", 5);
      player.playSound("ui.toast.challenge_complete");
      player.sendMessage("§d§l[ПРОБУЖДЕНИЕ З5] Ваша экипировка достигла запретного уровня З5!");
    } else {
      player.sendMessage("§6Ваше снаряжение уже зачаровано на максимум [З5]!");
    }
  } else if (res.selection === 4) {
    player.sendMessage("§6=== СЮЖЕТ ===");
    player.sendMessage("§eЦикл 1: §fСобери 3 Хроно-Кристалла через Сдвиг Реальности и победи Архитектора (Фаза 1).");
    player.sendMessage("§eЦикл 2: §fНажимай ПКМ по жителям в деревнях для квестов на Броню Бога и Косу Смерти.");
    player.sendMessage("§eФинал: §fПобеди 11 Приспешников -> сразись со Штурмовиком -> получи Благословение в Раю -> победи Архитектора (Фаза 2)!");
  }
}
world.afterEvents.playerSpawn.subscribe((ev) => {
  const player = ev.player;
  if (!ev.initialSpawn && getProp(player, "in_heaven", 0) === 0) return;

  if (countItem(player, "chronorift:chrono_compass") === 0) {
    giveItem(player, "chronorift:chrono_compass", 1);
  }

  if (getProp(player, "in_heaven", 0) === 1) {
    const pos = buildHeavenTemple(player.dimension, player.location.x, player.location.z);
    player.teleport(pos);
    player.onScreenDisplay.setTitle("§6ИЗМЕРЕНИЕ РАЯ", {
      subtitle: "§fПодойди к Маяку Невидимого Существа (ПКМ)",
      fadeInDuration: 10,
      stayDuration: 80,
      fadeOutDuration: 20
    });
    return;
  }

  if (getProp(player, "started", 0) === 0) {
    setProp(player, "started", 1);
    const dim = player.dimension;
    const ax = Math.floor(player.location.x) + 6;
    const ay = Math.floor(player.location.y);
    const az = Math.floor(player.location.z);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        dim.setBlockType({ x: ax + dx, y: ay - 1, z: az + dz }, "minecraft:crying_obsidian");
      }
    }
    dim.setBlockType({ x: ax, y: ay, z: az }, "minecraft:enchanting_table");
    player.onScreenDisplay.setTitle("§5CHRONO RIFT", {
      subtitle: "§eВозьми Хроно-Компас в руку и нажми ПКМ!",
      fadeInDuration: 10,
      stayDuration: 80,
      fadeOutDuration: 20
    });
  }
});

world.afterEvents.itemUse.subscribe((ev) => {
  if (ev.itemStack.typeId === "chronorift:chrono_compass") {
    openChronoMenu(ev.source);
  }
});

world.beforeEvents.playerInteractWithEntity.subscribe((ev) => {
  const { player, target } = ev;
  if (target.typeId === "minecraft:villager_v2" || target.typeId === "minecraft:villager") {
    if (getProp(player, "cycle", 1) === 2) {
      ev.cancel = true;
      system.run(() => {
        const qIdx = getProp(player, "villager_q", 0);
        if (qIdx >= VILLAGER_QUESTS.length) {
          player.sendMessage("§6[Житель] Ты уже собрал всю Броню Бога и Косу Смерти!");
          return;
        }
        const q = VILLAGER_QUESTS[qIdx];
        if (consumeItem(player, q.req, q.count)) {
          giveItem(player, q.reward, 1);
          setProp(player, "villager_q", qIdx + 1);
          player.playSound("ui.toast.challenge_complete");
          player.sendMessage(`§a[Задание выполнено: ${q.title}] Вы получили легендарную награду!`);
        } else {
          player.sendMessage(`§e[Житель — ${q.title}] §f${q.desc} (нажми ПКМ снова, когда соберёшь).`);
        }
      });
    }
  }
});

world.beforeEvents.playerInteractWithBlock.subscribe((ev) => {
  const { player, block } = ev;
  if (block.typeId === "minecraft:beacon" && getProp(player, "in_heaven", 0) === 1) {
    ev.cancel = true;
    system.run(() => {
      setProp(player, "blessed", 1);
      setProp(player, "in_heaven", 0);
      player.playSound("ui.toast.challenge_complete");
      player.sendMessage("§6§l[НЕВИДИМОЕ СУЩЕСТВО] Твоя душа переродилась с Высшим Благословением Рая!");
      const retX = getProp(player, "ret_x", 5000);
      const retZ = getProp(player, "ret_z", 5000);
      player.teleport({ x: retX, y: 120, z: retZ });
      player.addEffect("slow_falling", 200, { amplifier: 0 });
    });
  }
});

world.afterEvents.entityHurt.subscribe((ev) => {
  const { damageSource, hurtEntity } = ev;
  const attacker = damageSource.damagingEntity;
  if (!attacker) return;

  if (attacker.hasTag("chrono_stormtrooper") && hurtEntity.typeId === "minecraft:player") {
    if (getProp(hurtEntity, "blessed", 0) === 0) {
      setProp(hurtEntity, "in_heaven", 1);
      setProp(hurtEntity, "ret_x", Math.floor(hurtEntity.location.x));
      setProp(hurtEntity, "ret_z", Math.floor(hurtEntity.location.z));
      hurtEntity.dimension.spawnEntity("minecraft:lightning_bolt", hurtEntity.location);
      hurtEntity.sendMessage("§c§l[ШТУРМОВИК] Его сокрушительный удар оборвал твою жизнь... Ты переносишься в Измерение Рая!");
      hurtEntity.kill();
    }
  }

  if (attacker.typeId === "minecraft:player") {
    const inv = attacker.getComponent("minecraft:inventory").container;
    const held = inv.getItem(attacker.selectedSlotIndex);
    if (held && held.typeId === "chronorift:death_scythe") {
      const nearby = hurtEntity.dimension.getEntities({
        location: hurtEntity.location,
        maxDistance: 4.5,
        excludeTypes: ["minecraft:player", "minecraft:item", "minecraft:villager_v2"]
      });
      for (const mob of nearby) {
        if (mob.id !== hurtEntity.id) mob.applyDamage(25);
      }
    }
  }
});

world.afterEvents.entityDie.subscribe((ev) => {
  const dead = ev.deadEntity;
  const killer = ev.damageSource.damagingEntity;
  if (!killer || killer.typeId !== "minecraft:player") return;

  if (dead.hasTag("chrono_architect_1")) {
    const inv = killer.getComponent("minecraft:inventory").container;
    inv.clearAll();
    const equip = killer.getComponent("minecraft:equippable");
    for (const slot of ["Head", "Chest", "Legs", "Feet"]) equip.setEquipment(slot, undefined);

    setProp(killer, "cycle", 2);
    setProp(killer, "decay", 0);
    setProp(killer, "ench_armor", 0);
    setProp(killer, "ench_weapon", 0);
    killer.resetLevel();
    giveItem(killer, "chronorift:chrono_compass", 1);

    killer.teleport({ x: 5000, y: 120, z: 5000 });
    killer.addEffect("slow_falling", 240, { amplifier: 0 });
    killer.playSound("mob.wither.spawn");
    killer.sendMessage("§c§l[АБСОЛЮТНЫЙ СБРОС] Архитектор воскрес и стёр твоё прошлое! Начался ЦИКЛ 2: ищи деревни и 12 Приспешников!");
  } else if (dead.hasTag("chrono_minion")) {
    const idx = getProp(killer, "minion_idx", 0);
    setProp(killer, "minion_idx", idx + 1);
    giveItem(killer, "chronorift:rune_z5", 1);
    killer.sendMessage(`§d§l[Победа] Приспешник повержен (${idx + 1}/12)! Вы получили Руну З5!`);
  } else if (dead.hasTag("chrono_stormtrooper")) {
    setProp(killer, "minion_idx", 12);
    const view = killer.getViewDirection();
    const loc = {
      x: killer.location.x + view.x * 5,
      y: killer.location.y + 1,
      z: killer.location.z + view.z * 5
    };
    const finalBoss = killer.dimension.spawnEntity("minecraft:wither_skeleton", loc);
    finalBoss.nameTag = "§6§lАРХИТЕКТОР ВРЕМЕНИ (ИСТИННАЯ ФАЗА 2)";
    finalBoss.addTag("chrono_architect_2");
    finalBoss.addEffect("health_boost", 999999, { amplifier: 120 });
    finalBoss.addEffect("instant_health", 20, { amplifier: 50 });
    finalBoss.addEffect("strength", 999999, { amplifier: 6 });
    finalBoss.addEffect("fire_resistance", 999999, { amplifier: 0 });
    equipEntity(finalBoss, "chronorift:god_helmet", "chronorift:god_chestplate", "chronorift:god_leggings", "chronorift:god_boots", "chronorift:death_scythe");
    killer.dimension.spawnEntity("minecraft:lightning_bolt", loc);
    killer.sendMessage("§6§l[ФИНАЛ] Штурмовик повержен! Архитектор Времени (Фаза 2) в Броне Бога вышел на решающий бой!");
  } else if (dead.hasTag("chrono_architect_2")) {
    killer.playSound("ui.toast.challenge_complete");
    killer.sendMessage("§6§l==========================================");
    killer.sendMessage("§6§lПОБЕДА! АРХИТЕКТОР ВРЕМЕНИ УНИЧТОЖЕН НАВСЕГДА!");
    killer.sendMessage("§6§l==========================================");
  }
});

system.runInterval(() => {
  for (const player of world.getAllPlayers()) {
    const equip = player.getComponent("minecraft:equippable");
    const h = equip.getEquipment("Head")?.typeId;
    const c = equip.getEquipment("Chest")?.typeId;
    const l = equip.getEquipment("Legs")?.typeId;
    const f = equip.getEquipment("Feet")?.typeId;

    const fullGod =
      h === "chronorift:god_helmet" &&
      c === "chronorift:god_chestplate" &&
      l === "chronorift:god_leggings" &&
      f === "chronorift:god_boots";

    const enchA = getProp(player, "ench_armor", 0);
    const blessed = getProp(player, "blessed", 0);
    const strLvl = getProp(player, "stat_str", 0);
    const agiLvl = getProp(player, "stat_agi", 0);

    if (fullGod || enchA > 0 || blessed) {
      const resAmp = Math.min(4, (fullGod ? 2 : 0) + (enchA >= 5 ? 1 : 0) + (blessed ? 1 : 0));
      player.addEffect("resistance", 40, { amplifier: resAmp, showParticles: false });
    }
    if (fullGod || blessed) {
      player.addEffect("regeneration", 40, { amplifier: blessed ? 2 : 1, showParticles: false });
      player.addEffect("fire_resistance", 40, { amplifier: 0, showParticles: false });
      player.addEffect("health_boost", 40, { amplifier: blessed ? 9 : 4, showParticles: false });
    }
    if (strLvl > 0 || blessed) {
      player.addEffect("strength", 40, { amplifier: Math.min(5, strLvl + (blessed ? 2 : 0)), showParticles: false });
    }
    if (agiLvl > 0 || blessed) {
      player.addEffect("speed", 40, { amplifier: Math.min(3, Math.floor(agiLvl / 2) + (blessed ? 1 : 0)), showParticles: false });
    }
  }
}, 20);
