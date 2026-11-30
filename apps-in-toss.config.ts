import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  appName: 'sbuckzoa',
  // 내 위치 찾기에 필요한 위치 권한
  permissions: [{ name: 'geolocation', access: 'access' }],
  webBundleDir: 'dist',
});
