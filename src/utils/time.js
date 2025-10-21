window.FILE_MANIFEST = window.FILE_MANIFEST || [];
window.FILE_MANIFEST.push({
  name: 'src/utils/time.js',
  exports: ['TimeManager', 'getCurrentMealPeriod', 'getTimeUntilNextMeal'],
  dependencies: []
});

window.TimeManager = class TimeManager {
  constructor() {
    this.mealPeriods = {
      breakfast: { start: 7, end: 11, name: 'Breakfast' },
      lunch: { start: 12, end: 15, name: 'Lunch' },
      dinner: { start: 18, end: 21, name: 'Dinner' }
    };
  }

  getCurrentHour() {
    return new Date().getHours();
  }

  getCurrentMealPeriod() {
    const hour = this.getCurrentHour();
    
    for (const [key, period] of Object.entries(this.mealPeriods)) {
      if (hour >= period.start && hour < period.end) {
        return { key, ...period };
      }
    }
    
    return null;
  }

  getTimeUntilNextMeal() {
    const hour = this.getCurrentHour();
    const current = this.getCurrentMealPeriod();
    
    if (current) {
      return { available: true, period: current };
    }

    // Find next meal period
    const periods = Object.entries(this.mealPeriods);
    for (const [key, period] of periods) {
      if (hour < period.start) {
        const now = new Date();
        const nextMeal = new Date();
        nextMeal.setHours(period.start, 0, 0, 0);
        
        if (nextMeal <= now) {
          nextMeal.setDate(nextMeal.getDate() + 1);
        }
        
        const msUntil = nextMeal - now;
        const hoursUntil = Math.floor(msUntil / (1000 * 60 * 60));
        const minutesUntil = Math.floor((msUntil % (1000 * 60 * 60)) / (1000 * 60));
        
        return { 
          available: false, 
          nextPeriod: { key, ...period },
          hoursUntil, 
          minutesUntil 
        };
      }
    }
    
    // If past dinner, next is tomorrow's breakfast
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(7, 0, 0, 0);
    
    const msUntil = tomorrow - new Date();
    const hoursUntil = Math.floor(msUntil / (1000 * 60 * 60));
    const minutesUntil = Math.floor((msUntil % (1000 * 60 * 60)) / (1000 * 60));
    
    return { 
      available: false, 
      nextPeriod: { key: 'breakfast', ...this.mealPeriods.breakfast },
      hoursUntil, 
      minutesUntil 
    };
  }

  formatTimeUntil(hours, minutes) {
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  }
};

// Global instance
window.timeManager = new window.TimeManager();

// Helper functions
window.getCurrentMealPeriod = () => window.timeManager.getCurrentMealPeriod();
window.getTimeUntilNextMeal = () => window.timeManager.getTimeUntilNextMeal();