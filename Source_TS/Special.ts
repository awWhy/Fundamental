import { checkTheme } from './Check';
import { assignHotkeys, detectShift, hotkeys } from './Hotkeys';
import { cloneArray, deepClone, getClass, getId, getQuery, globalSaveStart, pauseGame, playerStart, showHoverTitle } from './Main';
import { global, player, prepareVacuum, updatePlayer } from './Player';
import { assignResetInformation, setActiveStage } from './Stage';
import type { Quantum, globalSaveType, hotkeysList, numbersList, specialHTMLType } from './Types';
import { format, numbersUpdate, stageUpdate, switchTab, visualProgressUnlocks, visualUpdate } from './Update';

export const globalSave: globalSaveType = {
    intervals: {
        numbers: 80,
        visual: 800,
        autoSave: 20000
    },
    hotkeys: [{
        makeAll: 'M',
        toggleAll: 'Shift A',
        createAll: 'U',
        discharge: 'D',
        vaporization: 'V',
        rank: 'R',
        collapse: 'C',
        galaxy: 'G',
        merge: 'Shift M',
        nucleation: 'N',
        stage: 'S',
        universe: 'Shift U',
        end: 'Shift B',
        exitChallenge: 'Shift E',
        supervoid: 'Shift S',
        warp: 'Shift W',
        pause: 'P',
        tabRight: 'Arrow Right',
        tabLeft: 'Arrow Left',
        subtabUp: 'Arrow Up',
        subtabDown: 'Arrow Down',
        stageRight: 'Shift Arrow Right',
        stageLeft: 'Shift Arrow Left'
    } as globalSaveType['hotkeys'][0]],
    numbers: {
        makeStructure: 'Numbers',
        toggleStructure: 'Numpad',
        enterChallenge: 'Shift Numbers'
    } as globalSaveType['numbers'],
    resources: ['energy', 'drops', 'accretion_mass', 'stardust'],
    resourcesXY: ['', ''],
    toggles: [false, false, false, false, false, false, true, false, false, false, false, false],
    format: ['.', ''],
    theme: null,
    slot: 0,
    fontSize: 16,
    MDSettings: [false, false, false, false],
    SRSettings: [false, false],
    developerMode: false,
    version: 1
};

export const saveGlobalSettings = (noSaving = false): string => {
    try {
        const clone = { ...globalSave };
        clone.format = cloneArray(globalSave.format);
        clone.hotkeys = deepClone(globalSave.hotkeys);
        const encoder = new TextEncoder();
        for (let i = 0; i < 2; i++) {
            clone.format[i] = String.fromCharCode(...encoder.encode(clone.format[i]));

            const pointer = clone.hotkeys[i];
            for (const key in pointer) {
                pointer[key as hotkeysList] = String.fromCharCode(...encoder.encode(pointer[key as hotkeysList]));
            }
        }
        const save = btoa(JSON.stringify(clone));
        if (!noSaving) { localStorage.setItem(specialHTML.localStorage.settings, save); }
        return save;
    } catch (error) {
        const stack = (error as { stack?: string }).stack;
        void Alert(`Failed to save global setting\n${typeof stack === 'string' ? stack.replaceAll(`${window.location.origin}/`, '') : error}`, 1);
        throw error;
    }
};

export const toggleSpecial = (number: number, type: 'global' | 'mobile' | 'reader', change = false, reload = false) => {
    let toggles;
    if (type === 'mobile') {
        toggles = globalSave.MDSettings;
    } else if (type === 'reader') {
        toggles = globalSave.SRSettings;
    } else {
        toggles = globalSave.toggles;
    }

    if (change) {
        if (reload) {
            return void (async() => {
                if (!await Confirm('Changing this setting will reload the page, confirm?\n(Game will not autosave)')) { return; }
                pauseGame();
                toggles[number] = !toggles[number];
                saveGlobalSettings();
                window.location.reload();
                void Alert('Awaiting game reload');
            })();
        } else {
            toggles[number] = !toggles[number];
            saveGlobalSettings();
        }
    }

    let toggleHTML;
    if (type === 'mobile') {
        toggleHTML = getId(`MDToggle${number}`);
    } else if (type === 'reader') {
        toggleHTML = getId(`SRToggle${number}`);
    } else {
        toggleHTML = getId(`globalToggle${number}`);
    }

    if (!toggles[number]) {
        toggleHTML.style.color = 'var(--green-text)';
        toggleHTML.style.borderColor = '#228b22';
        toggleHTML.textContent = 'OFF';
    } else {
        toggleHTML.style.color = '';
        toggleHTML.style.borderColor = '';
        toggleHTML.textContent = 'ON';
    }
};

export const specialHTML: specialHTMLType = { //Images here are from true vacuum for easier cache
    resetHTML: ['', 'Discharge', 'Vaporization', 'Rank', 'Collapse', 'Merge', 'Nucleation'],
    lastBuilding: 7, //+1, starting value has to be biggest length
    buildingHTML: [
        [],
        ['Preon.png', 'Quarks.png', 'Particle.png', 'Atom.png', 'Molecule.png'],
        ['Drop.png', 'Puddle.png', 'Pond.png', 'Lake.png', 'Sea.png', 'Ocean.png'],
        ['Cosmic%20dust.png', 'Planetesimal.png', 'Protoplanet.png', 'Natural%20satellite.png', 'Subsatellite.png'],
        ['Brown%20dwarf.png', 'Orange%20dwarf.png', 'Red%20supergiant.png', 'Blue%20hypergiant.png', 'Quasi%20star.png'],
        ['Nebula.png', 'Star%20cluster.png', 'Galaxy.png'],
        ['Dark%20planet.png']
    ],
    lastUpgrade: 14, //Starting value has to be biggest length
    upgradeHTML: [
        [], [
            'UpgradeQ1.png',
            'UpgradeQ2.png',
            'UpgradeQ3.png',
            'UpgradeQ4.png',
            'UpgradeQ5.png',
            'UpgradeQ6.png',
            'UpgradeQ7.png',
            'UpgradeQ8.png',
            'UpgradeQ9.png',
            'UpgradeQ10.png',
            'UpgradeQ11.png'
        ], [
            'UpgradeW1.png',
            'UpgradeW2.png',
            'UpgradeW3.png',
            'UpgradeW4.png',
            'UpgradeW5.png',
            'UpgradeW6.png',
            'UpgradeW7.png',
            'UpgradeW8.png',
            'UpgradeW9.png'
        ], [
            'UpgradeA1.png',
            'UpgradeA2.png',
            'UpgradeA3.png',
            'UpgradeA4.png',
            'UpgradeA5.png',
            'UpgradeA6.png',
            'UpgradeA7.png',
            'UpgradeA8.png',
            'UpgradeA9.png',
            'UpgradeA10.png',
            'UpgradeA11.png',
            'UpgradeA12.png',
            'UpgradeA13.png',
            'UpgradeA14.png'
        ], [
            'UpgradeS1.png',
            'UpgradeS2.png',
            'UpgradeS3.png',
            'UpgradeS4.png',
            'UpgradeS5.png',
            'Missing.png'
        ], [
            'UpgradeG1.png',
            'UpgradeG2.png',
            'UpgradeG3.png',
            'UpgradeG4.png',
            'UpgradeG5.png',
            'UpgradeG6.png',
            'UpgradeG7.png'
        ], [
            'UpgradeD1.png',
            'Merge%20score.png'
        ]
    ],
    lastResearch: 9, //Starting value has to be biggest length
    researchHTML: [
        [], [
            ['ResearchQ1.png', 'stage1borderImage'],
            ['ResearchQ2.png', 'stage1borderImage'],
            ['ResearchQ3.png', 'stage1borderImage'],
            ['ResearchQ4.png', 'stage4borderImage'],
            ['ResearchQ5.png', 'stage4borderImage'],
            ['ResearchQ6.png', 'stage4borderImage']
        ], [
            ['ResearchW1.png', 'stage2borderImage'],
            ['ResearchW2.png', 'stage2borderImage'],
            ['ResearchW3.png', 'stage2borderImage'],
            ['ResearchW4.png', 'stage2borderImage'],
            ['ResearchW5.png', 'stage2borderImage'],
            ['ResearchW6.png', 'stage2borderImage'],
            ['ResearchW7.png', 'stage2borderImage']
        ], [
            ['ResearchA1.png', 'stage3borderImage'],
            ['ResearchA2.png', 'stage2borderImage'],
            ['ResearchA3.png', 'stage3borderImage'],
            ['ResearchA4.png', 'stage3borderImage'],
            ['ResearchA5.png', 'stage3borderImage'],
            ['ResearchA6.png', 'stage3borderImage'],
            ['ResearchA7.png', 'stage1borderImage'],
            ['ResearchA8.png', 'redBorderImage'],
            ['ResearchA9.png', 'stage1borderImage']
        ], [
            ['ResearchS1.png', 'stage5borderImage'],
            ['ResearchS2.png', 'stage5borderImage'],
            ['ResearchS3.png', 'redBorderImage'],
            ['ResearchS4.png', 'stage5borderImage'],
            ['ResearchS5.png', 'stage6borderImage'],
            ['ResearchS6.png', 'stage4borderImage']
        ], [
            ['ResearchG1.png', 'stage1borderImage'],
            ['ResearchG2.png', 'stage6borderImage'],
            ['ResearchG3.png', 'stage6borderImage'],
            ['ResearchG4.png', 'stage4borderImage'],
            ['Missing.png', 'redBorderImage']
        ], [
            ['ResearchD1.png', 'stage3borderImage'],
            ['ResearchD2.png', 'stage2borderImage'],
            ['ResearchD3.png', 'stage3borderImage'],
            ['ResearchD4.png', 'stage3borderImage']
        ]
    ],
    lastResearchExtra: 6, //Starting value has to be biggest length
    researchExtraDivHTML: [
        [] as unknown as specialHTMLType['researchExtraDivHTML'][0],
        ['Energy%20Researches.png', 'stage4borderImage', 'Energy'],
        ['Cloud%20Researches.png', 'stage2borderImage', 'Clouds'],
        ['Rank%20Researches.png', 'stage6borderImage', 'Rank'],
        ['Collapse%20Researches.png', 'stage6borderImage', 'Collapse'],
        ['Galaxy%20Researches.png', 'stage3borderImage', 'Galaxy'],
        ['Dark%20energy%20Researches.png', 'stage3borderImage', 'Dark energy']
    ],
    researchExtraHTML: [
        [], [
            ['ResearchEnergy1.png', 'stage1borderImage'],
            ['ResearchEnergy2.png', 'stage5borderImage'],
            ['ResearchEnergy3.png', 'stage3borderImage'],
            ['ResearchEnergy4.png', 'stage1borderImage'],
            ['ResearchEnergy5.png', 'stage6borderImage'],
            ['ResearchEnergy6.png', 'stage1borderImage']
        ], [
            ['ResearchClouds1.png', 'stage3borderImage'],
            ['ResearchClouds2.png', 'stage2borderImage'],
            ['ResearchClouds3.png', 'stage4borderImage'],
            ['ResearchClouds4.png', 'stage2borderImage'],
            ['ResearchClouds5.png', 'stage2borderImage']
        ], [
            ['ResearchRank1.png', 'stage3borderImage'],
            ['ResearchRank2.png', 'stage3borderImage'],
            ['ResearchRank3.png', 'stage3borderImage'],
            ['ResearchRank4.png', 'stage2borderImage'],
            ['ResearchRank5.png', 'stage2borderImage'],
            ['ResearchRank6.png', 'stage6borderImage']
        ], [
            ['ResearchCollapse1.png', 'stage6borderImage'],
            ['ResearchCollapse2.png', 'redBorderImage'],
            ['ResearchCollapse3.png', 'stage1borderImage'],
            ['ResearchCollapse4.png', 'stage6borderImage'],
            ['Missing.png', 'redBorderImage']
        ], [
            ['ResearchGalaxy1.png', 'stage3borderImage'],
            ['ResearchGalaxy2.png', 'brownBorderImage'],
            ['ResearchGalaxy3.png', 'stage3borderImage'],
            ['ResearchGalaxy4.png', 'brownBorderImage'],
            ['Missing.png', 'redBorderImage'],
            ['Missing.png', 'redBorderImage']
        ], [
            ['ResearchDark1.png', 'stage3borderImage'],
            ['ResearchDark2.png', 'stage6borderImage'],
            ['ResearchDark3.png', 'stage3borderImage'],
            ['ResearchDark4.png', 'stage3borderImage'],
            ['ResearchDark5.png', 'stage6borderImage']
        ]
    ],
    lastFooterStat: 3, //Starting value has to be biggest length
    footerStatsHTML: [
        [], [
            ['Energy%20mass.png', 'stage1borderImage cyanText', 'Mass'],
            ['Energy.png', 'stage4borderImage orangeText', 'Energy']
        ], [
            ['Water.png', 'stage2borderImage blueText', 'Moles'],
            ['Drop.png', 'stage2borderImage blueText', 'Drops'],
            ['Clouds.png', 'stage3borderImage grayText', 'Clouds']
        ], [
            ['Mass.png', 'stage3borderImage grayText', 'Mass']
        ], [
            ['Elements.png', 'stage4borderImage orangeText', 'Stardust'],
            ['Main_sequence%20mass.png', 'stage1borderImage cyanText', 'Mass']
        ], [
            ['Elements.png', 'stage4borderImage orangeText', 'Stardust'],
            ['Main_sequence%20mass.png', 'stage1borderImage cyanText', 'Mass'],
            ['Stars.png', 'redBorderImage redText', 'Stars']
        ], [
            ['Dark%20matter.png', 'stage3borderImage grayText', 'Matter'],
            ['Dark%20energy.png', 'stage3borderImage grayText', 'Energy'],
            ['Dark%20fluid.png', 'stage6borderImage darkvioletText', 'Fluid']
        ]
    ],
    globalResources: {
        molecules: {
            info: ['Molecule.png', 'stage1borderImage cyanText', 'Molecules'],
            unlock: () => !player.inflation.vacuum && global.stageInfo.activeAll.includes(1) && player.buildings[1][2].trueTotal.moreOrEqual(2),
            resource: () => format(player.buildings[1][3].current, { padding: true })
        },
        energy: {
            info: ['Energy.png', 'stage4borderImage orangeText', 'Energy'],
            unlock: () => global.stageInfo.activeAll.includes(1),
            resource: () => format(player.discharge.energy, { padding: 'exponent' })
        },
        drops: {
            info: ['Drop.png', 'stage2borderImage blueText', 'Drops'],
            unlock: () => global.stageInfo.activeAll.includes(2),
            resource: () => format(player.buildings[2][1].current, { padding: true })
        },
        clouds: {
            info: ['Clouds.png', 'stage3borderImage grayText', 'Clouds'],
            unlock: () => global.stageInfo.activeAll.includes(2) && player.upgrades[2][2] === 1,
            resource: () => format(player.vaporization.clouds, { padding: true })
        },
        accretion_mass: {
            info: ['Mass.png', 'stage3borderImage grayText', 'A. Mass'],
            unlock: () => global.stageInfo.activeAll.includes(3),
            resource: () => format(player.accretion.rank !== 0 ? player.buildings[3][0].current : global.accretionInfo.rankCost[0], { padding: true })
        },
        stardust: {
            info: ['Elements.png', 'stage4borderImage orangeText', 'Stardust'],
            unlock: () => global.stageInfo.activeAll.includes(4),
            resource: () => format(player.buildings[4][0].current, { padding: true })
        },
        solar_mass: {
            info: ['Main_sequence%20mass.png', 'stage1borderImage cyanText', 'S. Mass'],
            unlock: () => global.stageInfo.activeAll.includes(4),
            resource: () => format(player.collapse.mass, { padding: true })
        },
        merge_score: {
            info: ['Merge%20score.png', 'stage6borderImage darkvioletText', 'M. Score'],
            unlock: () => global.stageInfo.activeAll.includes(5) && player.researchesExtra[5][0] >= 1 && (player.inflation.vacuum || (player.tree[0][4] >= 1 && player.tree[1][9] >= 1 && player.challenges.active !== 1)),
            resource: () => format(global.mergeInfo.score, { padding: 'exponent' })
        },
        dark_matter: {
            info: ['Dark%20matter.png', 'stage3borderImage grayText', 'D. Matter'],
            unlock: () => global.stageInfo.activeAll.includes(6),
            resource: () => format(player.buildings[6][0].current, { padding: true })
        },
        dark_energy: {
            info: ['Dark%20energy.png', 'stage3borderImage grayText', 'D. Energy'],
            unlock: () => global.stageInfo.activeAll.includes(6) && player.upgrades[6][0] === 1,
            resource: () => format(player.darkness.energy, { padding: 'exponent' })
        },
        strange_quarks: {
            info: ['Strange%20Quarks.png', 'greenBorderImage greenText', 'S. Quarks'],
            unlock: () => true,
            resource: () => format(player.strange[0].current, { padding: true })
        },
        tachyons: {
            info: ['Tachyon.png', 'stage6borderImage darkvioletText', 'Tachyons'],
            unlock: () => player.verses[1].current > 0,
            resource: () => format(player.cosmon[2].current, { padding: true })
        },
        time_left: {
            info: ['Time%20limit.png', 'stage6borderImage darkvioletText', 'T. Left'],
            unlock: () => {
                if (player.challenges.active !== null) { return true; }
                if (!player.inflation.vacuum && player.tree[0][4] < 1) {
                    const s = Math.min(player.stage.current, 4);
                    for (let i = 0; i < 2; i++) {
                        if (player.milestones[s][i] >= global.milestonesInfo[s].scaling[i].length) {
                            if (s === 4 && player.milestones[5][i] < global.milestonesInfo[5].scaling[i].length) { return true; }
                        } else { return true; }
                    }
                }
                return false;
            },
            resource: () => {
                const list = [];
                const challenge = player.challenges.active;
                if (challenge !== null) {
                    list.push(global.challengesInfo[challenge].time - player.time[global.challengesInfo[challenge].resetType]);
                    if (challenge === 1 && list[0] > 0) { list.push(600 - player.time.stage); }
                } else if (!player.inflation.vacuum && player.tree[0][4] < 1) {
                    const s = Math.min(player.stage.current, 4);
                    const info = global.milestonesInfo;
                    for (let i = 0; i < 2; i++) {
                        if (player.milestones[s][i] >= info[s].scaling[i].length) {
                            if (s === 4 && player.milestones[5][i] < info[5].scaling[i].length) {
                                list.push(info[5].reward[i] - player.time.stage);
                            }
                        } else { list.push(info[s].reward[i] - player.time.stage); }
                    }
                }
                let relevant = list[0];
                for (let i = 1; i < list.length; i++) {
                    relevant = Math[list[i - 1] < 0 || list[i] < 0 ? 'max' : 'min'](list[i - 1], list[i]);
                }
                return format(relevant, { padding: true });
            }
        }
    },
    mobileDevice: { //All browsers that I tested didn't properly detected more than 1 touch
        start: [0, 0]
    },
    localStorage: {
        main: 'fundamentalSave',
        selected: 'fundamentalSave', //Starting value has to be same as main
        settings: 'fundamentalSettings'
    },
    cache: {
        imagesDiv: document.createElement('div'), //Saved just in case
        innerHTML: new Map(),
        idMap: new Map(),
        classMap: new Map(),
        queryMap: new Map()
    },
    errorCooldowns: new Set(),
    notifications: new Map(),
    alert: [null, null],
    hoverText: null,
    bigWindow: null,
    styleSheet: document.createElement('style') //Secondary
};

