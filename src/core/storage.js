window.FILE_MANIFEST = window.FILE_MANIFEST || [];
window.FILE_MANIFEST.push({
  name: 'src/core/storage.js',
  exports: ['GameStorage', 'saveGame', 'loadGame', 'resetGame'],
  dependencies: []
});

window.GameStorage = class GameStorage {
  constructor() {
    this.storageKey = 'mcdonaldsMonopoly';
  }

  save(data) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Failed to save game:', error);
      return false;
    }
  }

  load() {
    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Failed to load game:', error);
      return null;
    }
  }

  reset() {
    try {
      localStorage.removeItem(this.storageKey);
      return true;
    } catch (error) {
      console.error('Failed to reset game:', error);
      return false;
    }
  }
};

// Global instance and helpers
window.gameStorage = new window.GameStorage();

window.saveGame = (gameData) => window.gameStorage.save(gameData);
window.loadGame = () => window.gameStorage.load();
window.resetGame = () => window.gameStorage.reset();