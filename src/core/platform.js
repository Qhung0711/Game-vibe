import { Capacitor } from '@capacitor/core';

/** Thông tin nền tảng (web / android) – chuẩn bị cho bản Capacitor. */
export const Platform = {
  name: Capacitor.getPlatform(),
  isNative: Capacitor.isNativePlatform(),
  isAndroid: Capacitor.getPlatform() === 'android'
};
