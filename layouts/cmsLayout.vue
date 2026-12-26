<template>
  <v-app>
    <div class="cms-container">
      <v-navigation-drawer permanent width="260px" color="#1e1e1e" class="cms-drawer">
        <div class="drawer-inner d-flex flex-column fill-height">
          <div class="header-container pa-5 d-flex align-center justify-center">
            <img src="~@/assets/company_logo.png" class="logo" alt="Drive Pass CRM" />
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
            <v-btn block depressed color="#B8905D" dark @click="handleLogout">
              <v-icon left small>mdi-logout</v-icon>
              登出
            </v-btn>
          </div>
        </div>
      </v-navigation-drawer>
      <div class="inner-container">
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
      items: [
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
.header-container
  background: #FFFFFF
.logo
  width: 72%
  max-height: 60px
  object-fit: contain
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
  background-color: rgba(184, 144, 93, 0.22) !important
  .v-icon, .nav-title
    color: #E3C18D !important
</style>