export const preventImageUnload = () => {
    if (global.offline.active || global.paused) {
        global.offline.cacheUpdate = true;
        return;
    }
    const { footerStatsHTML: footer, buildingHTML: build, upgradeHTML: upgrade, researchHTML: research, researchExtraHTML: extra, researchExtraDivHTML: extraDiv } = specialHTML;

    let images = '';
    for (let s = 1; s <= 6; s++) {
        for (let i = 0; i < footer[s].length; i++) {
            if (s === 2) {
                if (i === 1) { continue; } //Drops
            } else if (s === 5 && i < 2) { continue; } //Solar mass and Stardust
            images += `<img src="Used_art/${footer[s][i][0]}" loading="lazy">`;
        }
        for (let i = 0; i < build[s].length; i++) {
            images += `<img src="Used_art/${build[s][i]}" loading="lazy">`;
        }
        for (let i = 0; i < upgrade[s].length; i++) {
            images += `<img src="Used_art/${upgrade[s][i]}" loading="lazy">`;
        }
        for (let i = 0; i < research[s].length; i++) {
            images += `<img src="Used_art/${research[s][i][0]}" loading="lazy">`;
        }
        for (let i = 0; i < extra[s].length; i++) {
            images += `<img src="Used_art/${extra[s][i][0]}" loading="lazy">`;
        }
        images += `<img src="Used_art/${extraDiv[s][0]}" loading="lazy">`;
        images += `<img src="Used_art/Stage${s}%20border.png" loading="lazy">`;
    }
    for (const text of global.accretionInfo.rankImage) { //Already cached in Accretion stats, this only refreshes it
        images += `<img src="Used_art/${text}" loading="lazy">`;
    }
    for (const text of ['Red%20giant', 'White%20dwarf', 'Neutron%20star', 'Quark%20star', 'Galaxy%20group', 'Galaxy%20cluster']) {
        images += `<img src="Used_art/${text}.png" loading="lazy">`;
    }
    specialHTML.cache.imagesDiv.innerHTML = images;
    for (const img of document.querySelectorAll('#logoLinks img')) { //Reload SVG's
        (img as HTMLImageElement).src = (img as HTMLImageElement).src;
    }

    setTimeout(preventImageUnload, 3600_000);
};

/** Not providing value for 'theme' will make it use one from globalSave and remove all checks */
export const setTheme = (theme?: globalSaveType['theme'], firstLoad = false): void => {
    if (theme !== undefined) {
        if (!firstLoad) {
            if (!checkTheme(theme)) { return; }
            getId(`switchTheme${globalSave.theme ?? 0}`).style.textDecoration = '';

            globalSave.theme = theme;
            saveGlobalSettings();
        }
        getId(`switchTheme${theme ?? 0}`).style.textDecoration = 'underline';
        getId('currentTheme').textContent = theme === null ? 'Default' : typeof theme === 'number' ? global.stageInfo.word[theme] : theme;
    } else { theme = globalSave.theme; }

    const upgradeTypes = ['upgrades', 'elements'];
    const properties = {
        '--transition-all': '500ms',
        '--background-color': '#030012',
        '--window-color': '#12121c',
        '--window-border': '#6495ed',
        '--footer-color': '#00008b',
        '--button-color': '#0000cd',
        '--button-border': '#008b8b',
        '--button-hover': '#2626ff',
        '--building-afford': '#a90000',
        '--tab-active': '#8b00c5',
        '--tab-elements': '#9f6700',
        '--tab-strangeness': '#00b100',
        '--tab-inflation': '#6c1ad1',
        '--hollow-hover': '#170089',
        '--footerButton-hover': '#181818',
        '--input-border': '#831aa5',
        '--input-text': '#cf71ff',
        '--button-text': '#e3e3e3',
        '--main-text': 'var(--cyan-text)',
        '--white-text': '#ffffff',
        //'--cyan-text': '#00d6d6',
        '--blue-text': '#1e90ff',
        '--orange-text': '#ff8c00',
        '--gray-text': '#8f8f8f',
        '--orchid-text': '#e14bdb',
        '--darkorchid-text': '#bd24ef',
        '--darkviolet-text': '#8b3cec',
        '--brown-text': '#9b7346',
        '--red-text': '#eb0000',
        '--green-text': '#00e900',
        '--yellow-text': '#fafa00'
    };

    /* Many of these colors will need to be changed in other places (find them with quick search, there are too many of them) */
    switch (theme ?? player.stage.active) {
        case 1:
            for (const text of upgradeTypes) {
                getId(`${text}Name`).style.color = 'var(--darkorchid-text)';
                getId(`${text}Effect`).style.color = 'var(--blue-text)';
                getId(`${text}Cost`).style.color = 'var(--orange-text)';
            }
            properties['--tab-inflation'] = 'var(--tab-active)';
            break;
        case 2:
            for (const text of upgradeTypes) {
                getId(`${text}Name`).style.color = 'var(--white-text)';
                getId(`${text}Effect`).style.color = 'var(--green-text)';
                getId(`${text}Cost`).style.color = 'var(--cyan-text)';
            }
            properties['--background-color'] = '#070026';
            properties['--window-color'] = '#000052';
            properties['--window-border'] = '#0000ff';
            properties['--footer-color'] = '#0000db';
            properties['--button-color'] = '#0000eb';
            properties['--button-border'] = '#386cc7';
            properties['--button-hover'] = '#2929ff';
            properties['--building-afford'] = '#b30000';
            properties['--tab-active'] = '#990000';
            properties['--hollow-hover'] = '#2400d7';
            properties['--input-border'] = '#4747ff';
            properties['--input-text'] = '#1e90ff';
            properties['--main-text'] = 'var(--blue-text)';
            properties['--gray-text'] = '#9b9b9b';
            properties['--darkorchid-text'] = '#c71bff';
            properties['--darkviolet-text'] = '#9061ff';
            properties['--green-text'] = '#82cb3b';
            properties['--red-text'] = '#f70000';
            break;
        case 3:
            for (const text of upgradeTypes) {
                getId(`${text}Name`).style.color = 'var(--orange-text)';
                getId(`${text}Effect`).style.color = 'var(--blue-text)';
                getId(`${text}Cost`).style.color = 'var(--green-text)';
            }
            properties['--background-color'] = '#000804';
            properties['--window-color'] = '#2e1200';
            properties['--window-border'] = '#31373e';
            properties['--footer-color'] = '#221a00';
            properties['--button-color'] = '#291344';
            properties['--button-border'] = '#424242';
            properties['--button-hover'] = '#382055';
            properties['--building-afford'] = '#9e0000';
            properties['--tab-active'] = '#8d4c00';
            properties['--tab-elements'] = 'var(--tab-active)';
            properties['--hollow-hover'] = '#5a2100';
            properties['--footerButton-hover'] = '#1a1a1a';
            properties['--input-border'] = '#8b4a00';
            properties['--input-text'] = '#e77e00';
            properties['--main-text'] = 'var(--gray-text)';
            properties['--white-text'] = '#dfdfdf';
            properties['--orange-text'] = '#f58600';
            properties['--green-text'] = '#00db00';
            break;
        case 4:
            for (const text of upgradeTypes) {
                getId(`${text}Name`).style.color = 'var(--blue-text)';
                getId(`${text}Effect`).style.color = 'var(--green-text)';
                getId(`${text}Cost`).style.color = 'var(--cyan-text)';
            }
            properties['--background-color'] = '#140e04';
            properties['--window-color'] = '#4e0000';
            properties['--window-border'] = '#894800';
            properties['--footer-color'] = '#4e0505';
            properties['--button-color'] = '#6a3700';
            properties['--button-border'] = '#a35700';
            properties['--button-hover'] = '#8a4700';
            properties['--building-afford'] = '#007f95';
            properties['--tab-active'] = '#008297';
            properties['--tab-elements'] = 'var(--tab-active)';
            properties['--tab-strangeness'] = '#00a500';
            properties['--hollow-hover'] = '#605100';
            properties['--footerButton-hover'] = '#212121';
            properties['--input-border'] = '#008399';
            properties['--input-text'] = '#05c3c3';
            properties['--button-text'] = '#d9d900';
            properties['--main-text'] = 'var(--orange-text)';
            properties['--white-text'] = '#e5e500';
            properties['--blue-text'] = '#2e96ff';
            properties['--gray-text'] = '#8b8b8b';
            properties['--darkorchid-text'] = '#c71bff';
            properties['--darkviolet-text'] = '#9457ff';
            properties['--red-text'] = '#ff0000';
            properties['--green-text'] = '#00e600';
            properties['--yellow-text'] = 'var(--green-text)';
            break;
        case 5:
            for (const text of upgradeTypes) {
                getId(`${text}Name`).style.color = 'var(--orange-text)';
                getId(`${text}Effect`).style.color = 'var(--green-text)';
                getId(`${text}Cost`).style.color = 'var(--red-text)';
            }
            properties['--background-color'] = '#060010';
            properties['--window-color'] = '#001d42';
            properties['--window-border'] = '#35466e';
            properties['--footer-color'] = '#2f005c';
            properties['--button-color'] = '#4a008f';
            properties['--button-border'] = '#8f004c';
            properties['--button-hover'] = '#6800d6';
            properties['--building-afford'] = '#8603ff';
            properties['--tab-active'] = '#8500ff';
            properties['--tab-inflation'] = 'var(--tab-active)';
            properties['--hollow-hover'] = '#3b0080';
            properties['--footerButton-hover'] = '#1a1a1a';
            properties['--input-border'] = '#3656a1';
            properties['--input-text'] = '#6a88cd';
            properties['--button-text'] = '#fc9cfc';
            properties['--main-text'] = 'var(--darkorchid-text)';
            properties['--white-text'] = '#ff79ff';
            properties['--orchid-text'] = '#ff00f4';
            properties['--darkorchid-text'] = '#c000ff';
            properties['--darkviolet-text'] = '#8861ff';
            properties['--yellow-text'] = 'var(--darkviolet-text)';
            break;
        case 6:
            for (const text of upgradeTypes) {
                getId(`${text}Name`).style.color = 'var(--orchid-text)';
                getId(`${text}Effect`).style.color = 'var(--orange-text)';
                getId(`${text}Cost`).style.color = 'var(--red-text)';
            }
            properties['--background-color'] = '#000000';
            properties['--window-color'] = '#01003c';
            properties['--window-border'] = '#6500e0';
            properties['--footer-color'] = '#00007a';
            properties['--button-color'] = '#2b0095';
            properties['--button-border'] = '#6c1ad1';
            properties['--button-hover'] = '#3d00d6';
            properties['--building-afford'] = '#b30000';
            properties['--tab-active'] = '#8d0000';
            properties['--tab-inflation'] = 'var(--tab-active)';
            properties['--hollow-hover'] = '#490070';
            properties['--input-border'] = '#a50000';
            properties['--input-text'] = '#ff0000';
            properties['--button-text'] = '#bfbdff';
            properties['--main-text'] = 'var(--darkviolet-text)';
            properties['--white-text'] = '#aba8ff';
            properties['--gray-text'] = '#95979d';
            properties['--darkviolet-text'] = '#8157ff';
            properties['--red-text'] = '#ff0000';
            properties['--yellow-text'] = 'var(--green-text)';
            break;
        case 'Quantum':
            for (const text of upgradeTypes) {
                getId(`${text}Name`).style.color = 'var(--cyan-text)';
                getId(`${text}Effect`).style.color = 'var(--blue-text)';
                getId(`${text}Cost`).style.color = 'var(--brown-text)';
            }
            properties['--background-color'] = '#041004';
            properties['--window-color'] = '#063003';
            properties['--window-border'] = '#008500';
            properties['--footer-color'] = '#055205';
            properties['--button-color'] = '#094e04';
            properties['--button-border'] = '#00a300';
            properties['--button-hover'] = '#5c401f';
            properties['--building-afford'] = 'var(--tab-active)';
            properties['--tab-active'] = '#8c2eff';
            properties['--tab-strangeness'] = '#0093ad';
            properties['--tab-inflation'] = 'var(--tab-active)';
            properties['--hollow-hover'] = '#0e5309';
            properties['--footerButton-hover'] = '#251f18';
            properties['--input-border'] = '#008ba3';
            properties['--input-text'] = '#05c7c7';
            properties['--button-text'] = '#ccffff';
            properties['--main-text'] = 'var(--green-text)';
            properties['--white-text'] = '#f5ffff';
            properties['--blue-text'] = '#3399ff';
            properties['--gray-text'] = '#999999';
            properties['--darkorchid-text'] = '#c33df0';
            properties['--darkviolet-text'] = '#a052ff';
            properties['--brown-text'] = '#a97e4c';
            properties['--green-text'] = '#00e000';
            properties['--yellow-text'] = 'var(--cyan-text)';
            break;
        default:
            return setTheme(null, true);
    }

    const bodyStyle = document.documentElement.style;
    for (const property in properties) { bodyStyle.setProperty(property, properties[property as keyof typeof properties]); }

    setTimeout(() => { bodyStyle.setProperty('--transition-all', '0ms'); }, 500);
};

