// Cash-on-delivery and MoMo-on-delivery: no upstream payment gateway call at
// order time. The buyer pays the vendor/rider directly when the shoe is
// handed over; db/schema.js's delivery_confirmation table records what was
// actually collected.
export class CODProvider {
  async initiate() {
    return { paymentStatus: 'pending', providerReference: null, requiresRedirect: false }
  }

  async verify() {
    throw new Error(
      'CODProvider has no provider-side verification — confirm payment by writing to delivery_confirmation instead.'
    )
  }
}
