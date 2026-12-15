export interface Transfer {
  ID: number;
  date?: string;
  transfer_date?: string;
  description?: string | null;
  source_id: number | string;
  target_id: number | string;
  sent_amount: number | string;
  received_amount: number | string;
  note?: string | null;

  // Compatibility fields for earlier frontend/API versions
  sources_id?: number | string | null;
  from_wallet_id?: number | string | null;
  to_wallet_id?: number | string | null;
  amount?: number | string | null;
  summary?: string | null;
  comment?: string | null;
  source_name?: string | null;
  target_name?: string | null;
  source_wallet_name?: string | null;
  target_wallet_name?: string | null;
}
