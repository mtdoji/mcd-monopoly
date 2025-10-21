window.FILE_MANIFEST = window.FILE_MANIFEST || [];
window.FILE_MANIFEST.push({
  name: 'src/ui/interface.js',
  exports: ['UIManager', 'showPrizeModal', 'updateDisplay'],
  dependencies: []
});

window.UIManager = class UIManager {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.timeDisplay = document.getElementById('timeDisplay');
    this.currentScreen = 'main';
  }

  clearCanvas() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawMainScreen(gameState) {
    this.clearCanvas();
    
    // Title
    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 36px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('McDonald\'s Monopoly Simulator', this.canvas.width / 2, 50);
    
    // Current time and meal status
    const timeInfo = window.getTimeUntilNextMeal();
    this.ctx.font = '20px Arial';
    
    if (timeInfo.available) {
      this.ctx.fillStyle = '#00ff00';
      this.ctx.fillText(`${timeInfo.period.name} Time Available!`, this.canvas.width / 2, 100);
    } else {
      this.ctx.fillStyle = '#ffff00';
      this.ctx.fillText(`Next meal: ${timeInfo.nextPeriod.name} in ${window.timeManager.formatTimeUntil(timeInfo.hoursUntil, timeInfo.minutesUntil)}`, this.canvas.width / 2, 100);
    }
    
    // Stats
    this.ctx.fillStyle = '#fff';
    this.ctx.font = '18px Arial';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(`Total Cards Collected: ${gameState.cards.length}`, 50, 150);
    this.ctx.fillText(`Prizes Won: ${gameState.claimedPrizes.length}`, 50, 180);
    this.ctx.fillText(`Total Value: $${gameState.totalPrizeValue}`, 50, 210);
    
    // Meal buttons
    this.drawMealButtons(gameState);
    
    // Property sets progress
    this.drawPropertySetsProgress(gameState);
  }

  drawMealButtons(gameState) {
    const mealPeriods = ['breakfast', 'lunch', 'dinner'];
    const buttonY = 250;
    const buttonWidth = 200;
    const buttonHeight = 50;
    const spacing = 250;
    const startX = (this.canvas.width - (spacing * 2 + buttonWidth)) / 2;
    
    mealPeriods.forEach((period, index) => {
      const x = startX + (index * spacing);
      const canOrder = window.mealManager.canOrderMeal(period);
      
      // Button background
      this.ctx.fillStyle = canOrder.canOrder ? '#FFC72C' : '#666';
      this.ctx.fillRect(x, buttonY, buttonWidth, buttonHeight);
      
      // Button border
      this.ctx.strokeStyle = '#DA291C';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(x, buttonY, buttonWidth, buttonHeight);
      
      // Button text
      this.ctx.fillStyle = canOrder.canOrder ? '#000' : '#999';
      this.ctx.font = 'bold 16px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(period.charAt(0).toUpperCase() + period.slice(1), x + buttonWidth/2, buttonY + 30);
      
      // Status text
      this.ctx.font = '12px Arial';
      if (canOrder.canOrder) {
        this.ctx.fillStyle = '#00ff00';
        this.ctx.fillText('Available', x + buttonWidth/2, buttonY + 70);
      } else if (canOrder.reason === 'already_ordered') {
        this.ctx.fillStyle = '#ff0000';
        this.ctx.fillText('Already Ordered', x + buttonWidth/2, buttonY + 70);
      } else {
        this.ctx.fillStyle = '#ffff00';
        this.ctx.fillText('Not Available', x + buttonWidth/2, buttonY + 70);
      }
    });
  }

  drawPropertySetsProgress(gameState) {
    const startY = 380;
    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 20px Arial';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('Property Sets Progress:', 50, startY);
    
    let y = startY + 40;
    const sets = Object.entries(window.cardManager.propertySets);
    
    sets.forEach(([setKey, setInfo]) => {
      const ownedCards = gameState.cards.filter(card => 
        card.type === 'property' && card.setName === setKey
      );
      
      const completed = window.cardManager.checkForCompletedSets(gameState.cards).includes(setKey);
      const claimed = window.prizeManager.hasClaimedPrize(setKey);
      
      // Set background
      this.ctx.fillStyle = completed && !claimed ? 'rgba(144, 238, 144, 0.3)' : 'rgba(255, 255, 255, 0.1)';
      this.ctx.fillRect(50, y - 20, this.canvas.width - 100, 60);
      
      // Set border
      this.ctx.strokeStyle = claimed ? '#32CD32' : '#000';
      this.ctx.lineWidth = claimed ? 3 : 1;
      this.ctx.strokeRect(50, y - 20, this.canvas.width - 100, 60);
      
      // Set name
      this.ctx.fillStyle = claimed ? '#32CD32' : '#fff';
      this.ctx.font = 'bold 16px Arial';
      this.ctx.fillText(`${setInfo.name}: ${ownedCards.length}/${setInfo.properties.length}`, 60, y);
      
      // Properties
      this.ctx.font = '14px Arial';
      let propX = 60;
      setInfo.properties.forEach(prop => {
        const hasCard = ownedCards.some(card => card.propertyName === prop);
        const isRare = prop === setInfo.rare;
        
        this.ctx.fillStyle = hasCard ? (isRare ? '#FFD700' : '#fff') : '#666';
        this.ctx.fillText(prop, propX, y + 20);
        propX += 150;
      });
      
      // Prize info
      if (completed && !claimed) {
        const prize = window.prizeManager.getPrizeForSet(setKey);
        this.ctx.fillStyle = '#00ff00';
        this.ctx.font = 'bold 14px Arial';
        this.ctx.fillText(`🎁 Prize Available: ${prize.name}`, 600, y);
      } else if (claimed) {
        this.ctx.fillStyle = '#32CD32';
        this.ctx.font = 'bold 14px Arial';
        this.ctx.fillText('✅ Prize Claimed', 600, y);
      }
      
      y += 70;
    });
  }

  drawCardsCollection(gameState) {
    this.clearCanvas();
    
    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 28px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('Your Monopoly Collection', this.canvas.width / 2, 40);
    
    // Group cards by type
    const propertyCards = gameState.cards.filter(card => card.type === 'property');
    const instantWins = gameState.cards.filter(card => card.type === 'instant');
    
    // Draw property cards
    this.ctx.font = '20px Arial';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('Property Cards:', 50, 80);
    
    let y = 120;
    propertyCards.forEach(card => {
      this.ctx.fillStyle = card.color;
      this.ctx.fillRect(50, y, 200, 40);
      
      this.ctx.fillStyle = card.isRare ? '#FFD700' : '#fff';
      this.ctx.font = '14px Arial';
      this.ctx.fillText(`${card.displayName} - ${card.propertyName}`, 60, y + 25);
      
      if (card.isRare) {
        this.ctx.fillText('⭐ RARE', 200, y + 25);
      }
      
      y += 50;
    });
    
    // Draw instant wins
    this.ctx.fillStyle = '#fff';
    this.ctx.font = '20px Arial';
    this.ctx.fillText('Instant Wins:', 400, 80);
    
    y = 120;
    instantWins.forEach(card => {
      this.ctx.fillStyle = card.claimed ? '#666' : '#FFC72C';
      this.ctx.fillRect(400, y, 250, 40);
      
      this.ctx.fillStyle = card.claimed ? '#999' : '#000';
      this.ctx.font = '14px Arial';
      this.ctx.fillText(`${card.icon} ${card.name}`, 410, y + 25);
      
      if (card.claimed) {
        this.ctx.fillText('CLAIMED', 600, y + 25);
      }
      
      y += 50;
    });
  }

  showCardAnimation(cards) {
    // This would show a nice animation when cards are received
    // For now, we'll just trigger the modal
    setTimeout(() => {
      this.showCardsReceivedModal(cards);
    }, 500);
  }

  showCardsReceivedModal(cards) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="prize-modal">
        <h2>🎉 You Got Monopoly Pieces!</h2>
        <div style="margin: 20px 0;">
          ${cards.map(card => `
            <div class="card ${card.isRare ? 'rare' : ''}" style="margin: 10px;">
              ${card.type === 'property' ? 
                `<div>${card.displayName}</div><div>${card.propertyName}</div>${card.isRare ? '<div>⭐ RARE!</div>' : ''}` :
                `<div>${card.icon} ${card.name}</div>`
              }
            </div>
          `).join('')}
        </div>
        <button class="close-button" onclick="this.parentElement.parentElement.remove()">Continue</button>
      </div>
    `;
    document.body.appendChild(modal);
  }

  showPrizeModal(prize) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="prize-modal">
        <h2>🎊 Congratulations!</h2>
        <h3>You Won a Prize!</h3>
        <div style="margin: 20px 0; font-size: 18px;">
          <strong>${prize.name}</strong>
          <p style="margin-top: 10px; color: #666;">${prize.description}</p>
          <p style="margin-top: 10px; color: #32CD32;">Value: $${prize.value}</p>
        </div>
        <button class="close-button" onclick="this.parentElement.parentElement.remove()">Awesome!</button>
      </div>
    `;
    document.body.appendChild(modal);
  }

  showMealMenu(mealPeriod) {
    const menu = window.mealManager.getMenuForPeriod(mealPeriod);
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    
    const menuItems = menu.map(item => `
      <div class="menu-item" onclick="game.selectMealItem('${mealPeriod}', '${item.name}')">
        <strong>${item.name}</strong> - $${item.price}
        <div style="font-size: 12px; color: #666;">Comes with ${item.pieces} Monopoly piece${item.pieces > 1 ? 's' : ''}</div>
      </div>
    `).join('');
    
    modal.innerHTML = `
      <div class="prize-modal">
        <h2>${mealPeriod.charAt(0).toUpperCase() + mealPeriod.slice(1)} Menu</h2>
        <div style="margin: 20px 0;">
          ${menuItems}
        </div>
        <button class="close-button" onclick="this.parentElement.parentElement.remove()">Cancel</button>
      </div>
    `;
    document.body.appendChild(modal);
  }

  updateTimeDisplay() {
    const now = new Date();
    const timeString = now.toLocaleTimeString();
    this.timeDisplay.textContent = timeString;
  }
};

// Global instance
window.uiManager = new window.UIManager();

// Helper functions
window.showPrizeModal = (prize) => window.uiManager.showPrizeModal(prize);
window.updateDisplay = (gameState) => window.uiManager.drawMainScreen(gameState);