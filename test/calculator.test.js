const assert = require('node:assert/strict');
const test = require('node:test');
const { calculateGoldPrice, toGrams } = require('../calculator.js');

test('calculates 22K purity using the exact 22/24 fraction', () => {
    const result = calculateGoldPrice({
        ouncePrice: 3110.35,
        weight: 1,
        karat: 22
    });

    assert.equal(result.pureGramPrice, 100);
    assert.equal(result.karatFraction, 22 / 24);
    assert.equal(result.karatGramPrice, 100 * (22 / 24));
    assert.equal(result.total, 100 * (22 / 24));
});

test('normalizes mithqal weight to grams before calculating price and workmanship', () => {
    const result = calculateGoldPrice({
        ouncePrice: 3110.35,
        weight: 2,
        weightUnit: 'mithqal',
        karat: 21,
        fee: 2,
        workmanshipEnabled: true
    });

    assert.equal(toGrams(2, 'mithqal'), 10);
    assert.equal(result.weightInGrams, 10);
    assert.equal(result.karatGramPrice, 87.5);
    assert.equal(result.workmanshipTotal, 20);
    assert.equal(result.total, 895);
});

test('rejects invalid units and unsupported karats', () => {
    assert.throws(() => toGrams(1, 'ounce'), RangeError);
    assert.throws(() => calculateGoldPrice({ ouncePrice: 100, weight: 1, karat: 20 }), RangeError);
});
