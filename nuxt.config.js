require('dotenv').config({ path: `.env.${process.env.NODE_ENV}` });
module.exports = {
  mode: "spa",
  loading: '~/components/LoadingComponent.vue',
  head: {
    titleTemplate: '學車啦 · Drive Up CRM',
    title: '學車啦 · Drive Up CRM',
    htmlAttrs: {
      lang: 'en'
    },
    meta: [
      { charset: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { hid: 'description', name: 'description', content: '' },
      { name: 'format-detection', content: 'telephone=no' }
    ],
    link: [
      { rel: 'icon', type: 'image/png', href: '/drive-pass-crm/favicon.png' },
      { rel: 'shortcut icon', type: 'image/x-icon', href: '/drive-pass-crm/favicon.ico' }
    ],
  },
  router: {
    base: "/drive-pass-crm",
  },
  css: [
    "@/static/main.sass",
  ],
  plugins: [{ src: "@/plugins/global.js", mode: "client", ssr:false },],
  components: true,
  buildModules: [
    '@nuxtjs/vuetify',
  ],
  modules: [],
  vuetify: {
    theme: {
      themes: {
        light: {
          primary: '#0072BB',
          secondary: '#01A1A1',
          accent: '#01A1A1',
        },
      },
    },
  },
  build: {
    
  },
  env: {
    testingTitle: "",
    serverUrl: "https://4rd07ucc1b.execute-api.ap-east-1.amazonaws.com"
  },
}
