/**
 * CONFIG - Global Configuration Object
 * Contains emission factors, transport mode metadata, carbon credit settings,
 * and utility methods for the Carbon Calculator application
 */

const CONFIG = {
  /**
   * EMISSION_FACTORS - CO2 emissions per kilometer for each transport mode
   * Values in kg CO2 per km
   */
  EMISSION_FACTORS: {
    bicycle: 0,
    car: 0.12,
    bus: 0.089,
    truck: 0.96
  },

  /**
   * TRANSPORT_MODES - Metadata for each transport mode
   * Includes Portuguese labels, emojis for UI, and brand colors
   */
  TRANSPORT_MODES: {
    bicycle: {
      label: "Bicicleta",
      icon: "🚲",
      color: "#4CAF50"
    },
    car: {
      label: "Carro",
      icon: "🚗",
      color: "#FF9800"
    },
    bus: {
      label: "Ônibus",
      icon: "🚌",
      color: "#2196F3"
    },
    truck: {
      label: "Caminhão",
      icon: "🚚",
      color: "#9C27B0"
    }
  },

  /**
   * CARBON_CREDIT - Configuration for carbon credit system
   * KG_PER_CREDIT: kg of CO2 equivalent to one carbon credit
   * PRICE_MIN_BRL: minimum price in Brazilian Reais
   * PRICE_MAX_BRL: maximum price in Brazilian Reais
   */
  CARBON_CREDIT: {
    KG_PER_CREDIT: 1000,
    PRICE_MIN_BRL: 50,
    PRICE_MAX_BRL: 150
  },

  /**
   * populateDataList() - Populates the cities datalist element
   * Retrieves all available cities from RoutesDB and adds them as options
   * to the 'cities-list' datalist element for autocomplete functionality
   */
  populateDataList: function() {
    // Get the datalist element
    const datalistElement = document.getElementById('cities-list');
    
    // Guard clause: exit if datalist doesn't exist
    if (!datalistElement) {
      console.warn('Datalist element with id "cities-list" not found');
      return;
    }
    
    // Get all cities from the RoutesDB
    const cities = RoutesDB.getAllCities();
    
    // Clear existing options
    datalistElement.innerHTML = '';
    
    // Create and append option elements for each city
    cities.forEach(city => {
      const option = document.createElement('option');
      option.value = city;
      datalistElement.appendChild(option);
    });
  },

  /**
   * setupDistanceAutofill() - Sets up automatic distance lookup and manual override
   * - Monitors origin and destination inputs
   * - Automatically fills distance using RoutesDB.findDistance()
   * - Allows manual override via checkbox
   * - Provides visual feedback on success/failure
   */
  setupDistanceAutofill: function() {
    // Get input elements
    const originInput = document.getElementById('origin');
    const destinationInput = document.getElementById('destination');
    const distanceInput = document.getElementById('distance');
    const manualCheckbox = document.getElementById('manual-distance');
    const distanceHelper = document.getElementById('distance-helper');
    
    // Guard clause: exit if required elements don't exist
    if (!originInput || !destinationInput || !distanceInput) {
      console.warn('Required input elements not found for distance autofill setup');
      return;
    }
    
    /**
     * tryAutoFillDistance() - Attempts to automatically populate distance field
     * Called when origin or destination changes
     */
    const tryAutoFillDistance = () => {
      // Only proceed if manual mode is not enabled
      if (manualCheckbox && manualCheckbox.checked) {
        return;
      }
      
      const origin = originInput.value.trim();
      const destination = destinationInput.value.trim();
      
      // If both cities are filled, attempt to find distance
      if (origin && destination) {
        const distance = RoutesDB.findDistance(origin, destination);
        
        if (distance !== null) {
          // Route found - populate and lock the distance field
          distanceInput.value = distance;
          distanceInput.readOnly = true;
          distanceInput.style.backgroundColor = '#e8f5e9'; // Light green background
          
          // Update helper text to success state
          if (distanceHelper) {
            distanceHelper.textContent = 'Distância encontrada automaticamente';
            distanceHelper.style.color = '#4CAF50'; // Green
          }
        } else {
          // Route not found
          distanceInput.value = '';
          distanceInput.readOnly = false;
          distanceInput.style.backgroundColor = ''; // Reset background
          
          // Update helper text to suggest manual input
          if (distanceHelper) {
            distanceHelper.textContent = 'Rota não encontrada. Digite a distância manualmente.';
            distanceHelper.style.color = '#ff9800'; // Orange warning
          }
        }
      } else {
        // Clear distance field if cities are not both filled
        distanceInput.value = '';
        distanceInput.readOnly = false;
        distanceInput.style.backgroundColor = ''; // Reset background
        
        if (distanceHelper) {
          distanceHelper.textContent = 'Digite a origem e destino para buscar automaticamente';
          distanceHelper.style.color = ''; // Reset color
        }
      }
    };
    
    /**
     * handleManualCheckboxChange() - Toggle between automatic and manual distance entry
     */
    const handleManualCheckboxChange = () => {
      if (manualCheckbox.checked) {
        // Manual mode enabled - unlock the distance field
        distanceInput.readOnly = false;
        distanceInput.style.backgroundColor = ''; // Reset background
        
        if (distanceHelper) {
          distanceHelper.textContent = 'Modo manual: insira a distância em km';
          distanceHelper.style.color = '#ff9800'; // Orange
        }
      } else {
        // Manual mode disabled - try to auto-fill again
        tryAutoFillDistance();
      }
    };
    
    // Add event listeners to origin and destination inputs
    originInput.addEventListener('change', tryAutoFillDistance);
    destinationInput.addEventListener('change', tryAutoFillDistance);
    
    // Add event listener to manual checkbox if it exists
    if (manualCheckbox) {
      manualCheckbox.addEventListener('change', handleManualCheckboxChange);
    }
  }
};
