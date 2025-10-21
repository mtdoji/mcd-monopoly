window.FILE_MANIFEST = window.FILE_MANIFEST || [];
window.FILE_MANIFEST.push({
  name: 'src/game/prizes.js',
  exports: ['PrizeManager', 'getPrizeForSet'],
  dependencies: []
});

window.PrizeManager = class PrizeManager {
  constructor() {
    this.prizes = {
      brown: { name: 'Free Small Fries for a Month', description: 'One free small fries per day for 30 days', value: 50 },
      lightBlue: { name: 'Free Coffee for a Week', description: 'One free coffee per day for 7 days', value: 25 },
      pink: { name: '$10 McDonald\'s Gift Card', description: '$10 credit to use at any McDonald\'s', value: 10 },
      orange: { name: 'Happy Meal for a Week', description: 'One free Happy Meal per day for 7 days', value: 35 },
      red: { name: 'Free Quarter Pounder Meal', description: 'One free Quarter Pounder meal', value: 8 },
      yellow: { name: '$25 McDonald\'s Gift Card', description: '$25 credit to use at any McDonald\'s', value: 25 },
      green: { name: 'Free Family Dinner', description: 'Free meal for family of 4', value: 40 },
      darkBlue: { name: '$500 Cash Prize', description: '$500 in cash', value: 500 },
      railroads: { name: 'Free Breakfast for a Month', description: 'One free breakfast item per day for 30 days', value: 60 },
      utilities: { name: 'Free Drinks for a Week', description: 'One free drink per day for 7 days', value: 15 }
    };
    
    this.claimedPrizes = [];
  }

  getPrizeForSet(setKey) {
    return this.prizes[setKey] || null;
  }

  claimPrize(setKey) {
    const prize = this.getPrizeForSet(setKey);
    if (prize && !this.claimedPrizes.includes(setKey)) {
      this.claimedPrizes.push(setKey);
      return prize;
    }
    return null;
  }

  hasClaimedPrize(setKey) {
    return this.claimedPrizes.includes(setKey);
  }

  getTotalValue() {
    return this.claimedPrizes.reduce((total, setKey) => {
      const prize = this.getPrizeForSet(setKey);
      return total + (prize ? prize.value : 0);
    }, 0);
  }

  getClaimedPrizes() {
    return this.claimedPrizes.map(setKey => ({
      setKey,
      ...this.getPrizeForSet(setKey)
    }));
  }

  reset() {
    this.claimedPrizes = [];
  }
};

// Global instance
window.prizeManager = new window.PrizeManager();

// Helper function
window.getPrizeForSet = (setKey) => window.prizeManager.getPrizeForSet(setKey);