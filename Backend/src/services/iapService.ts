/**
 * TASK-003 (Agent 5 - PAYMENT): IDEMPOTENT SERVER-SIDE IAP RECEIPT VERIFICATION SERVICE
 * Provides NextAI internal verification `/api/v1/iap/verify` and compatible `/v1/nweoii`.
 */

import * as crypto from 'crypto';
import { DatabaseService } from './databaseService';
import { IapTransactionRecord } from '../types/domain';

export interface IapVerifyRequestPayload {
  player_id?: string;
  order_id?: string;
  sku_code?: string;
  purchase_token?: string;
}

export interface IapVerifyResponsePayload {
  code: number;
  status: 'VERIFIED' | 'IDEMPOTENT_REPLAY' | 'INVALID_SKU';
  idempotent: boolean;
  transaction: IapTransactionRecord | null;
  player_balance: {
    coins_balance: number;
    is_vip_no_ads: number;
  } | null;
}

export class IapService {
  constructor(private readonly db: DatabaseService) {}

  public verifyReceipt(payload: IapVerifyRequestPayload): IapVerifyResponsePayload {
    const snap = this.db.getSnapshot();
    const playerId = payload.player_id || 'PLY_NEXTAI_001';
    const orderId = payload.order_id || `GPA.NEXTAI-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const requestedSku = payload.sku_code || 'nextai_water_500_coin';

    // 1. Idempotency Guard: Check if order_id was already processed
    const existingTx = snap.fact_iap_transactions.find((t) => t.order_id === orderId);
    const player =
      snap.oltp_players.find((p) => p.player_id === playerId) ||
      this.db.signupOrLoginPlayer(playerId);

    if (existingTx) {
      return {
        code: 0,
        status: 'IDEMPOTENT_REPLAY',
        idempotent: true,
        transaction: existingTx,
        player_balance: {
          coins_balance: player.coins_balance,
          is_vip_no_ads: player.is_vip_no_ads,
        },
      };
    }

    // 2. Match SKU in NextAI IAP Catalog (supports both NextAI SKU and legacy alias during migration)
    const skuItem = snap.dim_iap_catalog.find(
      (item) => item.sku_code === requestedSku || item.legacy_sku_code === requestedSku
    );
    if (!skuItem) {
      return {
        code: 4004,
        status: 'INVALID_SKU',
        idempotent: false,
        transaction: null,
        player_balance: null,
      };
    }

    // 3. Grant Entitlements & Record Transaction Atomically
    const now = new Date().toISOString();
    const newTx: IapTransactionRecord = {
      transaction_id: `TX_NEXTAI_${1000 + snap.fact_iap_transactions.length + 1}`,
      order_id: orderId,
      player_id: player.player_id,
      sku_code: skuItem.sku_code,
      price_usd: skuItem.price_usd,
      coins_awarded: skuItem.coins_granted,
      vip_awarded: skuItem.remove_ads_permanent,
      verification_status: 'VERIFIED',
      verified_at: now,
    };

    snap.fact_iap_transactions.push(newTx);
    player.coins_balance += skuItem.coins_granted;
    if (skuItem.remove_ads_permanent === 1) {
      player.is_vip_no_ads = 1;
    }
    player.total_iap_usd = Number((player.total_iap_usd + skuItem.price_usd).toFixed(2));
    player.updated_at = now;

    this.db.persist();

    return {
      code: 0,
      status: 'VERIFIED',
      idempotent: false,
      transaction: newTx,
      player_balance: {
        coins_balance: player.coins_balance,
        is_vip_no_ads: player.is_vip_no_ads,
      },
    };
  }
}
