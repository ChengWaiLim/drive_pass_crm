<template>
  <v-app>
    <div class="cms-container">
      <v-navigation-drawer
        v-show="drawerOpen"
        permanent
        width="260px"
        color="#1e1e1e"
        class="cms-drawer"
      >
        <div class="drawer-inner d-flex flex-column fill-height">
          <div class="header-container pa-5 d-flex align-center">
            <img src="~@/assets/company_logo.png" class="logo" alt="學車啦 Drive Up CRM" />
            <div class="brand-text ml-3">
              <div class="brand-title">學車啦</div>
              <div class="brand-subtitle">Drive Up CRM</div>
            </div>
          </div>
          <v-divider class="drawer-divider"></v-divider>
          <v-list dense nav class="px-3 pt-4 flex-grow-1">
            <div class="caption grey--text px-3 pb-2 font-weight-medium">管理功能</div>
            <v-list-item
              v-for="item in items"
              :key="item.route"
              :to="item.route"
              router
              exact
              active-class="nav-item-active"
              class="nav-item mb-1"
            >
              <v-list-item-icon class="mr-3">
                <v-icon color="grey lighten-2">{{ item.icon }}</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title class="nav-title">{{ item.title }}</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list>
          <div class="pa-4">
            <v-btn block depressed class="logout-btn" dark @click="handleLogout">
              <v-icon left small>mdi-logout</v-icon>
              登出
            </v-btn>
          </div>
        </div>
      </v-navigation-drawer>
      <div class="inner-container">
        <div class="top-bar d-flex align-center px-4">
          <v-btn icon small @click="drawerOpen = !drawerOpen">
            <v-icon color="#0072BB">{{ drawerOpen ? 'mdi-menu-open' : 'mdi-menu' }}</v-icon>
          </v-btn>
          <span class="ml-2 font-weight-bold top-bar-title">學車啦 · Drive Up CRM</span>
        </div>
        <v-alert
          v-if="testingTitle != null && testingTitle.length > 0"
          type="warning"
          dense
          tile
          class="mb-0 text-center font-weight-bold"
        >
          {{ testingTitle }}
        </v-alert>
        <nuxt />
      </div>
    </div>
  </v-app>
</template>
<script lang="js">
import BaseMixin from "@/components/mixins/BaseMixin"
import BaseRequest from "@/static/BaseRequest"
export default {
  mixins: [BaseMixin],
  async mounted() {
    if (!this.isCurrentTokenValid())
      this.$router.push("/")
  },
  methods: {
    handleLogout() {
      BaseRequest.clearCookies()
      BaseRequest.clearLocalStorage()
      this.$router.push("/")
    }
  },
  data() {
    return {
      drawerOpen: true,
      items: [
        { title: '訂單管理', icon: 'mdi-clipboard-list', route: "/auth/order" },
        { title: '師傅管理', icon: 'mdi-school', route: "/auth/coach" },
        { title: '會員管理', icon: 'mdi-account-group', route: "/auth/user" },
        { title: '牌照管理', icon: 'mdi-certificate', route: "/auth/license" },
        { title: '考試地址', icon: 'mdi-map-marker', route: "/auth/examAddress" },
      ],
      testingTitle: process.env.testingTitle
    }
  }
}
</script>
<style lang="sass" scoped>
.cms-container
  display: flex
  min-height: 100vh
  width: 100%
  background: #F4F5FA
.cms-drawer
  flex-shrink: 0
.drawer-inner
  min-height: 100vh
.inner-container
  flex: 1
  min-width: 0
  min-height: 100vh
  overflow-x: hidden
.top-bar
  height: 48px
  background: #FFFFFF
  border-bottom: 1px solid #E3E8F0
.top-bar-title
  font-size: 0.92rem
  color: #1C1C1E
.header-container
  background: linear-gradient(135deg, #0072BB 0%, #01A1A1 100%)
.logo
  width: 44px
  height: 44px
  border-radius: 10px
  object-fit: cover
  background: #FFFFFF
  padding: 2px
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18)
.brand-text
  line-height: 1.2
.brand-title
  color: #FFFFFF
  font-size: 1.05rem
  font-weight: 700
  letter-spacing: 0.04em
.brand-subtitle
  color: rgba(255, 255, 255, 0.85)
  font-size: 0.72rem
  font-weight: 500
.drawer-divider
  border-color: rgba(255, 255, 255, 0.12) !important
.nav-item
  border-radius: 8px !important
  transition: background-color 0.15s ease
.nav-title
  color: #EEEEEE
  font-size: 0.92rem
  font-weight: 500
.nav-item-active
  background-color: rgba(0, 114, 187, 0.28) !important
  .v-icon, .nav-title
    color: #5EC9D6 !important
.logout-btn
  background: linear-gradient(135deg, #0072BB 0%, #01A1A1 100%) !important
</style>