export const Alert = async(text: string, priority = 0): Promise<void> => {
    return await new Promise((resolve) => {
        if (specialHTML.alert[0] !== null) {
            if (specialHTML.alert[0] < priority) {
                (specialHTML.alert[1] as () => undefined)();
                Notify(`Alert has been replaced with higher priority one\nOld text: ${getId('alertText').textContent}`);
            } else {
                resolve();
                Notify(`Another Alert is already active\nMissed text: ${text}`);
                return;
            }
        }

        getId('alertText').textContent = text;
        const body = document.documentElement;
        const blocker = getId('alertMain');
        const confirm = getId('alertConfirm');
        blocker.style.display = '';
        body.classList.remove('noTextSelection');
        const control = new AbortController();
        const oldFocus = document.activeElement as HTMLElement | null;
        confirm.focus();

        const close = () => {
            if (!globalSave.toggles[2]) { body.classList.add('noTextSelection'); }
            control.abort();
            blocker.style.display = 'none';
            specialHTML.alert = [null, null];
            oldFocus?.focus();
            resolve();
        };
        specialHTML.alert = [priority, close];
        confirm.addEventListener('click', close, { signal: control.signal });
        body.addEventListener('keydown', async(event: KeyboardEvent) => {
            const shift = detectShift(event);
            if (shift === null) { return; }
            const code = event.code;
            if (code === 'Escape') {
                if (shift) { return; }
                close();
            } else if (code === 'Enter' || code === 'Space') {
                close();
            } else if (code === 'Tab') {
                confirm.focus();
            } else { return; }
            event.preventDefault();
        }, { signal: control.signal });
    });
};

export const Confirm = async(text: string, priority = 0): Promise<boolean> => {
    return await new Promise((resolve) => {
        if (specialHTML.alert[0] !== null) {
            if (specialHTML.alert[0] < priority) {
                (specialHTML.alert[1] as () => undefined)();
                Notify(`Alert has been replaced with higher priority one\nOld text: ${getId('alertText').textContent}`);
            } else {
                resolve(false);
                Notify(`Another Alert is already active\nMissed text: ${text}`);
                return;
            }
        }

        getId('alertText').textContent = text;
        const body = document.documentElement;
        const blocker = getId('alertMain');
        const cancel = getId('alertCancel');
        const confirm = getId('alertConfirm');
        blocker.style.display = '';
        cancel.style.display = '';
        body.classList.remove('noTextSelection');
        const control = new AbortController();
        const oldFocus = document.activeElement as HTMLElement | null;
        (globalSave.toggles[8] ? cancel : confirm).focus();

        let result = false;
        const close = () => {
            if (!globalSave.toggles[2]) { body.classList.add('noTextSelection'); }
            control.abort();
            blocker.style.display = 'none';
            cancel.style.display = 'none';
            specialHTML.alert = [null, null];
            oldFocus?.focus();
            resolve(result);
        };
        specialHTML.alert = [priority, close];
        cancel.addEventListener('click', close, { signal: control.signal });
        confirm.addEventListener('click', () => {
            result = true;
            close();
        }, { signal: control.signal });
        body.addEventListener('keydown', (event: KeyboardEvent) => {
            const shift = detectShift(event);
            if (shift === null) { return; }
            const code = event.code;
            if (code === 'Escape') {
                if (shift) { return; }
                close();
            } else if (code === 'Enter' || code === 'Space') {
                if (document.activeElement === cancel) { return; }
                result = true;
                close();
            } else if (code === 'Tab') {
                (document.activeElement === cancel ? confirm : cancel).focus();
            } else { return; }
            event.preventDefault();
        }, { signal: control.signal });
    });
};

export const Prompt = async(text: string, placeholder = '', priority = 0): Promise<string | null> => {
    return await new Promise((resolve) => {
        if (specialHTML.alert[0] !== null) {
            if (specialHTML.alert[0] < priority) {
                (specialHTML.alert[1] as () => undefined)();
                Notify(`Alert has been replaced with higher priority one\nOld text: ${getId('alertText').textContent}`);
            } else {
                resolve(null);
                Notify(`Another Alert is already active\nMissed text: ${text}`);
                return;
            }
        }

        getId('alertText').textContent = text;
        const body = document.documentElement;
        const blocker = getId('alertMain');
        const input = getId('alertInput') as HTMLInputElement;
        const cancel = getId('alertCancel');
        const confirm = getId('alertConfirm');
        blocker.style.display = '';
        cancel.style.display = '';
        input.style.display = '';
        body.classList.remove('noTextSelection');
        input.placeholder = placeholder;
        input.value = '';
        const control = new AbortController();
        const oldFocus = document.activeElement as HTMLElement | null;
        input.focus();

        let result: null | string = null;
        const close = () => {
            if (!globalSave.toggles[2]) { body.classList.add('noTextSelection'); }
            control.abort();
            blocker.style.display = 'none';
            cancel.style.display = 'none';
            input.style.display = 'none';
            specialHTML.alert = [null, null];
            oldFocus?.focus();
            resolve(result);
        };
        specialHTML.alert = [priority, close];
        cancel.addEventListener('click', close, { signal: control.signal });
        confirm.addEventListener('click', () => {
            result = input.value === '' ? input.placeholder : input.value;
            close();
        }, { signal: control.signal });
        body.addEventListener('keydown', (event: KeyboardEvent) => {
            const shift = detectShift(event);
            if (shift === null) { return; }
            const code = event.code;
            if (code === 'Escape') {
                if (shift) { return; }
                close();
            } else if (code === 'Enter' || code === 'Space') {
                const active = document.activeElement;
                if ((code === 'Space' && active === input) || active === cancel) { return; }
                result = input.value === '' ? input.placeholder : input.value;
                close();
            } else if (code === 'Tab') {
                const last = globalSave.toggles[8] ? confirm : cancel;
                if (shift && document.activeElement === input) {
                    last.focus();
                } else if (!shift && document.activeElement === last) {
                    input.focus();
                } else { return; }
            } else { return; }
            event.preventDefault();
        }, { signal: control.signal });
    });
};

export const Notify = (text: string) => {
    const notifications = specialHTML.notifications;
    const present = notifications.get(text);
    if (present === undefined) {
        let count = 1;
        let timeout: number;

        const html = document.createElement('p');
        html.textContent = text;
        html.style.animation = 'hideX 800ms ease-in-out reverse';
        html.style.pointerEvents = 'none';
        if (globalSave.SRSettings[0]) { html.role = 'alert'; }
        getId('notifications').append(html);

        notifications.set(text, (close = false) => {
            if (close) {
                if (timeout !== undefined) { remove(); }
                return;
            }
            count++;
            html.textContent = `${text} | x${count}`;
            if (timeout === undefined) { return; }
            clearTimeout(timeout);
            timeout = setTimeout(remove, 7200);
        });
        const remove = () => {
            notifications.delete(text);
            html.style.animation = 'hideX 800ms ease-in-out forwards';
            html.style.pointerEvents = 'none';
            setTimeout(() => html.remove(), 800);
            clearTimeout(timeout);
        };
        setTimeout(() => {
            html.style.animation = '';
            html.style.pointerEvents = '';
            timeout = setTimeout(remove, 7200);
            html.addEventListener('click', () => {
                if (global.hotkeys.shift) { return remove(); }
                for (const notification of notifications.values()) { notification(true); }
            });
        }, 800);
    } else { present(); }
};

/** Notify about error in the code with a cooldown of 20 seconds */
export const errorNotify = (text: string, identifier = text) => {
    const errorCooldowns = specialHTML.errorCooldowns;
    if (errorCooldowns.has(identifier)) { return; }

    Notify(text);
    errorCooldowns.add(identifier);
    setTimeout(() => { errorCooldowns.delete(identifier); }, 2e4);
};

export const changeFontSize = (initial = false) => {
    const input = getId('customFontSize') as HTMLInputElement;
    let size = Math.min(Math.max(initial ? globalSave.fontSize : (input.value === '' ? 16 : Math.floor(Number(input.value) * 100) / 100), 12), 24);
    if (!isFinite(size)) { size = 16; }
    if (!initial) {
        globalSave.fontSize = size;
        saveGlobalSettings();
    }

    document.documentElement.style.fontSize = size === 16 ? '' : `${size}px`;
    input.value = `${size}`;
    (getId('phoneStyle') as HTMLLinkElement).media = `screen and (max-width: ${893 * size / 16 + 32}px)`;
    (getId('miniPhoneStyle') as HTMLLinkElement).media = `screen and (max-width: ${362 * size / 16 + 32}px)`;
};

export const changeFormat = (point: boolean) => {
    const htmlInput = (point ? getId('decimalPoint') : getId('thousandSeparator')) as HTMLInputElement;
    let value = htmlInput.value.replace(' ', ' '); //No break space
    if (point && value === '') {
        value = '.';

        if (globalSave.format[1] === '.') {
            (getId('thousandSeparator') as HTMLInputElement).value = '';
            globalSave.format[1] = '';
        }
    } else if (globalSave.format[point ? 1 : 0] === value) {
        htmlInput.value = globalSave.format[point ? 0 : 1];
        return;
    }
    globalSave.format[point ? 0 : 1] = value;
    saveGlobalSettings();
};

