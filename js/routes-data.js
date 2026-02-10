/**
 * RoutesDB - Brazilian Routes Database
 * Global object containing Brazilian city routes and utility methods
 * 
 * Structure:
 * - routes: Array of route objects with origin, destination, and distanceKm
 * - getAllCities(): Returns sorted unique array of all cities
 * - findDistance(): Finds distance between two cities (bidirectional search)
 */

const RoutesDB = {
  // Array of Brazilian routes with distance in kilometers
  routes: [
    // Capital to Capital Connections
    { origin: "São Paulo, SP", destination: "Rio de Janeiro, RJ", distanceKm: 430 },
    { origin: "São Paulo, SP", destination: "Brasília, DF", distanceKm: 1016 },
    { origin: "Rio de Janeiro, RJ", destination: "Brasília, DF", distanceKm: 1148 },
    { origin: "São Paulo, SP", destination: "Salvador, BA", distanceKm: 1954 },
    { origin: "Rio de Janeiro, RJ", destination: "Salvador, BA", distanceKm: 1544 },
    { origin: "Brasília, DF", destination: "Goiânia, GO", distanceKm: 209 },

    // São Paulo Metropolitan Region
    { origin: "São Paulo, SP", destination: "Campinas, SP", distanceKm: 95 },
    { origin: "São Paulo, SP", destination: "Santos, SP", distanceKm: 70 },
    { origin: "São Paulo, SP", destination: "Sorocaba, SP", distanceKm: 100 },
    { origin: "São Paulo, SP", destination: "Jundiaí, SP", distanceKm: 60 },
    { origin: "São Paulo, SP", destination: "Ribeirão Preto, SP", distanceKm: 310 },

    // Rio de Janeiro Metropolitan Region
    { origin: "Rio de Janeiro, RJ", destination: "Niterói, RJ", distanceKm: 13 },
    { origin: "Rio de Janeiro, RJ", destination: "Duque de Caxias, RJ", distanceKm: 50 },
    { origin: "Rio de Janeiro, RJ", destination: "Petrópolis, RJ", distanceKm: 65 },
    { origin: "Rio de Janeiro, RJ", destination: "Cabo Frio, RJ", distanceKm: 150 },

    // Minas Gerais Region
    { origin: "Belo Horizonte, MG", destination: "Ouro Preto, MG", distanceKm: 100 },
    { origin: "Belo Horizonte, MG", destination: "Contagem, MG", distanceKm: 25 },
    { origin: "Belo Horizonte, MG", destination: "Divinópolis, MG", distanceKm: 180 },

    // Bahia Region
    { origin: "Salvador, BA", destination: "Feira de Santana, BA", distanceKm: 110 },
    { origin: "Salvador, BA", destination: "Camaçari, BA", distanceKm: 45 },

    // Pernambuco Region
    { origin: "Recife, PE", destination: "Olinda, PE", distanceKm: 8 },
    { origin: "Recife, PE", destination: "Caruaru, PE", distanceKm: 135 },
    { origin: "Recife, PE", destination: "Cabo de Santo Agostinho, PE", distanceKm: 40 },

    // Ceará Region
    { origin: "Fortaleza, CE", destination: "Caucaia, CE", distanceKm: 30 },
    { origin: "Fortaleza, CE", destination: "Maracanaú, CE", distanceKm: 20 },

    // Paraná Region
    { origin: "Curitiba, PR", destination: "Londrina, PR", distanceKm: 320 },
    { origin: "Curitiba, PR", destination: "Ponta Grossa, PR", distanceKm: 150 },
    { origin: "Curitiba, PR", destination: "Paranaguá, PR", distanceKm: 70 },

    // Rio Grande do Sul Region
    { origin: "Porto Alegre, RS", destination: "Gramado, RS", distanceKm: 110 },
    { origin: "Porto Alegre, RS", destination: "Novo Hamburgo, RS", distanceKm: 60 },

    // Amazon Region
    { origin: "Manaus, AM", destination: "Itacoatiara, AM", distanceKm: 180 },
    { origin: "Manaus, AM", destination: "Novo Airão, AM", distanceKm: 100 },
    { origin: "Belém, PA", destination: "Ananindeua, PA", distanceKm: 30 }
  ],

  /**
   * getAllCities() - Returns unique sorted array of all cities in the database
   * Extracts cities from both origin and destination fields,
   * removes duplicates, and returns alphabetically sorted list
   * 
   * @returns {Array} Sorted array of unique city names
   */
  getAllCities: function() {
    const citiesSet = new Set();
    
    // Add all origins and destinations to Set (automatically removes duplicates)
    this.routes.forEach(route => {
      citiesSet.add(route.origin);
      citiesSet.add(route.destination);
    });
    
    // Convert Set to Array and sort alphabetically
    return Array.from(citiesSet).sort();
  },

  /**
   * findDistance(origin, destination) - Finds distance between two cities
   * Searches bidirectionally (A→B or B→A) and normalizes input for comparison
   * 
   * @param {string} origin - Origin city name (e.g., "São Paulo, SP")
   * @param {string} destination - Destination city name (e.g., "Rio de Janeiro, RJ")
   * @returns {number|null} Distance in km if route exists, null if not found
   */
  findDistance: function(origin, destination) {
    // Normalize inputs: trim whitespace and convert to lowercase for case-insensitive comparison
    const normalizedOrigin = origin.trim().toLowerCase();
    const normalizedDestination = destination.trim().toLowerCase();
    
    // Search through all routes
    for (const route of this.routes) {
      const routeOrigin = route.origin.toLowerCase();
      const routeDestination = route.destination.toLowerCase();
      
      // Check forward direction (origin → destination)
      if (routeOrigin === normalizedOrigin && routeDestination === normalizedDestination) {
        return route.distanceKm;
      }
      
      // Check reverse direction (destination → origin)
      if (routeOrigin === normalizedDestination && routeDestination === normalizedOrigin) {
        return route.distanceKm;
      }
    }
    
    // Route not found
    return null;
  }
};
