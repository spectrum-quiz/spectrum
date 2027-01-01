import type { Peer } from 'peerjs';

/**
 * A function that wants to be informed about an event.
 */
type Listener = (value?: unknown) => void;

/**
 * Something that reports events to everybody who asked for it, just like the real PeerJS objects
 * do.
 */
class FakeEventSource {
  /**
   * Everybody who wants to be informed, grouped by the name of the event.
   */
  private readonly listeners = new Map<string, Listener[]>();

  /**
   * Registers somebody who wants to be informed.
   *
   * @param event Name of the event, for example "open".
   * @param listener Called whenever the event happens.
   */
  on(event: string, listener: Listener): void {
    this.listeners.set(event, [...(this.listeners.get(event) ?? []), listener]);
  }

  /**
   * Reports an event.
   *
   * @param event Name of the event.
   * @param value Additional information about it.
   */
  emit(event: string, value?: unknown): void {
    this.listeners.get(event)?.forEach((listener) => listener(value));
  }
}

/**
 * One end of a pretended connection between two devices.
 */
export class FakeLine extends FakeEventSource {
  /**
   * Whether messages can be sent.
   */
  open = false;

  /**
   * The end of the connection that belongs to the other device.
   */
  otherEnd!: FakeLine;

  /**
   * Creates two connected ends.
   *
   * @returns The end of the caller and the end of the called device.
   */
  static createPair(): [FakeLine, FakeLine] {
    const pair: [FakeLine, FakeLine] = [new FakeLine(), new FakeLine()];
    [pair[0].otherEnd, pair[1].otherEnd] = [pair[1], pair[0]];
    return pair;
  }

  /**
   * Delivers a message to the other device.
   *
   * @param message What to deliver.
   */
  send(message: unknown): void {
    this.otherEnd.emit('data', structuredClone(message));
  }

  /**
   * Ends the connection. Both devices are informed.
   */
  close(): void {
    if (!this.open) {
      return;
    }
    this.open = this.otherEnd.open = false;
    this.emit('close');
    this.otherEnd.emit('close');
  }
}

/**
 * A pretended device that can call others and be called.
 */
export class FakePeer extends FakeEventSource {
  /**
   * Whether contact to the pretended PeerJS service was lost.
   */
  disconnected = false;

  /**
   * Whether the pretended PeerJS service knows the device, so that others can call it. The service
   * can forget a device without telling it.
   */
  isRegistered = true;

  /**
   * Whether the device was switched off for good.
   */
  destroyed = false;

  /**
   * How often the device tried to get back in touch with the pretended PeerJS service.
   */
  reconnects = 0;

  /**
   * All connections of this device.
   */
  readonly lines: FakeLine[] = [];

  /**
   * @param network The network the device belongs to.
   * @param address The address others can call.
   */
  constructor(
    private readonly network: FakePeerNetwork,
    readonly address: string,
  ) {
    super();
  }

  /**
   * Calls another device.
   *
   * @param address The address to call.
   * @returns The own end of the connection. It opens a moment later if somebody answers.
   */
  connect(address: string): FakeLine {
    const [ownEnd, otherEnd] = FakeLine.createPair();
    this.lines.push(ownEnd);
    queueMicrotask(() => {
      const target = this.network.find(address);
      if (!target) {
        this.emit('error', { type: 'peer-unavailable' });
        return;
      }
      target.lines.push(otherEnd);
      target.emit('connection', otherEnd);
      ownEnd.open = otherEnd.open = true;
      ownEnd.emit('open');
    });
    return ownEnd;
  }

  /**
   * Gives up the contact to the pretended PeerJS service. Connections to other devices stay open.
   */
  disconnect(): void {
    this.disconnected = true;
    this.isRegistered = false;
    this.emit('disconnected');
  }

  /**
   * Gets back in touch with the pretended PeerJS service.
   */
  reconnect(): void {
    this.reconnects++;
    this.disconnected = false;
    this.isRegistered = true;
  }

  /**
   * Switches the device off and ends all of its connections.
   */
  destroy(): void {
    this.destroyed = true;
    this.lines.forEach((line) => line.close());
  }
}

/**
 * A pretended telephone network that lives entirely in memory. Automated tests use it instead of
 * the real PeerJS service, so they are fast and work without internet.
 */
export class FakePeerNetwork {
  /**
   * Every device that was ever created, in the order of creation.
   */
  readonly peers: FakePeer[] = [];

  /**
   * If set, the next device fails with this kind of problem instead of getting ready.
   */
  nextFailure: string | null = null;

  /**
   * Creates a device. Pass this function to the app in place of the real one.
   *
   * @param address The address others can call. Devices without one get a random address.
   * @returns The device, disguised as a real one.
   */
  readonly createPeer = (address?: string): Peer => {
    const peer = new FakePeer(this, address ?? `phone-${this.peers.length}`);
    const failure = this.nextFailure;
    this.nextFailure = null;
    this.peers.push(peer);
    queueMicrotask(() => (failure ? peer.emit('error', { type: failure }) : peer.emit('open')));
    return peer as unknown as Peer;
  };

  /**
   * Looks for a device that is switched on and registered.
   *
   * @param address The address of the device.
   * @returns The device, or `undefined` if nobody can be reached there.
   */
  find(address: string): FakePeer | undefined {
    return this.peers.find(
      (peer) => peer.address === address && peer.isRegistered && !peer.destroyed,
    );
  }
}
