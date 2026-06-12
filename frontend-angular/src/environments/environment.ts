/** Porta do Gateway na máquina que hospeda os serviços. */
export const environment = {
  production: false,
  gatewayPort: 5000,
  pokeApiSprites: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon',
};

/**
 * Usa o mesmo host do navegador — assim quem acessa http://192.168.x.x:4200
 * chama a API em http://192.168.x.x:5000 automaticamente.
 */
export function gatewayHost(): string {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return window.location.hostname;
  }
  return 'localhost';
}

export function apiBaseUrl(): string {
  return `http://${gatewayHost()}:${environment.gatewayPort}/api`;
}

export function wsBaseUrl(): string {
  return `ws://${gatewayHost()}:${environment.gatewayPort}/ws`;
}
