(function (root, factory) {
    const calculator = factory();
    if (typeof module === 'object' && module.exports) {
        module.exports = calculator;
    } else {
        root.GoldCalculator = calculator;
    }
})(globalThis, function () {
    const TROY_OUNCE_IN_GRAMS = 31.1035;
    const MITHQAL_IN_GRAMS = 5;
    const SUPPORTED_KARATS = new Set([18, 21, 22, 24]);

    function toGrams(weight, unit = 'grams') {
        if (!Number.isFinite(weight) || weight < 0) {
            throw new RangeError('Weight must be a finite, non-negative number.');
        }
        if (unit !== 'grams' && unit !== 'mithqal') {
            throw new RangeError('Weight unit must be grams or mithqal.');
        }
        return unit === 'mithqal' ? weight * MITHQAL_IN_GRAMS : weight;
    }

    function calculateGoldPrice({ ouncePrice, weight, weightUnit = 'grams', karat, fee = 0, workmanshipEnabled = false }) {
        if (!Number.isFinite(ouncePrice) || ouncePrice < 0) {
            throw new RangeError('Ounce price must be a finite, non-negative number.');
        }
        if (!Number.isFinite(fee) || fee < 0) {
            throw new RangeError('Workmanship fee must be a finite, non-negative number.');
        }
        if (!SUPPORTED_KARATS.has(karat)) {
            throw new RangeError('Karat must be one of 18, 21, 22, or 24.');
        }

        const weightInGrams = toGrams(weight, weightUnit);
        const karatFraction = karat / 24;
        const pureGramPrice = ouncePrice / TROY_OUNCE_IN_GRAMS;
        const karatGramPrice = pureGramPrice * karatFraction;
        const workmanshipTotal = workmanshipEnabled ? fee * weightInGrams : 0;
        const total = (karatGramPrice * weightInGrams) + workmanshipTotal;

        return { weightInGrams, karatFraction, pureGramPrice, karatGramPrice, workmanshipTotal, total };
    }

    return Object.freeze({ TROY_OUNCE_IN_GRAMS, MITHQAL_IN_GRAMS, toGrams, calculateGoldPrice });
});
