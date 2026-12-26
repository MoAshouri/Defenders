package com.android.vending.billing;
import android.os.Bundle;
// Shared version-3 IPC interface. Method order is part of the Android Binder contract.
interface IInAppBillingService {
    int isBillingSupported(int version, String app, String kind);
    Bundle getSkuDetails(int version, String app, String kind, in Bundle items);
    Bundle getBuyIntent(int version, String app, String sku, String kind, String nonce);
    Bundle getPurchases(int version, String app, String kind, String page);
}
