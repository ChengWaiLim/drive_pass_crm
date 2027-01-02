<template>
  <div class="pa-6">
    <!-- Page Header -->
    <div class="d-flex flex-wrap align-center justify-space-between mb-5">
      <div class="d-flex align-center mb-2 mb-sm-0">
        <v-avatar size="46" color="teal darken-1" class="mr-3 elevation-1">
          <v-icon color="white">mdi-account-group</v-icon>
        </v-avatar>
        <div>
          <div class="text-h5 font-weight-bold grey--text text--darken-4">會員管理</div>
          <div class="caption grey--text text--darken-1">管理學員帳號資料、聯絡方式及身份證文件</div>
        </div>
      </div>
      <div class="d-flex align-center">
        <v-btn outlined color="grey darken-1" class="mr-2" :loading="loading" @click="init">
          <v-icon left small>mdi-refresh</v-icon>
          重新整理
        </v-btn>
        <v-btn depressed color="primary" @click="handleNew">
          <v-icon left small>mdi-plus</v-icon>
          創建會員
        </v-btn>
      </div>
    </div>

    <!-- Summary Cards -->
    <v-row dense class="mb-4">
      <v-col cols="12" sm="4">
        <v-card outlined class="stat-card pa-4 d-flex align-center">
          <v-avatar size="40" color="teal lighten-5" class="mr-3">
            <v-icon color="teal darken-1">mdi-account-multiple-outline</v-icon>
          </v-avatar>
          <div>
            <div class="caption grey--text">會員總數</div>
            <div class="text-h6 font-weight-bold">{{ user.length }}</div>
          </div>
        </v-card>
      </v-col>
      <v-col cols="6" sm="4">
        <v-card outlined class="stat-card pa-4 d-flex align-center">
          <v-avatar size="40" color="green lighten-5" class="mr-3">
            <v-icon color="green darken-1">mdi-file-check-outline</v-icon>
          </v-avatar>
          <div>
            <div class="caption grey--text">已上傳證件</div>
            <div class="text-h6 font-weight-bold green--text text--darken-1">{{ withDocCount }}</div>
          </div>
        </v-card>
      </v-col>
      <v-col cols="6" sm="4">
        <v-card outlined class="stat-card pa-4 d-flex align-center">
          <v-avatar size="40" color="grey lighten-3" class="mr-3">
            <v-icon color="grey darken-1">mdi-file-clock-outline</v-icon>
          </v-avatar>
          <div>
            <div class="caption grey--text">未上傳證件</div>
            <div class="text-h6 font-weight-bold grey--text text--darken-1">{{ withoutDocCount }}</div>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Main Table Card -->
    <v-card outlined class="table-card">
      <div class="pa-4 pb-2">
        <v-row dense align="center">
          <v-col cols="12" sm="7" md="6">
            <v-text-field
              v-model="search"
              placeholder="搜尋會員名稱、電話、電郵或身份證號碼..."
              prepend-inner-icon="mdi-magnify"
              outlined
              dense
              clearable
              hide-details
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="5" md="3">
            <v-select
              v-model="docFilter"
              :items="docOptions"
              label="證件狀態"
              outlined
              dense
              hide-details
            ></v-select>
          </v-col>
        </v-row>
      </div>

      <v-data-table
        :headers="headers"
        :items="filteredUsers"
        item-key="ID"
        :search="search"
        :custom-filter="customSearch"
        :loading="loading"
        loading-text="載入會員資料中..."
        no-data-text="暫無會員資料"
        no-results-text="找不到符合條件的會員"
        :footer-props="{ 'items-per-page-options': [10, 20, 50] }"
      >
        <template v-slot:item.username="{ item }">
          <div class="d-flex align-center py-2">
            <v-avatar size="34" color="teal lighten-5" class="mr-3 flex-shrink-0">
              <span class="teal--text text--darken-2 font-weight-bold caption">{{ getInitial(item.username) }}</span>
            </v-avatar>
            <div>
              <div class="font-weight-medium grey--text text--darken-4">{{ item.username || '—' }}</div>
              <div class="caption grey--text">{{ item.phone || '—' }}</div>
            </div>
          </div>
        </template>

        <template v-slot:item.email="{ item }">
          <span>{{ item.email || '—' }}</span>
        </template>

        <template v-slot:item.hkid="{ item }">
          <span>{{ item.hkid || '—' }}</span>
        </template>

        <template v-slot:item.hkidUrl="{ item }">
          <v-chip
            small
            :color="item.hkidUrl ? 'green lighten-5' : 'grey lighten-4'"
            :text-color="item.hkidUrl ? 'green darken-2' : 'grey darken-1'"
            class="font-weight-medium"
          >
            <v-icon x-small left>{{ item.hkidUrl ? 'mdi-check-circle' : 'mdi-minus-circle' }}</v-icon>
            {{ item.hkidUrl ? '已上傳' : '未上傳' }}
          </v-chip>
        </template>

        <template v-slot:item.createdDate="{ item }">
          <span class="caption grey--text text--darken-1">{{ item.createdDate || '—' }}</span>
        </template>

        <template v-slot:item.actions="{ item }">
          <div class="d-flex justify-end">
            <v-tooltip bottom>
              <template v-slot:activator="{ on, attrs }">
                <v-btn icon small color="primary" v-bind="attrs" v-on="on" class="mr-1" @click="handleEdit(item)">
                  <v-icon small>mdi-pencil-outline</v-icon>
                </v-btn>
              </template>
              <span>編輯</span>
            </v-tooltip>
            <v-tooltip bottom>
              <template v-slot:activator="{ on, attrs }">
                <v-btn icon small color="red darken-1" v-bind="attrs" v-on="on" @click="handleDelete(item)">
                  <v-icon small>mdi-delete-outline</v-icon>
                </v-btn>
              </template>
              <span>刪除</span>
            </v-tooltip>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <v-dialog v-model="editDialogVisible" persistent scrollable max-width="1120">
      <user-form
        title="修改會員"
        :item="editedItem"
        :submitting="submitting"
        @close="handleCloseEdit"
        @confirm="handleConfirmEdit"
      />
    </v-dialog>

    <v-dialog v-model="newDialogVisible" persistent scrollable max-width="1120">
      <user-form
        title="創建會員"
        :item="newItem"
        isCreateMode
        :submitting="submitting"
        @close="handleCloseNew"
        @confirm="handleConfirmNew"
      />
    </v-dialog>
  </div>
