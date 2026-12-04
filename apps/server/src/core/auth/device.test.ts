import { describe, expect, it } from 'vitest';
import { deviceName, maskIp } from './device';

describe('история входов: устройство и IP', () => {
  it('называет устройство по браузеру', () => {
    expect(deviceName('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1')).toBe('iPhone · Safari');
    expect(deviceName('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0 Safari/537.36')).toBe('Mac · Chrome');
    expect(deviceName('Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36')).toBe('Android · Chrome');
    expect(deviceName('okhttp/4.12.0')).toBe('приложение');
    expect(deviceName(undefined)).toBe('Неизвестное устройство');
  });

  it('скрывает половину IP', () => {
    expect(maskIp('93.184.216.34')).toBe('93.184.*.*');
    expect(maskIp('::ffff:10.0.0.7')).toBe('10.0.*.*');
    expect(maskIp('2a02:6b8:a::a')).toBe('2a02:6b8:*');
    expect(maskIp(undefined)).toBe('IP неизвестен');
  });
});