export const enableApril = (firstLoad = false) => {
    const active = !global.april.antimatter;
    global.april.antimatter = active;
    const folder = active ? 'April/' : '';
    global.upgradesInfo[1].name[2] = `${active ? 'Posi' : 'Elec'}trons`;
    global.upgradesInfo[1].name[3] = `${active ? 'Nega' : 'Pro'}tons`;
    specialHTML.upgradeHTML[1][2] = `${folder}UpgradeQ3.png`;
    specialHTML.upgradeHTML[1][3] = `${folder}UpgradeQ4.png`;
    specialHTML.upgradeHTML[1][4] = `${folder}UpgradeQ5.png`;
    global.upgradesInfo[4].name[1] = `${active ? 'Negaton-Negaton' : 'Proton-Proton'} chain`;
    global.upgradesInfo[4].name[5] = `${active ? 'Nega' : 'Pro'}ton capture`;
    for (let i = 0; i < global.elementsInfo.name.length; i++) { (getId(`element${i}`) as HTMLInputElement).src = `Used_art/${folder}Element${i}.png`; }

    if (firstLoad) { return; }
    if (!active && global.april.ultravoid === false) { global.april.ultravoid = null; }
    stageUpdate();
    global.offline.cacheUpdate = false;
    preventImageUnload();
};
export const enableLightness = (firstLoad = false) => {
    const active = !global.april.lightness;
    global.april.lightness = active;
    const Dark = global.april.dark;
    const Light = active ? 'Light' : 'Dark';
    global.april.dark = Light;
    const darknessInfo = global.challengesInfo[2];
    darknessInfo.name = `${Light}ness`;
    for (const ID of getClass('aprilLight')) { ID.textContent = Light; }
    for (const ID of getClass('aprilLightness')) { ID.textContent = darknessInfo.name; }
    const nameS6 = global.buildingsInfo.name[6];
    for (let i = 0; i < nameS6.length; i++) { nameS6[i] = nameS6[i].replace(Dark, Light); }
    for (const type of ['upgradesInfo', 'researchesInfo', 'researchesExtraInfo'] as const) {
        const names = global[type][6].name;
        for (let i = 0; i < names.length; i++) {
            names[i] = names[i].replace(Dark, Light);
        }
    }
    global.buildingsInfo.hoverText[6][0] = `${nameS6[0]} softcap`;
    global.stageInfo.costName[6] = nameS6[0];

    const folder = active ? 'April/' : '';
    specialHTML.researchExtraDivHTML[6][2] = `${Light} energy`;
    getQuery('#verse0 > div > p:last-of-type').dataset.title = nameS6[0];
    getId('energyGainStage6').ariaLabel = `${Light} energy gain`;
    for (let i = 0; i < darknessInfo.rewardText.length; i++) {
        darknessInfo.rewardText[i] = darknessInfo.rewardText[i].replace(Dark, Light);
    }
    const challengeImage = getId('challenge3') as HTMLInputElement;
    challengeImage.src = `Used_art/${folder}Darkness.png`;
    challengeImage.alt = darknessInfo.name;
    getQuery('#darknessTier > span').textContent = darknessInfo.name;
    global.strangenessInfo[6].name[3] = darknessInfo.name;
    (getId('strange4Stage6') as HTMLInputElement).alt = darknessInfo.name;
    specialHTML.buildingHTML[6][0] = `${folder}Dark%20planet.png`;
    specialHTML.footerStatsHTML[6][0][0] = `${folder}Dark%20matter.png`;
    specialHTML.upgradeHTML[6][0] = `${folder}UpgradeD1.png`;
    specialHTML.researchHTML[6][0][0] = `${folder}ResearchD1.png`;
    specialHTML.researchHTML[6][2][0] = `${folder}ResearchD3.png`;
    specialHTML.researchExtraHTML[6][0][0] = `${folder}ResearchDark1.png`;
    specialHTML.researchExtraHTML[6][3][0] = `${folder}ResearchDark4.png`;
    specialHTML.globalResources.dark_matter.info[0] = specialHTML.footerStatsHTML[6][0][0];
    specialHTML.globalResources.dark_matter.info[2] = `${active ? 'L' : 'D'}. Matter`;
    specialHTML.globalResources.dark_energy.info[2] = `${active ? 'L' : 'D'}. Energy`;
    global.milestonesInfo[6].name[0] = `${Light}est flow`;
    getQuery('#milestonesStage6Main span').textContent = global.milestonesInfo[6].name[0];
    (getQuery('#nucleationToggleReset img') as HTMLImageElement).src = `Used_art/${folder}Nucleation%20toggle.png`;

    if (firstLoad) { return; }
    stageUpdate();
    global.offline.cacheUpdate = false;
    createGlobalStatsWindow();
    preventImageUnload();
};
export const enterUltravoid = () => {
    global.april.ultravoid = true;
    const lastSave = global.lastSave;
    const currentSave = deepClone(player);

    prepareVacuum(false); //Set buildings values
    updatePlayer(deepClone(playerStart), false);
    stageUpdate(true, true);
    const time = Date.now();
    player.time.started = time;
    player.time.updated = time;
    for (const notification of specialHTML.notifications.values()) { notification(true); }
    setTimeout(() => {
        if (specialHTML.alert[0] !== null) { (specialHTML.alert[1] as () => undefined)(); }
        global.april.ultravoid = null;
        enableApril();
        updatePlayer(currentSave, false);
        stageUpdate(true, true);
        global.lastSave = lastSave;
        Notify('Must have been a bad dream');
    }, 30_000);
};
export const enterQuantum = () => {
    pauseGame();
    const html = document.documentElement;
    html.style.backgroundColor = '#000000';
    getQuery('main').style.display = 'none';
    getId('notifications').style.display = 'none';
    const continuation = player.progress.quantum !== undefined;
    let finished = false;
    const observers = [] as ResizeObserver[];
    setTimeout(() => {
        const control = new AbortController();
        const styleSheet = document.createElement('style');
        const main = document.createElement('div');
        main.id = 'quantum';
        main.innerHTML = '<input type="image" src="Used_art/False%20vacuum.png" alt="Exit" draggable="false" id="leaveQuantum" class="interactiveImage" style="opacity: 0; cursor: help;">';
        main.className = 'insideTab';
        styleSheet.textContent = `#leaveQuantum { width: 48px; height: 48px; transition: opacity ${continuation ? 6 : 30}s; }`;
        document.body.append(main);
        document.head.append(styleSheet);
        getId('leaveQuantum').addEventListener('click', () => {
            for (let i = 0; i < intervalsID.length; i++) { clearInterval(intervalsID[i]); }
            for (let i = 0; i < observers.length; i++) { observers[i].disconnect(); }
            control.abort();
            main.remove();
            styleSheet.remove();
            html.style.backgroundColor = '';
            getQuery('main').style.display = '';
            getId('notifications').style.display = '';
            global.hotkeys.disabled = false;
            if (finished) {
                setTheme('Quantum');
                getId('switchThemeQuantum').style.display = '';
            } else { setTheme(); }
            pauseGame(false);
            specialHTML.cache.idMap.clear();
            specialHTML.cache.queryMap.clear();
        }, { once: true });

        const intervalsID = [setTimeout(() => {
            getId('leaveQuantum').style.opacity = '';
            intervalsID[0] = setTimeout(() => {
                styleSheet.textContent += ` html { transition: background-color ${continuation ? 6 : 120}s; }`;
                html.style.background = '#041004';
                getId('leaveQuantum').style.cursor = '';
                intervalsID[0] = setTimeout(() => {
                    const oldTheme = globalSave.theme;
                    globalSave.theme = 'Quantum';
                    setTheme();
                    globalSave.theme = oldTheme;

                    const div = document.createElement('div');
                    div.innerHTML = `<button type="button" id="quantize" style="opacity: 0; transition: opacity ${continuation ? 4 : 30}s;">Ready to Quantize</button>`;
                    div.id = 'quantizeMain';
                    styleSheet.textContent += ' #quantize { padding: 0 0.6em; }';
                    main.append(div);
                    setTimeout(() => { getId('quantize').style.opacity = ''; }, 1_000);
                    getId('quantize').addEventListener('click', () => {
                        getId('quantize').style.transition = '';
                        const data: Quantum = {
                            active: null,
                            sliderTypes: ['foam', 'particles', 'quasiparts', 'gravitons', 'chronons'],
                            lastTick: Date.now(),
                            offline: 0,
                            upgradesInfo: {
                                totalLevels: 0,
                                name: [
                                    'Quantum gain', //[0]
                                    'Quantum improvement', //[1]
                                    'Quantum fluctuations', //[2]
                                    'Quantum accumulation', //[3]
                                    'Quantum maximum', //[4]
                                    'Virtual gain', //[5]
                                    'Virtual improvement', //[6]
                                    'Virtual decrease', //[7]
                                    'Quantum automatization', //[8]
                                    'Quantum gravity', //[9]
                                    'Virtual maximum', //[10]
                                    'Virtual accumulation', //[11]
                                    'Virtual automatization', //[12]
                                    'Virtual minimum', //[13]
                                    'Gravitational automatization', //[14]
                                    'Virtual quantum', //[15]
                                    'Quasi-gain', //[16]
                                    'Quasi-improvement', //[17]
                                    'Gravitational potential', //[18]
                                    'Quasi-automatization', //[19]
                                    'Quasi-quantum', //[20]
                                    'Virtual Black hole' //[21]
                                ],
                                effect: [
                                    `${format(1.1)}x Quantum foam gain`, //[0]
                                    `${format(1.2)}x Quantum foam gain`, //[1]
                                    `${format(1.3)}x Quantum foam gain`, //[2]
                                    `+${format(0.1)}x to the Foam gain per any Upgrade level`, //[3]
                                    '+1 to the first 3 Quantum Upgrades max levels', //[4]
                                    `${format(1.2)}x Virtual particles gain`, //[5]
                                    `${format(1.4)}x Virtual particles gain`, //[6]
                                    `${format(1.4)}x cheaper Virtual particles`, //[7]
                                    'Auto Quantum foam', //[8]
                                    `Gravitons ${format(1.5)}x gain and ${format(1.3)}x use rate`, //[9]
                                    '+1 to the first 3 Virtual Upgrades max levels', //[10]
                                    `+${format(0.1)}x to the Particles gain per any Upgrade level`, //[11]
                                    'Auto Virtual particles', //[12],
                                    `+${format(0.1)}x Cheaper Particles per any Upgrade level`, //[13]
                                    'Auto Gravitons', //[14]
                                    'Virtual particles boost is now multiplicative', //[15]
                                    `${format(1.3)}x Quasiparticles gain`, //[16]
                                    `${format(1.5)}x Quasiparticles gain`, //[17]
                                    `Gravitons ${format(1.5)}x use rate`, //[18]
                                    'Auto Quasiparticles', //[19]
                                    'Quasiparticles boost is now multiplicative', //[20]
                                    'Quasiparticles boost Foam gain' //[21]
                                ],
                                cost: [24, 36, 54, 100, 200, 800, 1200, 18000, 2e5, 2e6, 2e6, 1e8, 1e8, 1e11, 1e13, 1e14, 2e16, 8e16, 2e17, 6e19, 8e20, 1e22],
                                scaling: [2, 2, 2, 1, 4, 4, 4, 3, 1, 6, 6, 1, 1, 1, 1, 1, 8, 8, 20, 1, 1, 1],
                                max: [
                                    () => data.quantization - 2 + data.upgrades[4], //[0]
                                    () => data.quantization - 2 + data.upgrades[4], //[1]
                                    () => data.quantization - 2 + data.upgrades[4], //[2]
                                    () => data.quantization < 4 ? 0 : 1, //[3]
                                    () => data.quantization - 3, //[4]
                                    () => data.quantization - 4 + data.upgrades[10], //[5]
                                    () => data.quantization - 4 + data.upgrades[10], //[6]
                                    () => data.quantization - 5 + data.upgrades[10], //[7]
                                    () => data.quantization < 6 ? 0 : 1, //[8]
                                    () => data.quantization - 6, //[9]
                                    () => data.quantization - 6, //[10]
                                    () => data.quantization < 8 ? 0 : 1, //[11]
                                    () => data.quantization < 8 ? 0 : 1, //[12]
                                    () => data.quantization < 9 ? 0 : 1, //[13]
                                    () => data.quantization < 10 ? 0 : 1, //[14]
                                    () => data.quantization < 10 ? 0 : 1, //[15]
                                    () => data.quantization < 11 ? 0 : data.quantization - 9, //[16]
                                    () => data.quantization < 11 ? 0 : data.quantization - 9, //[17]
                                    () => data.quantization - 10, //[18]
                                    () => data.quantization < 12 ? 0 : 1, //[19]
                                    () => data.quantization < 12 ? 0 : 1, //[20]
                                    () => data.quantization < 12 ? 0 : 1 //[21]
                                ]
                            },
                            requirement: [0, 8, 24, 100, 800, 24000, 1e6, 2e7, 1e10, 4e12, 1e16, 4e18, 1e28],
                            upgrades: [],
                            quantization: 12,
                            foam: 0,
                            particles: 0,
                            quasiparts: 0,
                            gravitons: 0,
                            chronons: 0,
                            auto: [true, true]
                        };
                        const replay = player.progress.quantum === -1;
                        if (replay) {
                            const input = document.createElement('input');
                            input.id = 'quantizeInput';
                            input.type = 'number';
                            input.value = '12';
                            input.step = '1';
                            getId('quantizeMain').append(input);
                            getId('quantizeInput').addEventListener('change', () => {
                                const value = Math.min(Math.max(Number((getId('quantizeInput') as HTMLInputElement).value), 0), data.requirement.length - 1);
                                quantizeUser(isNaN(value) ? 12 : value);
                            });
                            styleSheet.textContent += `#quantizeMain { display: flex; }
                            #quantizeInput { width: 1.8em; height: 2.08em; border-radius: 0; border-left: none; }`;
                        } else if (continuation) {
                            data.quantization = player.progress.quantum as number;
                        } else { player.progress.quantum = 12; }

                        const sliders = document.createElement('div');
                        sliders.innerHTML = `<button type="button" id="foamMain" class="greenBorderImage greenText hollowButton"><span>Quantum foam: <span>0</span></span>
                            <span>Click & Hold</span><span>0 per second</span>
                        </button>
                        <button type="button" id="particlesMain" class="greenBorderImage greenText hollowButton"><span>Virtual particles: <span>0</span></span>
                            <span>Click & Hold</span><span>0 per second</span>
                        </button>
                        <button type="button" id="quasipartsMain" class="greenBorderImage greenText hollowButton"><span>Quasiparticles: <span>0</span></span>
                            <span>Click & Hold</span><span>0 per second</span>
                        </button>
                        <button type="button" id="gravitonsMain" class="greenBorderImage greenText hollowButton"><span>Gravitons: <span>0</span></span>
                            <span>Click & Hold</span><span>0 per second</span>
                        </button>
                        <button type="button" id="chrononsMain" class="greenBorderImage greenText hollowButton"><span>Chronons: <span>0</span></span>
                            <span>Click & Hold</span><span>0 per second</span>
                        </button>`;
                        sliders.id = 'sliders';
                        const upgrades = document.createElement('div');
                        upgrades.id = 'upgradesQ';
                        let upgradesHTML = `<button type="button" id="autoVP" class="hollowButton">
                            <span class="greenText biggerWord">Toggle Virtual automatization</span>
                            <span class="yellowText bigWord">Disable auto Virtual particles</span>
                            <span>0 Quantum foam</span>
                        </button>
                        <button type="button" id="autoQP" class="hollowButton">
                            <span class="greenText biggerWord">Toggle Quasi-automatization</span>
                            <span class="yellowText bigWord">Disable auto Quasiparticles</span>
                            <span>0 Quantum foam</span>
                        </button>`;
                        for (let i = 0; i < data.upgradesInfo.name.length; i++) {
                            upgradesHTML += `<button type="button" id="upgradeQ${i + 1}" class="hollowButton">
                                <span class="greenText biggerWord">${data.upgradesInfo.name[i]}</span>
                                <span class="yellowText bigWord">${data.upgradesInfo.effect[i]}</span>
                                <span>Undefined</span>
                            </button>`;
                            data.upgrades[i] = 0;
                        }
                        upgrades.innerHTML = upgradesHTML;
                        main.append(sliders, upgrades);
                        styleSheet.textContent += ` html { --left-slider-width: 0; --right-slider-width: 0; }
                        #sliders { display: flex; flex-direction: column; row-gap: 0.6em; }
                        #sliders button { display: flex; align-items: center; column-gap: 0.6em; padding: 0 0.6em; font-size: 0.88em; }
                        #sliders button > span:nth-of-type(2) { display: flex; align-items: center; border: 2px solid; border-color: inherit; border-top: none; border-bottom: none; height: 100%; width: max-content; padding: 0 0.6em; }
                        #sliders button > span:first-of-type { min-width: var(--left-slider-width); }
                        #sliders button > span:last-of-type { min-width: var(--right-slider-width); }
                        #upgradesQ { display: flex; flex-direction: column; padding-top: 2px; }
                        #upgradesQ button { display: flex; flex-direction: column; align-items: center; height: unset; padding: 0.2em 0.6em 0.25em; margin-top: -2px; background-color: var(--window-color); }
                        #upgradesQ button:focus-visible { z-index: 1; }
                        .hollowButton:hover { background-color: var(--hollow-hover) !important; }`;
                        const MD = globalSave.MDSettings[0];
                        const SR = globalSave.SRSettings[0];
                        const PC = !MD || globalSave.MDSettings[1];
                        {
                            const cancel = () => { data.active = null; };
                            if (PC) {
                                html.addEventListener('mouseup', cancel, { signal: control.signal });
                                html.addEventListener('mouseleave', cancel, { signal: control.signal });
                            }
                            if (MD) {
                                html.addEventListener('touchend', cancel, { signal: control.signal });
                                html.addEventListener('touchcancel', cancel, { signal: control.signal });
                            }
                            if (PC || SR) {
                                html.addEventListener('keyup', (event: KeyboardEvent) => {
                                    if (event.code === 'Space' || event.code === 'Enter') {
                                        data.active = null;
                                        return;
                                    }

                                    const numberTest = Number(event.code.replace('Digit', '').replace('Numpad', ''));
                                    if (!isNaN(numberTest) && data.active === data.sliderTypes[numberTest - 1]) { data.active = null; }
                                }, { signal: control.signal });
                                html.addEventListener('keydown', (event: KeyboardEvent) => {
                                    const activeType = (document.activeElement as HTMLInputElement)?.type;
                                    if (activeType === 'text' || activeType === 'number' || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) { return; }

                                    const numberTest = Number(event.code.replace('Digit', '').replace('Numpad', ''));
                                    if (!isNaN(numberTest)) {
                                        const type = data.sliderTypes[numberTest - 1];
                                        if (type !== undefined) {
                                            data.active = type;
                                            event.preventDefault();
                                        }
                                    } else {
                                        const string = globalSave.toggles[0] ? event.key.toUpperCase() : event.code.replace('Key', '');
                                        if (string === 'Q') {
                                            quantizeUser();
                                        } else { return; }
                                        event.preventDefault();
                                    }
                                }, { signal: control.signal });
                            }
                        }
                        for (const type of data.sliderTypes) {
                            const onClick = () => { data.active = type; };
                            if (PC) {
                                getId(`${type}Main`).addEventListener('mousedown', onClick);
                            }
                            if (MD) {
                                getId(`${type}Main`).addEventListener('touchstart', onClick);
                            }
                            if (PC || SR) {
                                getId(`${type}Main`).addEventListener('keydown', (event: KeyboardEvent) => {
                                    if (event.code === 'Space' || event.code === 'Enter') { onClick(); }
                                });
                            }
                        }
                        const quantizeUser = (force = null as null | number) => {
                            if (data.foam >= data.requirement[data.quantization] || force !== null) {
                                if (force === null) {
                                    data.quantization--;
                                    if (player.progress.quantum as number > data.quantization) { player.progress.quantum = data.quantization; }
                                    if (data.quantization === -1) { finished = true; }
                                } else { data.quantization = force; }
                                data.foam = 0;
                                data.particles = 0;
                                data.quasiparts = 0;
                                data.gravitons = 0;
                                data.chronons = 0;
                                data.upgradesInfo.totalLevels = 0;
                                for (let i = 0; i < data.upgrades.length; i++) { data.upgrades[i] = 0; }
                                if (replay) { (getId('quantizeInput') as HTMLInputElement).value = `${data.quantization}`; }
                                update1();
                                update2();
                            }
                        };
                        getId('quantize').addEventListener('click', () => quantizeUser());
                        getId('autoVP').addEventListener('click', () => {
                            data.auto[0] = !data.auto[0];
                            getQuery('#autoVP > span.bigWord').textContent = `${data.auto[0] ? 'Disable' : 'Enable'} auto Virtual particles`;
                        });
                        getId('autoQP').addEventListener('click', () => {
                            data.auto[1] = !data.auto[1];
                            getQuery('#autoQP > span.bigWord').textContent = `${data.auto[1] ? 'Disable' : 'Enable'} auto Quasiparticles`;
                        });
                        for (let i = 0; i < data.upgradesInfo.cost.length; i++) {
                            getId(`upgradeQ${i + 1}`).addEventListener('click', () => {
                                const cost = calculate.upgradeCost(i);
                                if (data.foam < cost) { return; }
                                const max = data.upgradesInfo.max[i]();
                                if (data.upgrades[i] >= max) { return; }
                                data.upgradesInfo.totalLevels++;
                                data.foam -= cost;
                                data.upgrades[i]++;
                                if (i === 4 || i === 10 || data.upgrades[i] >= max) { update2(); }
                            });
                        }
                        observers.push(new ResizeObserver(() => {
                            const widths = [0, 0];
                            for (const type of data.sliderTypes) {
                                const width1 = getQuery(`#${type}Main > span`).getBoundingClientRect().width;
                                if (widths[0] < width1) { widths[0] = width1; }
                                const width2 = getQuery(`#${type}Main > span:last-of-type`).getBoundingClientRect().width;
                                if (widths[1] < width2) { widths[1] = width2; }
                            }
                            const htmlStyle = document.documentElement.style;
                            htmlStyle.setProperty('--left-slider-width', `${widths[0]}px`);
                            htmlStyle.setProperty('--right-slider-width', `${widths[1]}px`);
                        }), new ResizeObserver(() => {
                            const target = getId('upgradesQ');
                            target.style.minWidth = `${target.getBoundingClientRect().width}px`;
                        }));
                        observers[0].observe(getId('sliders'));
                        observers[1].observe(getId('upgradesQ'));
                        const update1 = () => {
                            const autoFoam = data.upgrades[8] >= 1;
                            const autoParts = data.upgrades[12] >= 1 && data.auto[0];
                            const autoQuasi = data.upgrades[19] >= 1 && data.auto[1];
                            let totalAutos = autoFoam ? 1 : 0;
                            if (autoParts) { totalAutos++; }
                            if (autoQuasi) { totalAutos++; }
                            getId('quantize').textContent = data.foam >= data.requirement[data.quantization] ? 'Ready to Quantize' : `${format(data.requirement[data.quantization])} Quantum foam`;
                            for (const type of data.sliderTypes) {
                                getQuery(`#${type}Main > span > span`).textContent = format(data[type], { padding: true });
                                let base = calculate[type]();
                                if (data.active === 'chronons') {
                                    if (type === 'chronons') {
                                        base = -totalAutos;
                                    } else if (type === 'gravitons') {
                                        if (data.upgrades[14] < 1) { base = 0; }
                                        base -= totalAutos * calculate.gravitonsUse();
                                    } else { base *= 4 * calculate.gravitonsUse(); }
                                }
                                if (type === 'foam') {
                                    if (data.active === 'foam' && data.gravitons > 0) { base *= 4 * calculate.gravitonsUse(); }
                                    if (autoParts || data.active === 'particles') {
                                        if (!autoFoam) { base = 0; }
                                        let gain = calculate.particles(); //Due to weirdness this needs to be divided by 1 / timeSinceLastTick
                                        if (data.active === 'chronons' || (data.active === 'particles' && data.gravitons > 0)) { gain *= 4 * calculate.gravitonsUse(); }
                                        base -= gain * ((gain / 100 + data.particles - 0.5) * calculate.particlesScaling() + 1);
                                    }
                                } else if (type === 'particles') {
                                    if (data.active === 'particles' && data.gravitons > 0) { base *= 4 * calculate.gravitonsUse(); }
                                    if (autoQuasi || data.active === 'quasiparts') {
                                        if (!autoParts) { base = 0; }
                                        let gain = calculate.quasiparts();
                                        if (data.active === 'chronons' || (data.active === 'quasiparts' && data.gravitons > 0)) { gain *= 4 * calculate.gravitonsUse(); }
                                        base -= gain * ((gain / 100 + data.quasiparts - 0.5) * calculate.quasipartsScaling() + 1);
                                    }
                                } else if (type === 'quasiparts') {
                                    if (data.active === 'quasiparts' && data.gravitons > 0) { base *= 4 * calculate.gravitonsUse(); }
                                } else if (type === 'gravitons') {
                                    if (data.active === 'foam' || data.active === 'particles' || data.active === 'quasiparts') {
                                        if (data.upgrades[14] < 1) { base = 0; }
                                        base -= calculate.gravitonsUse();
                                    }
                                }
                                getQuery(`#${type}Main > span:last-of-type`).textContent = format(base, { type: 'income' });
                                const button = getQuery(`#${type}Main > span:nth-of-type(2)`);
                                const next = `var(--${data.active === type ? 'green' : 'red'}-text)`;
                                if (button.style.color !== next) { button.style.color = next; }
                            }
                            for (let i = 0; i < data.upgradesInfo.cost.length; i++) {
                                getQuery(`#upgradeQ${i + 1} > span:last-of-type`).textContent = `${format(calculate.upgradeCost(i))} Quantum foam`;
                            }
                        };
                        const update2 = () => {
                            const quantization = data.quantization;
                            getId('quantizeMain').style.display = quantization >= 0 ? '' : 'none';
                            getId('sliders').style.display = quantization > 0 ? '' : 'none';
                            getId('particlesMain').style.display = quantization > 4 ? '' : 'none';
                            getId('quasipartsMain').style.display = quantization > 8 ? '' : 'none';
                            getId('gravitonsMain').style.display = quantization > 6 ? '' : 'none';
                            getId('chrononsMain').style.display = quantization > 10 ? '' : 'none';
                            getId('autoVP').style.display = data.upgrades[12] >= 1 ? '' : 'none';
                            getId('autoQP').style.display = data.upgrades[19] >= 1 ? '' : 'none';
                            getId('upgradesQ').style.display = quantization > 2 ? '' : 'none';
                            for (let i = 0; i < data.upgradesInfo.max.length; i++) {
                                getId(`upgradeQ${i + 1}`).style.display = data.upgradesInfo.max[i]() > data.upgrades[i] ? '' : 'none';
                            }
                        };
                        const calculate = {
                            foam: (): number => {
                                let base = data.quantization;
                                if (data.upgrades[15] >= 1) {
                                    base *= data.particles / 4 + 1;
                                } else { base += data.particles / 4; }
                                if (data.upgrades[3] >= 1) { base *= data.upgradesInfo.totalLevels / 10 + 1; }
                                if (data.upgrades[21] >= 1) { base *= data.quasiparts / 4 + 1; }
                                return base * (1.1 ** data.upgrades[0]) * (1.2 ** data.upgrades[1]) * (1.3 ** data.upgrades[2]);
                            },
                            particles: (): number => {
                                let base = Math.max(data.quantization - 4, 0);
                                if (data.upgrades[20] >= 1) {
                                    base *= data.quasiparts / 4 + 1;
                                } else { base += data.quasiparts / 4; }
                                if (data.upgrades[11] >= 1) { base *= data.upgradesInfo.totalLevels / 10 + 1; }
                                return base * (1.2 ** data.upgrades[5]) * (1.4 ** data.upgrades[6]);
                            },
                            particlesScaling: (): number => {
                                let base = 5 / data.quantization / (1.4 ** data.upgrades[7]);
                                if (data.upgrades[13] >= 1) {
                                    base /= data.upgradesInfo.totalLevels / 10 + 1;
                                }
                                return base;
                            },
                            quasiparts: (): number => Math.max(data.quantization - 8, 0) * (1.3 ** data.upgrades[16]) * (1.5 ** data.upgrades[17]),
                            quasipartsScaling: (): number => 5 / (data.quantization - 4),
                            gravitons: (): number => Math.max(data.quantization - 6, 0) * (1.5 ** data.upgrades[9]),
                            gravitonsUse: (): number => Math.max(data.quantization - 6, 0) / 2 * (1.3 ** data.upgrades[9]) * (1.5 ** data.upgrades[18]),
                            chronons: (): number => data.quantization >= 11 ? Math.max(data.quantization - 7, 0) / 4 : 0,
                            chrononsMax: (): number => (data.quantization - 6) * 2,
                            /** Automatically adds/substructs resources */
                            resourceGain: (type: 'particles' | 'quasiparts', uses: 'foam' | 'particles', time: number) => {
                                const gain = calculate[type]();
                                const scaling = calculate[`${type}Scaling`]();
                                const simplify = 1 + data[type] * scaling - scaling / 2;
                                const maxGain = Math.min(((simplify ** 2 + 2 * scaling * data[uses]) ** 0.5 - simplify) / scaling, time * gain);
                                if (maxGain > 0) {
                                    data[uses] -= maxGain * (maxGain * scaling / 2 + simplify);
                                    data[type] += maxGain;
                                    if (data.active === type && data.gravitons > 0) {
                                        const rate = calculate.gravitonsUse();
                                        const improved = gain * (4 * rate - 1);
                                        const simplify = 1 + data[type] * scaling - scaling / 2;
                                        const maxGain = Math.min(((simplify ** 2 + 2 * scaling * data[uses]) ** 0.5 - simplify) / scaling, Math.min(data.gravitons / rate, time) * improved);
                                        if (maxGain > 0) {
                                            data[uses] -= maxGain * (maxGain * scaling / 2 + simplify);
                                            data[type] += maxGain;
                                            data.gravitons -= maxGain * rate / improved;
                                            if (data.gravitons <= 1e-4) { data.gravitons = 0; }
                                        }
                                    }
                                    if (data[uses] <= 1e-4) { data[uses] = 0; } //Makes numbers more pretty (yes, really)
                                }
                            },
                            upgradeCost: (which: number): number => data.upgradesInfo.cost[which] * data.upgradesInfo.scaling[which] ** data.upgrades[which]
                        };
                        const mainInterval = (warp = false) => {
                            if (!warp) {
                                const currentTime = Date.now();
                                data.offline += currentTime - data.lastTick;
                                data.lastTick = currentTime;
                                if (data.offline < 20) { return; }
                                if (data.offline > 6e4) { data.offline = 6e4; }
                            }
                            data.offline -= 20;
                            let passedTime = 0.02;
                            const autoFoam = data.upgrades[8] >= 1;
                            const autoParts = data.upgrades[12] >= 1 && data.auto[0];
                            const autoQuasi = data.upgrades[19] >= 1 && data.auto[1];
                            if (data.active !== null && !document.hasFocus()) { data.active = null; }
                            if (data.upgrades[14] >= 1 || data.active === 'gravitons') { data.gravitons += passedTime * calculate.gravitons(); }
                            if (data.active === 'chronons') {
                                let totalAutos = autoFoam ? 1 : 0;
                                if (autoParts) { totalAutos++; }
                                if (autoQuasi) { totalAutos++; }

                                const rate = calculate.gravitonsUse();
                                const remains = Math.min(data.gravitons / (rate * totalAutos), data.chronons / totalAutos, passedTime);
                                if (totalAutos !== 0 && remains > 0) {
                                    data.chronons -= remains * totalAutos;
                                    data.gravitons -= remains * rate * totalAutos;
                                    passedTime += remains * (4 * rate - 1);
                                    if (data.chronons <= 1e-4) { data.chronons = 0; }
                                    if (data.gravitons <= 1e-4) { data.gravitons = 0; }
                                }
                            } else { data.chronons = Math.min(data.chronons + passedTime * calculate.chronons(), calculate.chrononsMax()); }
                            if (autoFoam || data.active === 'foam') {
                                const gain = calculate.foam();
                                data.foam += passedTime * gain;
                                if (data.active === 'foam' && data.gravitons > 0) {
                                    const rate = calculate.gravitonsUse();
                                    const remains = Math.min(data.gravitons / rate, passedTime);
                                    data.foam += remains * gain * (4 * rate - 1);
                                    data.gravitons -= remains * rate;
                                    if (data.gravitons <= 1e-4) { data.gravitons = 0; }
                                }
                            }
                            if (autoParts || data.active === 'particles') { calculate.resourceGain('particles', 'foam', passedTime); }
                            if (autoQuasi || data.active === 'quasiparts') { calculate.resourceGain('quasiparts', 'particles', passedTime); }
                            if (data.offline > 20) { mainInterval(true); }
                        };
                        intervalsID[0] = setInterval(mainInterval, 20);
                        intervalsID[1] = setInterval(update1, globalSave.intervals.numbers);
                        update1();
                        update2();
                    }, { once: true });
                }, continuation ? 6_000 : 120_000); //Adds reset button
            }, continuation ? 2_000 : 30_000); //Changes theme
        }, continuation ? 2_000 : 4_000)]; //Makes button visible
    }, continuation ? 0 : 6_000); //Adds exit button
};

