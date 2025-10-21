window.FILE_MANIFEST = window.FILE_MANIFEST || [];
window.FILE_MANIFEST.push({
  name: 'src/game/meals.js',
  exports: ['MealManager', 'orderMeal'],
  dependencies: ['timeManager', 'generateRandomCard', 'saveGame']
});

window.MealManager = class MealManager {
  constructor() {
    this.lastMealTimes = {};
    this.mealMenu = {
      breakfast: [
        { name: 'Egg McMuffin', price: 4.99, pieces: 2 },
        { name: 'Hotcakes', price: 3.99, pieces: 2 },
        { name: 'Sausage Burrito', price: 2.99, pieces: 1 },
        { name: 'Hash Browns', price: 1.99, pieces: 1 }
      ],
      lunch: [
        { name: 'Big Mac', price: 5.99, pieces: 2 },
        { name: 'Quarter Pounder', price: 6.49, pieces: 2 },
        { name: 'McChicken', price: 3.99, pieces: 1 },
        { name: 'Happy Meal', price: 4.99, pieces: 2 }
      ],
      dinner: [
        { name: 'Big Mac Meal', price: 8.99, pieces: 3 },
        { name: 'Quarter Pounder Meal', price: 9.49, pieces: 3 },
        { name: '10 Piece Chicken McNuggets', price: 6.99, pieces: 2 },
        { name: 'Filet-O-Fish Meal', price: 7.99, pieces: 2 }
      ]
    };
  }

  canOrderMeal(mealPeriod) {
    const now = new Date();
    const today = now.toDateString();
    
    // Check if already ordered this meal period today
    if (this.lastMealTimes[mealPeriod] === today) {
      return { canOrder: false, reason: 'already_ordered' };
    }
    
    // Check if meal period is currently available
    const currentPeriod = window.timeManager.getCurrentMealPeriod();
    if (!currentPeriod || currentPeriod.key !== mealPeriod) {
      return { canOrder: false, reason: 'not_time' };
    }
    
    return { canOrder: true };
  }

  orderMeal(mealPeriod, menuItem) {
    const canOrder = this.canOrderMeal(mealPeriod);
    
    if (!canOrder.canOrder) {
      return { success: false, reason: canOrder.reason };
    }
    
    const menu = this.mealMenu[mealPeriod];
    const item = menu.find(m => m.name === menuItem);
    
    if (!item) {
      return { success: false, reason: 'invalid_item' };
    }
    
    // Record the meal time
    const now = new Date();
    this.lastMealTimes[mealPeriod] = now.toDateString();
    
    // Generate random cards
    const cards = [];
    for (let i = 0; i < item.pieces; i++) {
      cards.push(window.generateRandomCard());
    }
    
    return {
      success: true,
      meal: {
        period: mealPeriod,
        item: menuItem,
        price: item.price,
        pieces: item.pieces
      },
      cards: cards
    };
  }

  getMenuForPeriod(mealPeriod) {
    return this.mealMenu[mealPeriod] || [];
  }

  hasOrderedToday(mealPeriod) {
    const today = new Date().toDateString();
    return this.lastMealTimes[mealPeriod] === today;
  }

  getOrderedMealsToday() {
    const today = new Date().toDateString();
    const ordered = [];
    
    for (const [period, date] of Object.entries(this.lastMealTimes)) {
      if (date === today) {
        ordered.push(period);
      }
    }
    
    return ordered;
  }

  resetDailyMeals() {
    this.lastMealTimes = {};
  }
};

// Global instance
window.mealManager = new window.MealManager();

// Helper function
window.orderMeal = (mealPeriod, menuItem) => window.mealManager.orderMeal(mealPeriod, menuItem);