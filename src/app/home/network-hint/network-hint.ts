import { Component } from '@angular/core';

/**
 * Recommends using the same Wi-Fi for all devices. The host screen and the phones talk directly to
 * each other, and devices in different networks often do not find a way to do so.
 */
@Component({
  selector: 'app-network-hint',
  templateUrl: './network-hint.html',
  styleUrl: './network-hint.scss',
})
export class NetworkHint {}