</template>
<script lang="js">
import Swal from "sweetalert2"
import BaseMixin from "@/components/mixins/BaseMixin"
import BaseRequest from "@/static/BaseRequest";
import UserError from "@/static/UserError";
import RequestError from "@/static/RequestError";
export default {
  layout: "cmsLayout",
  mixins: [BaseMixin],
  computed: {
    withDocCount() {
      return this.user.filter(u => typeof u.hkidUrl === "string" && u.hkidUrl.trim() !== "").length
    },
    withoutDocCount() {
      return this.user.length - this.withDocCount
    },
    filteredUsers() {
      return this.user.filter(u => {
        var hasDoc = typeof u.hkidUrl === "string" && u.hkidUrl.trim() !== ""
        if (this.docFilter === "uploaded" && !hasDoc) return false
        if (this.docFilter === "missing" && hasDoc) return false
        return true
      })
    }
  },
  async mounted() {
    this.$nextTick(async () => {
      this.init()
    })
  },
  methods: {
    async init() {
      this.loading = true
      try {
        this.$nuxt.$loading.start()
        var res = await BaseRequest.getUserAll()
        this.user = Array.isArray(res.User)
          ? res.User
          : (Array.isArray(res.Users) ? res.Users : [])
      } catch (e) {
        if (!(e instanceof RequestError && e.isAuthError)) {
          this.alertUserError(e)
        }
      } finally {
        this.loading = false
        this.$nuxt.$loading.finish()
      }
    },
    getInitial(name) {
      if (!name || typeof name !== "string") return "會"
      return name.trim().charAt(0) || "會"
    },
    handleEdit(item) {
      this.editedItem = Object.assign({}, item, {
        email: item.email != null && item.email !== "" ? item.email : null,
        hkid: item.hkid != null && item.hkid !== "" ? item.hkid : null,
        hkidUrl: item.hkidUrl != null && item.hkidUrl !== "" ? item.hkidUrl : null,
        password: null
      })
      this.editDialogVisible = true
    },
    buildUserPayload(user, includeID, includePassword) {
      var email = typeof user.email === "string" && user.email.trim() !== "" ? user.email.trim() : null
      var hkid = typeof user.hkid === "string" && user.hkid.trim() !== "" ? user.hkid.trim() : null
      var hkidUrl = typeof user.hkidUrl === "string" && user.hkidUrl !== "" ? user.hkidUrl : null
      var payload = {
        username: user.username != null && String(user.username).trim() !== "" ? String(user.username).trim() : null,
        phone: user.phone != null && String(user.phone).trim() !== "" ? String(user.phone).trim() : null,
        email: email,
        hkid: hkid,
        hkidUrl: hkidUrl,
      }
      if (includeID)
        payload.ID = user.ID
      if (includePassword)
        payload.password = String(user.password)
      return payload
    },
    handleCloseEdit() {
      this.editDialogVisible = false
      this.editedItem = {}
    },
    async handleConfirmEdit(options) {
      if (this.submitting) return
      try {
        var shouldSetPassword = Boolean(options && options.isSetPassword)
        this.checkUserValid(this.editedItem, shouldSetPassword)
        var payload = this.buildUserPayload(this.editedItem, true, shouldSetPassword)
        this.submitting = true
        this.$nuxt.$loading.start()
        await BaseRequest.updateUser(payload)
        this.editDialogVisible = false
        this.editedItem = {}
        await this.init()
        this.successAlert("更新成功")
      } catch (e) {
        this.alertUserError(e)
      } finally {
        this.submitting = false
        this.$nuxt.$loading.finish()
      }
    },
    alertUserError(error) {
      if (error instanceof RequestError) {
        this.alert(error)
        return
      }
      var code = error instanceof Error ? error.message : error
      this.alert(UserError.text(code))
    },
    checkUserValid(user, requirePassword) {
      var email = typeof user.email === "string" ? user.email.trim() : ""
      if (user.username == null || String(user.username).trim() === "")
        throw new Error(UserError.USERNAME_INVALID)
      else if (user.phone == null || user.phone === "" || isNaN(user.phone) || Number(user.phone) <= 0)
        throw new Error(UserError.PHONE_INVALID)
      else if (email !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        throw new Error(UserError.EMAIL_INVALID)
      else if (requirePassword && (user.password == null || String(user.password).length < 6))
        throw new Error(UserError.PASSWORD_INVALID)
    },
    handleNew() {
      this.newItem = this.newEmptyUser()
      this.newDialogVisible = true
    },
    handleCloseNew() {
      this.newDialogVisible = false
      this.newItem = this.newEmptyUser()
    },
    async handleConfirmNew(options) {
      if (this.submitting) return
      var createdID = null
      try {
        this.checkUserValid(this.newItem, true)
        var payload = this.buildUserPayload(this.newItem, false, true)
        this.submitting = true
        this.$nuxt.$loading.start()
        var res = await BaseRequest.addUser(payload)
        createdID = res != null ? res.ID : null
        var hkidFiles = options != null && Array.isArray(options.hkidFiles) ? options.hkidFiles : []
        if (createdID != null && createdID !== "" && hkidFiles.length > 0) {
          var fileKey = await BaseRequest.uploadUserFile(createdID, hkidFiles[0])
          if (typeof fileKey === "string" && fileKey !== "") {
            await BaseRequest.updateUser({
              ID: createdID,
              hkidUrl: fileKey
            })
          }
        }
        this.newDialogVisible = false
        this.newItem = this.newEmptyUser()
        await this.init()
        this.successAlert("創建成功")
      } catch (e) {
        if (e instanceof RequestError && e.isAuthError)
          return
        if (createdID != null && createdID !== "") {
          this.newDialogVisible = false
          this.newItem = this.newEmptyUser()
          await this.init()
          var uploadErr = e instanceof RequestError ? e.message : (e instanceof Error ? e.message : "上傳失敗")
          this.alert("會員已創建，但圖片上傳失敗", uploadErr + "（請於編輯頁面重新上傳圖片）")
        } else {
          this.alertUserError(e)
        }
      } finally {
        this.submitting = false
        this.$nuxt.$loading.finish()
      }
    },
    async handleDelete(item) {
      var result = await Swal.fire({
        icon: "warning",
        title: "確認刪除會員？",
        text: item.username ? "將刪除「" + item.username + "」" : "",
        showCancelButton: true,
        confirmButtonColor: "#E53935",
        confirmButtonText: "刪除",
        cancelButtonText: "取消",
      })
      if (!result.isConfirmed)
        return
      try {
        this.$nuxt.$loading.start()
        await BaseRequest.deleteUser({ ID: item.ID })
        await this.init()
        this.successAlert("刪除成功")
      } catch (e) {
        this.alertUserError(e)
      } finally {
        this.$nuxt.$loading.finish()
      }
    },
  },
  data() {
    return {
      loading: false,
      submitting: false,
      editedItem: {},
      newItem: {},
      editDialogVisible: false,
      newDialogVisible: false,
      search: "",
      docFilter: "all",
      docOptions: [
        { text: "全部狀態", value: "all" },
        { text: "已上傳證件", value: "uploaded" },
        { text: "未上傳證件", value: "missing" },
      ],
      user: [],
      headers: [
        { text: '會員', filterable: true, value: 'username' },
        { text: '電郵地址', filterable: true, value: 'email' },
        { text: '身份證號碼', filterable: true, value: 'hkid' },
        { text: '證件圖片', filterable: false, value: 'hkidUrl' },
        { text: '建立日期', filterable: true, value: 'createdDate' },
        { text: '操作', value: 'actions', sortable: false, align: 'end' },
      ]
    }
  }
}
</script>
<style lang="sass" scoped>
.stat-card
  border-radius: 10px !important
  border-color: #E5E9F0 !important
  background: #FFFFFF
.table-card
  border-radius: 12px !important
  border-color: #E5E9F0 !important
  overflow: hidden
  background: #FFFFFF
</style>
