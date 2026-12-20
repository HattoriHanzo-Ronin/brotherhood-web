import assert from "node:assert/strict";
import { after, test } from "node:test";
import { URL, fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { createServer } from "vite";
const SERVER = await createServer({
    root: fileURLToPath(new URL("../../", import.meta.url)),
    configFile: false,
    plugins: [react()],
    server: { middlewareMode: true, watch: null },
    appType: "custom"
});
after(() => SERVER.close());
const { default: SquadCatCard, calculateSquadCat } = await SERVER.ssrLoadModule("/src/components/squad-cat-card.tsx");

function makeCat(name, stats = {}) {
    return {
        id: "cat",
        name,
        rarity: "COMMON",
        attack: 100,
        attack_speed: 2,
        critical_chance: 20,
        attack_range: 100,
        skills: [],
        skins: [],
        ...stats
    };
}

test("Plague Burst at zero stars displays the received base values without pre-scaling or mutation", async () => {
    const { default: AppContextProvider } = await SERVER.ssrLoadModule("/src/components/app-context-provider.tsx");
    const { default: OperationProvider } = await SERVER.ssrLoadModule("/src/components/operation-provider.tsx");
    const cat = makeCat("Phantom", {
        attack: 67,
        skills: [
            {
                id: "plague",
                name: "Plague Burst",
                cooldown: 10,
                damage_multiplier: 5,
                poison_percentage: 80,
                slow_percentage: 40
            }
        ]
    });
    const original = JSON.parse(JSON.stringify(cat));
    const card = createElement(SquadCatCard, {
        cat,
        canManage: false,
        disabled: false,
        imageVersion: 0,
        skinImageVersions: {},
        onEdit() {},
        onDelete() {}
    });
    const tree = createElement(
        MemoryRouter,
        null,
        createElement(OperationProvider, null, createElement(AppContextProvider, null, card))
    );
    const text = renderToStaticMarkup(tree).replace(/<[^>]*>/g, "");
    assert.match(text, /Plague Burst/);
    assert.match(text, /5,0× el ataque/);
    assert.match(text, /80 %/);
    assert.match(text, /40 %/);
    assert.match(text, /Enfriamiento: 10 s/);
    assert.doesNotMatch(text, /5,4×|86 %|43 %/);
    assert.deepEqual(cat, original);
});

test("Phantom with one star and a 10% skin retains precision and displays 103 attack", () => {
    const cat = makeCat("Phantom", { attack: 67 });
    const original = JSON.parse(JSON.stringify(cat));
    const skin = { id: "skin", name: "Amber", attack_percentage: 10 };
    const {
        stats: { attack }
    } = calculateSquadCat({ cat, stars: 1, skin, equipment: null });
    assert.ok(Math.abs(attack.base - 93.8) < 1e-10);
    assert.equal(attack.skinBonus, 9);
    assert.ok(Math.abs(attack.total - 102.8) < 1e-10);
    assert.equal(Math.round(attack.total), 103);
    assert.deepEqual(cat, original);
});

test("skin percentages come from the selected record, preserving zero and fractional bonuses", () => {
    const cat = makeCat("Phantom", { attack: 67 });
    const skin = { id: "skin", name: "Amber", attack_percentage: 12.5 };
    const before = JSON.parse(JSON.stringify(skin));
    const { stats } = calculateSquadCat({ cat, stars: 0, skin, equipment: null });
    assert.equal(stats.attack.skinBonus, 8);
    assert.equal(stats.attack.total, 75);
    assert.equal(
        calculateSquadCat({ cat, stars: 0, skin: { ...skin, attack_percentage: 0 }, equipment: null }).stats.attack
            .total,
        67
    );
    assert.equal(calculateSquadCat({ cat, stars: 0, skin: null, equipment: null }).stats.attack.skinBonus, 0);
    assert.deepEqual(skin, before);
});

test("stars scale only attack and leave cadence, critical chance and range unchanged", () => {
    const cat = makeCat("Cat");
    for (const [stars, expected] of [
        [0, 100],
        [1, 140],
        [2, 180],
        [3, 230],
        [4, 320],
        [5, 400]
    ]) {
        const { stats } = calculateSquadCat({ cat, stars, skin: null, equipment: null });
        assert.ok(Math.abs(stats.attack.total - expected) < 1e-10);
        assert.equal(stats.attack_speed.total, 2);
        assert.equal(stats.critical_chance.total, 20);
        assert.equal(stats.attack_range.total, 100);
        assert.equal(stats.attack.equipmentBonus, 0);
    }
});

test("percentage equipment applies after the truncated API skin bonus and to base cadence", () => {
    const cat = makeCat("Phantom", { attack: 67, attack_speed: 1.76 });
    const original = JSON.parse(JSON.stringify(cat));
    const skin = { id: "skin", name: "Amber", attack_percentage: 12.5 };
    const { stats } = calculateSquadCat({
        cat,
        stars: 1,
        skin,
        equipment: { attackPercent: 269, attackSpeedPercent: 166.2 }
    });
    assert.ok(Math.abs(stats.attack.base - 93.8) < 1e-10);
    assert.equal(stats.attack.skinBonus, 11);
    assert.ok(Math.abs(stats.attack.equipmentBonus - 281.912) < 1e-10);
    assert.ok(Math.abs(stats.attack.total - 386.712) < 1e-10);
    assert.ok(Math.abs(stats.attack_speed.equipmentBonus - 2.92512) < 1e-10);
    assert.ok(Math.abs(stats.attack_speed.total - 4.68512) < 1e-10);
    assert.equal(stats.critical_chance.total, 20);
    assert.equal(stats.attack_range.total, 100);
    assert.deepEqual(cat, original);
});

test("zero equipment retains skin calculations and zero attack/cadence remain finite", () => {
    const cat = makeCat("Cat", { attack: 0, attack_speed: 0 });
    const { stats } = calculateSquadCat({
        cat,
        stars: 5,
        skin: { id: "skin", name: "Zero", attack_percentage: 0 },
        equipment: { attackPercent: 269, attackSpeedPercent: 166.2 }
    });
    assert.equal(stats.attack.total, 0);
    assert.equal(stats.attack_speed.total, 0);
    const normal = makeCat("Cat");
    assert.deepEqual(
        calculateSquadCat({
            cat: normal,
            stars: 1,
            skin: null,
            equipment: { attackPercent: 0, attackSpeedPercent: 0 }
        }),
        calculateSquadCat({ cat: normal, stars: 1, skin: null, equipment: null })
    );
});
