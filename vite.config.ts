import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import path from 'node:path'

import aitDevtools from "@apps-in-toss/devtools/unplugin";
import {
  APP_DESCRIPTION,
  APP_ENG_NAME,
  APP_IMAGE_BASE_URL,
  APP_KEYWORDS,
  APP_NAME,
  APP_SHORT_DESCRIPTION,
  APP_SITE_URL,
} from './src/lib/constants.js'

const hasPublicSiteUrl = APP_SITE_URL.startsWith('https://') && !APP_SITE_URL.includes('YOUR_DOMAIN')
const hasSocialImage = APP_IMAGE_BASE_URL.startsWith('https://')

function seo() {
  return {
    name: 'app-seo',
    transformIndexHtml: {
      order: 'pre' as const,
      handler() {
        return {
          html: '',
          tags: [
            { tag: 'title', children: `${APP_NAME} | ${APP_SHORT_DESCRIPTION}`, injectTo: 'head' as const },
            { tag: 'meta', attrs: { name: 'description', content: APP_DESCRIPTION }, injectTo: 'head' as const },
            { tag: 'meta', attrs: { name: 'keywords', content: APP_KEYWORDS }, injectTo: 'head' as const },
            { tag: 'meta', attrs: { name: 'robots', content: 'index, follow' }, injectTo: 'head' as const },
            { tag: 'meta', attrs: { name: 'theme-color', content: '#1b6b47' }, injectTo: 'head' as const },
            { tag: 'meta', attrs: { property: 'og:type', content: 'website' }, injectTo: 'head' as const },
            { tag: 'meta', attrs: { property: 'og:locale', content: 'ko_KR' }, injectTo: 'head' as const },
            { tag: 'meta', attrs: { property: 'og:site_name', content: APP_NAME }, injectTo: 'head' as const },
            { tag: 'meta', attrs: { property: 'og:title', content: `${APP_NAME} | ${APP_SHORT_DESCRIPTION}` }, injectTo: 'head' as const },
            { tag: 'meta', attrs: { property: 'og:description', content: APP_DESCRIPTION }, injectTo: 'head' as const },
            { tag: 'meta', attrs: { name: 'twitter:card', content: hasSocialImage ? 'summary_large_image' : 'summary' }, injectTo: 'head' as const },
            { tag: 'meta', attrs: { name: 'twitter:title', content: APP_NAME }, injectTo: 'head' as const },
            { tag: 'meta', attrs: { name: 'twitter:description', content: APP_DESCRIPTION }, injectTo: 'head' as const },
            ...(hasPublicSiteUrl
              ? [
                  { tag: 'link', attrs: { rel: 'canonical', href: `${APP_SITE_URL}/` }, injectTo: 'head' as const },
                  { tag: 'meta', attrs: { property: 'og:url', content: `${APP_SITE_URL}/` }, injectTo: 'head' as const },
                  // 구조화 데이터: 검색엔진에 "이 사이트는 웹 앱 스벅조아"라고 알려준다
                  {
                    tag: 'script',
                    attrs: { type: 'application/ld+json' },
                    children: JSON.stringify({
                      '@context': 'https://schema.org',
                      '@graph': [
                        { '@type': 'WebSite', name: APP_NAME, alternateName: APP_ENG_NAME, url: APP_SITE_URL, inLanguage: 'ko-KR', description: APP_DESCRIPTION },
                        { '@type': 'WebApplication', name: APP_NAME, url: APP_SITE_URL, applicationCategory: 'TravelApplication', operatingSystem: 'Web', description: APP_SHORT_DESCRIPTION, offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' } },
                      ],
                    }).replace(/</g, '\\u003c'),
                    injectTo: 'head' as const,
                  },
                ]
              : []),
            ...(hasSocialImage
              ? [
                  { tag: 'meta', attrs: { property: 'og:image', content: APP_IMAGE_BASE_URL }, injectTo: 'head' as const },
                  { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' }, injectTo: 'head' as const },
                  { tag: 'meta', attrs: { property: 'og:image:height', content: '630' }, injectTo: 'head' as const },
                  { tag: 'meta', attrs: { property: 'og:image:alt', content: `${APP_NAME} - 전국 스타벅스를 지도로 한눈에` }, injectTo: 'head' as const },
                  { tag: 'meta', attrs: { name: 'twitter:image', content: APP_IMAGE_BASE_URL }, injectTo: 'head' as const },
                ]
              : []),
          ],
        }
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  plugins: [seo(), aitDevtools.vite(), react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
})