export const MDStrangenessPage = (stageIndex: number | null) => {
    if (stageIndex === null) {
        for (let s = 1; s < 6; s++) {
            if (s === 5 || player.progress.main >= s + 10) { getId(`strangenessSection${s}`).style.display = ''; }
        }
        global.debug.MDStrangePage = stageIndex;
        visualUpdate(); //Shows/hides 5th and 6th
        return;
    } else if (global.debug.MDStrangePage === null) {
        for (let s = 1; s <= 6; s++) { getId(`strangenessSection${s}`).style.display = 'none'; }
    } else { getId(`strangenessSection${global.debug.MDStrangePage}`).style.display = 'none'; }
    getId(`strangenessSection${stageIndex}`).style.display = '';
    global.debug.MDStrangePage = stageIndex;
};

export const checkProgress = () => {
    const index = player.inflation.vacuum ? 0 : 1;
    for (let i = player.progress.element[index] + 1; i < global.elementsInfo.cost.length; i++) {
        if (player.elements[i] === 0) { break; }
        player.progress.element[index] = i;
    }

    const progress = player.progress.main;
    if (progress === 25 || global.offline.active) { return; }
    if (global.versesInfo.types > 1 || player.verses[1].total >= 1) { return progressUp(25, 13); }
    if (progress === 24) { return; }
    if (player.inflation.ends[1] >= 1) { return progressUp(24); }
    if (progress === 23) { return; }
    if (player.darkness.energy >= 1000) { return progressUp(23, 12); }
    if (progress === 22) { return; }
    if (player.verses[0].true[0] >= 5) { return progressUp(22, 11); }
    if (progress === 21) { return; }
    if (player.cosmon[1].total > 0) { return progressUp(21); }
    if (progress === 20) { return; }
    if (player.inflation.vacuum) {
        if (player.verses[0].total >= 1) { return progressUp(20, 10); }
        if (progress === 18) { return; }
        if (player.merge.resets >= 1) { return progressUp(18, 8); }
        if (progress === 17) { return; }
        if (player.strange[0].total > 0) { return progressUp(17, 7); }
        if (progress === 16) { return; }
        if (player.stage.current >= 5) { return progressUp(16); }
        if (progress === 15) { return; }
        progressUp(15, 6);
    } else if (progress < 19) {
        if (player.verses[0].total >= 1) { return progressUp(19, 9); }
        if (progress === 14) { return; }
        if (player.stage.resets >= 7) { return progressUp(14); }
        if (progress === 13) { return; }
        if (player.stage.resets >= 6) { return progressUp(13); }
        if (progress === 12) { return; }
        if (player.stage.resets >= 5) { return progressUp(12); }
        if (progress === 11) { return; }
        if (player.strange[0].total > 0) { return progressUp(11); }
        if (progress === 10) { return; }
        if (player.stage.active >= 5) { return progressUp(10, 5); }
        if (progress === 9) { return; }
        if (player.stage.current >= 5) { return progressUp(9); }
        if (progress === 8) { return; }
        if (player.collapse.stars[1] >= 1) { return progressUp(8, 4); }
        if (progress === 7) { return; }
        if (player.stage.current >= 4) { return progressUp(7); }
        if (progress === 6) { return; }
        if (player.buildings[3][0].current.moreOrEqual(5e29)) { return progressUp(6, 3); }
        if (progress === 5) { return; }
        if (player.stage.current >= 3) { return progressUp(5); }
        if (progress === 4) { return; }
        if (assignResetInformation.newClouds() + player.vaporization.clouds > 1e4) { return progressUp(4, 2); }
        if (progress === 3) { return; }
        if (player.stage.current >= 2) { return progressUp(3); }
        if (progress === 2) { return; }
        if (player.upgrades[1][9] === 1) { return progressUp(2, 1); }
        if (progress === 1) { return; }
        if (player.buildings[1][1].true >= 12) { progressUp(1); }
    }
};
const progressUp = (newValue: number, event = null as null | number) => {
    const old = player.progress.main;
    player.progress.main = newValue;
    if (event !== null) { playEvent(event, false); }
    if (old < 6 && newValue >= 6) {
        assignResetInformation.maxRank();
        global.debug.rankUpdated = null;
    }
    visualProgressUnlocks();
    if (global.tabs.current === 'stage') {
        if (old < 15 && newValue >= 15) { switchTab(); }
    } else if (global.tabs.current === 'strangeness') {
        if (old < 20 && newValue >= 20) { switchTab(); }
    } else if (global.tabs.current === 'settings') {
        if (old < 17 && (newValue >= 17 || (old < 11 && newValue >= 11))) { switchTab(); }
    }
    if (old < 25 && (newValue >= 25 || (old < 17 && (newValue >= 18 || (old < 10 && (newValue >= 10 || old < 1)))))) {
        stageUpdate(old < 1);
    } else if (old === 17) {
        setTimeout(() => {
            setActiveStage(6, player.stage.active);
            stageUpdate();
        });
    }
    if (globalSave.developerMode) { Notify(`Game progress had increased to ${newValue}`); }
};

