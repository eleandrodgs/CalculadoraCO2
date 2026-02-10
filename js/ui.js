/**
 * UI - Global Object for User Interface Operations
 * Provides utility methods for formatting and DOM manipulation
 * Provides rendering methods for displaying calculation results
 * Depends on: CONFIG object (config.js), Calculator object (calculator.js)
 */

const UI = {
  /**
   * formatNumber(number, decimals) - Formats a number with decimals and thousand separators
   * 
   * Uses Brazilian Portuguese locale (pt-BR) for proper formatting
   * Example: 1234.567 with 2 decimals → "1.234,57"
   * 
   * @param {number} number - The number to format
   * @param {number} decimals - Number of decimal places
   * @returns {string} Formatted number string
   */
  formatNumber: function(number, decimals) {
    // Use toFixed to ensure correct decimal places
    const fixedNumber = parseFloat(number).toFixed(decimals);
    
    // Use toLocaleString with pt-BR locale for thousand separators and decimal formatting
    return parseFloat(fixedNumber).toLocaleString('pt-BR', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  },

  /**
   * formatCurrency(value) - Formats a value as Brazilian Reais (R$)
   * 
   * Converts number to currency format with R$ symbol and pt-BR formatting
   * Example: 1234.56 → "R$ 1.234,56"
   * 
   * @param {number} value - The monetary value to format
   * @returns {string} Formatted currency string with R$ symbol
   */
  formatCurrency: function(value) {
    // Use toLocaleString with currency option for BRL
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  },

  /**
   * showElement(elementId) - Shows an element by removing the 'hidden' class
   * 
   * @param {string} elementId - The ID of the element to show
   */
  showElement: function(elementId) {
    const element = document.getElementById(elementId);
    
    if (element) {
      element.classList.remove('hidden');
    } else {
      console.warn(`Element with id "${elementId}" not found`);
    }
  },

  /**
   * hideElement(elementId) - Hides an element by adding the 'hidden' class
   * 
   * @param {string} elementId - The ID of the element to hide
   */
  hideElement: function(elementId) {
    const element = document.getElementById(elementId);
    
    if (element) {
      element.classList.add('hidden');
    } else {
      console.warn(`Element with id "${elementId}" not found`);
    }
  },

  /**
   * scrollToElement(elementId) - Smoothly scrolls the page to an element
   * 
   * Uses scrollIntoView with smooth behavior for better UX
   * 
   * @param {string} elementId - The ID of the element to scroll to
   */
  scrollToElement: function(elementId) {
    const element = document.getElementById(elementId);
    
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      console.warn(`Element with id "${elementId}" not found`);
    }
  },

  /**
   * renderResults(data) - Renders calculation results with comprehensive cards
   * 
   * Creates HTML for displaying trip information and emission analysis
   * Includes: route, distance, emission, transport mode, and savings (if applicable)
   * 
   * @param {Object} data - Object containing calculation data
   *   - origin: string (origin city)
   *   - destination: string (destination city)
   *   - distance: number (distance in km)
   *   - emission: number (CO2 emissions in kg)
   *   - mode: string (transport mode key)
   *   - savings: object (optional, {savedKg: number, percentage: number})
   * @returns {string} Complete HTML string for results section
   */
  renderResults: function(data) {
    // Get transport mode metadata
    const modeData = CONFIG.TRANSPORT_MODES[data.mode];
    
    // Guard clause: ensure mode exists
    if (!modeData) {
      console.warn(`Transport mode "${data.mode}" not found in CONFIG`);
      return '';
    }

    // Build route card
    const routeCard = `
      <div class="results__card results__route-card">
        <div class="results__card-title">Rota</div>
        <div class="results__route">
          <span class="results__city">${data.origin}</span>
          <span class="results__arrow">→</span>
          <span class="results__city">${data.destination}</span>
        </div>
      </div>
    `;

    // Build distance card
    const distanceCard = `
      <div class="results__card results__distance-card">
        <div class="results__card-title">Distância</div>
        <div class="results__card-value">${this.formatNumber(data.distance, 0)} km</div>
      </div>
    `;

    // Build emission card with leaf icon
    const emissionCard = `
      <div class="results__card results__emission-card">
        <div class="results__card-title">Emissão de CO₂</div>
        <div class="results__card-value">
          🍃 ${this.formatNumber(data.emission, 2)} kg
        </div>
      </div>
    `;

    // Build transport mode card
    const modeCard = `
      <div class="results__card results__mode-card">
        <div class="results__card-title">Modo de Transporte</div>
        <div class="results__mode">
          <span class="results__mode-emoji">${modeData.icon}</span>
          <span class="results__mode-label">${modeData.label}</span>
        </div>
      </div>
    `;

    // Build savings card (only if mode is not 'car' and savings exist)
    let savingsCard = '';
    if (data.mode !== 'car' && data.savings) {
      savingsCard = `
        <div class="results__card results__savings-card">
          <div class="results__card-title">Economia vs Carro</div>
          <div class="results__card-value">${this.formatNumber(data.savings.savedKg, 2)} kg</div>
          <div class="results__card-subtitle">${this.formatNumber(data.savings.percentage, 1)}% menos emissão</div>
        </div>
      `;
    }

    // Combine all cards in results container
    const html = `
      <div class="results__container">
        ${routeCard}
        ${distanceCard}
        ${emissionCard}
        ${modeCard}
        ${savingsCard}
      </div>
    `;

    return html;
  },

  /**
   * renderComparison(modesArray, selectedMode) - Renders comparison of all transport modes
   * 
   * Creates comparative cards showing emissions for each mode vs selected mode
   * Color-codes bars based on percentage: green (0-25%), yellow (25-75%), 
   * orange (75-100%), red (>100%)
   * 
   * @param {Array} modesArray - Array of mode objects from calculateAllModes()
   *   Each object: {mode: string, emission: number, percentageVsCar: number}
   * @param {string} selectedMode - The currently selected transport mode
   * @returns {string} Complete HTML string for comparison section
   */
  renderComparison: function(modesArray, selectedMode) {
    // Guard clause: ensure array is not empty
    if (!modesArray || modesArray.length === 0) {
      console.warn('Modes array is empty');
      return '';
    }

    // Find maximum emission for bar scaling (100% reference)
    const maxEmission = Math.max(...modesArray.map(m => m.emission));

    // Generate HTML for each mode
    const modesHTML = modesArray.map(modeData => {
      const modeMetadata = CONFIG.TRANSPORT_MODES[modeData.mode];
      
      if (!modeMetadata) {
        console.warn(`Transport mode "${modeData.mode}" not found`);
        return '';
      }

      // Determine bar color based on percentage vs car
      let barColor = '#4CAF50'; // Green
      if (modeData.percentageVsCar > 100) {
        barColor = '#ef4444'; // Red (>100%)
      } else if (modeData.percentageVsCar > 75) {
        barColor = '#ff6b35'; // Orange (75-100%)
      } else if (modeData.percentageVsCar > 25) {
        barColor = '#ffc107'; // Yellow (25-75%)
      }

      // Calculate bar width percentage (based on max emission)
      const barWidth = (modeData.emission / maxEmission) * 100;

      // Check if this is the selected mode
      const isSelected = modeData.mode === selectedMode;
      const selectedClass = isSelected ? ' comparison__item--selected' : '';
      const badge = isSelected ? '<div class="comparison__badge">Selecionado</div>' : '';

      return `
        <div class="comparison__item${selectedClass}">
          <div class="comparison__header">
            <div class="comparison__mode">
              <span class="comparison__icon">${modeMetadata.icon}</span>
              <span class="comparison__label">${modeMetadata.label}</span>
            </div>
            ${badge}
          </div>
          
          <div class="comparison__stats">
            <div class="comparison__emission">${this.formatNumber(modeData.emission, 2)} kg CO₂</div>
            <div class="comparison__percentage">${this.formatNumber(modeData.percentageVsCar, 1)}% vs Carro</div>
          </div>
          
          <div class="comparison__bar-container">
            <div class="comparison__bar" style="width: ${barWidth}%; background-color: ${barColor};"></div>
          </div>
        </div>
      `;
    }).join('');

    // Build tip box with helpful message
    const tipBox = `
      <div class="comparison__tip">
        <div>
          <div class="comparison__tip-title">💡 Dica</div>
          <div class="comparison__tip-text">Quanto mais baixa a emissão, melhor para o meio ambiente! Considere usar bicicleta ou transporte público para reduzir sua pegada de carbono.</div>
        </div>
      </div>
    `;

    // Return complete HTML
    return `${modesHTML}${tipBox}`;
  },

  /**
   * renderCarbonCredits(creditsData) - Renders carbon credits information and valuation
   * 
   * Displays number of credits needed and price estimation range
   * Includes educational information about carbon credits
   * 
   * @param {Object} creditsData - Object containing credit information
   *   - credits: number (total carbon credits)
   *   - price: object with {min, max, average} in BRL
   * @returns {string} Complete HTML string for carbon credits section
   */
  renderCarbonCredits: function(creditsData) {
    // Guard clause: ensure data exists
    if (!creditsData || creditsData.credits === undefined) {
      console.warn('Invalid carbon credits data');
      return '';
    }

    const { credits, price } = creditsData;

    // Build credits card (Grid item 1)
    const creditsCard = `
      <div class="carbon-credits__card">
        <div class="carbon-credits__card-title">Créditos de Carbono Necessários</div>
        <div class="carbon-credits__card-value">${this.formatNumber(credits, 4)}</div>
        <div class="carbon-credits__card-helper">1 crédito = 1.000 kg CO₂</div>
      </div>
    `;

    // Build price card (Grid item 2)
    const priceCard = `
      <div class="carbon-credits__card">
        <div class="carbon-credits__card-title">Preço Estimado</div>
        <div class="carbon-credits__card-value">${this.formatCurrency(price.average)}</div>
        <div class="carbon-credits__card-range">
          ${this.formatCurrency(price.min)} - ${this.formatCurrency(price.max)}
        </div>
      </div>
    `;

    // Build info box explaining carbon credits
    const infoBox = `
      <div class="carbon-credits__info">
        <div class="carbon-credits__info-title">O que são Créditos de Carbono?</div>
        <div class="carbon-credits__info-text">
          Um crédito de carbono representa uma tonelada métrica de dióxido de carbono equivalente (CO₂e). 
          Eles são usados em programas de compensação ambiental para neutralizar emissões de gases de efeito estufa. 
          Ao comprar créditos, você apoia projetos de energia renovável e reflorestamento.
        </div>
      </div>
    `;

    // Build compensation button
    const compensationButton = `
      <button class="carbon-credits__button">
        🌍 Compensar Emissões
      </button>
    `;

    // Return complete HTML with grid and additional content
    return `
      <div class="carbon-credits__grid">
        ${creditsCard}
        ${priceCard}
      </div>
      ${infoBox}
      ${compensationButton}
    `;
  },

  /**
   * showLoading(buttonElement) - Shows loading state on a button
   * 
   * Disables button and displays spinner with "Calculando..." text
   * Saves original text for restoration later
   * 
   * @param {HTMLElement} buttonElement - The button element to show loading state
   */
  showLoading: function(buttonElement) {
    // Guard clause: ensure element exists
    if (!buttonElement) {
      console.warn('Button element not provided');
      return;
    }

    // Save original button text in data attribute
    buttonElement.dataset.originalText = buttonElement.textContent;

    // Disable the button
    buttonElement.disabled = true;

    // Update button HTML with spinner and loading text
    buttonElement.innerHTML = `
      <span class="spinner"></span>
      Calculando...
    `;
  },

  /**
   * hideLoading(buttonElement) - Hides loading state and restores button
   * 
   * Re-enables button and restores original text content
   * 
   * @param {HTMLElement} buttonElement - The button element to restore
   */
  hideLoading: function(buttonElement) {
    // Guard clause: ensure element exists
    if (!buttonElement) {
      console.warn('Button element not provided');
      return;
    }

    // Restore original text from data attribute
    const originalText = buttonElement.dataset.originalText || 'Calcular';
    buttonElement.textContent = originalText;

    // Re-enable the button
    buttonElement.disabled = false;
  }
};
