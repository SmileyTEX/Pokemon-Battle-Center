/** Porta do Gateway em ambiente local / LAN. */
export const environment = {
  production: false,
  gatewayPort: 5000,
  pokeApiSprites: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon',
};

export function gatewayHost(): string {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return window.location.hostname;
  }
  return 'localhost';
}

/** GitHub Codespaces: cada porta tem subdomínio próprio (-4200, -5000, etc.). */
export function isGitHubCodespaces(): boolean {
  return gatewayHost().endsWith('.app.github.dev');
}

/**
 * No Codespaces, converte:
 *   xxx-4200.app.github.dev  →  xxx-5000.app.github.dev
 * Não use :5000 no hostname do frontend — isso não funciona no Codespaces.
 */
export function codespacesGatewayHost(): string {
  const host = gatewayHost();
  if (/-\d+\.app\.github\.dev$/.test(host)) {
    return host.replace(/-\d+\.app\.github\.dev$/, '-5000.app.github.dev');
  }
  return host.replace('.app.github.dev', '-5000.app.github.dev');
}

export function apiBaseUrl(): string {
  if (isGitHubCodespaces()) {
    return `https://${codespacesGatewayHost()}/api`;
  }
  return `http://${gatewayHost()}:${environment.gatewayPort}/api`;
}

export function wsBaseUrl(): string {
  if (isGitHubCodespaces()) {
    return `wss://${codespacesGatewayHost()}/ws`;
  }
  return `ws://${gatewayHost()}:${environment.gatewayPort}/ws`;
}
