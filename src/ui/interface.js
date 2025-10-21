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

  getPropertySetColor(setKey, completed, claimed) {
    const colors = {
      brown: claimed ? '#D2691E' : (completed ? '#CD853F' : '#8B4513'),
      lightBlue: claimed ? '#87CEEB' : (completed ? '#ADD8E6' : '#4682B4'),
      pink: claimed ? '#FFB6C1' : (completed ? '#FFC0CB' : '#FF69B4'),
      orange: claimed ? '#FFA500' : (completed ? '#FFB347' : '#FF8C00'),
      red: claimed ? '#DC143C' : (completed ? '#FF6B6B' : '#B22222'),
      yellow: claimed ? '#FFD700' : (completed ? '#FFEB3B' : '#DAA520'),
      green: claimed ? '#32CD32' : (completed ? '#90EE90' : '#228B22'),
      darkBlue: claimed ? '#4169E1' : (completed ? '#6495ED' : '#000080'),
      railroads: claimed ? '#A9A9A9' : (completed ? '#D3D3D3' : '#696969'),
      utilities: claimed ? '#F0E68C' : (completed ? '#FFFACD' : '#BDB76B')
    };
    return colors[setKey] || '#fff';
  }

  getTextColor(setKey) {
    const darkText = ['brown', 'darkBlue', 'green', 'red'];
    return darkText.includes(setKey) ? '#fff' : '#000';
  }

  drawPropertySetsProgress(gameState) {
    const boardX = 50;
    const boardY = 350;
    const boardWidth = this.canvas.width - 100;
    const boardHeight = 320;
    
    // Draw board background
    this.ctx.fillStyle = '#F5DEB3';
    this.ctx.fillRect(boardX, boardY, boardWidth, boardHeight);
    
    // Draw board border
    this.ctx.strokeStyle = '#8B4513';
    this.ctx.lineWidth = 4;
    this.ctx.strokeRect(boardX, boardY, boardWidth, boardHeight);
    
    // Draw title
    this.ctx.fillStyle = '#8B4513';
    this.ctx.font = 'bold 18px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('MONOPOLY PROPERTY SETS', this.canvas.width / 2, boardY - 10);
    
    // Layout properties in Monopoly board style
    const setLayout = [
      // Top row
      { key: 'brown', x: boardX + 20, y: boardY + 20, w: 140, h: 60 },
      { key: 'lightBlue', x: boardX + 180, y: boardY + 20, w: 200, h: 60 },
      { key: 'pink', x: boardX + 400, y: boardY + 20, w: 200, h: 60 },
      { key: 'orange', x: boardX + 620, y: boardY + 20, w: 200, h: 60 },
      { key: 'red', x: boardX + 840, y: boardY + 20, w: 140, h: 60 },
      
      // Bottom row
      { key: 'yellow', x: boardX + 20, y: boardY + 240, w: 200, h: 60 },
      { key: 'green', x: boardX + 240, y: boardY + 240, w: 200, h: 60 },
      { key: 'darkBlue', x: boardX + 460, y: boardY + 240, w: 140, h: 60 },
      { key: 'railroads', x: boardX + 620, y: boardY + 240, w: 180, h: 60 },
      { key: 'utilities', x: boardX + 820, y: boardY + 240, w: 160, h: 60 }
    ];
    
    // Draw center area for game info
    this.ctx.fillStyle = '#FFF8DC';
    this.ctx.fillRect(boardX + 150, boardY + 100, boardWidth - 300, 120);
    this.ctx.strokeStyle = '#8B4513';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(boardX + 150, boardY + 100, boardWidth - 300, 120);
    
    // Draw "MONOPOLY" text in center
    this.ctx.fillStyle = '#DA291C';
    this.ctx.font = 'bold 24px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('MONOPOLY', this.canvas.width / 2, boardY + 135);
    
    // Draw stats in center
    const completedSets = window.cardManager.checkForCompletedSets(gameState.cards);
    this.ctx.fillStyle = '#000';
    this.ctx.font = '14px Arial';
    this.ctx.fillText(`Sets Completed: ${completedSets.length}/10`, this.canvas.width / 2, boardY + 160);
    this.ctx.fillText(`Total Prizes: $${gameState.totalPrizeValue}`, this.canvas.width / 2, boardY + 180);
    
    // Draw property sets
    setLayout.forEach(layout => {
      const setKey = layout.key;
      const setInfo = window.cardManager.propertySets[setKey];
      const ownedCards = gameState.cards.filter(card => 
        card.type === 'property' && card.setName === setKey
      );
      
      const completed = window.cardManager.checkForCompletedSets(gameState.cards).includes(setKey);
      const claimed = window.prizeManager.hasClaimedPrize(setKey);
      
      // Draw property set rectangle
      this.ctx.fillStyle = this.getPropertySetColor(setKey, completed, claimed);
      this.ctx.fillRect(layout.x, layout.y, layout.w, layout.h);
      
      // Draw border
      this.ctx.strokeStyle = claimed ? '#FFD700' : '#000';
      this.ctx.lineWidth = claimed ? 3 : 1;
      this.ctx.strokeRect(layout.x, layout.y, layout.w, layout.h);
      
      // Draw set name
      this.ctx.fillStyle = this.getTextColor(setKey);
      this.ctx.font = 'bold 12px Arial';
      this.ctx.textAlign = 'left';
      this.ctx.fillText(setInfo.name, layout.x + 5, layout.y + 15);
      
      // Draw properties as small squares
      const propSize = 12;
      const propSpacing = 2;
      const totalPropWidth = setInfo.properties.length * (propSize + propSpacing) - propSpacing;
      const startX = layout.x + (layout.w - totalPropWidth) / 2;
      
      setInfo.properties.forEach((prop, index) => {
        const hasCard = ownedCards.some(card => card.propertyName === prop);
        const isRare = prop === setInfo.rare;
        
        const propX = startX + index * (propSize + propSpacing);
        const propY = layout.y + 25;
        
        // Draw property square
        if (hasCard) {
          this.ctx.fillStyle = isRare ? '#FFD700' : '#fff';
        } else {
          this.ctx.fillStyle = '#666';
        }
        this.ctx.fillRect(propX, propY, propSize, propSize);
        
        // Draw border for rare pieces
        if (isRare) {
          this.ctx.strokeStyle = '#FF6B35';
          this.ctx.lineWidth = 2;
          this.ctx.strokeRect(propX, propY, propSize, propSize);
        } else {
          this.ctx.strokeStyle = '#000';
          this.ctx.lineWidth = 1;
          this.ctx.strokeRect(propX, propY, propSize, propSize);
        }
      });
      
      // Draw progress indicator
      this.ctx.fillStyle = this.getTextColor(setKey);
      this.ctx.font = '10px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(`${ownedCards.length}/${setInfo.properties.length}`, layout.x + layout.w/2, layout.y + 50);
      
      // Draw prize indicator
      if (completed && !claimed) {
        this.ctx.fillStyle = '#00ff00';
        this.ctx.font = 'bold 10px Arial';
        this.ctx.fillText('🎁 PRIZE!', layout.x + layout.w/2, layout.y + 58);
      } else if (claimed) {
        this.ctx.fillStyle = '#FFD700';
        this.ctx.font = 'bold 10px Arial';
        this.ctx.fillText('✅ CLAIMED', layout.x + layout.w/2, layout.y + 58);
      }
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