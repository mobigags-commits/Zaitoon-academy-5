export interface BrowserFeatureDescriptor {
  key: string;
  label: string;
  category: 'Appearance' | 'Google Ecosystem' | 'Privacy' | 'Wallet & Payments' | 'Custom Plan Draft' | 'App License';
  description: string;
}

/**
 * Explicit allowlist of every client-side website feature & option key.
 * Admin login sessions and credentials are intentionally excluded from backups.
 */
export const BROWSER_FEATURE_KEYS: BrowserFeatureDescriptor[] = [
  {
    key: 'zra_site_theme',
    label: 'Site Theme Preference',
    category: 'Appearance',
    description: 'Selected Light / Dark / Crimson visual theme'
  },
  {
    key: 'zra_google_pub_id',
    label: 'AdSense Publisher ID',
    category: 'Google Ecosystem',
    description: 'Configured Google AdSense publisher identifier'
  },
  {
    key: 'zra_google_ads_id',
    label: 'Google Ads Customer ID',
    category: 'Google Ecosystem',
    description: 'Configured Google Ads conversion ID'
  },
  {
    key: 'zra_active_domain_id',
    label: 'Active Domain Selection',
    category: 'Google Ecosystem',
    description: 'Selected active domain profile in Google Ecosystem hub'
  },
  {
    key: 'zra_cookie_consent_status',
    label: 'Cookie & GDPR Consent',
    category: 'Privacy',
    description: 'User privacy and Google Consent Mode v2 preference'
  },
  {
    key: 'zra_wallet_balance',
    label: 'Wallet Balance',
    category: 'Wallet & Payments',
    description: 'Deposit & Withdraw Desk client wallet balance'
  },
  {
    key: 'zra_wallet_transactions',
    label: 'Wallet Transactions Ledger',
    category: 'Wallet & Payments',
    description: 'Saved Deposit & Withdraw Desk transaction history'
  },
  {
    key: 'zra_custom_plan_draft_v1',
    label: 'Custom Academic Plan Draft',
    category: 'Custom Plan Draft',
    description: 'Student self-selected degrees, diplomas, courses & subjects draft'
  },
  {
    key: 'zra_app_license_paid',
    label: 'App License Status',
    category: 'App License',
    description: 'Installed official app activation flag'
  },
  {
    key: 'zra_app_license_txid',
    label: 'App License Transaction ID',
    category: 'App License',
    description: 'Verified transaction reference for app license'
  },
  {
    key: 'zra_app_license_pass',
    label: 'App License Pass ID',
    category: 'App License',
    description: 'Generated activation pass identifier'
  },
  {
    key: 'zra_app_license_date',
    label: 'App License Activation Date',
    category: 'App License',
    description: 'ISO timestamp of app activation'
  }
];

const ALLOWLIST_SET = new Set(BROWSER_FEATURE_KEYS.map((item) => item.key));

export interface BrowserFeatureSnapshot {
  capturedAt: string;
  keyCount: number;
  values: Record<string, string>;
}

export function captureBrowserFeatureState(): BrowserFeatureSnapshot {
  const values: Record<string, string> = {};
  if (typeof window !== 'undefined' && window.localStorage) {
    for (const item of BROWSER_FEATURE_KEYS) {
      try {
        const val = window.localStorage.getItem(item.key);
        if (val !== null) {
          values[item.key] = val;
        }
      } catch {
        // Ignore restricted storage entries
      }
    }
  }
  return {
    capturedAt: new Date().toISOString(),
    keyCount: Object.keys(values).length,
    values
  };
}

export function restoreBrowserFeatureState(snapshot?: Partial<BrowserFeatureSnapshot> | Record<string, unknown> | null): {
  restoredKeys: string[];
  skippedKeys: string[];
} {
  const restoredKeys: string[] = [];
  const skippedKeys: string[] = [];
  if (typeof window === 'undefined' || !window.localStorage || !snapshot || typeof snapshot !== 'object') {
    return { restoredKeys, skippedKeys };
  }

  const rawValues =
    'values' in snapshot && snapshot.values && typeof snapshot.values === 'object'
      ? (snapshot.values as Record<string, unknown>)
      : (snapshot as Record<string, unknown>);

  for (const [key, val] of Object.entries(rawValues)) {
    if (!ALLOWLIST_SET.has(key)) {
      skippedKeys.push(key);
      continue;
    }
    try {
      const stringValue = typeof val === 'string' ? val : JSON.stringify(val);
      window.localStorage.setItem(key, stringValue);
      restoredKeys.push(key);
    } catch {
      skippedKeys.push(key);
    }
  }

  // Notify reactive listeners that theme or custom plan drafts may have changed
  if (restoredKeys.includes('zra_custom_plan_draft_v1')) {
    window.dispatchEvent(new Event('zra-custom-plan-updated'));
  }
  if (restoredKeys.includes('zra_site_theme')) {
    window.dispatchEvent(new Event('storage'));
  }

  return { restoredKeys, skippedKeys };
}

export function getBrowserFeatureSummary(): Array<BrowserFeatureDescriptor & { isSaved: boolean; sizeBytes: number }> {
  if (typeof window === 'undefined' || !window.localStorage) {
    return BROWSER_FEATURE_KEYS.map((item) => ({ ...item, isSaved: false, sizeBytes: 0 }));
  }
  return BROWSER_FEATURE_KEYS.map((item) => {
    try {
      const val = window.localStorage.getItem(item.key);
      return {
        ...item,
        isSaved: val !== null,
        sizeBytes: val ? new Blob([val]).size : 0
      };
    } catch {
      return { ...item, isSaved: false, sizeBytes: 0 };
    }
  });
}
