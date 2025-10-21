window.FILE_MANIFEST = window.FILE_MANIFEST || [];
window.FILE_MANIFEST.push({
  name: 'src/game/cards.js',
  exports: ['CardManager', 'generateRandomCard'],
  dependencies: []
});

window.CardManager = class CardManager {
  constructor() {
    this.propertySets = {
      brown: { name: 'Brown', properties: ['Mediterranean Ave', 'Baltic Ave'], rare: 'Mediterranean Ave' },
      lightBlue: { name: 'Light Blue', properties: ['Vermont Ave', 'Connecticut Ave', 'Oriental Ave'], rare: 'Connecticut Ave' },
      pink: { name: 'Pink', properties: ['Virginia Ave', 'St. Charles Place', 'States Ave'], rare: 'Virginia Ave' },
      orange: { name: 'Orange', properties: ['St. James Place', 'Tennessee Ave', 'New York Ave'], rare: 'Tennessee Ave' },
      red: { name: 'Red', properties: ['Kentucky Ave', 'Indiana Ave', 'Illinois Ave'], rare: 'Indiana Ave' },
      yellow: { name: 'Yellow', properties: ['Atlantic Ave', 'Ventnor Ave', 'Marvin Gardens'], rare: 'Ventnor Ave' },
      green: { name: 'Green', properties: ['Pacific Ave', 'North Carolina Ave', 'Pennsylvania Ave'], rare: 'Pennsylvania Ave' },
      darkBlue: { name: 'Dark Blue', properties: ['Park Place', 'Boardwalk'], rare: 'Boardwalk' },
      railroads: { name: 'Railroads', properties: ['Reading RR', 'Pennsylvania RR', 'B&O RR', 'Short Line'], rare: 'Short Line' },
      utilities: { name: 'Utilities', properties: ['Electric Company', 'Water Works'], rare: 'Water Works' }
    };
    
    this.instantWins = [
      { name: 'Free Medium Fries', rarity: 'common', icon: '🍟' },
      { name: 'Free Small Drink', rarity: 'common', icon: '🥤' },
      { name: 'Free Apple Pie', rarity: 'common', icon: '🥧' },
      { name: '$1 Off', rarity: 'common', icon: '💵' },
      { name: '$5 Off', rarity: 'uncommon', icon: '💰' },
      { name: 'Free Big Mac', rarity: 'uncommon', icon: '🍔' },
      { name: 'Free Quarter Pounder', rarity: 'rare', icon: '🍔' },
      { name: '$25 Gift Card', rarity: 'rare', icon: '🎁' },
      { name: '$50 Cash', rarity: 'very_rare', icon: '💵' },
      { name: '$1000 Cash', rarity: 'ultra_rare', icon: '💎' }
    ];
  }

  generateRandomCard() {
    const rand = Math.random();
    
    // 70% chance for property card, 30% for instant win
    if (rand < 0.7) {
      return this.generatePropertyCard();
    } else {
      return this.generateInstantWinCard();
    }
  }

  generatePropertyCard() {
    const sets = Object.keys(this.propertySets);
    const randomSet = sets[Math.floor(Math.random() * sets.length)];
    const setInfo = this.propertySets[randomSet];
    const randomProperty = setInfo.properties[Math.floor(Math.random() * setInfo.properties.length)];
    
    return {
      type: 'property',
      setName: randomSet,
      displayName: setInfo.name,
      propertyName: randomProperty,
      isRare: randomProperty === setInfo.rare,
      color: this.getColorForSet(randomSet)
    };
  }

  generateInstantWinCard() {
    const rarity = this.getRandomRarity();
    const cards = this.instantWins.filter(card => card.rarity === rarity);
    const card = cards[Math.floor(Math.random() * cards.length)];
    
    return {
      type: 'instant',
      ...card,
      claimed: false
    };
  }

  getRandomRarity() {
    const rand = Math.random();
    if (rand < 0.6) return 'common';
    if (rand < 0.85) return 'uncommon';
    if (rand < 0.95) return 'rare';
    if (rand < 0.99) return 'very_rare';
    return 'ultra_rare';
  }

  getColorForSet(setName) {
    const colors = {
      brown: '#8B4513',
      lightBlue: '#87CEEB',
      pink: '#FFB6C1',
      orange: '#FFA500',
      red: '#DC143C',
      yellow: '#FFD700',
      green: '#32CD32',
      darkBlue: '#000080',
      railroads: '#696969',
      utilities: '#F0E68C'
    };
    return colors[setName] || '#000';
  }

  checkForCompletedSets(collection) {
    const completedSets = [];
    
    for (const [setKey, setInfo] of Object.entries(this.propertySets)) {
      const ownedProperties = collection.filter(card => 
        card.type === 'property' && card.setName === setKey
      ).map(card => card.propertyName);
      
      const hasAllProperties = setInfo.properties.every(prop => 
        ownedProperties.includes(prop)
      );
      
      if (hasAllProperties && !completedSets.includes(setKey)) {
        completedSets.push(setKey);
      }
    }
    
    return completedSets;
  }
};

// Global instance
window.cardManager = new window.CardManager();

// Helper function
window.generateRandomCard = () => window.cardManager.generateRandomCard();