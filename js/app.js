/**
 * APP - Main Application Logic
 * Initializes the calculator and handles form submission events
 * Depends on: CONFIG, Calculator, UI objects
 */

document.addEventListener('DOMContentLoaded', function() {
  /**
   * INITIALIZATION - Set up the application when DOM is ready
   */

  // Populate the datalist with all available cities
  CONFIG.populateDataList();

  // Set up automatic distance lookup when cities are selected
  CONFIG.setupDistanceAutofill();

  // Log successful initialization
  console.log('😎 Calculadora inicializada!');

  /**
   * FORM SUBMISSION HANDLER
   */

  // Get the calculator form element
  const form = document.getElementById('calculator-form');

  // Add submit event listener to the form
  form.addEventListener('submit', function(event) {
    // Prevent default form submission behavior
    event.preventDefault();

    /**
     * STEP 1: Extract form input values
     */

    // Get origin city and trim whitespace
    const origin = document.getElementById('origin').value.trim();

    // Get destination city and trim whitespace
    const destination = document.getElementById('destination').value.trim();

    // Get distance and parse to float
    const distance = parseFloat(document.getElementById('distance').value);

    // Get selected transport mode from radio buttons
    const transportMode = document.querySelector('input[name="transport"]:checked').value;

    /**
     * STEP 2: Validate all required inputs
     */

    // Check if origin is filled
    if (!origin) {
      alert('Por favor, digite a cidade de origem.');
      return;
    }

    // Check if destination is filled
    if (!destination) {
      alert('Por favor, digite a cidade de destino.');
      return;
    }

    // Check if distance is filled and greater than 0
    if (!distance || distance <= 0) {
      alert('Por favor, digite uma distância válida (maior que 0 km).');
      return;
    }

    /**
     * STEP 3: Show loading state on submit button
     */

    const submitButton = form.querySelector('button[type="submit"]');
    UI.showLoading(submitButton);

    /**
     * STEP 4: Simulate processing with 1500ms delay
     * This provides better UX by showing loading feedback
     */

    setTimeout(() => {
      try {
        /**
         * CALCULATIONS - Compute all emissions and savings
         */

        // Calculate CO2 emission for the selected transport mode
        const emission = Calculator.calculateEmission(distance, transportMode);

        // Calculate baseline emission (using car as reference)
        const carEmission = Calculator.calculateEmission(distance, 'car');

        // Calculate savings compared to car baseline
        const savings = Calculator.calculateSavings(emission, carEmission);

        // Calculate carbon credits equivalent
        const credits = Calculator.calculateCarbonCredits(emission);

        // Estimate price range for carbon credits
        const creditPrice = Calculator.estimateCreditPrice(credits);

        /**
         * STEP 5: Build data objects for rendering
         */

        // Data for results rendering
        const resultsData = {
          origin: origin,
          destination: destination,
          distance: distance,
          emission: emission,
          mode: transportMode,
          savings: savings
        };

        // Get comparison data (all modes with emissions)
        const comparisonModes = Calculator.calculateAllModes(distance);

        // Data for carbon credits rendering
        const creditsData = {
          credits: credits,
          price: creditPrice
        };

        /**
         * STEP 6: Render all sections
         */

        // Render and display results section
        const resultsHTML = UI.renderResults(resultsData);
        document.getElementById('results-content').innerHTML = resultsHTML;
        UI.showElement('results');

        // Render and display comparison section
        const comparisonHTML = UI.renderComparison(comparisonModes, transportMode);
        document.getElementById('comparison-content').innerHTML = comparisonHTML;
        UI.showElement('comparison');

        // Render and display carbon credits section
        const creditsHTML = UI.renderCarbonCredits(creditsData);
        document.getElementById('carbon-credits-content').innerHTML = creditsHTML;
        UI.showElement('carbon-credits');

        /**
         * STEP 7: Scroll to results section and restore button state
         */

        UI.scrollToElement('results');
        UI.hideLoading(submitButton);

      } catch (error) {
        /**
         * ERROR HANDLING - Gracefully handle any calculation errors
         */

        // Log error to console for debugging
        console.error('Erro ao processar cálculo:', error);

        // Show user-friendly error message
        alert('Ocorreu um erro ao processar seu cálculo. Por favor, verifique os dados e tente novamente.');

        // Restore button to normal state
        UI.hideLoading(submitButton);
      }

    }, 1500); // 1500ms delay for visual feedback
  });
});
