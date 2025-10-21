window.FILE_MANIFEST = window.FILE_MANIFEST || [];
window.FILE_MANIFEST.push({
  name: 'src/game/main.js',
  exports: ['Game', 'game'],
  dependencies: ['uiManager', 'timeManager', 'mealManager', 'cardManager', 'prizeManager', 'saveGame', 'loadGame']
});

window.Game = class Game {
  constructor() {
    this.cards = [];
    this.claimedPrizes = [];
    this.totalPrizeValue = 0;
    this.currentScreen = 'main';
    
    this.initializeGame();
    this.setupEventListeners();
    this.startGameLoop();
  }

  initializeGame() {
    // Load saved game state
    const savedState = window.loadGame();
    if (savedState) {
      this.cards = savedState.cards || [];
      this.claimedPrizes = savedState.claimedPrizes || [];
      this.totalPrizeValue = savedState.totalPrizeValue || 0;
      
      // Restore prize manager state
      if (savedState.claimedPrizes) {
        window.prizeManager.claimedPrizes = [...savedState.claimedPrizes];
      }
      
      // Restore meal manager state
      if (savedState.lastMealTimes) {
        window.mealManager.lastMealTimes = { ...savedState.lastMealTimes };
      }
    }
    
    // Update display
    this.updateDisplay();
  }

  setupEventListeners() {
    // Canvas click handler for meal buttons
    const canvas = document.getElementById('gameCanvas');
    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this.handleCanvasClick(x, y);
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.currentScreen = this.currentScreen === 'collection' ? 'main' : 'collection';
        this.updateDisplay();
      }
      
      // Fullscreen
      if (e.shiftKey && e.key === 'F') {
        e.preventDefault();
        if (!document.fullscreenElement) {
          canvas.requestFullscreen();
        } else {
          document.exitFullscreen();
        }
      }
      
      // Reset game (Ctrl+R)
      if (e.ctrlKey && e.key === 'r') {
        e.preventDefault();
        this.resetGame();
      }
    });

    // Update time display every second
    setInterval(() => {
      window.uiManager.updateTimeDisplay();
      this.updateDisplay(); // Refresh display to update meal availability
    }, 1000);
  }

  handleCanvasClick(x, y) {
    // Check if clicking on meal buttons
    const mealPeriods = ['breakfast', 'lunch', 'dinner'];
    const buttonY = 250;
    const buttonWidth = 200;
    const buttonHeight = 50;
    const spacing = 250;
    const startX = (window.uiManager.canvas.width - (spacing * 2 + buttonWidth)) / 2;
    
    mealPeriods.forEach((period, index) => {
      const buttonX = startX + (index * spacing);
      
      if (x >= buttonX && x <= buttonX + buttonWidth &&
          y >= buttonY && y <= buttonY + buttonHeight) {
        this.handleMealButtonClick(period);
      }
    });
  }

  handleMealButtonClick(mealPeriod) {
    const canOrder = window.mealManager.canOrderMeal(mealPeriod);
    
    if (!canOrder.canOrder) {
      if (canOrder.reason === 'already_ordered') {
        this.showMessage('You already ordered for this meal period today!');
      } else {
        this.showMessage('This meal is not available right now!');
      }
      return;
    }
    
    // Show meal menu
    window.uiManager.showMealMenu(mealPeriod);
  }

  selectMealItem(mealPeriod, menuItem) {
    const result = window.orderMeal(mealPeriod, menuItem);
    
    // Close modal
    const modal = document.querySelector('.modal-overlay');
    if (modal) modal.remove();
    
    if (!result.success) {
      this.showMessage('Failed to order meal: ' + result.reason);
      return;
    }
    
    // Add cards to collection
    this.cards.push(...result.cards);
    
    // Check for completed property sets
    const completedSets = window.cardManager.checkForCompletedSets(this.cards);
    
    completedSets.forEach(setKey => {
      if (!window.prizeManager.hasClaimedPrize(setKey)) {
        const prize = window.prizeManager.claimPrize(setKey);
        if (prize) {
          this.claimedPrizes.push(setKey);
          this.totalPrizeValue += prize.value;
          
          setTimeout(() => {
            window.uiManager.showPrizeModal(prize);
          }, 1500);
        }
      }
    });
    
    // Show cards received
    window.uiManager.showCardAnimation(result.cards);
    
    // Save game state
    this.saveGameState();
    
    // Update display
    this.updateDisplay();
  }

  showMessage(message) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="prize-modal">
        <h2>Message</h2>
        <p>${message}</p>
        <button class="close-button" onclick="this.parentElement.parentElement.remove()">OK</button>
      </div>
    `;
    document.body.appendChild(modal);
  }

  updateDisplay() {
    if (this.currentScreen === 'main') {
      window.uiManager.drawMainScreen({
        cards: this.cards,
        claimedPrizes: this.claimedPrizes,
        totalPrizeValue: this.totalPrizeValue
      });
    } else if (this.currentScreen === 'collection') {
      window.uiManager.drawCardsCollection({
        cards: this.cards
      });
    }
  }

  saveGameState() {
    const gameState = {
      cards: this.cards,
      claimedPrizes: this.claimedPrizes,
      totalPrizeValue: this.totalPrizeValue,
      lastMealTimes: window.mealManager.lastMealTimes
    };
    
    window.saveGame(gameState);
  }

  resetGame() {
    if (confirm('Are you sure you want to reset your game? All progress will be lost!')) {
      this.cards = [];
      this.claimedPrizes = [];
      this.totalPrizeValue = 0;
      
      window.mealManager.resetDailyMeals();
      window.prizeManager.reset();
      window.resetGame();
      
      this.updateDisplay();
      this.showMessage('Game reset successfully!');
    }
  }

  startGameLoop() {
    // Update display every 5 seconds to refresh meal times
    setInterval(() => {
      this.updateDisplay();
    }, 5000);
  }

  // Make this method available globally for UI calls
  selectMealItem(mealPeriod, menuItem) {
    this.selectMealItem(mealPeriod, menuItem);
  }
};

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', () => {
  window.game = new window.Game();
  
  // Make game methods globally accessible for UI
  window.game.selectMealItem = (mealPeriod, menuItem) => {
    window.game.selectMealItem(mealPeriod, menuItem);
  };
});