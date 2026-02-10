/**
 * Calculator - Global Object for Carbon Emission Calculations
 * Provides methods for calculating emissions, savings, and carbon credit valuations
 * Depends on: CONFIG object (config.js)
 */

const Calculator = {
  /**
   * calculateEmission(distanceKm, transportMode) - Calculates CO2 emissions for a trip
   * 
   * Formula: Distance (km) × Emission Factor (kg CO2/km) = Total Emissions (kg CO2)
   * 
   * @param {number} distanceKm - Distance traveled in kilometers
   * @param {string} transportMode - Transport mode key (bicycle, car, bus, truck)
   * @returns {number} CO2 emissions in kg, rounded to 2 decimal places
   */
  calculateEmission: function(distanceKm, transportMode) {
    // Get the emission factor for the specified transport mode
    const emissionFactor = CONFIG.EMISSION_FACTORS[transportMode];
    
    // Guard clause: return 0 if transport mode not found
    if (emissionFactor === undefined) {
      console.warn(`Transport mode "${transportMode}" not found in CONFIG.EMISSION_FACTORS`);
      return 0;
    }
    
    // Calculate total emissions: distance × emission factor
    const totalEmission = distanceKm * emissionFactor;
    
    // Round to 2 decimal places
    return Math.round(totalEmission * 100) / 100;
  },

  /**
   * calculateAllModes(distanceKm) - Calculates emissions for all transport modes
   * 
   * Provides comparative analysis showing how each mode compares to car baseline.
   * Car is used as the baseline (100%) for percentage calculations.
   * 
   * @param {number} distanceKm - Distance traveled in kilometers
   * @returns {Array} Array of objects sorted by emission (lowest first)
   *          Format: [{mode: 'bicycle', emission: 0, percentageVsCar: 0}, ...]
   */
  calculateAllModes: function(distanceKm) {
    const results = [];
    
    // Calculate emission for car first (will be used as baseline)
    const carEmission = this.calculateEmission(distanceKm, 'car');
    
    // Guard clause: avoid division by zero if car has no emissions
    const carBaseline = carEmission > 0 ? carEmission : 1;
    
    // Iterate through all transport modes in CONFIG
    for (const mode in CONFIG.EMISSION_FACTORS) {
      if (CONFIG.EMISSION_FACTORS.hasOwnProperty(mode)) {
        // Calculate emission for this mode
        const emission = this.calculateEmission(distanceKm, mode);
        
        // Calculate percentage vs car baseline
        // Formula: (mode emission / car emission) × 100
        const percentageVsCar = (emission / carBaseline) * 100;
        
        // Push result object to array
        results.push({
          mode: mode,
          emission: emission,
          percentageVsCar: Math.round(percentageVsCar * 100) / 100
        });
      }
    }
    
    // Sort array by emission (lowest first)
    results.sort((a, b) => a.emission - b.emission);
    
    return results;
  },

  /**
   * calculateSavings(emission, baselineEmission) - Calculates emission reduction
   * 
   * Compares actual emission against a baseline (typically car) to show savings.
   * Formula for percentage: (saved kg / baseline) × 100
   * 
   * @param {number} emission - Actual CO2 emissions in kg
   * @param {number} baselineEmission - Baseline CO2 emissions in kg (typically car)
   * @returns {Object} Object with saved kg and percentage reduction
   *          Format: {savedKg: 5.5, percentage: 45}
   */
  calculateSavings: function(emission, baselineEmission) {
    // Calculate saved kg: baseline - actual
    const savedKg = baselineEmission - emission;
    
    // Guard clause: avoid division by zero
    if (baselineEmission === 0) {
      return {
        savedKg: Math.round(savedKg * 100) / 100,
        percentage: 0
      };
    }
    
    // Calculate percentage saved: (saved kg / baseline) × 100
    const percentage = (savedKg / baselineEmission) * 100;
    
    return {
      savedKg: Math.round(savedKg * 100) / 100,
      percentage: Math.round(percentage * 100) / 100
    };
  },

  /**
   * calculateCarbonCredits(emissionKg) - Converts kg CO2 to carbon credits
   * 
   * Formula: Emission (kg) ÷ KG_PER_CREDIT = Credits
   * One carbon credit represents a fixed amount of CO2 (typically 1000 kg)
   * 
   * @param {number} emissionKg - CO2 emissions in kg
   * @returns {number} Number of carbon credits, rounded to 4 decimal places
   */
  calculateCarbonCredits: function(emissionKg) {
    // Divide emission by kg per credit constant
    const credits = emissionKg / CONFIG.CARBON_CREDIT.KG_PER_CREDIT;
    
    // Round to 4 decimal places for precise credit calculations
    return Math.round(credits * 10000) / 10000;
  },

  /**
   * estimateCreditPrice(credits) - Estimates monetary value of carbon credits
   * 
   * Calculates price range based on min and max price per credit in Brazilian Reais.
   * Also provides average price for middle-ground estimate.
   * 
   * Formulas:
   * - Min price: credits × PRICE_MIN_BRL
   * - Max price: credits × PRICE_MAX_BRL
   * - Average: (min + max) ÷ 2
   * 
   * @param {number} credits - Number of carbon credits
   * @returns {Object} Object with price range in BRL
   *          Format: {min: 50.5, max: 150.5, average: 100.5}
   */
  estimateCreditPrice: function(credits) {
    // Calculate minimum price: credits × min price per credit
    const min = credits * CONFIG.CARBON_CREDIT.PRICE_MIN_BRL;
    
    // Calculate maximum price: credits × max price per credit
    const max = credits * CONFIG.CARBON_CREDIT.PRICE_MAX_BRL;
    
    // Calculate average: (min + max) ÷ 2
    const average = (min + max) / 2;
    
    return {
      min: Math.round(min * 100) / 100,
      max: Math.round(max * 100) / 100,
      average: Math.round(average * 100) / 100
    };
  }
};
