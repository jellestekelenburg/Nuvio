import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const css = readFileSync(
    new URL('../../resources/css/app.css', import.meta.url),
    'utf8',
);

function luminance(value) {
    const match = /^hsl\(([\d.]+)\s+([\d.]+)%\s+([\d.]+)%\)$/.exec(value);
    assert.ok(match, `Expected a solid HSL color; received ${value}`);
    const [, hue, saturation, lightness] = match.map(Number);
    const s = saturation / 100;
    const l = lightness / 100;
    const chroma = (1 - Math.abs(2 * l - 1)) * s;
    const offset = l - chroma / 2;
    const channel = (n) => {
        const k = (n + hue / 30) % 12;
        const value =
            offset +
            chroma * (0.5 - Math.max(-0.5, Math.min(k - 3, 9 - k, 0.5)));
        return value <= 0.04045
            ? value / 12.92
            : ((value + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(0) + 0.7152 * channel(8) + 0.0722 * channel(4);
}

for (const [mode, selector] of [
    ['light', ':root'],
    ['dark', '.dark'],
]) {
    test(`${mode} file browser keeps readable text, icons and checkbox outlines`, () => {
        const start = css.indexOf(`${selector} {`);
        assert.notEqual(start, -1);
        const block = css.slice(start, css.indexOf('}', start));
        const colors = new Map(
            [...block.matchAll(/--(file-[\w-]+):\s*([^;]+);/g)].map(
                ([, key, value]) => [key, luminance(value.trim())],
            ),
        );
        const assertContrast = (foreground, background, minimum) => {
            assert.ok(colors.has(foreground), `Missing ${foreground}`);
            assert.ok(colors.has(background), `Missing ${background}`);
            const first = colors.get(foreground);
            const second = colors.get(background);
            const ratio =
                (Math.max(first, second) + 0.05) /
                (Math.min(first, second) + 0.05);
            assert.ok(
                ratio >= minimum,
                `${foreground} on ${background}: ${ratio.toFixed(2)} < ${minimum}`,
            );
        };
        for (const surface of [
            'file-row',
            'file-row-hover',
            'file-row-selected',
            'file-row-selected-hover',
            'file-toolbar',
            'file-table-header',
        ]) {
            assertContrast('file-foreground', surface, 4.5);
            assertContrast('file-muted-foreground', surface, 4.5);
            assertContrast('file-icon', surface, 3);
            assertContrast('file-control-border', surface, 3);
        }
        assertContrast('file-header-foreground', 'file-table-header', 4.5);
    });
}