export const replayEvent = async() => {
    const progress = player.progress.main;
    const last = progress >= 25 ? 13 :
        progress >= 23 ? 12 :
        progress >= 22 ? 11 :
        progress >= 20 ? 10 :
        progress >= 19 ? 9 :
        progress >= 18 ? 8 :
        progress >= 17 ? 7 :
        progress >= 15 ? 6 :
        progress >= 10 ? 5 :
        progress >= 8 ? 4 :
        progress >= 6 ? 3 :
        progress >= 4 ? 2 :
        progress >= 2 ? 1 : 0;
    if (last < 1) { return void Alert('There are no unlocked events'); }

    let text = 'Which event do you want to see again?\nEvent 1: Stage reset';
    if (last >= 2) { text += '\nEvent 2: Clouds softcap'; }
    if (last >= 3) { text += '\nEvent 3: New Rank'; }
    if (last >= 4) { text += '\nEvent 4: New Elements'; }
    if (last >= 5) { text += '\nEvent 5: Intergalactic'; }
    if (last >= 6) { text += '\nEvent 6: True Vacuum'; }
    if (last >= 7) { text += '\nEvent 7: Void unlocked'; }
    if (last >= 8) { text += '\nEvent 8: First Merge'; }
    if (last >= 9) { text += '\nEvent 9: Inflation'; }
    if (last >= 10) { text += '\nEvent 10: Universal End'; }
    if (last >= 11) { text += '\nEvent 11: Stability unlocked'; }
    if (last >= 12) { text += '\nEvent 12: Better End'; }
    if (last >= 13) { text += '\nEvent 13: Multiverse'; }

    const event = Number(await Prompt(text, `${last}`));
    if (event <= 0 || !isFinite(event)) { return; }
    if (event > last) { return void Alert('That event is not unlocked'); }
    playEvent(event);
};

/** Sets player.event to true if replay is false */
const playEvent = (event: number, replay = true) => {
    let text = `Event ${event} doesn't exist`;
    if (event === 1) {
        text = 'A new reset tier has been unlocked. It will allow the creation of higher tier Structures, but for the price of everything else.';
    } else if (event === 2) {
        text = `Cloud density is too high... Any new Clouds past ${format(1e4)} will be weaker due to the softcap.`;
    } else if (event === 3) {
        text = 'Cannot gain any more Mass with the current Rank. A new one has been unlocked, but reaching it will softcap the Mass production.';
    } else if (event === 4) {
        text = 'That last explosion not only created the first Neutron stars, but also unlocked new Elements through Supernova nucleosynthesis.';
    } else if (event === 5) {
        text = "There are no Structures in Intergalactic yet, but knowledge for their creation can be found within the previous Stages. Stage resets and exports will now award Strange quarks, and '[26] Iron' will improve Stage reset reward based on total produced Stardust.\n(Intergalactic Stars are combined Interstellar Stars. Export rewards are based on highest reset value, that stored value will decrease by claimed amount)";
    } else if (event === 6) {
        text = 'As Galaxies began to Merge, their combined Gravity pushed Vacuum out of its local minimum into a more stable global minimum. New forces and Structures are expected within this new and true Vacuum state.';
    } else if (event === 7) {
        text = "With Vacuum decaying, the remaining matter had rearranged itself, which had lead to the formation of the very first Challenge ‒ 'Void'. Check it out in the Advanced subtab.\n(There is no reason to stay inside Challenges past time limit)";
    } else if (event === 8) {
        text = "As Galaxies began to Merge, their combined Gravity started forming an even bigger Structure ‒ 'Universe'. Will need to maximize Galaxies before every Merge to get enough Score to create it.\n(Merge reset can only be done a limited amount of times per Stage reset)";
    } else if (event === 9) {
        text = "Now that current Universe is finished, it's time to Inflate a new one and so to unlock the Inflation tab.\n(Universes only use specialized hotkeys. Also 'Nucleosynthesis' now unlocks more Elements based on self-made Universes)";
    } else if (event === 10) {
        text = "Unlocked ability to End current Universes through basic End reset ‒ 'Big Crunch', also unlocked harder version of Void ‒ 'Supervoid' which is immune to End resets.\n(Base for End resets reward is increased by +1 while inside true Vacuum)";
    } else if (event === 11) {
        text = "After so many Universe resets, false Vacuum had became at the same time more and less stable, this had unlocked a new Challenge ‒ 'Vacuum stability'.\n(Also improved 'Strange gain' Inflation)";
    } else if (event === 12) {
        text = `${format(1000)} ${global.april.dark} energy allows to do a more advanced End reset ‒ 'Big Rip', this one increases rewards base by +1 per bonus Universe.\n(Doing it for the first time will also unlock new Inflation that helps with creation of new types of self-made Universes)`;
    } else if (event === 13) {
        text = "Unlocked a new Verse ‒ 'Multiverse' and also another row of Inflations ‒ Tachyon. Creating Multiverse forces Big crunch, while keeping current non-self-made Universes.\n(Multiverses are not immune to End resets and do not produce anything inside Challenges)";
    }
    if (!replay) {
        text += "\n\n(Can be viewed again with 'Events' button in Settings tab)";
        if (specialHTML.alert[0] !== null) { return Notify(`Wasn't able to show event ${event}, event text:\n${text}`); }
    }
    return void Alert(text);
};

