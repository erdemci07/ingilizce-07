import { describe, expect, it } from 'vitest';
import { decodeVapid, validDeviceSecret } from './push';
describe('push configuration',()=>{
  it('validates device secrets',()=>{expect(validDeviceSecret('a'.repeat(64))).toBe(true);expect(validDeviceSecret('z'.repeat(64))).toBe(false);expect(validDeviceSecret('a'.repeat(63))).toBe(false);});
  it('decodes an uncompressed VAPID public key',()=>{const bytes=Uint8Array.from({length:65},(_,i)=>i===0?4:0);const encoded=btoa(String.fromCharCode(...bytes)).replace(/=+$/,'');expect(decodeVapid(encoded)).toEqual(bytes);});
  it('rejects invalid VAPID keys',()=>{expect(()=>decodeVapid('AAAA')).toThrow();});
});
