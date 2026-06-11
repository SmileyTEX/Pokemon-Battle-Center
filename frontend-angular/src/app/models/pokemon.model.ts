export interface Pokemon {
  id: number;
  nome: string;
  tipo: string;
  hp: number;
  ataque: number;
  defesa: number;
  vitorias: number;
  derrotas: number;
}

export interface Batalha {
  id: number;
  pokemon1_id: number;
  pokemon2_id: number;
  vencedor_id: number;
  perdedor_id: number;
  data: string;
  detalhes: string;
}

export interface WsMessage {
  type: string;
  message?: string;
  batalha?: Batalha;
  codigo?: string;
  jogadores?: number;
  prontos?: number;
  total?: number;
  status?: string;
}