const buildBigWindow = (subWindow: string): null | HTMLElement => {
    if (getId('closeBigWindow', true) === null) {
        getId('bigWindow').innerHTML = '<article role="dialog" aria-modal="false"><button type="button" id="closeBigWindow">Close</button></article>';
        specialHTML.styleSheet.textContent += ` #bigWindow > article { display: flex; flex-direction: column; align-items: center; width: 38rem; max-width: 80vw; height: 42rem; max-height: 90vh; background-color: var(--window-color); border: 3px solid var(--window-border); border-radius: 12px; padding: 1em 1em 0.8em; row-gap: 1em; }
            #bigWindow > article > button { flex-shrink: 0; border-radius: 4px; width: 6em; font-size: 0.92em; }
            #bigWindow > article > div { width: 100%; height: 100%; overflow-y: auto; overscroll-behavior-y: none; }`;
    }

    if (getId(subWindow, true) !== null) { return null; }
    const mainHTML = document.createElement('div');
    getQuery('#bigWindow > article').prepend(mainHTML);
    mainHTML.id = subWindow;
    return mainHTML;
};
const addCloseEvents = (sectionHTML: HTMLElement, firstTargetHTML = getId('closeBigWindow')) => {
    const body = document.documentElement;
    const closeButton = getId('closeBigWindow');
    const windowHMTL = getId('bigWindow');
    const control = new AbortController();
    const oldFocus = document.activeElement as HTMLElement | null;
    const close = () => {
        control.abort();
        specialHTML.bigWindow = null;
        windowHMTL.style.display = 'none';
        sectionHTML.style.display = 'none';
        oldFocus?.focus();
    };
    closeButton.addEventListener('click', close, { signal: control.signal });
    body.addEventListener('keydown', (event: KeyboardEvent) => {
        const shift = detectShift(event);
        if (specialHTML.alert[0] !== null || shift === null) { return; }
        const code = event.code;
        if (code === 'Escape') {
            if (shift || global.hotkeys.disabled) { return; } //If hotkeys are disabled, then we are currently changing hotkey
            close();
        } else if (code === 'Enter' || code === 'Space') {
            const active = document.activeElement;
            if (active !== closeButton && active !== document.body) { return; }
            close();
        } else { return; }
        event.preventDefault();
    }, { signal: control.signal });
    sectionHTML.style.display = '';
    windowHMTL.style.display = '';
    firstTargetHTML.focus();
};

export const openVersionInfo = () => {
    if (specialHTML.bigWindow !== null) { return; }
    const mainHTML = buildBigWindow('versionHTML');
    if (mainHTML !== null) {
        mainHTML.innerHTML = `<h5><span class="bigWord">Last update:</span> <span id="versionLast" class="whiteText">${global.lastUpdate === 0 ? 'failed to fetch' : new Date(global.lastUpdate).toLocaleString()}</span> <button type="button" id="versionCheck" class="hollowButton">Check</button></h5>
        <h6>v0.3.0</h6><p>-New content (Multiverse)\n- Rebalances in later parts of game\n- Improved global resources tracker\n- Added default loadout\n- Added save slots\n\n- Added ability to insert data into URL\n<a href="https://docs.google.com/document/d/1gCskWPNxLX08npSHQW8u86VvXNhXzNchCdJ9Pec8Rvk/edit?usp=sharing" target="_blank" rel="noopener noreferrer">Full changelog</a></p>
        <h6>v0.2.8 | v0.2.9</h6><p>- Abyss full rebalance and End reset rework\n- Auto Stage now has different modes\n- Max export rewards is now 12 hours\n\n- Minor balancing and new content for Abyss\n<a href="https://docs.google.com/document/d/1HsAhoa31UsRFGK3BULeXMKHN9exUIIQ_UveKwj2EuMY/edit?usp=sharing" target="_blank" rel="noopener noreferrer">Full changelog</a></p>
        <h6>v0.2.7</h6><p>- Small speed up to Universes\n- Stage resets now save peak Strange quarks</p>
        <h6>v0.2.6</h6><p>- New content (End)\n- Mobile shorcuts are now available outside of related support\n- Ability to change number hotkeys and use numbers for other hotkeys\n- Create all Upgrades button\n- Improved hover text\n\n- Added hotkeys for toggling autos\n<a href="https://docs.google.com/document/d/1IvO79XV49t_3zm6s4YE-ItU-TahYDbZIWhVAPzqjBUM/edit?usp=sharing" target="_blank" rel="noopener noreferrer">Full changelog</a></p>
        <h6>v0.2.5</h6><p>- Abyss rework\n- New (second) Challenge\n- Global footer stats\n- Small visual improvements\n- Improved swiping hotkeys for Phones\n<a href="https://docs.google.com/document/d/1O8Zz1f7Ez2HsfTVAxG_V2t9-yC77-mJuEru15HeDy0U/edit?usp=sharing" target="_blank" rel="noopener noreferrer">Full changelog</a></p>
        <h6>v0.2.3 | v0.2.4</h6><p>- Supervoid rework\n- Abyss small rebalance\n\n- Offline ticks are now as effective as Online\n- Inflation loadouts\n\n- Minor Strangeness rebalance\n<a href="https://docs.google.com/document/d/1oFlo82k9H11nQ9R7YvcTSZaz9c-Nj-N5b38gNmIvDO0/edit?usp=sharing" target="_blank" rel="noopener noreferrer">Full changelog</a></p>
        <h6>v0.2.2</h6><p>- New content (Supervoid)\n- Challenges now reload save file on exit\n<a href="https://docs.google.com/document/d/1x8zHjxB6mPQGwpZT3DV_bAyatFIB3SOlxp9TvzbrUds/edit?usp=sharing" target="_blank" rel="noopener noreferrer">Full changelog</a></p>
        <h6>v0.2.1</h6><p>- New content (Abyss)\n- Full game rebalance\n- Custom hotkeys\n- Updated supports\n<a href="https://docs.google.com/document/d/1o6rk6mG-fCG7Xi1BpA4w4g_5_h9A87wrCv7bODweBWA/edit?usp=sharing" target="_blank" rel="noopener noreferrer">Full changelog</a></p>
        <h6>v0.2.0</h6><p>- Reworked balance for all Stages past first reset cycle\n- Most of settings are now saved separate from save file\n- Some more work on Mobile device support\n<a href="https://docs.google.com/document/d/1Kwy-NhKUx3cnfv04I5wwbr-WKyg3yZAZ4t-GA2AAm0k/edit?usp=sharing" target="_blank" rel="noopener noreferrer">Full changelog</a></p>
        <h6>v0.1.8 | v0.1.9</h6><p>- True Vacuum small balance changes\n- Upgrades and Researches merged\n- Copy to the clipboard, load from string save file options\n\n- More true Vacuum balance\n- Reworked time related formats\n- Offline time reworked\n<a href="https://docs.google.com/document/d/1_xylzRuG3Dzrbe5ojYWH8uNwhOimqtFoiDPUsAz6drM/edit?usp=sharing" target="_blank" rel="noopener noreferrer">Full changelog</a></p>
        <h6>v0.1.6 | v0.1.7</h6><p>- Massive rebalance and reworks for all Stages\n\n- New content (Void)\n- Further balance changes\n<a href="https://docs.google.com/document/d/1f0M6vn0xhnf62MOnAcJaZLNr39IS0tsaGE4p0aI16ho/edit?usp=sharing" target="_blank" rel="noopener noreferrer">Full changelog</a></p>
        <h6>v0.1.5</h6><p>- True Vacuum minor balance\n- Images no longer unload\n- Screen reader support reworked</p>
        <h6>v0.1.4</h6><p>- Custom scrolls\n- Notifications</p>
        <h6>v0.1.3</h6><p>- True Vacuum balance changes\n- Submerged Stage minor balance\n- Replay event button\n\n- History for Stage resets</p>
        <h6>v0.1.2</h6><p>- New content (Vacuum)\n- Version window\n- Permanently removed text movement</p>
        <h6>v0.1.1</h6><p>- More balance changes for late game</p>
        <h6>v0.1.0</h6><p>- New content (Intergalactic)\n- Balance changes for late game</p>
        <h6>v0.0.9</h6><p>- New content (Milestones)\n- More Interstellar and late game balance</p>
        <h6>v0.0.8</h6><p>- Minor speed up to all Stages past Microworld</p>
        <h6>v0.0.7</h6><p>- New content (Strangeness)\n- Microworld Stage rework\n\n- Stats for the Save file name</p>
        <h6>v0.0.6</h6><p>- Added hotkeys list\n\n- Option to remove text movement\n- Ability to rename the save file</p>
        <h6>v0.0.5</h6><p>- New content (Interstellar)\n- Basic loading screen\n\n- Added hotkeys</p>
        <h6>v0.0.4</h6><p>- Speed up to all Stages\n- Basic events\n\n- Added numbers format</p>
        <h6>v0.0.3</h6><p>- New content (Accretion)\n- Submerged Stage extended</p>
        <h6>v0.0.2</h6><p>- Stats subtab</p>
        <h6>v0.0.1</h6><p>- Submerged Stage rework\n\n- Mobile device support</p>
        <h6>v0.0.0</h6><p>- First published version\n\n- Submerged Stage placeholder</p>`;
        specialHTML.styleSheet.textContent += ` #versionHTML h6 { font-size: 1.18em; }
            #versionHTML h5 { margin-bottom: 1.2em; }
            #versionCheck { height: 1.85em; border-radius: 4px; padding: 0 0.4em; }
            #versionHTML p { line-height: 1.3em; white-space: pre-line; color: var(--white-text); margin-top: 0.2em; margin-bottom: 1.4em; }
            #versionHTML p:last-of-type { margin-bottom: 0; }`;
        const checkBtn = getId('versionCheck');
        const checkFunc = async() => {
            checkBtn.textContent = 'Checking...';
            const result = await fetch('./last_build.txt', { cache: 'no-store' });
            let newValue = 0;
            if (result.ok) { newValue = Number(await result.text()); }
            if (newValue !== 0 && !isNaN(newValue)) {
                if (global.lastUpdate === 0) {
                    global.lastUpdate = newValue;
                    getId('versionLast').textContent = new Date(newValue).toLocaleString();
                } else if (global.lastUpdate !== newValue) {
                    getId('versionLast').textContent = `${new Date(global.lastUpdate).toLocaleString()} (outdated)`;
                    Notify(`More recent version (${new Date(newValue).toLocaleString()}) is available`);
                }
                checkBtn.textContent = 'Finished';
            } else { checkBtn.textContent = 'Failed'; }
            setTimeout(() => {
                checkBtn.addEventListener('click', checkFunc, { once: true });
                checkBtn.textContent = 'Check';
            }, 3000);
        };
        checkBtn.addEventListener('click', checkFunc, { once: true });
    }

    specialHTML.bigWindow = 'version';
    addCloseEvents(getId('versionHTML'), getId('versionCheck'));
    getQuery('#bigWindow > article').ariaLabel = 'Versions menu';
};

export const openHotkeys = () => {
    if (specialHTML.bigWindow !== null) { return; }
    const mainHTML = buildBigWindow('hotkeysHTML');
    if (mainHTML !== null) {
        mainHTML.innerHTML = `<h3 id="hotkeysMessage" class="bigWord" aria-live="assertive">Highlighted hotkeys can be modified</h3>
        ${globalSave.MDSettings[0] ? `<p>Left or Right swipe ‒ <span class="whiteText">change current tab</span></p>
        <p>Diagonal Down or Up swipe ‒ <span class="whiteText">change current subtab</span></p>
        <p id="stageSwipe">Long Left or Right swipe ‒ <span class="whiteText">change current active Stage</span></p>` : ''}
        <label id="tabRightHotkey"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">change tab to the next one</span></label>
        <label id="tabLeftHotkey"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">change tab to the previous one</span></label>
        <label id="subtabUpHotkey"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">change subtab to the next one</span></label>
        <label id="subtabDownHotkey"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">change subtab to the previous one</span></label>
        <label id="stageRightHotkey"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">change active Stage to the next one</span></label>
        <label id="stageLeftHotkey"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">change active Stage to the previous one</span></label>
        <label id="makeStructureHotkey"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">make a Structure</span></label>
        <p id="makeAllHotkey"><span></span> <span class="whiteText">or</span> <label><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">make all Structures</span></label></p>
        <label id="enterChallengeHotkey"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">enter or exit Challenge</span></label>
        <p id="exitChallengeHotkey"><span></span> <span class="whiteText">or</span> <label><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">exit out of the current Challenge</span></label></p>
        <div>
            <label id="createAllHotkey"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Upgrades</span></label>
            <label id="strangenessHotkey" class="greenText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Strangeness</span></label>
            <label id="loadoutIHotkey" class="greenText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Loadout</span></label>
            <label id="dischargeHotkey" class="orangeText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Discharge</span></label>
            <label id="vaporizationHotkey" class="blueText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Vaporization</span></label>
            <label id="rankHotkey" class="darkorchidText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Rank</span></label>
            <label id="collapseHotkey" class="orchidText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Collapse</span></label>
            <label id="galaxyHotkey" class="grayText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Galaxy</span></label>
            <label id="mergeHotkey" class="darkvioletText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Merge</span></label>
            <label id="nucleationHotkey" class="orangeText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Nucleation</span></label>
            <label id="stageHotkey" class="stageText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Stage</span></label>
            <label id="universeHotkey" class="darkvioletText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Universe</span></label>
            <label id="multiverseHotkey" class="darkvioletText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Multiverse</span></label>
            <label id="endHotkey" class="redText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">End</span></label>
            <label id="warpHotkey" class="blueText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Warp</span></label>
            <label id="pauseHotkey" class="grayText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">pause</span></label>
        </div>
        <p>Enter <span class="whiteText">or</span> Space ‒ <span class="whiteText">click selected HTML Element or confirm Alert</span></p>
        <p>Escape ‒ <span class="whiteText">cancel changing the hotkey, close Alert or Notification</span></p>
        <p>Tab <span class="whiteText">and</span> Shift Tab ‒ <span class="whiteText">select another HTML Element</span></p>
        <p id="autoTogglesHeader" class="bigWord">Auto toggles</p>
        <label id="toggleStructureHotkey"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">toggle auto Structure</span></label>
        <p id="toggleAllHotkey"><span></span> <span class="whiteText">or</span> <label><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">toggle all auto Structures</span></label></p>
        <div>
            <label id="toggleUpgradesHotkey"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Upgrades</span></label>
            <label id="toggleStrangenessHotkey" class="greenText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Strangeness</span></label>
            <label id="toggleDischargeHotkey" class="orangeText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Discharge</span></label>
            <label id="toggleVaporizationHotkey" class="blueText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Vaporization</span></label>
            <label id="toggleRankHotkey" class="darkorchidText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Rank</span></label>
            <label id="toggleCollapseHotkey" class="orchidText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Collapse</span></label>
            <label id="toggleMergeHotkey" class="darkvioletText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Merge</span></label>
            <label id="toggleNucleationHotkey" class="orangeText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Nucleation</span></label>
            <label id="toggleStageHotkey" class="stageText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Stage</span></label>
            <label id="supervoidHotkey" class="darkvioletText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Void type</span></label>
            <label id="toggleUniverseHotkey" class="darkvioletText"><button type="button" class="selectBtn"></button> ‒ <span class="whiteText">Universe</span></label>
        </div>
        <p>Holding Enter on last selected button will repeatedly press it, also works with Mouse and Touch events on some buttons</p>
        <p>Shift clicking the hotkey will set it to the default value or remove it</p>
        <p class="redText">Numlock being ON will break Shift on Numpad hotkeys</p>
        <label id="hotkeysLabel11">Combine Numbers and Numpad hotkeys </label>
        <label id="hotkeysLabel0" class="hasTitle" data-title="Turn ON, if using non-QWERTY layout keyboard">Language dependant hotkeys </label>
        <button type="button" id="restoreHotkeys" class="selectBtn">Restore default hotkeys values</button>`;
        const toggle1 = getId('globalToggle0');
        const toggleLabel1 = getId('hotkeysLabel0');
        toggleLabel1.addEventListener('mouseenter', showHoverTitle);
        toggleLabel1.append(toggle1);
        toggle1.style.display = '';
        const toggle2 = getId('globalToggle11');
        getId('hotkeysLabel11').append(toggle2);
        toggle2.style.display = '';
        specialHTML.styleSheet.textContent += ` #hotkeysHTML { display: flex; flex-direction: column; align-items: center; row-gap: 0.2em; }
            #hotkeysHTML > div { display: grid; grid-template-columns: 1fr 1fr 1fr; width: 100%; gap: 0.3em; }
            #hotkeysHTML > div label { justify-self: center; width: max-content; }`;

        const changeHotkey = async(number: boolean): Promise<string | null> => {
            return await new Promise((resolve) => {
                getId('hotkeysMessage').textContent = 'Awaiting new value for the hotkey';
                const body = document.documentElement;
                const control = new AbortController();
                const finish = (keyboard = true) => {
                    control.abort();
                    if (keyboard) {
                        body.addEventListener('keyup', () => { global.hotkeys.disabled = false; }, { once: true });
                    } else { global.hotkeys.disabled = false; }
                    resolve(result);
                };
                global.hotkeys.disabled = true;
                let result: null | string = null;
                body.addEventListener('keydown', async(event: KeyboardEvent) => {
                    const { key, code } = event;
                    if (code === 'Tab' || code === 'Enter' || code === 'Space') { return; }
                    event.preventDefault();
                    if (code === 'Escape') { return finish(); }
                    if (key === 'Control' || key === 'Shift' || key === 'Alt') { return; }
                    if (key === 'Meta' || event.metaKey) {
                        getId('hotkeysMessage').textContent = "Meta isn't allowed";
                        return;
                    }
                    let prefix = event.ctrlKey ? 'Ctrl ' : '';
                    if (event.shiftKey) { prefix += 'Shift '; }
                    if (event.altKey) { prefix += 'Alt '; }
                    if (number) {
                        if (code.includes('Digit') || code.includes('Numpad')) {
                            result = `${prefix}${code.includes('Numpad') ? 'Numpad' : 'Numbers'}`;
                        } else {
                            getId('hotkeysMessage').textContent = 'Only numbers can be used here';
                            return;
                        }
                    } else {
                        if (code.includes('Digit') || code.includes('Numpad')) {
                            result = `${prefix}${code.replace('Digit', '').replace('Numpad', 'Num ')}`;
                        } else {
                            result = key.length === 1 ? (globalSave.toggles[0] ? key.toUpperCase() : code.replace('Key', '')) :
                                (globalSave.toggles[0] ? key : code).replaceAll(/([A-Z]+)/g, ' $1').trimStart();
                            result = result !== '' ? `${prefix}${result}` : null;
                        }
                    }
                    finish();
                }, { signal: control.signal });
                body.addEventListener('click', () => { finish(false); }, { signal: control.signal, capture: true });
            });
        };
        for (const key of hotkeys.main) {
            const button = getQuery(`#${key}Hotkey button`);
            button.textContent = globalSave.hotkeys[globalSave.toggles[0] ? 0 : 1][key] ?? 'None';
            button.addEventListener('click', async(event) => {
                const pointer = globalSave.hotkeys[globalSave.toggles[0] ? 0 : 1];
                let assign = true;
                let newHotkey: string | null;
                if (event.shiftKey) {
                    if (hotkeys.active[pointer[key]] === undefined) {
                        newHotkey = globalSaveStart.hotkeys[0][key];
                    } else {
                        newHotkey = pointer[key];
                        assign = false;
                    }
                    if (newHotkey === undefined) { return; }
                } else {
                    button.style.borderBottomStyle = 'dashed';
                    newHotkey = await changeHotkey(false);
                    button.style.borderBottomStyle = '';
                    getId('hotkeysMessage').textContent = 'Highlighted hotkeys can be modified';
                    if (newHotkey === null) { return; }
                }
                const removed = hotkeys.active[newHotkey] as hotkeysList;
                if (removed !== undefined) {
                    delete pointer[removed];
                    getQuery(`#${removed}Hotkey button`).textContent = 'None';
                }
                if (assign) {
                    button.textContent = newHotkey;
                    pointer[key] = newHotkey;
                }

                assignHotkeys();
                saveGlobalSettings();
            });
        }
        /** Actual type is Record<numbersList, string> */
        const extraHotkeyName: Record<numbersList, string> = {
            makeStructure: 'makeAll',
            toggleStructure: 'toggleAll',
            enterChallenge: 'exitChallenge'
        };
        for (const key of hotkeys.numbers) {
            const button = getQuery(`#${key}Hotkey button`);
            const value = globalSave.numbers[key] ?? 'None';
            button.textContent = value;
            getQuery(`#${extraHotkeyName[key]}Hotkey span`).textContent = value.replace('Numbers', '0').replace('Numpad', 'Num 0');
            button.addEventListener('click', async(event) => {
                let assign = true;
                let newHotkey: string | null;
                if (event.shiftKey) {
                    if (hotkeys.active[globalSave.numbers[key]] === undefined) {
                        newHotkey = globalSaveStart.numbers[key];
                    } else {
                        newHotkey = globalSave.numbers[key];
                        assign = false;
                    }
                    if (newHotkey === undefined) { return; }
                } else {
                    button.style.borderBottomStyle = 'dashed';
                    newHotkey = await changeHotkey(true);
                    button.style.borderBottomStyle = '';
                    getId('hotkeysMessage').textContent = 'Highlighted hotkeys can be modified';
                    if (newHotkey === null) { return; }
                }
                const removed = hotkeys.active[newHotkey] as numbersList;
                if (removed !== undefined) {
                    delete globalSave.numbers[removed];
                    getQuery(`#${removed}Hotkey button`).textContent = 'None';
                    getQuery(`#${extraHotkeyName[removed]}Hotkey span`).textContent = 'None';
                }
                if (assign) {
                    button.textContent = newHotkey;
                    getQuery(`#${extraHotkeyName[key]}Hotkey span`).textContent = newHotkey.replace('Numbers', '0').replace('Numpad', 'Num 0');
                    globalSave.numbers[key] = newHotkey;
                }

                assignHotkeys();
                saveGlobalSettings();
            });
        }
        getId('restoreHotkeys').addEventListener('click', () => {
            globalSave.hotkeys = deepClone(globalSaveStart.hotkeys);
            globalSave.numbers = deepClone(globalSaveStart.numbers);
            for (const key of hotkeys.main) { getQuery(`#${key}Hotkey button`).textContent = globalSave.hotkeys[0][key] ?? 'None'; }
            for (const key of hotkeys.numbers) {
                const value = globalSave.numbers[key] ?? 'None';
                getQuery(`#${key}Hotkey button`).textContent = value;
                getQuery(`#${extraHotkeyName[key]}Hotkey span`).textContent = value.replace('Numbers', '0').replace('Numpad', 'Num 0');
            }
            assignHotkeys();
            saveGlobalSettings();
        });
    }

    specialHTML.bigWindow = 'hotkeys';
    addCloseEvents(getId('hotkeysHTML'), getQuery('#tabRightHotkey button'));
    getQuery('#bigWindow > article').ariaLabel = 'Hotkeys menu';
    visualProgressUnlocks();
    visualUpdate();
};

export const openGlobalStats = () => {
    if (specialHTML.bigWindow !== null) { return; }
    const mainHTML = buildBigWindow('globalStatsHTML');
    if (mainHTML !== null) {
        mainHTML.innerHTML = `<h3 class="bigWord">Edit global resources window</h3>
        <p>Resources only shown when unlocked, order is kept</p>
        <section class="cyanText">
            <h4 class="bigWord">Microworld:</h4>
            <div>
                <button type="button" id="molecules" class="selectBtn hasTitle" data-title="False Vacuum only">Molecules</button>
                <button type="button" id="energy" class="selectBtn orangeText">Energy</button>
            </div>
        </section>
        <section class="blueText">
            <h4 class="bigWord">Submerged:</h4>
            <div>
                <button type="button" id="drops" class="selectBtn">Drops</button>
                <button type="button" id="clouds" class="selectBtn grayText">Clouds</button>
            </div>
        </section>
        <section class="grayText">
            <h4 class="bigWord">Accretion:</h4>
            <div>
                <button type="button" id="accretion_mass" class="selectBtn">Mass</button>
            </div>
        </section>
        <section class="orangeText">
            <h4 class="bigWord">Interstellar:</h4>
            <div>
                <button type="button" id="stardust" class="selectBtn">Stardust</button>
                <button type="button" id="solar_mass" class="selectBtn cyanText">Mass</button>
            </div>
        </section>
        <section id="globalStatsAbyssSection" class="darkvioletText">
            <h4 class="bigWord">Abyss:</h4>
            <div>
                <button type="button" id="merge_score" class="selectBtn">Merge score</button>
                <button type="button" id="dark_matter" class="selectBtn grayText">Matter</button>
                <button type="button" id="dark_energy" class="selectBtn grayText">Energy</button>
            </div>
        </section>
        <section class="greenText">
            <h4 class="bigWord">Miscellaneous:</h4>
            <div>
                <button type="button" id="strange_quarks" class="selectBtn">Strange quarks</button>
                <button type="button" id="tachyons" class="selectBtn darkvioletText">Tachyons</button>
                <button type="button" id="time_left" class="selectBtn blueText hasTitle" data-title="Measured in seconds, shows the lowest positive time">Time left</button>
            </div>
        </section>
        <input type="text" id="globalStatsInput" autocomplete="off">
        <p id="globalStatsToggles"><label>Move into the footer </label> | <label>Hide window </label></p>
        ${globalSave.toggles[10] ? '' : '<p><button type="button" id="saveCords" class="selectBtn">Save coordinates</button> | <button type="button" id="resetCords" class="selectBtn">Reset</button></p>'}`;
        specialHTML.styleSheet.textContent += ` #globalStatsHTML { display: flex; flex-direction: column; align-items: center; row-gap: 0.2em; }
            #globalStatsHTML > p:first-of-type { margin-top: -0.2em; }
            #globalStatsHTML > section > div { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.3em 0.6em; margin-bottom: 0.2em; }
            #globalStatsInput { width: 90%; margin: 0.3em; }`;
        const toggle1 = getId('globalToggle10');
        const toggle2 = getId('globalToggle4');
        getQuery('#globalStatsToggles label').append(toggle1);
        getQuery('#globalStatsToggles label:last-of-type').append(toggle2);
        toggle1.style.display = '';
        toggle2.style.display = '';
        getId('molecules').addEventListener('mouseenter', showHoverTitle);
        getId('time_left').addEventListener('mouseenter', showHoverTitle);
        const inputID = getId('globalStatsInput') as HTMLInputElement;
        for (const key in specialHTML.globalResources) {
            getId(key).addEventListener('click', () => {
                const index = globalSave.resources.indexOf(key);
                if (index !== -1) {
                    globalSave.resources.splice(index, 1);
                } else { globalSave.resources.push(key); }
                createGlobalStatsWindow();
                saveGlobalSettings();
                inputID.value = globalSave.resources.join(', ');
            });
        }
        inputID.addEventListener('change', () => {
            const array = inputID.value.replaceAll('light_', 'dark_').toLowerCase().split(/[., ]+/);
            globalSave.resources = array;
            createGlobalStatsWindow();
            saveGlobalSettings();
            inputID.value = array.join(', ');
        });
        inputID.value = globalSave.resources.join(', ');
        if (!globalSave.toggles[10]) {
            getId('saveCords').addEventListener('click', () => {
                const window = getId('globalStats');
                globalSave.resourcesXY = [window.style.right, window.style.bottom];
                saveGlobalSettings();
            });
            getId('resetCords').addEventListener('click', () => {
                const window = getId('globalStats');
                window.style.right = '';
                window.style.bottom = '';
            });
        }
    }

    specialHTML.bigWindow = 'globalStats';
    addCloseEvents(getId('globalStatsHTML'), getId('molecules'));
    getQuery('#bigWindow > article').ariaLabel = 'Global resources edit window';
    visualProgressUnlocks();
    visualUpdate();
};

export const createGlobalStatsWindow = (firstLoad = false) => {
    let innerHTML = '';
    for (let i = 0; i < globalSave.resources.length; i++) {
        const pointer = specialHTML.globalResources[globalSave.resources[i] as keyof typeof specialHTML.globalResources];
        if (pointer === undefined) {
            globalSave.resources.splice(i, 1);
            i--;
            continue;
        }
        innerHTML += `<div id="globalStat${i + 1}">
            <img src="Used_art/${pointer.info[0]}" alt="" loading="lazy" draggable="false">
            <p class="${pointer.info[1]}">${pointer.info[2]}: <span>0</span></p>
        </div>`;
    }
    getId('globalStats').innerHTML = innerHTML;
    if (!firstLoad) {
        specialHTML.cache.idMap.clear();
        specialHTML.cache.queryMap.clear();
        visualUpdate();
        numbersUpdate();
    }
};
